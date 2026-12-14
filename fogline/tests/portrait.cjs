// Exercise the equipment menu and a normal field entry in a clean browser.
// Run with node tests/run.cjs portrait. The harness disables hardware capture.
const assert=require('node:assert/strict');
module.exports=async({p,ev,wait})=>{
 const use=async code=>p.locator('[data-a="'+code+'"]:visible').first().click();
 const saved=()=>ev(()=>JSON.stringify(profile));
 const start=await saved();
 await use('nav:box');
 const mount=p.locator('#mannequin #scene');
 await mount.waitFor({state:'visible'});
 await p.waitForFunction(()=>silverRig?.face.visible&&fitting.avatar?.time>.07);
 const verify=()=>ev(()=>[document.querySelectorAll('#scene').length,actorRoot.parent===fitting.stage.room,!!fitting.node,!!raid]);
 assert.deepEqual(await verify(),[1,true,true,false]);
 const bounds=await mount.boundingBox();
 const x=bounds.x+.25*bounds.width,y=bounds.y+.5*bounds.height;
 await p.mouse.move(x,y);await p.mouse.down();
 await p.mouse.move(x+.45*bounds.width,y,{steps:8});await p.mouse.up();
 await p.waitForFunction(()=>!fitting.drag&&fitting.angle>1&&!document.pointerLockElement);
 await use('portrait:zoom');
 await p.waitForFunction(()=>fitting.zoom?.open&&canvas.clientHeight>innerHeight*.6);
 await use('portrait:face');await use('portrait:cap');
 await p.waitForFunction(()=>fitting.distance<2&&Lab.A.helmet.on===false);
 assert.ok(await ev(()=>plan().armor.helmet>0));
 await p.keyboard.press('Escape');
 await p.waitForFunction(()=>view==='box'&&!fitting.zoom&&canvas.parentElement===el('mannequin'));
 await use('portrait:outfit');
 await p.waitForFunction(()=>fitting.light&&!fieldProp.visible&&Lab.K.slot===4);
 assert.ok(await ev(()=>!Object.values(Lab.A).some(a=>a.on)&&plan().armor.helmet>0));
 await use('portrait:gear');await use('portrait:zoom');
 const original=await ev(()=>plan().primary||'side');
 assert.equal(await ev(()=>fitting.preview),original);
 for(const id of ['side','echo','drift','pulse']){
  await use('inspect:'+id);
  const state=await ev(id=>{
   const s=fitting.stage.study,item=makeRelic(id);
   return [s.pivot.visible,!actorRoot.visible,s.body.geometry===item.shell,s.gem.geometry===item.cell,
      !fieldProp.visible,el('studyName').textContent===guns[id][0],!document.pointerLockElement]
  },id);
  assert.ok(state.every(Boolean),id+' studio isolation');
 }
 await p.locator('#mannequin').focus();
 const prev=await ev(()=>[fitting.target,fitting.tilt]);
 await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');
 await use('portrait:detail');
 assert.ok(await ev(([t,a])=>fitting.target>t&&fitting.tilt>a&&fitting.detail,prev));
 await use('portrait:zoom');await use('portrait:back');
 await p.waitForFunction(()=>fitting.light&&actorRoot.visible&&!fitting.stage.study.pivot.visible);
 await use('portrait:outfit');
 await p.waitForFunction(()=>fieldProp.visible&&Lab.K.slot<4);
 assert.ok(await ev(()=>!Lab.A.helmet.on&&plan().armor.helmet>0));
 assert.equal(await saved(),start,'studies never change equipped items or save data');
 await p.waitForFunction(()=>Math.cos(fitting.angle)<-.98);
 for(const pose of ['walk','run','low','crawl','rest']){
  await use('motion:'+pose);
  await p.waitForFunction(k=>k==='walk'?Ridge.motion.stride>.85:k==='run'?Ridge.motion.run>.75:
   k==='low'?Lab.K.crouch>.95:k==='crawl'?Ridge.prone>.96:Ridge.prone<.02,pose);
  assert.ok(await ev(()=>bodyPages.every(({g,p})=>p.subarray(0,3*g.drawRange.count).every(Number.isFinite))))
 }
 assert.equal(await saved(),start,'cosmetic actions do not change inventory');
 const sizes=[[320,660],[390,844],[768,970],[860,700],[1090,805],[1101,700],[1280,720],[1536,864]];
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});await wait(120);
  const [overflow,ratio,inside]=await ev(()=>{
   const box=el('mannequin').getBoundingClientRect(),m=el('menu');
   return [m.scrollWidth-m.clientWidth,Math.abs(canvas.width/canvas.height-box.width/box.height),
    box.left>=0&&box.right<=innerWidth&&box.y<innerHeight&&box.height>240]
  });
  assert.ok(inside&&ratio<.016&&overflow<2,JSON.stringify({width,height,overflow,ratio,inside}));
  const fits=await ev(()=>Array.from(el('studioPanel').querySelectorAll('button')).every(b=>{
   const r=b.getBoundingClientRect();
   return !r.width||(r.left>=0&&r.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1)
  }));
  assert.ok(fits,'fitting room control width '+width)
 }
 await use('portrait:gear');await use('inspect:side');await use('nav:base');
 assert.equal(await saved(),start,'leaving an unowned study preserves the inventory');
 assert.deepEqual(await verify(),[1,false,false,false]);
 await use('nav:box');await use('startView:follow');
 await p.reload();await use('nav:box');
 assert.ok(await ev(()=>profile.settings.follow===true&&!fitting.bare));
 await use('portrait:cap');await use('wear:helmet');
 assert.equal(await ev(()=>!!plan().armor.helmet),false);
 await use('wear:helmet');await use('equip:echo');await wait(140);
 assert.ok(await ev(()=>plan().primary==='echo'&&plan().armor.helmet&&!Lab.A.helmet.on));
 await use('portrait:gear');await use('inspect:drift');
 assert.equal(await ev(()=>plan().primary),'echo');
 await use('portrait:body');await use('portrait:outfit');
 await p.waitForFunction(()=>fitting.light&&!fieldProp.visible);
 await use('deploy');
 await p.waitForFunction(()=>raid?.time>.1);
 assert.deepEqual(await ev(()=>[canvas.parentElement===document.body,actorRoot.parent===world,
   Lab.A.helmet.on,raid.slot,!!document.pointerLockElement,Lab.K.stance]),[true,true,true,'echo',false,'stand']);
 await p.waitForFunction(()=>raid.third&&actorRoot.visible&&silverRig.face.visible);
 assert.ok(await ev(()=>!fitting.light&&!fitting.stage.study.pivot.visible&&fieldProp.visible&&
   fieldProp.getObjectByName('atelier-echo').geometry===makeRelic('echo').shell));
 await p.keyboard.press('Alt+h');
 await p.waitForFunction(()=>Lab.K.handProgress===1);
 await p.mouse.move(603,465);
 await p.mouse.down({button:'middle'});await p.mouse.down({button:'right'});
 await p.mouse.move(702,433,{steps:3});
 await p.waitForFunction(()=>Lab.K.oneBlend>.91&&Lab.ads<.01&&actorRoot.visible);
 await p.mouse.up({button:'right'});await p.mouse.up({button:'middle'});
 await p.waitForFunction(()=>Lab.K.oneBlend===0);
 await p.keyboard.press('n');await p.keyboard.press('Alt+h');
 await p.waitForFunction(()=>!actorRoot.visible&&Lab.K.handProgress===0);
 await p.keyboard.press('Escape');
 assert.ok(await ev(()=>state==='pause'&&profile.pending&&!document.pointerLockElement));
 console.log('PASS single canvas, four equipment studies, outfit isolation, orbit, five poses, resize',sizes.length,'loadout to field, free view and hand transfer')
}
