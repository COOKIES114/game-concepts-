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
 await use('portrait:back');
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
  assert.ok(inside&&ratio<.016&&overflow<2,JSON.stringify({width,height,overflow,ratio,inside}))
 }
 await use('nav:base');
 assert.deepEqual(await verify(),[1,false,false,false]);
 await use('nav:box');await use('startView:follow');
 await p.reload();await use('nav:box');
 assert.ok(await ev(()=>profile.settings.follow===true&&!fitting.bare));
 await use('portrait:cap');await use('wear:helmet');
 assert.equal(await ev(()=>!!plan().armor.helmet),false);
 await use('wear:helmet');await use('equip:echo');await wait(140);
 assert.ok(await ev(()=>plan().primary==='echo'&&plan().armor.helmet&&!Lab.A.helmet.on));
 await use('deploy');
 await p.waitForFunction(()=>raid?.time>.1);
 assert.deepEqual(await ev(()=>[canvas.parentElement===document.body,actorRoot.parent===world,
   Lab.A.helmet.on,raid.slot,!!document.pointerLockElement,Lab.K.stance]),[true,true,true,'echo',false,'stand']);
 await p.waitForFunction(()=>raid.third&&actorRoot.visible&&silverRig.face.visible);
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
 console.log('PASS single canvas, loadout isolation, orbit, five poses, resize',sizes.length,'loadout to field, free view and hand transfer')
}
