module.exports=async({ev})=>{
 console.log(await ev(()=>{
 const result=[];
 for(const id of ['ridge','bay','polar']){
  processButton('district:'+id);
  const w=walls.length,sites=new Set(),spots=supplySites();
  if(spots.length<3)throw Error('insufficient open sites in '+id);
  for(let i=0;i<12;i++){
   profile.diff=i%3;deploy(false,true);let r=raid,d=r.drop;
   if(i<spots.length)[d.x,d.z]=spots[i];
   sites.add(d.x+','+d.z);
   if(r.bots.length!==[6,11,16][i%3]||new Set(r.bots.map(b=>[b.x,b.z].join('/'))).size!==r.bots.length)throw Error('bad patrol spawns '+id);
   for(const b of r.bots)if(solid(b.x,b.z,.32)||!route(r.p,b).length)throw Error('unreachable patrol '+id+' '+b.x+'/'+b.z);
  const at=offset=>{r.time=d.eta+offset;airdrop(r,.05);weather(r.time,r.diff)};
  at(-30);if(carrier.visible||cargo.visible||d.announced)throw Error('early carrier');
  at(-23);if(!carrier.visible||!d.announced)throw Error('announcement');
  at(-7);if(!chute.visible||cargo.position.y<20||cargo.position.y>35)throw Error('wrong altitude');
  at(-3);if(cargo.position.y>15)throw Error('descent');
  at(.1);if(!d.landed||!dropSmoke.visible||!d.box.wall||!r.bots.some(b=>b.target?.x===d.x))throw Error('drop');
  at(14);if(carrier.visible||chute.visible||!cargo.visible)throw Error('flyout');
  if(walls.length!==w+1||r.loot.length!==({ridge:36,bay:40,polar:43})[id])throw Error('duplication');
  if(!route(r.p,d).length)throw Error('no path');
  Object.assign(r.p,{x:d.x,ex:d.x,z:d.z+1.7,ez:d.z+1.7,yaw:0});
  r.bots.forEach(b=>b.stun=2);interact();
  if(r.use?.o.kind!=='drop')throw Error('inaccessible '+JSON.stringify([d.x,d.z]));
  for(let j=0;j<75;j++)simulation(1/60);
  if(overlay!=='bag'||!lootPanel.bag.gold)throw Error('missing cargo');
  processButton('take:gold');closePanel();at(16);
  if(dropSmoke.visible||!r.bag.gold)throw Error('opened');
  toBase();if(walls.length!==w||cargo.visible||dropSmoke.visible)throw Error('cleanup');
  }
  result.push([id,Array.from(sites),walls.length]);
 }
 return result
 }))
}
