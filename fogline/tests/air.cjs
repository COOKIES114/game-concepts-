module.exports=async({ev})=>{
 console.log(await ev(()=>{
 let w=walls.length,sites=new Set(),seen=0,guard=true;
 for(let i=0;i<12;i++){
  profile.diff=i%3;deploy(false,true);let r=raid,d=r.drop;sites.add(d.x+','+d.z);
  const at=offset=>{r.time=d.eta+offset;airdrop(r,.05);weather(r.time,r.diff)};
  at(-30);if(carrier.visible||cargo.visible||d.announced)throw Error('early carrier');
  at(-23);if(!carrier.visible||!d.announced)throw Error('announcement');
  at(-7);if(!chute.visible||cargo.position.y<20||cargo.position.y>35)throw Error('wrong altitude');
  at(-3);if(cargo.position.y>15)throw Error('descent');
  at(.1);if(!d.landed||!dropSmoke.visible||!d.box.wall||!r.bots.some(b=>b.target?.x===d.x))throw Error('drop');
  at(14);if(carrier.visible||chute.visible||!cargo.visible)throw Error('flyout');
  if(walls.length!==w+1||r.loot.length!==36)throw Error('duplication');
  if(!route(r.p,d).length)throw Error('no path');
  Object.assign(r.p,{x:d.x,ex:d.x,z:d.z+1.7,ez:d.z+1.7,yaw:0});
  r.bots.forEach(b=>b.stun=2);interact();
  if(r.use?.o.kind!=='drop')throw Error('inaccessible '+JSON.stringify([d.x,d.z]));
  for(let j=0;j<75;j++)simulation(1/60);
  if(overlay!=='bag'||!lootPanel.bag.gold)throw Error('missing cargo');
  processButton('take:gold');closePanel();at(16);
  if(dropSmoke.visible||!r.bag.gold)throw Error('opened');
  toBase();if(walls.length!==w||cargo.visible||dropSmoke.visible)throw Error('cleanup');
  seen++
 }
 return [seen,Array.from(sites),walls.length]
 }))
}
