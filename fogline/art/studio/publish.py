"""Inline source and exported character data. No access to gameplay or input."""
from pathlib import Path
import base64,os,sys,hashlib
src=Path(__file__).resolve().parent
cache=Path(os.environ.get('STUDIO_CACHE',Path.cwd()/'cache'))
site=Path(os.environ.get('SILVER_SOURCE',src.parents[2]))
def bake():
    raw=(site/'index.html').read_bytes()
    s=raw.decode('utf8')
    def replace(name,x):
        nonlocal s
        begin='// studio:'+name+' / begin'
        end='// studio:'+name+' / end'
        if s.count(begin)!=1 or s.count(end)!=1:raise RuntimeError('Invalid markers: '+name)
        a=s.index(begin)+len(begin);b=s.index(end,a)
        s=s[:a]+'\n'+x.rstrip()+'\n'+s[b:]
    def packed(name):
        return base64.b64encode((cache/(name+'.bin')).read_bytes()).decode('ascii')
    replace('data',"const silverPacked='"+packed('head')+"';\nconst silverInks='"+packed('paint')+"';\nconst silverCloth='"+packed('cloth')+"';\nconst silverCuts="+(cache/'cuts.json').read_text('utf8')+";")
    for fname in ('portrait.js','dress.js','canvas.js','vertex.glsl','fragment.glsl'):
        replace(fname,(src/fname).read_text('utf8'))
    dest=site/'index.html'
    if dest.read_bytes()!=raw:raise RuntimeError('Page changed during bake')
    data=s.encode('utf8')
    if data!=raw:dest.write_bytes(data)
    print('Training HTML',len(data),hashlib.sha256(data).hexdigest())
if __name__=='__main__':bake()
