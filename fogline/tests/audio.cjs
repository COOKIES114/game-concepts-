// Isolated Edge. Use the rendered Web Audio signal, not the host sound card.
const assert=require('node:assert/strict');
module.exports=async({ev,p,wait})=>{
 const data=await ev(async()=>{
  cancelAnimationFrame(frameRequest);
  if(stage||audio)throw Error('Audio unlocked on load');
  listen();await audio.resume();
  const check=(v,name)=>{if(!v)throw Error(name)};
  const sleep=t=>new Promise(r=>setTimeout(r,t));
  function peak(meter){
   const f=new Float32Array(meter.fftSize);
   meter.getFloatTimeDomainData(f);
   return Math.max(...f.map(Math.abs))
  }
  const meter=stage.meter,opts=profile.settings,base=opts.volume;
  meter.fftSize=4096;
  const probe=async(ms,fn)=>{
   let high=0;
   const end=performance.now()+ms;
   do{await sleep(19);high=Math.max(high,fn())}while(performance.now()<end);
   return high
  };
  const result={};
  sound('test');
  result.test=await probe(410,()=>peak(meter));
  check(result.test>.01&&result.test<.96,'test signal '+result.test);
  opts.volume=0;ambience();sound('test');
  await sleep(260);check(peak(meter)<.00005,'mute');
  opts.volume=base;ambience();
  // Collect the events seen by the mixer independently from device time.
  const events=[],cue=stage.cue;
  stage.cue=(id,vol,pan,surface,occluded)=>{
   events.push({id,vol,pan,surface,occluded,air:raid?.p.air});
   if(!['step','land','jump','crawl','slide','fold'].includes(id))cue(id,vol,pan,surface,occluded)
  };
  const tick=n=>{for(let i=0;i<n;i++)drive(1/60)};
  for(const name of ['ridge','bay','polar','ridge']){
   switchDistrict(name);deploy(false,true);
   check(raid.practice&&stage.scene===name&&stage.beds.size===3,'beds '+name);
   const r=raid,v=r.p;
   check(!stage.indoor&&footway({x:0,z:70})==='sole','road '+name);
   check(footway({x:7.5,z:70})===({ridge:'earth',bay:'sole',polar:'snow'})[name],'ground '+name);
   const [x,z]=district().platform;
   check(footway({x,z})==='sole'&&footway(siteArt.recovery.pad)==='deck','platform and pad '+name);
   const inside=landmarks[0];
   v.x=inside.x;v.z=inside.z;ambience();
   check(stage.indoor&&footway(v)==='sole','warehouse '+name);
   v.x=0;v.z=70;v.yaw=0;ambience();
   check(!stage.indoor&&stage.beds.size===3,'leave warehouse '+name);
   for(const {src} of stage.beds.values()){
    const a=src.buffer.getChannelData(0);
    check(a.length/src.buffer.sampleRate>9,'short ambient');
    check(Math.abs(a[0]-a[a.length-1])<.1,'loop discontinuity')
   }
   if(name==='ridge'&&!result.foot){
    r.bots.length=0;
    // Baseline hearing counter is independent of audible animation contacts.
    const log=()=>events.splice(0).filter(q=>q.id==='step');
    keys.add('KeyW');tick(79);
    const feet=log();
    check(feet.length>=3&&feet.every((q,i)=>!q.air&&Math.abs(q.pan)>0&&
      (!i||q.pan*feet[i-1].pan<0)),'foot contact '+JSON.stringify(feet));
    check(v.step<1.57&&r.walked>3,'hearing counter');
    keys.clear();tick(55);log();tick(30);check(!log().length,'idle');
    jump();tick(51);
    check(events.filter(q=>q.id==='land').length===1&&!log().length,'air footsteps');
    stance('crouch');keys.add('KeyW');tick(63);
    const low=log();check(low.length>=2&&low.every(q=>q.vol<feet[0].vol),'quiet crouch');
    stance('prone');tick(76);
    check(events.some(q=>q.id==='crawl')&&!log().length,'crawl');
    keys.clear();stance('prone');tick(68);
    v.x=0;v.z=70;keys.add('KeyW');keys.add('ControlLeft');tick(47);
    const run=log();check(run.length>=3&&run.at(-1).vol>feet[0].vol,'sprint');
    stance('crouch');tick(32);
    check(events.filter(q=>q.id==='slide').length===1&&!log().length,'slide');
    keys.clear();result.foot=[feet.length,low.length,run.length];
    v.x=0;v.z=70;v.yaw=0;
    spatial('botstep',{x:-2,z:70});spatial('botstep',{x:2,z:70});
    const sides=events.splice(0).filter(q=>q.id==='botstep');
    check(sides[0].pan<-.9&&sides[1].pan>.9,'spatial direction');
    result.pan=sides.map(q=>q.pan);
    const ahead={x:0,z:67};v.freeX=.81;
    check(listenerPan(ahead)<-.7,'looking right');v.freeX=-.81;
    check(listenerPan(ahead)>.7,'looking left');v.freeX=0;
    await sleep(930);result.bed=await probe(360,()=>peak(meter));
    check(result.bed>.0005&&result.bed<.2,'outdoor gain '+result.bed)
   }
   openOverlay('pause');check(stage.scene===''&&!stage.beds.size,'paused beds');
   resumeGame();check(stage.scene===name&&stage.beds.size===3,'resumed beds');
   toBase();check(!profile.pending&&!stage.scene&&!stage.beds.size,'practice state')
  }
  stage.cue=cue;
  for(let i=0;i<33;i++)sound('pulse');
  result.voices=stage.voices.size;
  check(stage.voices.size<=40,'unbounded polyphony');
  result.overlap=await probe(230,()=>peak(meter));check(result.overlap<.966,'overload');
  stage.park(true);await sleep(280);sound('test');
  check(peak(meter)<.00005&&!stage.voices.size&&!stage.beds.size,'parked bleed');
  stage.park(false);await sleep(300);
  check(peak(meter)<.00005,'replayed transient');
  check(!document.pointerLockElement,'pointer lock');
  return result
 });
 console.log('PASS audio',data);
 await p.addInitScript(()=>{window.AudioContext=window.webkitAudioContext=undefined});
 await p.reload();await wait(70);
 const fallback=await ev(async()=>{
  listen();sound('test');
  const a=[...stage.voices],deadline=performance.now()+2200;
  while(!a.every(el=>el.currentTime>0)&&performance.now()<deadline)await new Promise(r=>setTimeout(r,35));
  const ok=!audio&&a.length===3&&a.every(el=>el.src.startsWith('data:audio/wav;base64,UklG')&&
   el.currentTime>0&&!el.error);
  stage.park(true);return [!!ok,a.every(el=>el.paused),stage.voices.size]
 });
 assert.deepEqual(fallback,[true,true,0]);
 console.log('PASS fallback playback and shutdown')
}
