// Exercise the two public game documents with browser inputs. Use a fresh
// Playwright context only. Neither mouse capture nor fullscreen is enabled.
const assert=require('node:assert/strict');
module.exports=async({p,ev,wait})=>{
 const launch=p.locator('#launchFogline');
 const screen=p.locator('#foglineScreen');
 const enter=async()=>{
  await launch.click();
  await screen.locator('.connecting').waitFor({state:'hidden',timeout:21000});
  const games=p.frames().filter(f=>f.parentFrame()===p.mainFrame());
  assert.equal(games.length,1);
  const f=games[0];
  await f.waitForFunction(()=>!hostParked&&frameRequest!==null,null,{polling:40});
  return f
 };
 const click=async a=>f.locator('[data-a="'+a+'"]:visible').last().click();
 const back=async()=>{
  await click('training');
  await screen.waitFor({state:'hidden'});
  await f.waitForFunction(()=>hostParked&&frameRequest===null,null,{polling:40});
  assert.ok(await ev(()=>!document.pointerLockElement))
 };
 const lab=()=>ev(()=>[currentPage,S.time,G.x,G.z,pack.length,$('headStyle').value]);
 const progress=()=>f.evaluate(()=>[state,raid.left,raid.p.z,raid.bag,profile.cash,profile.pending,profile.stats.raids]);
 assert.equal(await ev(()=>document.querySelectorAll('#foglineScreen iframe').length),0);
 // Looking down at the rack used to discard individual quads before
 // lighting a whole row. Exercise the real draw data on both sides of
 // that cut, including the .29 pitch of the travel shortcut.
 const views=await ev(()=>{
  const start=G.pitch;
  try{
   return [.17,.29,.55,.81,1.04].map(pitch=>{
    G.pitch=pitch;
    const scene=gymWorldMesh(characterRig(),'first',false);
    let drawn=0,skipped=0;
    for(let j=0;j<scene.length;j++){
     const f=scene[j];
     if(f.grid)for(let k=0;k<f.grid[0]*f.grid[1];k++){
      const next=scene[j+k];
      if(next?.stitch!==k+1||next.v.length!==4)throw Error('split cloth '+f.id+' at '+pitch)
     }
     if(f.nearMask){skipped++;continue}
     if(!f.silver)drawn+=Math.max(0,f.v.length-2)*3
    }
    const {count,data}=yardVertices(scene);
    return {skipped,ok:count===drawn&&count>0&&data.subarray(0,count*yardStride).every(Number.isFinite)}
   })
  }finally{G.pitch=start}
 });
 assert.ok(views.every(q=>q.ok)&&views[1].skipped>0,JSON.stringify(views));
 // The workbench must remain silent until activation, support its
 // documented test/mute controls and give up the output when parked.
 assert.equal(await ev(()=>mixer),null);
 await p.locator('#mixTest').click();
 await p.waitForFunction(()=>mixer?.ac?.state==='running');
 await p.waitForFunction(()=>{
  const v=new Float32Array(mixer.meter.fftSize);mixer.meter.getFloatTimeDomainData(v);
  return v.some(x=>Math.abs(x)>.012)
 },null,{polling:26,timeout:5000});
 await p.locator('#mixToggle').click();
 assert.deepEqual(await ev(()=>[volume(),mixer.voices.size]),[0,0]);
 await p.locator('#mixLevel').fill('36');
 assert.equal(await ev(()=>volume()),.36);
 await p.locator('#headStyle').selectOption('original');
 await p.locator('#run').click();
 await wait(200);
 let f=await enter();
 await wait(220);
 const before=await lab();
 assert.deepEqual(await ev(()=>[mixer.parked,mixer.voices.size,mixer.beds.size]),[true,0,0]);
 assert.equal(await f.evaluate(()=>Ridge.look().headStyle),'original');
 assert.equal(await f.evaluate(()=>typeof window.focus==='function'&&inLab&&state==='lobby'),true);
 await click('district:bay');await click('nav:box');await click('remember:0');await click('nav:base');
 await click('deploy');
 await f.waitForFunction(()=>state==='play'&&raid.time>.2);
 await p.keyboard.press('Escape');
 await f.waitForFunction(()=>state==='pause'&&overlay==='pause');
 const first=await progress();
 await p.waitForFunction(()=>mixer.ac.state==='suspended',null,{polling:51,timeout:4500});
 assert.deepEqual(await f.evaluate(()=>[stage.parked,stage.beds.size,audio.state]),[false,0,'running']);
 assert.ok(first[5]);assert.equal(first[6],0);
 assert.deepEqual(await lab(),before);
 await back();await wait(400);
 await p.waitForFunction(()=>!mixer.parked&&mixer.ac.state==='running');
 assert.equal(await ev(()=>volume()),.36);
 await f.waitForFunction(()=>stage.parked&&audio.state==='suspended',null,{polling:51,timeout:4500});
 assert.deepEqual(await f.evaluate(()=>[stage.voices.size,stage.beds.size]),[0,0]);
 assert.equal((await lab())[5],'original');
 assert.ok((await lab())[1]>before[1]);
 await p.locator('#headStyle').selectOption('silver');
 for(const key of ['commsOn','skirtOn'])await p.locator('#'+key).uncheck();
 assert.equal(await enter(),f);
 assert.deepEqual(await f.evaluate(()=>Ridge.look()),{headStyle:'silver',animeHeads:true,commsOn:false,skirtOn:false});
 assert.deepEqual(await progress(),first);
 await click('resume');
 await f.waitForFunction(t=>raid.left<t-.2,first[1]);
 assert.deepEqual(await f.evaluate(()=>[stage.parked,audio.state,stage.scene,stage.beds.size]),[false,'running','bay',3]);
 await p.keyboard.press('p');
 await click('abandon');await click('yes:abandon');
 await f.waitForFunction(()=>state==='result');
 assert.deepEqual(await f.evaluate(()=>[profile.pending,profile.stats.raids]),[null,1]);
 await back();await p.locator('#tabMedical').click();
 assert.equal(await enter(),f);
 assert.equal(await f.evaluate(()=>state),'result');
 await click('base');await click('nav:lab');
 await f.waitForFunction(()=>labFrame?.contentDocument?.title.includes('0.20.6'));
 await click('labVersion:0.19.3');
 await f.waitForFunction(()=>labFrame?.contentDocument?.title.includes('0.19.3'));
 await back();assert.equal((await lab())[0],'medical');
 assert.equal(await enter(),f);
 assert.ok(await f.evaluate(()=>state==='lab'&&!labFrame.hidden&&labFrame.contentDocument.title.includes('0.19.3')));
 await click('backLab');await back();
 await p.reload();f=await enter();
 assert.deepEqual(await f.evaluate(()=>[state,districtId,profile.stats.raids,profile.pending,profile.kits[0].plan.band]),['lobby','bay',1,null,2]);
 await back();
 console.log('PASS sound controls, parked audio, lazy mount, formal pause, timer, medical, old lab, result, one debit and reload')
}
