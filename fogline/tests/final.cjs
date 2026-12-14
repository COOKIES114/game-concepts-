const assert=require('node:assert/strict');
module.exports=async({p,ev,click,wait})=>{
 const btn=k=>click('[data-a="'+k+'"]');
 assert.deepEqual(await ev(()=>[state,document.pointerLockElement===null,canvas.requestPointerLock===undefined]),['lobby',true,true]);
 const start=await ev(()=>localStorage.getItem(SAVE));
 await btn('nav:box');await btn('stock');assert.deepEqual(await ev(()=>[view,shopTab]),['shop','sell']);
 await btn('nav:base');await btn('nav:lab');
 for(const version of ['0.20.6','0.19.3','0.20.6']){
  await btn('labVersion:'+version);
  await p.waitForFunction(v=>labFrame?.contentDocument?.title.includes(v)&&labFrame.contentDocument.readyState==='complete',version,{timeout:10000});
  const result=await ev(()=>{
   const doc=labFrame.contentDocument,get=s=>doc.getElementById(s);
   get('tabMedical').click();get('checks').click();
   const checks=get('checklog').textContent.split('\n'),med=!get('medicalPage').hidden;
   get('tabDocs').click();get('openDocs').click();
   const docs=!get('documentationPage').hidden&&get('frameworkDocs').open;
   get('tabMovement').click();
   return {version:doc.title,checks:checks.length,passed:checks.every(line=>line.startsWith('PASS')),med,docs,moving:!get('movementPage').hidden,gym:!!get('gymFirstCanvas')&&!!get('gymThirdCanvas'),visible:[...el('lab').querySelectorAll('iframe')].filter(f=>f.offsetWidth>0).length,unlocked:!doc.pointerLockElement}
  });
  console.log(result);assert(result.checks>=7&&result.passed&&result.med&&result.docs&&result.moving&&result.unlocked);
  assert.equal(result.gym,version==='0.20.6');assert.equal(result.visible,1)
 }
 await btn('backLab');await btn('practice');await wait(350);
 await ev(()=>{control('KeyN');control('CapsLock');keys.add('KeyW')});await wait(480);
 const d=await ev(()=>[state,raid.third,raid.p.sprinting,raid.p.z<70,!!document.pointerLockElement,!!raid.practice]);
 assert.deepEqual(d,['play',true,true,true,false,true]);console.log('practice',d);
 await ev(()=>{keys.clear();openOverlay('map')});await btn('target:med');await wait(240);
 assert.equal(await ev(()=>raid.goal?.id),'med');await ev(()=>openOverlay('pause'));await btn('base');
 assert.equal(await ev(()=>localStorage.getItem(SAVE)),start);
 for(const [width,height] of [[1366,768],[1024,768],[844,390],[393,852]]){
  await p.setViewportSize({width,height});
  const overflow=await ev(()=>{const failed=[];for(const next of ['base','box','shop','craft','mission']){lobby(next);const q=el('menu');if(q.scrollWidth>q.clientWidth+2)failed.push(next)}lobby('base');return failed});
  assert.deepEqual(overflow,[],'horizontal overflow '+width+' '+overflow);
 }
 console.log('PASS both complete original labs, base, equipment, navigation, practice, viewports and storage');
}
