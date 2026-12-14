// Export the shared rest pose from the built local game. Only a temporary,
// blank browser context is used. No connection to the user's player data.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),url=require('node:url');
const dest=process.argv[2];
if(!dest||!dest.endsWith('.json'))throw Error('usage: node snapshot.cjs path/to/temp.json');
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--mute-audio']});
 try{
  const p=await browser.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
   for(const name of ['requestPointerLock','requestFullscreen'])
    Object.defineProperty(Element.prototype,name,{value:undefined})
  });
  await p.goto(url.pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  const data=await p.evaluate(()=>{
   Lab.init({},profile.level.pack,1);
   Ridge.dress({skirtOn:false,commsOn:true,headStyle:'silver'});
   Ridge.unladen();
   const v={x:0,z:0,pitch:0,yaw:0,air:0,vy:0,sprinting:false};
   for(let k=0;k<60;k++)Ridge.advance(1/60,v,0,0,[]);
   const {faces,pose}=Ridge.frame(null),rig=Ridge.fit(pose);
   const meta={};
   for(const k of ['hip','chest','neck','head','arms','legs'])meta[k]=rig[k];
   const lookup=new Map(),cuts={};
   for(const [key,pattern] of Ridge.design.relayCuts){
    for(const t of pattern.faces)lookup.set(t.grain,[key,t.indices]);
   }
   const body=[];
   for(const f of faces){
    if(f.proxy||f.silver)continue;
    const match=lookup.get(f.grain),v=f.v;
    const record={id:f.id,region:f.i,finish:f.finish||1,c:f.c,dye:f.dye||undefined};
    if(match){
     const [key,indices]=match;
     const cut=cuts[key]??={points:[],cells:[]};
     for(let i=0;i<v.length;i++)cut.points[indices[i]]=v[i];
     record.key=key;record.ix=cut.cells.length;cut.cells.push(indices)
    }else record.v=v;
    body.push(record)
   }
   for(const [k,v] of Object.entries(cuts)){
    if(v.points.includes(undefined)||v.points.some(q=>!q.every(Number.isFinite)))throw Error(k+' has invalid points');
   }
   const portrait=Ridge.silverData();
   const png=a=>a.toDataURL('image/png').split(',')[1];
   return {source:Ridge.version,pose:meta,body,cuts,anchor:faces.find(f=>f.silver).v,
    head:portrait.count,skin:png(portrait.skins[0]),eyes:png(Ridge.portraitPaint(0,true))}
  });
  if(errors.length)throw Error(errors.join('\n'));
  console.log(data.source,data.head,'head vertices,',data.body.length,'panels',Object.keys(data.cuts));
  fs.writeFileSync(dest,JSON.stringify(data,(k,v)=>typeof v==='number'?Math.round(v*1e7)/1e7:v));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
