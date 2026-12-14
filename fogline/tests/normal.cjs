const assert=require('node:assert/strict');
module.exports=async({p,ev,wait,click,key,dispatch})=>{
let btn=k=>click('[data-a="'+k+'"]'),down=k=>dispatch(k,true),up=k=>dispatch(k,false);
let obs=()=>ev(()=>{let r=raid;if(!r)return {state};return {state,overlay,x:+r.p.x.toFixed(2),z:+r.p.z.toFixed(2),y:+r.p.yaw.toFixed(3),pitch:+r.p.pitch.toFixed(2),hp:Lab.S.hp,time:+r.time.toFixed(2),ext:Lab.ext,exit:r.exit?.id,aim:Lab.ads,alert:r.danger,d:Math.round(dist(r.p,r.goal)),t:r.goal.n,injury:Lab.woundLoss(),k:r.kills,lock:!!document.pointerLockElement}});
await btn('deploy');await wait(520);await down('k');await wait(780);console.log('aim',await obs());await up('k');
await down('w');await wait(1650);await up('w');await key('f');await wait(1500);assert.equal(await ev(()=>overlay),'bag');
await btn('takeAll');await btn('pick:medal');await btn('seal:medal');
assert.equal(await ev(()=>raid.safe.medal),1);await btn('close');await wait(300);
console.log('loot',await obs());await key('m');await wait(240);await btn('target:east');await wait(500);
for(let j=0;j<4;j++){let q=await obs(),d=-q.y;if(Math.abs(d)<.02)break;let k=d>0?'ArrowRight':'ArrowLeft';await down(k);await wait(Math.max(9,Math.abs(d)/1.85*1000-3));await up(k)}
console.log('facing',await obs());
// Only use player key inputs here. Follow the map through open lanes.
let last;
async function go(dir,cond,ms,fast=false){
 if(fast)await down('Control');await down(dir);let t=Date.now(),no=0,prev=null;
 while(Date.now()-t<ms){
 let q=await obs();last=q;
 if(cond(q)||q.state!=='play')break;
 if(prev&&Math.hypot(prev.x-q.x,prev.z-q.z)<.019)no++;else no=0;
 if(no>7){console.log('stuck',q);break}
 if(q.injury>0&&q.hp<70){await up(dir);await key('h');await wait(6400);await down(dir)}
 prev=q;await wait(63)
 }
 await up(dir);if(fast)await up('Control');await wait(160);console.log(dir,await obs())
}
await go('d',q=>q.x>=35,14000,true);
await go('s',q=>q.z>=69,5000,false);
await go('d',q=>q.x>=76.4,18000,true);

if(last.x<71){await key('m');await wait(250);throw new Error('road blocked')}
await go('w',q=>q.z<=12,25000,true);
if(last.z>13)throw Error('forest blocked');
if(last.x>74.3)await go('a',q=>q.x<=74.3,1900,false);
await go('w',q=>q.z<=3.8,5000,false);

if((await obs()).ext<.1)throw new Error('missed exit');
await wait(7500);console.log('settled',await obs());
assert.equal(await ev(()=>raid.win),true);await btn('base');
const saved=await ev(()=>JSON.parse(JSON.stringify(profile)));
console.log(saved);assert.equal(saved.stash.medal>=1,true);assert.equal(saved.task,1);assert.equal(saved.pending,null);
await p.reload();await wait(400);assert.deepEqual(await ev(()=>JSON.parse(JSON.stringify(profile))),saved);console.log('PASS reload')
}
