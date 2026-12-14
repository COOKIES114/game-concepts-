// Accelerated tests. Place the player at searchable positions, freeze patrols,
// then run the actual interact, service, withdrawal and save code.
const assert=require('node:assert/strict');
module.exports=async({p,ev})=>{
 const data=await ev(()=>{
  const ok=(pass,msg)=>{if(!pass)throw Error(districtId+': '+msg)};
  const tick=t=>{for(let j=0;j<Math.round(t*60)&&state==='play';j++)simulation(1/60)};
  const near=(o,d=0)=>{Object.assign(raid.p,{x:o.x,z:o.z+d,ex:o.x,ez:o.z+d,yaw:0,vx:0,vz:0});tick(.05)};
  const meet=(step)=>{
   const o=devices.find(v=>v.station===step);
   near(o,1.6);ok(nearest()===o,'desk '+step);interact();tick(1.67);ok(raid.dispatch.step===step+1,'dispatch '+step)
  };
  const completed=[];
  ok(checkSave(freshSave()),'legacy save');
  const initialCash=profile.cash;processButton('nav:box');processButton('remember:0');processButton('empty');
  ok(tally(profile.plan)===0,'empty');processButton('remember:1');processButton('recall:0');
  ok(profile.plan.band===2&&profile.cash===initialCash,'reapply');ok(checkSave(profile),'plans valid');
  let invalid=structuredClone(profile);invalid.kits[0].plan.gold=8;ok(!checkSave(invalid),'invalid plan');
  invalid=structuredClone(profile);invalid.district='bogus';ok(!checkSave(invalid),'invalid district');
  for(const id of ['ridge','bay','polar']){
   processButton('district:'+id);
   for(const route of ['practice','ride','late','abandon']){
    const cash=profile.cash,prior=localStorage.getItem(SAVE);deploy(true,route==='practice');
    const r=raid;for(const b of r.bots)b.stun=200;
    const service=exits.find(e=>e.id==='service'),A=dispatchGoal(r);
    near(service);tick(.3);ok(!Lab.ext&&r.locked==='service','locked');
    near(devices.find(o=>o.station===1),1.5);ok(nearest()?.id!=='desk1','out of order');
    near(A,1.5);interact();tick(.43);interact();tick(1.6);ok(r.dispatch.step===0,'interrupted registration');
    meet(0);ok(directionalTarget(r).id==='desk1','B route');meet(1);ok(serviceAt(r)==='coming'&&directionalTarget(r)===service,'service route');
    const due=r.dispatch.due;openOverlay('pause');const paused=r.time;simulation(10);
    ok(r.time===paused,'pause');resumeGame();near(service);tick(2);ok(!Lab.ext,'no early board');
    tick(22.3);ok(serviceAt(r)==='boarding'&&Lab.ext>0,'arrival');
    animateDistrict(r.time);ok(siteArt.vehicle.visible&&siteArt.vehicle.position.x===service.x,'at platform');
    tick(.63);animateDistrict(r.time);ok(siteArt.ramp.visible&&siteArt.ramp.scale.z===1,'boarding access');
    near({x:service.x+5,z:service.z-2});ok(!Lab.ext,'step off');
    if(route==='abandon'){settle(false,'失败测试');ok(profile.cash===cash&&r.bonus===0,'failure')}
    else if(route==='late'){
     tick(56);near(service);tick(1);ok(Lab.ext,'boarding countdown');tick(3.3);
     animateDistrict(r.time);ok(!siteArt.ramp.visible&&!Lab.ext&&!r.ended,'departure interrupts boarding');
     ok(serviceAt(r)==='gone'&&directionalTarget(r)!==service,'last departure');
     near(service);ok(!Lab.ext,'gone');near(exits[1]);tick(7.3);
     ok(r.bonus===1200&&r.win&&profile.cash===cash+r.payout+1200,'alternative')
    }else{
     near(service);tick(4.3);
     ok(r.win&&r.exit===service&&r.ended,'ride');ok(r.bonus===(route==='practice'?0:2100),'correct bonus');
     if(route==='practice')ok(localStorage.getItem(SAVE)===prior,'practice writes');
     else ok(profile.cash===cash+r.payout+2100,'ride cash')
    }
    ok(r.ended&&state==='result','result');const old=JSON.stringify(profile);settle(true,'repeat');ok(old===JSON.stringify(profile),'idempotence');
    completed.push([id,route,r.bonus]);toBase();
   }
  }
  const before=localStorage.getItem(SAVE);
  deploy(false,true);let r=raid;
  const testBox={bag:{bolt:1,chip:1,gold:1,data:1}};
  for(let b of r.bots)b.stun=60;
  openOverlay('bag',testBox);processButton('takeBest');ok(r.bag.gold&&r.bag.data,'valuables');
  processButton('protectNext');ok(r.safe.gold===1&&!r.bag.gold,'highest value');
  processButton('protectNext');ok(r.safe.gold===1&&tally(r.safe)===1,'protection cap');
  toBase();ok(localStorage.getItem(SAVE)===before,'no practice inventory write');
  return {completed,trips:profile.trips,ok:canSave&&checkSave(profile),cash:profile.cash}
 });
 assert.equal(data.ok,true);assert.deepEqual(data.trips,{ridge:2,bay:2,polar:2,rides:3});
 console.log('PASS',data);
 await p.reload();
 assert.deepEqual(await ev(()=>[profile.district,districtId,profile.trips,profile.cash,profile.pending,profile.kits[0].plan.band]),['polar','polar',data.trips,data.cash,null,2]);
 console.log('PASS persisted district, trips, preset and payout')
}
