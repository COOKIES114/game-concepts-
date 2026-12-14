"""Offline release builder. Python 3.9+, no external dependencies."""
from pathlib import Path
import base64, hashlib, sys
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
app = '\n'.join(src(file+'.js') for file in ('model','world','character','air','sound','play','interface','main'))
release = src('shell.html').replace('/*STYLE*/',src('style.css')).replace('/*LICENSE*/',src('vendor/LICENSE')).replace('/*THREE*/',js(src('vendor/three.min.js'))).replace('BASE64_ORIGINAL',base64.b64encode(original).decode('ascii')).replace('BASE64_CURRENT',base64.b64encode(current).decode('ascii')).replace('/*LAB*/',js(runtime+'\n'+src('adapter.js'))).replace('/*CODE*/',js(app))
target = Path(sys.argv[1]) if len(sys.argv)>1 else root/'index.html'
if target.resolve() in [(root / "original" / name).resolve() for name in ('index.html', 'current.html')]:
    raise ValueError("Cannot overwrite a preserved original")
target.write_bytes(release.encode("utf-8"))
print(target, target.stat().st_size)
