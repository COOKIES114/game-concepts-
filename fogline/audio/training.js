let mixer=null,muted=false,htmlOnly=false;
const volume=()=>muted?0:Number($('mixLevel').value)/100;
function audioStatus(){
 const state=htmlOnly?'Audio fallback':mixer?.ac?.state==='running'?'Sound on':'Enable sound';
 kitText('mixToggle',volume()?state:'Unmute');
 $('mixToggle').setAttribute('aria-pressed',String(!!volume()&&(htmlOnly||state==='Sound on')))
}
const trainingHidden=()=>!!document.hidden||$('foglineScreen').open;
function audioFallback(e){
 console.warn('Training sound: using HTML audio',e);
 mixer?.park(true);mixer?.ac?.close().catch(err=>console.warn('Audio close',err));
 htmlOnly=true;
 mixer=createFieldStage(null,volume(),()=>kitText('mixToggle','Retry sound'));
 mixer.park(trainingHidden());audioStatus()
}
function enableMix(){
 if(!volume()||htmlOnly||trainingHidden())return;
 try{
  if(!mixer||mixer.ac.state==='closed'){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)throw Error('Web Audio unavailable');
   const ac=new AC();
   mixer=createFieldStage(ac,volume(),audioFallback);
   ac.onstatechange=audioStatus
  }
  if(mixer.ac.state!=='running')mixer.ac.resume().then(audioStatus).catch(audioFallback)
 }catch(e){audioFallback(e)}
 audioStatus()
}
function sfx(id,power=1,pan=0){
 if(!volume()||!mixer||trainingHidden())return;
 mixer.cue(id,power,pan)
}
function mixLevel(){
 mixer?.volume(volume());audioStatus()
}
function audition(){
 muted=false;if(!+$('mixLevel').value)$('mixLevel').value=72;
 enableMix();mixLevel();sfx('test')
}
$('mixToggle').onclick=()=>{
 if(!volume()||!htmlOnly&&mixer?.ac.state!=='running'){audition();return}
 muted=true;mixLevel()
};
$('mixTest').onclick=audition;
$('mixLevel').oninput=()=>{muted=false;enableMix();mixLevel()};
$('mixLevel').onchange=()=>{if(volume())sfx('test');$('mixLevel').blur()};
for(const evt of ['pointerdown','keydown','touchend','click'])window.addEventListener(evt,e=>{
 if(e.target.closest?.('.audioBar')||e.repeat||!e.isTrusted)return;
 if(!mixer||mixer.ac?.state!=='running')enableMix()
},{capture:true,passive:true});
document.addEventListener('click',e=>{
 if(e.target.closest('button,summary,select,input')&&!e.target.closest('.audioBar'))sfx('ui')
},true);
function trainingAudioVisibility(){
 mixer?.park(trainingHidden())
}
document.addEventListener('visibilitychange',trainingAudioVisibility);
window.addEventListener('pagehide',()=>mixer?.park(true));
window.addEventListener('pageshow',trainingAudioVisibility);
function soundFrame(dt){
 const a=depot.audio??={dist:0,stance:K.stance,ads:adsTarget,mode:K.mode,orb:!!G.orb,dead:patientActor.S.dead,job:patientActor.job};
 mixer?.environment(inGym()&&S.run&&K.use&&!G.portraits?'gym':'',false,(kitDialog.open||shop.open)?.43:1);
 if(a.dead!==patientActor.S.dead){a.dead=patientActor.S.dead;if(a.dead)sfx('land')}
 const treatment=actor===patientActor?job:patientActor.job;
 if(treatment!==a.job){a.job=treatment;sfx(treatment?'med':'collect',.81)}
 if(!inGym()){a.dist=0;return}
 if(a.stance!==K.stance||a.ads!==adsTarget||a.orb!==!!G.orb){a.stance=K.stance;a.ads=adsTarget;a.orb=!!G.orb;sfx('fold',.73)}
 if(a.swap!==undefined&&a.swap!==K.leftHand)sfx('fold',.8);a.swap=K.leftHand;
 if(a.load!==K.clip){a.load=K.clip;a.shift=false}
 if(loading()&&!a.shift&&kProgress()>.37){sfx('item',.86);a.shift=true}
 if(a.mode!==K.mode){a.mode=K.mode;sfx('lock',.6)}
 // updatePlants emits for every grounded gait. Only crawling has no sole contact.
 if(S.run&&K.use&&!G.falling&&!G.trav&&K.stance==='prone'&&G.walkSpeed>.03&&K.clip!=='slide'){
  a.dist+=G.walkSpeed*dt;
  if(a.dist>=.33){sfx('crawl',Math.min(1,.34+G.walkSpeed*.17));a.dist%=.33}
 }else a.dist=0
}
