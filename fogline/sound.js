// Short synthesized cues and continuous filtered wind. Nothing is streamed.
let audio,master,wind,soundBuf;
function listen(){
 try{
 if(!audio){
 audio=new AudioContext();master=audio.createGain();master.gain.value=profile.settings.volume;
 const comp=audio.createDynamicsCompressor();master.connect(comp);comp.connect(audio.destination);
 soundBuf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);let data=soundBuf.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
 let n=audio.createBufferSource(),lp=audio.createBiquadFilter();wind=audio.createGain();n.buffer=soundBuf;n.loop=true;lp.type='lowpass';lp.frequency.value=310;wind.gain.value=0;n.connect(lp);lp.connect(wind);wind.connect(master);n.start();
 }
 if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch{audio=null}
}
function note(f,end,len,vol,type='sine',delay=0,pan=0){
 if(!audio||profile.settings.volume<=0||audio.state!=='running')return;
 let now=audio.currentTime+delay,grain=type==='noise',osc=grain?audio.createBufferSource():audio.createOscillator(),g=audio.createGain(),p=audio.createStereoPanner(),out=osc;
 if(grain){osc.buffer=soundBuf;out=audio.createBiquadFilter();osc.connect(out);out.type='lowpass'}else osc.type=type;
 out.frequency.setValueAtTime(f,now);out.frequency.exponentialRampToValueAtTime(Math.max(1,end),now+len);
 g.gain.setValueAtTime(.00001,now);g.gain.exponentialRampToValueAtTime(vol+.00001,now+.006);g.gain.exponentialRampToValueAtTime(.0001,now+len);
 out.connect(g);p.pan.value=clamp(pan,-1,1);g.connect(p);p.connect(master);if(grain)osc.start(now,rnd(0,.8));else osc.start(now);osc.stop(now+len+.01)
}
function sound(id,power=1,pan=0){
 if(!audio)return;
 const t=(f,b,d,v,w='sine',s=0)=>note(f,b,d,v*power,w,s,pan),n=(f,b,d,v,s=0)=>t(f,b,d,v,'noise',s);
 switch(id){
 case 'ui':t(770,470,.073,.083,'triangle');break;
 case 'pickup':n(3000,900,.119,.19);t(630,760,.078,.145);t(1040,1030,.097,.1,'sine',.071);break;
 case 'fire':n(6100,540,.26,.51);t(226,43,.174,.51);t(1010,90,.12,.114,'triangle');n(1240,110,.49,.24,.078);break;
 case 'side':n(4980,1410,.14,.4);t(326,61,.19,.36);t(1560,450,.106,.097,'triangle');break;
 case 'spark':t(1880,890,.075,.136,'triangle');n(8100,810,.11,.22);break;
 case 'dead':n(4500,140,.46,.71);t(245,40,.39,.53);t(1180,700,.149,.145,'triangle');break;
 case 'alert':t(558,540,.12,.2,'square');t(710,690,.13,.174,'square',.13);break;
 case 'enemy':t(220,740,.16,.17,'triangle');n(4500,210,.36,.39);t(180,48,.3,.35);break;
 case 'hurt':t(143,42,.36,.59);n(2200,117,.28,.58);break;
 case 'step':n(rnd(900,1800),95,.21,.33);t(92,47,.123,.162);break;
 case 'botstep':n(3200,200,.113,.18);t(311,126,.082,.13,'triangle');break;
 case 'click':n(3100,830,.079,.26);t(210,95,.07,.24,'square');break;
 case 'lock':n(1200,256,.186,.55);n(3800,510,.177,.34,.25);t(390,174,.061,.1,'square',.26);break;
 case 'scan':t(346,880,.32,.133,'triangle');n(971,1540,.42,.1);break;
 case 'med':n(2400,1230,.64,.26);t(620,840,.173,.097);break;
 case 'pulse':t(1000,64,.8,.37,'triangle');n(4900,76,.7,.76);break;
 case 'extract':for(let j=0;j<4;j++)t([220,330,440,660][j],[220,330,440,660][j],1.18,.21,'triangle',j*.146);break;
 case 'fail':t(177,72,1.18,.42,'triangle');n(570,125,.96,.47);break;
 case 'time':t(492,490,.13,.198,'triangle');break;
 case 'heart':t(78,53,.17,.42);t(66,44,.14,.23,'sine',.19);break;
 case 'ferry':
  for(let delay of [0,.72]){t(147,143,1.5,.21,'triangle',delay);t(220,215,1.4,.12,'sine',delay);t(293,287,1.2,.05,'sine',delay)}
  break;
 case 'train':
  for(const [j,hz] of [660,495,880].entries()){t(hz,hz,1,.145,'sine',j*.21);t(hz*2,hz*2,.58,.037,'sine',j*.21)}
  n(1200,320,1.7,.16,.4);break;
 case 'gull':t(1190,1680,.27,.06,'triangle');t(1550,792,.72,.051,'sine',.17);t(1400,806,.4,.04,'sine',.68);break;
 case 'bird':t(1780,2510,.16,.065);t(2440,1735,.19,.061,'sine',.21);break
 }
}
function spatial(id,b,strength=1){
 const v=raid.p,dx=b.x-v.x,dz=b.z-v.z,l=Math.hypot(dx,dz);
 sound(id,clamp(1-l/46)*strength,(dx*Math.cos(v.yaw)+dz*Math.sin(v.yaw))/Math.max(1,l))
}
function ambience(){
 if(!audio)return;master.gain.setTargetAtTime(profile.settings.volume,audio.currentTime,.08);
 wind.gain.setTargetAtTime(state==='play'?.15+(raid?.diff||0)*.035:.025,audio.currentTime,.21)
}
