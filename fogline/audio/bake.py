"""Prepare the shared game sounds. No download or additional files at runtime."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import subprocess
import zipfile
import numpy as np

R = 32000
HERE = Path(__file__).resolve().parent
rng = np.random.default_rng(946)
PI = np.pi


def decode(source):
    args = ['ffmpeg', '-v', 'error', '-nostdin', '-i',
            'pipe:0' if isinstance(source, bytes) else str(source),
            '-ac', '1', '-ar', str(R), '-f', 'f32le', '-']
    out = subprocess.run(args, check=True, stdout=subprocess.PIPE,
                         input=source if isinstance(source, bytes) else None)
    return np.frombuffer(out.stdout, dtype='<f4')


def inputs(path):
    if path.is_file():
        with np.load(path, allow_pickle=False) as src:
            return dict(src)
    tracks = {}
    keep = set(('cloth1 cloth2 cloth3 cloth4 beltHandle1 beltHandle2 clothBelt2 '
                'handleSmallLeather handleSmallLeather2 bookFlip1 bookPlace1 '
                'metalClick metalLatch doorClose_1 dropLeather SnowWalk SnowWalk2 '
                'impactPlate_heavy_000 impactPlate_heavy_002 '
                'impactPunch_heavy_000 impactSoft_heavy_002 '
                'footstep00 footstep01 footstep03 footstep04 footstep06 '
                'bang_02 bang_05 bang_06 bang_07').split())
    for line in (HERE / 'sources.sha256').read_text().splitlines():
        digest, name = line.split('  ', 1)
        file = path / name
        if hashlib.sha256(file.read_bytes()).hexdigest() != digest:
            raise ValueError('Unexpected source: ' + name)
        if file.suffix == '.zip':
            with zipfile.ZipFile(file) as z:
                for item in z.namelist():
                    k = Path(item).stem
                    if item.endswith('.ogg') and k in keep:
                        tracks[k] = decode(z.read(item))
            continue
        data = decode(file)
        if name == 'park_ambience_wind.wav':
            # Use only the selected passage, well away from park visitors.
            tracks['park'] = data[42*R:59*R]
        elif name == 'VistulaShort.mp3':
            tracks['river'] = data[118*R:132*R]
        else:
            tracks[file.stem] = data
    if missing := keep.difference(tracks):
        raise ValueError('Missing: ' + str(missing))
    return tracks


def time(length):
    return np.arange(round(length*R))/R


def fade(a, attack=.002, release=.035):
    a = a.copy()
    n = min(round(attack*R), len(a)//2)
    if n:
        a[:n] *= np.sin(np.linspace(0, PI/2, n))**2
    n = min(round(release*R), len(a)//2)
    if n:
        a[-n:] *= np.cos(np.linspace(0, PI/2, n))**2
    return a


def band(a, lo, hi, order=3):
    f = np.fft.rfftfreq(len(a), 1/R)
    curve = 1/np.sqrt((1+(lo/np.maximum(.01, f))**(2*order)) *
                      (1+(f/hi)**(2*order)))
    return np.fft.irfft(np.fft.rfft(a)*curve, len(a))


def rate(a, ratio):
    x = np.arange(len(a))
    return np.interp(np.arange(0, len(a), ratio), x, a)


def level(a, strength=1):
    rms = np.sqrt(np.mean(a*a))
    return a*min(strength*.215/max(.000001, rms), strength/max(.000001, abs(a).max()))


def take(name, at=0, length=1, speed=1, lo=55, hi=12600, edge=.024):
    a = stems[name][round(at*R):round((at+length)*R)].astype(float)
    a = band(rate(fade(a, .0007, edge), speed), lo, hi)
    return level(fade(a, .0007, edge))


def mix(*parts):
    y = np.zeros(max(round(offset*R)+len(a) for offset, a in parts))
    for offset, a in parts:
        k = round(offset*R)
        y[k:k+len(a)] += a
    return y


def noise(t, lo, hi):
    return level(band(rng.normal(size=len(t)), lo, hi))/.215


def loop(a, overlap=.9):
    n = round(R*overlap)
    u = np.linspace(0, PI/2, n)
    return np.r_[a[n:-n], a[-n:]*np.cos(u)+a[:n]*np.sin(u)]


def store(name, signal, hz=24000, bed=False):
    # Each cue is a mono clip. Low bitrates only for bandlimited beds.
    assert name not in bank and np.all(np.isfinite(signal))
    if not bed:
        signal = fade(signal, .0006, .016)
    n = round(len(signal)*hz/R)
    # Periodic resampling after the crossfade keeps the seam continuous.
    spectrum = np.fft.rfft(signal)
    spectrum[0] = 0
    edge = int(n*.44)
    spectrum[edge:n//2+1] *= np.cos(np.linspace(0, PI/2, n//2+1-edge))**2
    y = np.fft.irfft(spectrum[:n//2+1], n)*n/len(signal)
    y = level(y, .91)
    if not bed:
        y[0] = y[-1] = 0
    raw = (128 + np.sign(y)*np.rint(127*np.log1p(96*abs(y))/np.log(97))).astype('u1')
    bank[name] = [hz, base64.b64encode(raw.tobytes()).decode('ascii')]


def footsteps():
    # Heel, toe and surface grit stay together on each recorded step. Vary the
    # accompanying cloth and gear separately in the runtime.
    contacts = [.346, 1.005, 1.61, 2.275, 2.853, 3.445, 3.988, 4.548]
    for i, pos in enumerate(contacts):
        dirt = take('full steps stereo', pos, .318, .946, 81, 10500, .062)
        sole = take('footstep0'+str([3, 4, 6, 0, 1][i % 5]), .059, .19, .79, 62, 390)
        toe = take('moving leaves stereo', [.115, .43, .78, .93][i % 4], .201, .73, 375, 5160, .066)
        store('earth'+str(i), mix((0, dirt), (.019, .397*sole), (.055, .194*toe)))
        if i >= 4:
            continue
        shoe = take('0%d-footstep' % (i+1), 0, .33, [.87, .91, .94, .84][i], 82, 8600)
        contact = take('full steps stereo', contacts[[0, 3, 1, 6][i]], .208, 1.13, 132, 3920)
        store('sole'+str(i), mix((0, .50*shoe), (.005, .91*contact), (.016, .57*sole)))
        crackle = take('SnowWalk'+'2'*(i % 2), [0, .018, .081, .058][i], .359,
                       [.89, 1.04, 1.01, .91][i], 270, 5490, .13)
        store('snow'+str(i), mix((0, .87*dirt), (.008, .73*sole), (.017, .456*crackle)))
    for i, (k, offset, length) in enumerate([('cloth2', .047, .3), ('cloth3', .003, .335),
                                            ('handleSmallLeather', .013, .21), ('cloth4', .002, .28)]):
        store('fold'+str(i), take(k, offset, length, .94, 214, 8930, .058))
    store('zip', take('zipper-1', .008, .548, 1.44, 220, 9850, .074))
    store('unzip', take('zipper-1', .224, .513, 1.29, 230, 7300, .049)[::-1])
    store('paper', take('bookFlip1', .01, .294, .8, 202, 8800))
    store('brush', take('moving leaves stereo', .37, .73, .8, 130, 3760, .184))
    store('grip', take('handleSmallLeather2', .012, .259, .84, 89, 6800))
    store('shift', take('cloth1', .042, .497, 1.04, 126, 8100))
    store('bag', take('dropLeather', .021, .27, .86, 47, 4300))
    store('snap', take('metalLatch', .036, .137, .86, 232, 11200))
    store('catch', take('metalClick', .084, .258, .8, 155, 9740))
    store('tick', take('metalClick', .243, .106, .8, 235, 7400))
    store('button', take('beltHandle2', .069, .084, .77, 360, 4800))
    store('links', take('beltHandle1', .022, .246, .9, 310, 9480))
    store('metal', take('clothBelt2', .095, .365, .75, 290, 10000))
    store('seal', take('doorClose_1', .047, .36, 1.18, 78, 9980))
    store('thud', take('impactPunch_heavy_000', 0, .26, .71, 55, 1830))
    store('box', take('bookPlace1', 0, .315, .89, 76, 6220))
    store('clank', take('impactPlate_heavy_002', 0, .42, .62, 98, 5700))


def effects():
    # Fictional action accents, written here without third-party combat samples.
    # Keep the bright transients short. The location supplies its own reflections.
    for j in range(4):
        t = time(.307)
        strike = (noise(t, 2100, 11500)*np.exp(-t*170)*.34 +
                  noise(t, 320, 4000)*np.exp(-t*69)*.65 +
                  noise(t, 103, 991)*np.exp(-t*33)*.49)
        mid = take('impactPlate_heavy_000', 0, .148, .72+j*.03, 93, 3140)
        low = (noise(t, 59, 148)*.35+np.sin(t*(513+j*16)+1.4)*.4)*np.exp(-t*22)
        body = mix((0, strike*1.48), (.0021, low*1.34), (.005, .22*mid),
                   (.049, take('metalLatch', .036, .106, .89, 700, 7100)*.137))
        # A different open-air reflection on each take, from fireworks.
        key, cut = [('bang_02', .029), ('bang_05', .058), ('bang_06', .022), ('bang_07', .022)][j]
        field = take(key, cut, .518, 1.03, 95, 10900, .167)
        dry = mix((0, .361*body), (.001, .93*field))
        store('burst'+str(j), np.tanh(dry*1.351), 32000)
    t = time(1.33)
    scatter = noise(t, 110, 1336)*np.exp(-t*5.4)*.67 + noise(t, 61, 362)*np.exp(-t*4.2)
    for shift, length, slope in [(.061, .36, 17), (.114, .27, 21), (.197, .4, 18), (.38, .4, 15)]:
        s = time(length)
        k = round(shift*R)
        scatter[k:k+len(s)] += fade(noise(s, 187, 2620), .003)*np.exp(-s*slope)*.66
    store('trail', fade(scatter, .016, .17), 16000)
    t = time(.98)
    hit = take('impactSoft_heavy_002', 0, .34, .62, 41, 350)
    boom = noise(t, 39, 156)*np.exp(-t*4.6)+.58*noise(t, 279, 2090)*np.exp(-t*12)
    store('roll', np.tanh(mix((0, fade(boom, .002)), (.007, hit))), 16000)
    t = time(.256)
    slow = fade(noise(t, 56, 104)*np.exp(-t*14), .021)
    store('heart', slow, 12000)
    t = time(.42)
    store('air', fade(noise(t, 201, 1144)+noise(t, 61, 169)*.47, .103, .26), 12000)
    t = time(.63)
    engine = (noise(t, 33, 181)+.42*noise(t, 142, 840))*(.85+.29*np.sin(2*PI*t*22))
    engine += .18*np.sin(t*2*PI*111)+.26*np.sin(t*2*PI*73)
    store('motor', fade(engine, .196, .288), 12000)
    t = time(1.78)
    horn = sum(k*np.sin(t*2*PI*f + .15*np.sin(t*22))
               for k, f in [(1, 139), (.42, 208), (.22, 278.7), (.13, 417.3), (.05, 559)])
    store('horn', fade(horn+.084*noise(t, 170, 1171), .186, .91), 12000)
    # A short felted note for the existing six-note memories and results.
    t = time(1.62)
    piano = sum(a*np.sin(2*PI*f*t)*np.exp(-k*t) for f, a, k in
                [(330, .74, 3.6), (330.69, .49, 3.93), (660.91, .54, 6.5),
                 (993.02, .087, 7.2), (1327.5, .147, 11.6), (2316.55, .066, 19)])
    piano += noise(t, 200, 2409)*np.exp(-t*61)*.249
    store('key', fade(piano, .008, .21), 16000)
    t = time(.47)
    store('radio', fade((noise(t, 478, 4150)*.27+noise(t, 194, 1460)*.51) *
                        (.22+.58*np.cos(PI*7*t)**6)*np.exp(-t*3), .013, .164), 16000)


def atmosphere():
    # Staggered periods and phase offsets avoid a regularly pulsing stereo image.
    p = stems['park'].astype(float)
    store('canopy', loop(band(p, 98, 1830, 5), 1.3), 12000, True)
    store('tidal', loop(band(stems['river'].astype(float), 79, 3470), 1.71), 14000, True)
    t = time(12.6)
    gust = (.58+.09*np.sin(1.33*t)+.21*np.sin(.71*t)+.15*np.sin(2.1*t))**1.2
    winter = gust*(.6*noise(t, 49, 361)+.35*noise(t, 725, 1250)+.15*noise(t, 1310, 3900))
    winter += .47*noise(t, 156, 774) + .21*noise(t, 308, 324)*gust
    store('drift', loop(winter, 1.7), 12000, True)
    for k in range(2):
        store('gull'+str(k), take('Seagull Ambient '+str(k+2), 0, 1.5, 1, 620, 5760, .21), 18000)
    # Separate the scattered calls from the wind so the player will not
    # hear the same birds at the same place on every loop.
    win = np.hanning(1536)
    frames = np.lib.stride_tricks.sliding_window_view(p, len(win))[::384]
    fft = np.fft.rfft(frames*win)
    amp = np.abs(fft)
    floor = np.median(amp, axis=0)
    clean = np.zeros_like(p)
    gain = np.clip((amp/(floor*3+.00001)-.77)*.6, .018, 1)
    for i, block in enumerate(np.fft.irfft(fft*gain)):
        clean[384*i:384*i+len(win)] += win*block
    clean = band(clean, 2120, 8260, 5)
    for i, (at, length) in enumerate([(3.01, 1.23), (6.55, .92), (9.57, 1.04), (12.35, 1.83)]):
        a = clean[round(at*R):round((at+length)*R)]
        store('wren'+str(i), fade(a, .11, .18), 20000)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('inputs', type=Path, help='Source directory or the exported .npz')
    ap.add_argument('output', type=Path, help='Destination JS fragment')
    ap.add_argument('--save', type=Path, help='Cache only the selected source material')
    args = ap.parse_args()
    stems = inputs(args.inputs)
    if args.save:
        np.savez_compressed(args.save, **stems)
    bank = {}
    footsteps()
    effects()
    atmosphere()
    packed = 'const fieldBank={\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v, separators=(',', ':'))
                                             for k, v in bank.items())+'\n};'
    args.output.write_bytes(packed.encode('ascii'))
    print(len(bank), 'clips,', len(packed), 'bytes inline')
