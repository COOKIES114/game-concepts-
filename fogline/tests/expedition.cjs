// Isolate the save, freeze patrols, fast-forward the normal game clock and
// visit the live cabinets. No debug API is exposed by the shipped game.
const assert=require('node:assert/strict');
module.exports=async({ev,p})=>{
 const end=await ev(()=>{
  const test=(a,b)=>{if(!a)throw Error(districtId+' '+b)};
  const tick=t=>{for(let i=0;i<Math.round(t*60)&&state==='play';i++)simulation(1/60)};
  const near=(o,x=0,z=0)=>{
   Object.assign(raid.p,{x:o.x+x,z:o.z+z,ex:o.x+x,ez:o.z+z,yaw:Math.atan2(-x,z),vx:0,vz:0});tick(.05)
  };
  const fake=()=>structuredClone(profile);
  test(checkSave(fake()),'fresh');
  for(const patch of [{library:{ridge:-1,bay:1,polar:2,flights:0}},{library:{ridge:0,bay:0,polar:0,flights:1}},{trackEcho:1},{stash:{tape:1}},{pending:{safe:{tape:1},insured:''}}]){
   test(!checkSave(Object.assign(fake(),patch)),'rejected malformed save')
  }
  const results=[];
  for(const district of ['ridge','bay','polar']){
   processButton('district:'+district);
   const routes=['practice','death','timeout','sky','missed','walk','repeat'];
   for(const routeName of routes){
    const practice=routeName==='practice',before=localStorage.getItem(SAVE),funds=profile.cash;
    deploy(true,practice);
    const r=raid,e=r.echo,n=e.node,pad=siteArt.recovery.pad;
    for(const b of r.bots)b.stun=100;
    test(profile.library?.[district]%3===e.index||!profile.library,'rotation');
    test(!exitActive(pad,r)&&!exitActive(pad,null),'reserved');
    near(pad);interact();test(e.due===null&&!Lab.ext,'no early flight');
    openOverlay('map');processButton('target:recorder');
    test(r.tag===n&&route({x:0,z:70},n).length,'trace');
    near(n,0,1.6);test(nearest()===n&&!solid(r.p.x,r.p.z),'near '+e.index);
    interact();tick(.5);interact();tick(1.2);test(e.phase==='idle','cancel');
    interact();tick(2);test(e.phase==='busy','activate');
    near(pad);const progress=e.progress;tick(2);test(progress===e.progress,'out of range');
    near(n,0,1.6);openOverlay('pause');const time=r.time;simulation(10);test(r.time===time,'paused');
    resumeGame();tick(12.2);test(e.phase==='ready'&&!r.bag.tape,'decoded');
    interact();test(lootPanel===n&&state!=='play','loot');
    const bag=r.bag;r.bag={gold:200};processButton('take:tape');
    test(!r.bag.tape&&n.bag.tape,'reject overflow');r.bag=bag;
    processButton('takeAll');test(r.bag.tape===1&&!n.bag.tape&&r.tag===pad,'cargo');
    processButton('seal:tape');processButton('drop:tape');test(r.bag.tape===1&&!r.safe.tape,'bound');
    resumeGame();near(pad);interact();test(flightStage(r)==='coming','confirm');
    const due=e.due;interact();tick(10);test(e.due===due&&!Lab.ext,'no duplicate');
    animateDistrict(r.time);test(siteArt.recovery.craft.g.visible,'arrival visible');
    tick(4.3);test(Lab.ext&&flightStage(r)==='boarding','landing');
    near(pad,4);test(!Lab.ext,'step off');
    if(routeName==='death'){settle(false,'失败')}
    else if(routeName==='timeout'){r.left=.1;tick(.25)}
    else if(routeName==='missed'){
     tick(35.65);near(pad);test(Lab.ext>0,'late arrival');
     tick(2.1);test(!r.ended&&flightStage(r)==='gone'&&!Lab.ext,'no last second win');
     interact();test(e.due===due,'no second plane');near(exits[1]);tick(7.4)
    }else if(routeName==='walk'){near(exits[0]);tick(7.3)}
    else{near(pad);tick(3.25)}
    const loss=['timeout','death'].includes(routeName);
    const expected=loss||practice?0:routeName==='repeat'?1350:routeName==='sky'?2100:1200;
    test(r.ended&&r.win===!loss,'end '+routeName);
    test(r.archiveReward===expected,'reward '+r.archiveReward+' vs '+expected);
    test(checkSave(profile)&&!profile.stash.tape,'valid save');
    const saved=localStorage.getItem(SAVE);settle(true,'repeat');test(saved===localStorage.getItem(SAVE),'once');
    if(practice)test(saved===before,'practice untouched');
    test(profile.cash===funds+r.reward+r.payout+expected,'payout');
    results.push(expected);toBase()
   }
  }
  test(totalEcho()===9,'all unlocked');
  return [profile.library,results,profile.cash]
 });
 assert.deepEqual(end[0],{ridge:4,bay:4,polar:4,flights:6});assert.equal(end[1].length,21);
 await p.reload();
 assert.deepEqual(await ev(()=>[profile.library,totalEcho(),profile.cash,profile.pending]),[end[0],9,end[2],null]);
 console.log('PASS nine records, 21 routes, late departure, reload',end)
}
