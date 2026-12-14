const assert=require('node:assert/strict');
module.exports=async({p,ev,wait,click,key})=>{
let result=await ev(()=>{
 let pass=[],check=(cond,txt)=>{if(!cond)throw Error(txt+' FAILED, state='+state+' time='+raid?.time);pass.push(txt)};
 let tick=(n,dt=1/60)=>{for(let t=0;t<n-.0001;t+=dt)simulation(Math.min(dt,n-t))};
 let btn=processButton,spawn=(loan=false)=>{deploy(loan);for(let b of raid.bots)b.stun=9999;return raid};
 let warp=(x,z,angle=0)=>{Object.assign(raid.p,{x,z,ex:x,ez:z,yaw:angle,vx:0,vz:0});tick(.04)};
 let p=profile;
 check(checkSave(p),'profile accepted');let base=structuredClone(p);
 btn('nav:shop');btn('buy:drift');check(p.stash.drift===1&&p.cash===4800,'buy one');btn('sell:drift');check(!p.stash.drift&&p.cash===6835,'sell one');
 btn('nav:box');btn('plate:foot');check(p.wear.foot&&p.armor.foot===30&&p.cash===6385,'plate bought');btn('wear:foot');btn('insure');
 let r=spawn();check(p.cash===5813&&p.stash.pulse===1&&p.armor.foot===30&&!p.armor.front1&&p.pending.insured==='pulse','debit armor and insurance');
 check(r.bots.length===6&&r.bots.some(b=>b.boss)&&!document.pointerLockElement,'patrol');
 let before=r.time;openOverlay('map');tick(3);check(r.time===before,'pause clock');closePanel();
 // The bonus item in the first case can itself be a medal or a gold bar.
 const firstMedals=r.loot[0].bag.medal,firstGold=r.loot[0].bag.gold||0;
 check(firstMedals>=1&&!p.stash.medal&&!p.stash.gold,'initial valuables');
 warp(.1,65.25);interact();tick(1.2);check(overlay==='bag'&&r.opened===1,'searched box');btn('takeAll');
 check(r.bag.medal===firstMedals&&(r.bag.gold||0)===firstGold,'case contents');
 btn('seal:medal');check(r.safe.medal===1&&(r.bag.medal||0)===firstMedals-1,'seal one');btn('seal:wire');check(!r.safe.wire&&r.bag.wire===1,'safe cap');closePanel();
 warp(74,3);tick(2.5);check(Lab.ext>3&&Lab.ext<5,'countdown');keys.add('KeyS');tick(2.5);keys.clear();check(!Lab.ext&&r.p.z>6.1&&state==='play','walk out cancels');
 warp(-74,37);tick(.7);check(!Lab.ext&&r.locked,'west locked');
 warp(-6.3,-6.2);interact();tick(3.3);check(r.signal,'relay');warp(-74,37);tick(4.2);check(r.win&&r.done&&p.stash.medal===firstMedals&&(p.stash.gold||0)===firstGold&&p.task===1&&p.stats.raids===1&&p.stats.wins===1,'west unlock + delivery');
 let snap=JSON.stringify(p);settle(true,'dup');check(JSON.stringify(p)===snap,'idempotent settle');toBase();
 r=spawn();let armorHp=Lab.A.front1.hp;
 Lab.hit(1,'front',15,9);check(Lab.A.front1.hp<armorHp&&Lab.A.back1.hp===80,'independent armor');
 Lab.S.p[5].f=1;tick(.1);check(!Lab.walk()&&Lab.limp(),'limping');medicine('splint');tick(5.4);check(Lab.walk()&&!Lab.S.p[5].f&&!r.bag.splint,'splint consumed');
 let limb=Lab.S.p[3];limb.w.push({id:314,kind:'heavy',age:0,bleeding:true,clean:false,swollen:false,rolled:false});let hp=Lab.S.hp;
 tick(1);check(Lab.S.hp<hp&&Lab.woundLoss()>140,'bleed active');medicine('quick',true);tick(6.25);check(!Lab.woundLoss()&&!r.bag.cat,'treated one heavy wound');medicine('quick',true);tick(4.2);check(!r.bag.aid&&Lab.S.hp>97,'recovery');
 Lab.S.hp=36;warp(15.7,26.6);interact();tick(3);check(!!Lab.med&&Lab.S.hp>41,'station');cancelAction();check(!Lab.med,'cancel med');
 warp(2,-53);interact();check(!r.use,'vault locked');warp(-37,-21.5);interact();tick(1.2);check(overlay==='bag'&&lootPanel.bag.key,'key location');btn('take:key');closePanel();warp(2,-53);interact();tick(2.55);check(overlay==='bag'&&r.vault&&!r.bag.key,'vault unlocked');btn('take:gold');btn('seal:gold');check(r.safe.gold===1&&!r.bag.gold,'sealed vault gold');closePanel();
 warp(0,-33.9);interact();tick(1.4);check(gates[0].open&&gates[0].o.y>3&&!solid(0,-35.5),'gate open');let c=profile.stash.pulse;
 Lab.S.hp=0;tick(.2);check(state==='result'&&!r.win&&profile.stash.gold===firstGold+1&&profile.stash.pulse===c+1&&!p.armor.front1,'death insurance');toBase();
 let loanStart=JSON.stringify(profile.stash);r=spawn(true);check(!r.primary&&r.slot==='side'&&Object.keys(r.armor).length===0,'loan ready');
 r.left=.1;tick(.2);check(state==='result'&&!r.win&&JSON.stringify(p.stash)===loanStart,'timeout loan no loss');toBase();
 p.diff=2;r=spawn();check(r.bots.length===16&&r.left===600,'storm mode');
 let b=r.bots[0];warp(0,70);Object.assign(b,{x:0,z:61});Object.assign(r.p,{pitch:-.04,yaw:0});pointer.fire=true;tick(.78);pointer.fire=false;tick(.18);
 check(b.dead&&r.kills===1&&r.loot.some(o=>o.kind==='body'),'pulse hit + drops');
 let num=r.mag.pulse+r.reserve.pulse;reload();tick(2.5);check(r.mag.pulse===30&&r.reserve.pulse+r.mag.pulse===num,'reload conserved');
 changeSlot('side');tick(.46);fire(true);check(r.mag.side===11,'secondary');tick(.27);changeSlot('pulse');tick(.6);pulse();check(!r.bag.emp,'emp consumed');
 warp(-2,58.2);jump();tick(1.5);console.log('barrier at z=57, near/far faces ±0.375',r.p.z,r.p.traverse);check(r.p.z+.32<=57-.375&&!solid(r.p.x,r.p.z),'vault traversal');
 let b2=r.bots[1];warp(-26,42);Object.assign(b2,{x:-26,z:37,stun:0,dir:Math.PI,alert:7.5,next:0,confirmed:true,observe:0});tick(.4);
 check(!b2.see,'wall blocks vision');let shots=r.hits;fire(true);check(r.hits===shots,'wall blocks damage');
 warp(-29,38);Object.assign(b2,{x:-29,z:34,stun:0,dir:Math.PI,alert:7.5,next:0,confirmed:true,observe:0});tick(2);
 check(Lab.S.hp<100||Lab.S.dead,'AI attack');
 if(state!=='result')settle(false,'end');toBase();
 p.stash.wire=3;p.cash=5000;btn('project:pack');check(p.level.pack===1&&p.stash.wire===1&&p.cash===3200&&maxSlots()===15,'upgrade');
 check(checkSave(p)&&JSON.parse(localStorage.getItem(SAVE)).level.pack===1,'save');check(!checkSave({...p,cash:-1})&&!checkSave({...p,stash:{bad:1}}),'reject corrupt import');
 return pass
});console.log(result);
let before=await ev(()=>JSON.parse(JSON.stringify(profile)));await p.reload();await wait(350);
assert.deepEqual(await ev(()=>JSON.parse(JSON.stringify(profile))),before);console.log('PASS storage reload');
await ev(()=>{deploy(true);raid.bag.medal=1;exchange('medal',raid.bag,raid.safe)});await p.reload({waitUntil:'load'});await wait(380);
let after=await ev(()=>[profile.pending,profile.stash.medal,profile.stats.raids]);console.log('recover',after);assert.deepEqual(after,[null,before.stash.medal+1,before.stats.raids+1]);await p.reload();await wait(350);assert.deepEqual(await ev(()=>[profile.pending,profile.stash.medal,profile.stats.raids]),after);console.log('PASS exactly once interrupted raid')
}
