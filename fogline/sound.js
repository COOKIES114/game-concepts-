// The release builder inserts the same sound bank and mixer as Survival Lab.
/*FIELD_AUDIO*/
let audio=null,stage=null,walker=null;
const fieldHidden=()=>hostParked||!!document.hidden;
function fieldVisibility(){
 if(!stage)return;
 stage.park(fieldHidden());ambience()
}
document.addEventListener('visibilitychange',fieldVisibility);
window.addEventListener('pagehide',()=>stage?.park(true));
window.addEventListener('pageshow',fieldVisibility);
function listen(){
 if(fieldHidden())return;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC&&!window.Audio)return;
 if(!stage||audio?.state==='closed'){
  try{
   audio=AC?new AC():null;
   stage=createFieldStage(audio,profile.settings.volume,e=>console.warn('Playback',e))
  }catch(e){
   console.warn('Field sound: using HTML audio',e);audio?.close().catch(err=>console.warn('Audio close',err));
   audio=null;stage=createFieldStage(null,profile.settings.volume,err=>console.warn('Playback',err))
  }
  ambience()
 }
 if(audio?.state==='suspended')audio.resume().catch(e=>console.warn('Waiting for audio permission',e))
}
function sheltered(v){
 return landmarks.some(o=>Math.abs(v.x-o.x)<o.w/2&&Math.abs(v.z-o.z)<o.d/2)
}
function footway(v){
 if(!v)return 'sole';
 const pad=siteArt?.recovery?.pad;
 if(pad&&dist(v,pad)<pad.radius)return 'deck';
 if(coastal()||sheltered(v))return 'sole';
 if(siteArt?.paving.some(o=>Math.abs(v.x-o.x)<=o.w/2&&Math.abs(v.z-o.z)<=o.d/2))return 'sole';
 return polar()?'snow':'earth'
}
function sound(id,power=1,pan=0){
 if(!stage||stage.parked||!profile.settings.volume)return;
 if(id==='bird'&&polar())id='gust';
 const ground=id==='step'||id==='jump'||id==='land';
 stage.cue(id,power,pan,ground?footway(raid?.p):'sole')
}
function listenerPan(b,span=1){
 const v=raid.p,yaw=v.yaw+(v.freeX||0),dx=b.x-v.x,dz=b.z-v.z;
 return (dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(span,Math.hypot(dx,dz))
}
function spatial(id,b,strength=1){
 if(!stage||stage.parked||!profile.settings.volume)return;
 const v=raid.p,l=dist(v,b);
 if(l>=46)return;
 const pan=listenerPan(b);
 const behind=!clear(v,b,v.eye||1.4,1.27);
 stage.cue(id,(1-l/46)*strength*(behind?.57:1),pan,'sole',behind)
}
function ambience(){
 if(!stage)return;
 stage.volume(profile.settings.volume);
 if(state==='play'&&raid){
  stage.environment(districtId,sheltered(raid.p),1+.112*raid.diff)
 }else stage.environment('')
}
// Track only audible motion. Enemy hearing and movement remain on their
// original, independent distance counters in drive().
function soundMotion(v,delta,k){
 if(!stage||stage.parked||!profile.settings.volume)return;
 if(walker?.actor!==v)walker={actor:v,stance:k.stance,drag:0,slide:false,load:null};
 const w=walker;
 if(w.stance!==k.stance){w.stance=k.stance;sound('fold',.78)}
 if(raid.reload&&raid.reload!==w.load&&raid.reload.left<raid.reload.duration*.63){
  w.load=raid.reload;sound('item',.8)
 }
 if(v.slide&&!w.slide)sound('slide');
 w.slide=!!v.slide;
 if(v.dodge&&!w.dodge)sound(v.dodge<0?'dodge left':'dodge right');
 w.dodge=!!v.dodge;
 if(delta>.0001)ambience();
 if(v.air>0||v.vy||v.traverse||v.slide||delta<.0001){w.drag=0;return}
 if(k.stance==='prone'||!Lab.walk()&&!Lab.limp()){
  w.drag+=delta;
  if(w.drag>.375){w.drag%=.375;sound('crawl',.69)}
 }else if(Ridge.plant){
  sound('step',k.stance==='crouch'?.48:v.sprinting?.94:.843,Ridge.plant)
 }
}
