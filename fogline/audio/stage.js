// Shared by the two standalone documents. Only user interaction creates audio.
// CC0 field recordings, edited foley and original accents. See fogline/audio/README.md.
function createFieldStage(ac,initial,onError){
 const cap=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
 const samples=new Map(),voices=new Set(),beds=new Map(),fading=new Set(),recent=new Map(),last=new Map();
 let idle=0,asleep=false;
 const decode=Float32Array.from({length:256},(_,i)=>Math.sign(i-128)*(97**(Math.abs(i-128)/127)-1)/96);
 let level=cap(initial),parked=false,scene='',inside=false,profileKey='',foot=1;
 // Use a private sequence: the mix must never consume the game's random draws.
 let seed=0x43672631;
 function dice(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function variant(prefix,n){
  const prev=last.get(prefix);
  let j=Math.floor(dice()*(prev===undefined?n:n-1));if(j>=prev)j++;
  last.set(prefix,j);return prefix+j
 }
 function buffer(key){
  if(samples.has(key))return samples.get(key);
  const [rate,data]=fieldBank[key],bytes=atob(data);
  let decoded;
  if(ac){
   decoded=ac.createBuffer(1,bytes.length,rate);
   const dst=decoded.getChannelData(0);
   for(let i=0;i<dst.length;i++)dst[i]=decode[bytes.charCodeAt(i)]
  }else{
   // HTMLAudio fallback, PCM16 WAV. A CORS request or a codec is never needed.
   const b=new Uint8Array(44+bytes.length*2),d=new DataView(b.buffer);
   const u16=(k,n)=>d.setUint16(k,n,true),u32=(k,n)=>d.setUint32(k,n,true);
   const label=(k,text)=>{for(let i=0;i<text.length;i++)b[k+i]=text.charCodeAt(i)};
   label(0,'RIFF');u32(4,b.length-8);label(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
   u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);label(36,'data');u32(40,b.length-44);
   for(let i=0;i<bytes.length;i++)d.setInt16(44+i*2,32767*decode[bytes.charCodeAt(i)],true);
   let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
   decoded='data:audio/wav;base64,'+btoa(s)
  }
  samples.set(key,decoded);return decoded
 }
 let out,meter,dry,outlet,room,weather,shelter;
 function gain(v){const g=ac.createGain();g.gain.value=v;return g}
 function ease(p,value,s=.028){
  p.cancelScheduledValues(ac.currentTime);
  p.setTargetAtTime(value,ac.currentTime,s)
 }
 function stereo(node,x){
  if(!x||!ac.createStereoPanner)return node;
  const side=ac.createStereoPanner();side.pan.value=cap(x,-1,1);node.connect(side);return side
 }
 function lowpass(node,hz){
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=hz;lp.Q.value=-1;
  node.connect(lp);return lp
 }
 if(ac){
  dry=gain(1);outlet=gain(1);out=gain(level);room=gain(0);weather=gain(0);meter=ac.createAnalyser();
  const comp=ac.createDynamicsCompressor(),safe=ac.createWaveShaper();
  comp.threshold.value=-10;comp.knee.value=7;comp.ratio.value=6;
  comp.attack.value=.003;comp.release.value=.142;
  safe.curve=Float32Array.from({length:4097},(_,i)=>.96*Math.tanh((i-2048)/1910));
  dry.connect(comp);outlet.connect(comp);comp.connect(safe);safe.connect(out);out.connect(meter);meter.connect(ac.destination);
  shelter=lowpass(weather,11900);shelter.connect(comp);
  // Only diegetic cues acquire a short pair of early reflections.
  dry.connect(room);
  for(const [s,side,k] of [[.029,-.7,.86],[.047,.76,.76],[.081,-.22,.32],[.132,.11,.23]]){
   const bounce=ac.createDelay(.16),tap=gain(k);
   bounce.delayTime.value=s;room.connect(bounce);lowpass(bounce,3560).connect(tap);
   stereo(tap,side).connect(comp)
  }
 }
 function play(key,volume,ratio=1,pan=0,delay=0,cut=0,direct=false){
  if(!level||parked||volume<.002||voices.size>=40)return;
  if(!ac){
   if(voices.size>=10)return;
   const el=new Audio(buffer(key));el.fxGain=volume;el.volume=cap(level*volume);
   el.preservesPitch=false;el.playbackRate=cap(ratio,.5,2);
   voices.add(el);el.onended=()=>voices.delete(el);
   const start=()=>el.play().catch(e=>{if(voices.delete(el))onError(e)});
   if(delay)el.timer=setTimeout(start,delay*1000);else start();
   return
  }
  const src=ac.createBufferSource(),amp=gain(volume);
  src.buffer=buffer(key);src.playbackRate.value=ratio;
  if(cut)lowpass(src,cut).connect(amp);else src.connect(amp);
  stereo(amp,pan).connect(direct?outlet:dry);
  voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect()};
  src.start(ac.currentTime+delay)
 }
 function volume(v){
  v=cap(v);if(level===v)return;level=v;
  if(ac){if(!parked)ease(out.gain,v,.007)}
  else for(const el of voices)el.volume=cap(level*el.fxGain);
  if(!v)clear()
 }
 function clear(){
  for(const src of voices){
   if(ac)src.stop();
   else{clearTimeout(src.timer);src.pause()}
  }
  voices.clear();recent.clear();
  for(const {src} of beds.values())src.stop();
  for(const src of fading)src.stop();
  fading.clear();beds.clear();scene=profileKey='';inside=false
 }
 function park(value){
  if(parked===value)return;
  parked=value;
  if(value)clear();
  if(ac){
   out.gain.cancelScheduledValues(ac.currentTime);
   out.gain.setValueAtTime(0,ac.currentTime);
   clearTimeout(idle);
   if(value){
    // Drain the longest early reflection before suspending the hidden page.
    idle=setTimeout(()=>{
     if(parked&&ac.state==='running'){
      asleep=true;ac.suspend().catch(e=>console.warn('Audio suspend',e))
     }
    },210)
   }else{
    if(asleep&&ac.state!=='closed')ac.resume().catch(e=>console.warn('Audio resume',e));
    asleep=false;ease(out.gain,level,.029)
   }
  }
 }
 function environment(where='',roomTone=false,intensity=1){
  if(parked||!ac||!level)return;
  const signature=where+':'+Number(roomTone)+':'+intensity;
  if(profileKey===signature)return;
  profileKey=signature;inside=roomTone;
  ease(room.gain,roomTone?.219:where==='gym'?.101:.046,.084);
  ease(shelter.frequency,roomTone?1030:11800,.124);
  ease(weather.gain,(roomTone?.32:1)*intensity,.224);
  if(scene===where)return;
  scene=where;
  for(const {src,amp} of beds.values()){
   fading.add(src);src.onended=()=>fading.delete(src);
   ease(amp.gain,0,.079);src.stop(ac.currentTime+.55)
  }
  beds.clear();
  if(!where)return;
  function bed(key,g,rate,pan,start){
   const src=ac.createBufferSource(),amp=gain(0);
   src.buffer=buffer(key);src.loop=true;src.playbackRate.value=rate;src.connect(amp);
   stereo(amp,pan).connect(weather);const length=src.buffer.duration;
   src.start(0,(length*start+ac.currentTime*rate)%length);
   ease(amp.gain,g,.39);beds.set(key+pan,{src,amp})
  }
  if(where==='bay'){
   bed('tidal',.091,.84,.65,.17);bed('tidal',.079,.961,-.61,.79);
   bed('canopy',.077,.67,-.13,.4)
  }else if(where==='polar'){
   bed('drift',.092,.89,.69,.07);bed('drift',.071,1.04,-.7,.63);
   bed('canopy',.051,.68,.06,.53)
  }else{
   const g=where==='gym'?.064:.113;
   bed('canopy',g,.982,-.64,.43);bed('canopy',g*.85,.837,.61,.12);
   bed('drift',g*.25,.74,.12,.3)
  }
 }
 function memory(f,power,delay,pan=0){
  play('key',power,cap(f/330,.52,2.7),pan,delay,0,true)
 }
 function cue(id,power=1,pan=0,surface='sole',muffled=false){
  if(!level||parked||!(power>0))return;
  const clock=ac?ac.currentTime:performance.now()/1000;
  const gap=spacing[id]||0;
  if(gap){
   if(clock-(recent.get(id)??-1)<gap)return;
   recent.set(id,clock)
  }
  const vary=1+(dice()-.5)*.084;
  const a=(key,g,d=0,pitch=1,side=pan,hz=0,close=false)=>{
   play(key,g*power,pitch*vary,side,d,muffled?Math.min(1250,hz||13000):hz,close)
  };
  const fold=(g,d=0,side=pan)=>a(variant('fold',3),g,d,.87+(.23*dice()),side,6350);
  const chime=(f,g,d=0,side=pan)=>memory(f,g*power,d,side);
  const button=g=>a('button',g,0,.94,pan,0,true);
  switch(id){
  case 'step':case 'land':case 'jump':{
   const hit=id==='land',jump=id==='jump',side=pan||.078*(foot=-foot);
   if(surface==='deck')a('clank',hit?.175:.094,.016,1.364,side,2700);
   a(variant(surface==='deck'?'sole':surface,surface==='earth'?8:4),hit?.536:jump?.332:.392,0,hit?.825:jump?1.04:.95,side);
   if(hit){a('thud',.29,.011,.87);a('shift',.202,.039,.93)}
   else if(jump)a('grip',.285,.029,1.05);
   else fold(.079,.048+.021*dice(),-side);
   if((hit||power>.9&&dice()<.16)&&clock-(recent.get('links')??-2)>1.22){
    a('links',.038,.104,.691,-side,3270);recent.set('links',clock)
   }
   break
  }
  case 'crawl':a('shift',.265,0,.865);fold(.169,.102);break;
  case 'slide':a('brush',.247,0,1.15,pan,4500);a('shift',.3,.052,.811);break;
  case 'dodge left':case 'dodge right':{
   const side=id==='dodge left'?-.19:.19;
   fold(.314,0,side);a('brush',.128,.008,1.52,side,3430);break
  }
  case 'grenade':case 'fold':fold(.239);break;
  case 'bag':case 'closeBag':
   a(id==='bag'?'zip':'unzip',.324,0,id==='bag'?.902:1.057,.12);
   a('grip',.227,.028,.91,-.08);a('tick',.142,.327,.801,.12);break;
  case 'collect':case 'pickup':a('grip',.314,0,1.03,-.11);a('box',.274,.04,1.14,.07);a('tick',.155,.121,.86,.12);break;
  case 'search':a('seal',.271,0,.862);a('shift',.228,.098,.88,-.13);a('grip',.184,.351,.91,.137);break;
  case 'travel':a('air',.298);a('box',.249,.111,.85);break;
  case 'interact':case 'item':a('grip',.29);a('tick',.242,.076,.81);break;
  case 'reload':case 'quick reload':case 'equip':case 'stow':case 'holster':case 'inspect':
   a('shift',.303,0,id==='quick reload'?1.22:.958,-.07);
   a('catch',.253,.072,.823,.128);break;
  case 'rack':case 'lock':a('catch',.336,0,1.036,pan);a('box',.322,.025,.891,pan);break;
  case 'click':a('tick',.229,0,.84,pan,0,true);break;
  case 'tick':case 'ui':button(id==='ui'?.156:.214);break;
  case 'shot0':case 'shot1':case 'shot2':case 'fire':case 'side':case 'enemy':{
   const far=id==='enemy',small=id==='side'||id==='shot2',pace=far?.759:small?1.245:id==='shot1'?1.082:.944;
   const vol=far?.69:small?.903:1;
   a(variant('burst',4),1.131*vol,0,pace,pan,far?2990:0);
   a('trail',(inside?.217:.326)*vol,.029,pace*.954,pan-.103,far?2290:0);
   a('roll',.104*vol,.021,pace*1.163,pan+.145);
   if(!far)a('catch',.106,.041,1.158,.174);
   break
  }
  case 'flash':case 'pulse':case 'dead':
   a(variant('burst',4),.782,0,id==='flash'?1.41:.731);
   a('trail',.558,.026,id==='flash'?1.2:.81);a('roll',id==='flash'?.26:.721,.013,.89);
   if(id==='dead'){a('clank',.295,.088,.766);a('metal',.183,.214,.722)}
   break;
  case 'spark':a('snap',.256,0,1.073);a('metal',.158,.021,1.16);break;
  case 'contact':case 'hurt':
   a('thud',id==='hurt'?.654:.513);a('fold3',.356,0,.88);
   if(id==='hurt')a('air',.273,.039,.75);break;
  case 'melee':case 'quick melee':case 'throw':case 'release':a('air',.239,0,id[0]==='q'?1.487:1.11);fold(.244);break;
  case 'bounce':case 'drop':a('box',.453,0,.871);a('clank',.213,.029,1.192);break;
  case 'vault':case 'climb':a('bag',.357,0,.943);a('shift',.263,.026,.886);break;
  case 'med':a('paper',.257,0,1.033,.087);fold(.251,.102,-.084);a('unzip',.131,.181,1.281,-.074);break;
  case 'revive':a('box',.223);chime(392,.16,.057);chime(493.88,.098,.189);break;
  case 'heart':a('heart',.492,0,1.127);a('heart',.323,.165,.892);break;
  case 'botstep':a('clank',.195,0,1.373,pan,3260);a('snap',.157,.02,.878);break;
  case 'alert':a('radio',.458,0,.955);a('snap',.204,0,.774);a('horn',.14,.017,2.41,pan,1300);break;
  case 'scan':a('radio',.237,0,1.19);a('tick',.152,.018,.881);chime(660,.107,.058);break;
  case 'time':a('tick',.302,0,.862,0,0,true);chime(493.88,.080,.014);break;
  case 'extract':case 'fail':{
   const win=id==='extract';
   a('seal',.228,0,.79);a('air',.176,.084,.55);
   if(win){
    chime(246.94,.253,.036,-.22);chime(369.99,.195,.125,.15);
    chime(554.37,.173,.306,-.06);chime(659.26,.101,.482,.174)
   }else{chime(220,.224,.105,-.137);chime(207.65,.131,.347,.185)}
   break
  }
  case 'ferry':case 'train':a('horn',.252,0,id==='ferry'?.876:1.126);a('motor',.115,.128,.71);break;
  case 'flyby':a('motor',.783,0,1,pan,2640);break;
  case 'bird':a(variant('wren',4),inside?.054:.149,0,.966,pan,inside?1630:0);break;
  case 'gull':a(variant('gull',2),inside?.047:.122,0,.86,pan,inside?1530:4350);break;
  case 'gust':a('air',.129,0,.51,pan);break;
  case 'test':chime(329.63,.251,0,-.59);chime(493.88,.211,.193,0);chime(554.37,.192,.394,.59);break;
  default:button(.13)
  }
 }
 const spacing={step:.099,fold:.095,ui:.051,collect:.073,pickup:.071,click:.049,
  spark:.046,botstep:.057,lock:.059,bounce:.062,bag:.099,closeBag:.099,alert:.142};
 return {ac,out,meter,samples,voices,beds,volume,cue,park,environment,memory,
  get scene(){return scene},get indoor(){return inside},get parked(){return parked}}
}
