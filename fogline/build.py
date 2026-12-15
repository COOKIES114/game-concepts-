"""Offline release builder. Python 3.9+, no external dependencies."""
from pathlib import Path
import base64, hashlib, sys
sys.dont_write_bytecode = True
from ridge_source import performer
from audio.publish import shared
root = Path(__file__).resolve().parent
def src(path):
    return (root / path).read_text(encoding="utf-8")
original = (root / "original/index.html").read_bytes()
assert hashlib.sha1(b"blob " + str(len(original)).encode() + b"\0" + original).hexdigest() == "5ae1729ecc0487d1c2192d8f12bf16b038a78752", "Unexpected framework version"
current = (root / "original/current.html").read_bytes()
assert hashlib.sha1(b"blob " + str(len(current)).encode() + b"\0" + current).hexdigest() == "da402d978fb8a015969601296689bc37ff9c4ca5", "Unexpected gym version"
lab = original.decode("utf-8")
runtime = lab[lab.index("'use strict';const $="):lab.index("let last=performance.now();function frame(now)")]
assert runtime.endswith("switchPage('movement');")
runtime = runtime.replace("if(typeof window!=='undefined'){window.addEventListener", "if(false){window.addEventListener")
def js(s):
    return s.replace('</script', '<\\/script')
training = (root.parent/'index.html').read_text(encoding='utf-8')
avatar = performer(training, src('performer.js'))
sources = ('model','world','freight','performer','character','atelier','portrait','districts','aurora','transit','expedition','instruments','air','sound','play','field','atlas','interface','bridge','main')
app = '\n'.join(avatar if file == 'performer' else src(file+'.js') for file in sources)
assert app.count('/*FIELD_AUDIO*/') == 1
app = app.replace('/*FIELD_AUDIO*/',shared(training))
release = src('shell.html').replace('/*STYLE*/',src('style.css')+'\n'+src('field.css')+'\n'+src('summit.css')+'\n'+src('portrait.css')).replace('/*LICENSE*/',src('vendor/LICENSE')).replace('/*THREE*/',js(src('vendor/three.min.js'))).replace('BASE64_ORIGINAL',base64.b64encode(original).decode('ascii')).replace('BASE64_CURRENT',base64.b64encode(current).decode('ascii')).replace('/*LAB*/',js(runtime+'\n'+src('adapter.js'))).replace('/*CODE*/',js(app))
bundle = len(sys.argv) == 3 and sys.argv[1] == '--bundle'
target = root/'index.html' if bundle or len(sys.argv)==1 else Path(sys.argv[1])
if target.resolve() in [(root / "original" / name).resolve() for name in ('index.html', 'current.html')]:
    raise ValueError("Cannot overwrite a preserved original")
target.write_bytes(release.encode("utf-8"))
print(target, target.stat().st_size)

if bundle:
    # Build a single-file offline edition. The public training page loads only
    # the requested mode, so it never has to download both renderers on entry.
    standalone = Path(sys.argv[2]).resolve()
    if standalone in (target.resolve(), (root.parent/'index.html').resolve()) or root in standalone.parents:
        raise ValueError("Build the combined edition outside the source tree")
    marker = '<!--fogline:offline-->'
    assert training.count(marker)==1
    data = base64.b64encode(target.read_bytes()).decode('ascii')
    standalone.write_bytes(training.replace(marker,'<template id="foglineBundle">'+data+'</template>').encode('utf-8'))
    print(standalone, standalone.stat().st_size)
