// Assisted test. It advances time, immobilizes opponents and moves the player
// between tested points. All objective checks and settlements use game code.
const assert=require('node:assert/strict');
module.exports=async({p,ev,wait})=>{
 for(const id of ['ridge','bay','polar']){
 const log=await ev(id=>{
  processButton('district:'+id);
  if(districtId!==id)throw Error('cannot enter '+id);
  const ok=(pass,name)=>{if(!pass)throw Error('task '+profile.task+' / '+name)},result=[];
  const tick=t=>{for(let i=0;i<Math.ceil(60*t);i++)simulation(1/60)};
  const here=o=>{Object.assign(raid.p,{x:o.x,z:o.z,ex:o.x,ez:o.z,yaw:0,vx:0,vz:0});tick(.04)};
  const visit=(o,seconds=1.25)=>{here({x:o.x,z:o.z+1.5});interact();tick(seconds);ok(lootPanel===o&&overlay==='bag','open '+o.n)};
  const take=id=>{processButton('take:'+id);ok(raid.bag[id],'take '+id)};
  const getGoal=()=>directionalTarget(raid);
  for(let i=0;i<7;i++){
   ok(profile.task===i,'sequence');if(i===6)profile.diff=1;deploy(true);let r=raid;
   for(let b of r.bots)b.stun=100;
   if(i===0){ok(getGoal().n===(id==='polar'?'雪原补给箱':id==='bay'?'码头补给箱':'前哨补给箱'),'first box');visit(getGoal());closePanel()}
   if(i===1){ok(getGoal().n===(id==='polar'?'补给舱工具箱':id==='bay'?'船厂工具箱':'南棚工具箱'),'wire nav');visit(getGoal());take('wire');take('wire');closePanel()}
   if(i===2){for(let b of r.bots.slice(0,3))hitBot(b,999);ok(r.kills===3,'patrol count')}
   if(i===3){
    let o=getGoal();ok(o.id==='signal','signal nav');r.tag=o;here({x:o.x,z:o.z+1.8});interact();tick(3.3);
    ok(r.signal&&getGoal().id==='west'&&!r.tag,'emergency nav')
   }
   if(i===4){ok(getGoal().n==='通行证柜','access nav');visit(getGoal());take('key');closePanel();
    ok(getGoal().kind==='vault','vault nav');visit(getGoal(),2.8);closePanel();ok(r.vault&&!r.bag.key,'consumed pass')}
   if(i===5){let b=r.bots.find(b=>b.boss);hitBot(b,999);ok(r.boss&&getGoal().bag.core,'core nav');let o=getGoal();
    here(o);interact();tick(1);ok(overlay==='bag','recovery');take('core');closePanel()}
   if(i===6){let b=r.bots.find(b=>b.boss);hitBot(b,999);let o=r.loot.find(o=>o.bag.core);here(o);interact();tick(1);take('core');closePanel()}
   const exit=getGoal();ok(exits.includes(exit),'exit navigation');
   here(exit);tick(7.4);ok(state==='result'&&r.win&&r.done&&r.reward===tasks[i][4],'settlement');
   result.push([i+1,r.reward,exit.id]);toBase()
  }
  return [profile.task,profile.stats.quests,profile.stats.wins,result]
 },id);
 const victories=id==='ridge'?7:id==='bay'?14:21;
 console.log(id,log);assert.deepEqual(log.slice(0,3),[0,victories,victories]);await p.reload();await wait(300);
 assert.deepEqual(await ev(()=>[profile.task,profile.stats.quests,profile.stats.wins,profile.pending,districtId]),[0,victories,victories,null,id]);
 }
 console.log('PASS all seven contracts and persisted loop');
}
