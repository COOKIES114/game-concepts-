// Assisted spatial checks. Use the live map builder, clearances, field-of-view
// checks and navigation graph. Move opponents out of the test, never user data.
const assert=require('node:assert/strict');
module.exports=async({ev})=>{
 const data=await ev(()=>{
  const out=[];
  const check=(v,k)=>{if(!v)throw Error(k)};
  for(const id of ['ridge','bay','polar','ridge','bay','polar']){
   switchDistrict(id);deploy(false,true);
   const r=raid,spawn={x:r.p.x,z:r.p.z},miss=[],overlap=[];
   check(!solid(spawn.x,spawn.z),'spawn');
   const seen=new Set();
   for(const b of r.bots){
    check(!solid(b.x,b.z,.43,0,1.8),'bot '+b.x+','+b.z);
    check(route(spawn,b).length>0,'bot nav');seen.add([b.x,b.z].join('/'))
   }
   for(const o of [...r.loot,...devices,r.echo.node]){
    let approach=false;
    if(o.station!==undefined)r.dispatch.step=o.station;
    for(const z of [1.5,0,-1.5,1,-1,2,-2])for(const x of [0,1.5,-1.5,1,-1,2,-2]){
     const p={x:o.x+x,z:o.z+z};
     if(approach||solid(p.x,p.z,.33,0,1.8))continue;
     Object.assign(r.p,p,{ex:p.x,ez:p.z,yaw:Math.atan2(-x,z),eye:1.65});
     if(nearest()===o&&route(spawn,p).length)approach=true
    }
    if(!approach)miss.push([o.n,o.x,o.z]);
    if(!o.wall||!walls.includes(o.wall))overlap.push('missing wall '+o.n);
    const blocks=walls.filter(w=>w!==o.wall&&w.y<1.55&&w.y+w.h>.22&&o.x>w.x0-.67&&o.x<w.x1+.67&&o.z>w.z0-.42&&o.z<w.z1+.42);
    if(blocks.length)overlap.push([o.x,o.z,blocks.map(q=>q.tag+':'+q.x+'/'+q.z)])
   }
   check(['north','east','west','service','sky'].every(k=>exits.some(e=>e.id===k)),'all exits');
   for(const o of exits){
    if(solid(o.x,o.z)||route(spawn,o).length===0)miss.push(o.id)
   }
   out.push({id,actors:seen.size,items:r.loot.length,points:devices.length,exits:exits.length,miss,overlap,walls:walls.length,badDrops:!!solid(r.drop.x,r.drop.z,2)});
   toBase()
  }
  return out
 });
 console.log(JSON.stringify(data.slice(0,3)));
 for(let i=0;i<3;i++)assert.deepEqual(data[i],data[i+3]);
 for(const m of data){assert.deepEqual(m.miss,[]);assert.deepEqual(m.overlap,[]);assert.equal(m.actors,6);assert.ok(!m.badDrops);assert.equal(m.exits,5)}
}
