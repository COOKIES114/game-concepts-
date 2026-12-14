const assert=require('node:assert/strict');
module.exports=async({p,ev})=>{
 const report=await ev(()=>{
  const ok=(v,l)=>{if(!v)throw Error('instrument: '+l)};
  const tick=t=>{for(let j=0;j<Math.round(t*60);j++)simulation(1/60)};
  const initial=profile.cash;
  ok(!checkSave({...profile,instrument:'other'}),'import');
  processButton('trackEcho');ok(profile.trackEcho,'tracking');
  const out=[];
  for(const id of ['sweep','beacon','shield']){
   processButton('instrument:'+id);const prior=localStorage.getItem(SAVE);
   ok(profile.instrument===id,'equipped');deploy(false,true);
   const r=raid,t=r.tool,[unit,relay,guard,healer,far,chief]=r.bots;
   ok(directionalTarget(r)===r.echo.node&&t.id===id,'deploy');
   ok([unit,relay,guard,healer,far,chief].map(u=>u.role).join(' ')==='patrol relay guard healer patrol chief','roles');
   for(const b of r.bots)b.stun=200;
   const place=(o,x,z)=>Object.assign(o,{x,z,hp:o.max,stun:0,alert:0,assist:0});
   place(unit,1,70);place(relay,2.5,70);place(healer,3.5,70);
   unit.hp-=40;supportPatrol(healer,r,.01);ok(unit.hp===unit.max-22,'healer');
   supportPatrol(healer,r,.01);ok(unit.hp===unit.max-22,'repair delay');
   relay.see=true;supportPatrol(relay,r,.01);ok(unit.alert>0&&far.alert===0,'relay');
   hitBot(guard,30);ok(guard.barrier===5&&guard.hp===guard.max,'barrier');
   hitBot(guard,10);ok(guard.hp===guard.max-5&&!guard.bands.visible,'barrier gone');
   const box=r.loot[0];box.bag.gold=1;
   control('KeyY');const timer=t.ready;
   ok(timer===cooldown(id)&&t.until>0,'activate');
   openOverlay('map');simulation(30);ok(r.time===0,'pause');resumeGame();
   if(id==='sweep'){
    ok(t.machines.includes(unit)&&!t.machines.includes(far),'scan radius');
    ok(t.scanned.includes(box),'loot scan')
   }else if(id==='shield'){
    for(let i=0;i<3;i++)hurt(unit);
    ok(Lab.S.hp===100&&t.hits===0,'hit cap');
    ok(!absorbHit(r),'cannot absorb a fourth hit');
   }else{
    ok(t.prop.visible,'hologram');unit.see=true;unit.charge=.32;
    supportPatrol(unit,r,.02);ok(unit.target===t.point&&!unit.see&&!unit.charge,'decoy');
    place(chief,-1,70);chief.see=true;supportPatrol(chief,r,.02);ok(chief.see&&!chief.lured,'chief immune')
   }
   for(const b of r.bots)b.stun=200;
   tick(10);control('KeyY');ok(t.ready===timer&&!t.prop?.visible,'reload delay');
   tick(timer-9.88);control('KeyY');ok(t.ready>timer&&t.until>r.time,'next activation');
   if(id==='shield'){
    // A real unshielded hit can incapacitate the character before 45 s.
    // Exercise it after checking recharge for a conscious character.
    ok(t.hits===3,'charged again');
    for(let i=0;i<3;i++)hurt(unit);
    ok(Lab.S.hp===100&&!t.hits,'second hit cap');
    hurt(unit);ok(Lab.S.hp<100,'shield expired')
   }
   out.push([id,timer]);toBase();ok(localStorage.getItem(SAVE)===prior,'practice save')
  }
  // A terminal raid must ignore input even if the tool was available.
  deploy(false,true);
  const ended=raid;
  Lab.S.hp=0;Lab.tick(.01,[],false);tick(.12);
  ok(ended.ended&&state==='result','practice loss');
  control('KeyY');ok(ended.tool.ready===0,'no tool after loss');toBase();
  profile.library={ridge:1,bay:2,polar:3,flights:0};
  ok(cooldown('sweep')===30&&cooldown('shield')===41&&cooldown('beacon')===32,'unlock');
  processButton('library');ok(overlay==='library','gallery');
  processButton('listen:polar-2');processButton('trackRegion:polar');
  ok(!overlay&&profile.district==='polar'&&profile.cash===initial,'track');
  return out
 });
 assert.deepEqual(report,[['sweep',32],['beacon',38],['shield',45]]);
 await p.reload();
 assert.deepEqual(await ev(()=>[equipped(),districtId,profile.trackEcho,totalEcho()]),['shield','polar',true,6]);
 console.log('PASS field instruments, unit roles and home actions',report);
}
