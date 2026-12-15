// Rendering boundary. Only cosmetic values may enter from the training host.
// The rig never owns a second simulation, input listener, save or game loop.
const Ridge=(()=>{
 const version='RIDGE_VERSION';
 const controls={animeHeads:{checked:true},headStyle:{value:'silver'},
  commsOn:{checked:true},skirtOn:{checked:false},activity:{value:'rest'}};
 const $=key=>controls[key],C=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
 const {active,awake,arm,walk,limp,fn,weapon}=Lab;
 const alive=()=>!S.dead&&!S.extracted,busy=()=>!!(Lab.job||Lab.med||Lab.ext);
 const ll=()=>Math.min(fn(5),fn(7)),rl=()=>Math.min(fn(6),fn(8));
 const equipped=k=>!!(A[k]?.on&&A[k].hp>0);
 const currentPage='movement',patientActor=null,runnerActor={},actor=runnerActor;
 const depot={wear:{pack:0,rig:0,front:-1,back:-1,leg:-1}};
 let S,A,G,phase,crawlPose,pose,travel,ads,visual,seated,dirty,carried=false;
 const wallSpec=w=>w,nearby=[],solidObjects=()=>nearby;
 // No lab DOM refresh during posture changes. The HUD and footstep mixer
 // are already advanced once per frame by the field host.
 function render(){dirty=true}
 // Exposure of the existing swing-to-stance event is read-only. Fitting
 // previews can advance the pose, but only the live raid plays the sound.
 let plant=0;
 function sfx(key,power,pan){if(key==='step')plant=pan}

 /*RIDGE_RIG*/

 // Templates keep the original cuts, colours and joint frames. Index them
 // once per outfit, then move each shared point once per pose. No cached
 // world coordinates survive a frame, a collision fit or a costume change.
 const patterns=new Map(),identity=p=>p;
 function pattern(m,name,variant,build,frame,hips){
  let cut=patterns.get(name);
  if(!cut||cut.variant!==variant){
   const unique=new Map(),points=[],panels=[],pool=[];
   for(const original of build()){
    const face={...original};
    const hip=!!hips&&face.id.startsWith('hips');
    const a=face.v.map(p=>{
     const key=hip+' '+p;
     if(!unique.has(key)){unique.set(key,points.length);points.push({hip,p})}
     return unique.get(key)
    });
    panels.push({face,indices:a,positions:Array(a.length),c:face.c})
   }
   cut={variant,points,panels,pool};patterns.set(name,cut)
  }
  const {points,panels,pool}=cut;
  for(let i=0;i<points.length;i++){
   const {hip,p}=points[i];pool[i]=(hip?hips:frame)(p)
  }
  for(const q of panels){
   const {face,indices,positions}=q;
   for(let j=0;j<indices.length;j++)positions[j]=pool[indices[j]];
   face.c=q.c;face.v=positions;m.push(face)
  }
 }
 function fitLoad(m,f){
  let key=depot.wear.pack;
  for(const id of ['front1','front2','front3','back1','back2','back3'])key=2*key+(+equipped(id));
  key=2*key+(+animeHeads.checked);
  key=2*key+(+(depot.wear.front>=0));
  pattern(m,'load',key,()=>{const out=[];rigOutfit(out,identity,false);return out},f)
 }
 function fitSuit(m,rig,cloth,pants,trim){
  pattern(m,'suit',0,()=>{
   const out=[];tailoredSuit(out,{f:identity,hips:identity},cloth,pants,trim);return out
  },rig.f,rig.hips)
 }
 function fitCap(m,frame,tier){
  pattern(m,'cap',tier,()=>{
   const out=[];helmetGeo(out,identity,tier,'helmet-visible');shellTrim(out,identity);return out
  },frame)
 }
 function fitComms(m,frame,cap){
  pattern(m,'ear',cap,()=>{const out=[];commsMesh(out,identity,cap);return out},frame)
 }
 // A grasp has a rigid glove and a moving sleeve connection. Preserve the
 // latter from the source, including the small gap test at the wrist.
 const grips=new Map();
 function fitGlove(m,a){
  const {kind,frame,index,center}=a.grasp;
  const key=kind+':'+(index===2)+':'+a.sg+':'+animeHeads.checked;
  let grip=grips.get(key);
  if(!grip){
   grip={panels:[]};
   gloveMesh(grip.panels,{...a,template:grip,grasp:{...a.grasp,frame:previewBasis([0,0,0],[0,0,1]),center:[0,0,0]}});
   grips.set(key,grip)
  }
  const project=v=>inPreview(frame,add(center,v));
  const target=project(grip.anchor);
  if(Math.hypot(...sub(a.hand,target))>.002)limb(m,a.hand,target,.031,.029,grip.rubber,'glove-join',-1);
  // Index each hand separately. The other hand can be in the same pose.
  pattern(m,'grip'+key,0,()=>grip.panels,project)
 }


 function dress(style){
  controls.headStyle.value=style.headStyle==='original'?'original':'silver';
  for(const key of ['animeHeads','commsOn'])controls[key].checked=style[key]!==false;
  controls.skirtOn.checked=style.skirtOn===true;
  dirty=true
 }
 function look(){
  return {headStyle:controls.headStyle.value,animeHeads:animeHeads.checked,
   commsOn:controls.commsOn.checked,skirtOn:controls.skirtOn.checked}
 }
 function reset(tier,slot){
  S=Lab.S;A=Lab.A;K=Lab.K;
  const defaults=newKeys();
  for(const id in defaults)if(!(id in K))K[id]=defaults[id];
  K.slot=slot;K.equipment='ak';K.use=true;
  runnerActor.K=K;
  G={x:0,y:0,z:0,yaw:0,pitch:0,turn:null,contacts:{},palms:{},walkSpeed:0,
     walkDist:0,walkDX:0,walkDZ:0,gaitLength:1.27,falling:false,trav:null,wall:null,orb:null};
  phase=crawlPose=pose=travel=ads=visual=fabricClock=0;
  S.run=true;motion=newMotion();seated=false;dirty=true;
  nearby.length=0;fabrics.delete(actor);held.clear();$('activity').value='rest';
  depot.wear.pack=C(tier|0,0,2);depot.wear.rig=0;
  depot.wear.front=equipped('front1')?0:-1;
  depot.wear.back=equipped('back1')?0:-1;
  depot.wear.leg=equipped('leg')?0:-1
 }
 function synchronizeWalls(v){
  nearby.length=0;
  if(!v)return;
  for(const w of walls){
   if(w.y>v.air+1.75||w.h+w.y<v.air||w.x0>v.x+1.75||w.x1<v.x-1.75||w.z0>v.z+1.75||w.z1<v.z-1.75)continue;
   nearby.push({yaw:0,x:w.x,z:-w.z1,width:w.x1-w.x0,depth:w.z1-w.z0,height:w.y+w.h})
  }
 }
 // G and the training character use forward +Z. Fogline uses north -Z.
 // Read the resolved movement after collision to keep contacts in world space.
 // Called only on a fresh lobby instance. The field always resets from
 // the real loadout before its first frame.
 function unladen(){
  K.slot=4;K.equipment='none';depot.wear.pack=depot.wear.rig=-1
 }
 function advance(dt,v,dx,dz,axis){
  plant=0;
  held.clear();for(const key of axis)held.add(key);
  seated=!!Lab.med;
  ads=Lab.ads;visual+=dt;fabricClock+=dt;
  G.x=v.x;G.z=-v.z;G.pitch=-v.pitch;G.y=v.traverse?.onLip?0:v.air;
  G.yaw+=turn((v.traverse?.heading??v.yaw)-G.yaw);
  G.falling=!v.traverse&&(v.air>0||!!v.vy);
  const t=v.traverse;
  G.trav=t?.onLip?t:null;G.wall=G.trav;
  G.vy=v.vy||0;G.jump=!t&&G.falling;
  if(t)G.contacts={};
  if(t){
   const p=t.poseProgress;
   K.clip=t.high?'climb':'vault';K.total=t.duration;
   K.left=Math.max(.00001,K.total*(1-p));
   if(!G.trav){K.clip='';K.left=K.total=0;G.falling=true}
  }else if(traversalActive()){
   K.clip='';K.left=K.total=0
  }
  G.walkDX=dx;G.walkDZ=-dz;G.walkDist=Math.hypot(dx,dz);
  G.walkSpeed=G.walkDist/Math.max(.001,dt);
  const lateral=Math.abs(dot([dx,0,-dz],gymRight()))/Math.max(.0001,G.walkDist);
  G.gaitLength=(K.stance==='crouch'?.82:G.walkSpeed>3?1.95:limp()?.92:1.27)*(1-.22*lateral);
  const moving=G.walkDist>.0001&&!t&&!G.falling;
  const a=K.stance==='prone'||!walk()&&!limp()?'crawl':v.sprinting?'sprint':'walk';
  $('activity').value=moving?a:'rest';
  const ok=keyOK(),alt=kAlt(),f=+held.has('KeyW')-+held.has('KeyS'),
   x=alt?0:+held.has('KeyD')-+held.has('KeyA'),l=+held.has('KeyE')-+held.has('KeyQ'),
   p=alt?+held.has('KeyD')-+held.has('KeyA'):0;
  const damp=(a,b,rate)=>lerp(a,b,1-Math.exp(-dt*rate));
  /*RIDGE_STANCE*/
  K.mmb=pointer.free;K.rmb=pointer.aim;
  K.oneHand=K.mmb&&K.rmb&&canPoint();
  K.point=K.mmb&&pointer.point&&!K.rmb&&!loading();
  K.free=K.mmb&&!K.oneHand&&!K.point;
  K.camX=K.mmb?v.freeX||0:0;K.camY=K.mmb?-(v.freeY||0):0;
  { /*RIDGE_GESTURE*/ }
  K.lx=damp(K.lx,K.camX,K.oneHand?24:13);
  K.ly=damp(K.ly,K.camY,K.oneHand?24:13);
  if(K.clip==='grenade')G.orb={code:'flash',high:true,ready:1,prime:1,launched:kProgress()>.62};
  else G.orb=null;
  updateMotion(dt,!awake()?'UNCONSCIOUS':seated?'SEATED':!moving?'STANDING':
   a==='crawl'?'CRAWLING':limp()||Math.min(ll(),rl())<75?'LIMPING':v.sprinting?'SPRINTING':'WALKING')
 }
 function rig(){
  const emp=K.clip==='grenade';
  if(emp)K.clip='throw';
  try{
   const skeleton=characterRig();
   // Reproject the interpolated joints at both ends of a climb. A linear
   // crossfade of bent chains otherwise shortens the limbs for a few frames.
   if(G.trav&&(kProgress()<.2||kProgress()>.8)){
    for(const l of skeleton.legs){
     [l.knee,l.ankle]=solveChain(l.h,l.ankle,sub(l.knee,l.h),.448,.438,.10)
    }
    for(const a of skeleton.arms){
     const offset=sub(a.tip,a.hand);
     [a.el,a.hand]=solveChain(a.sh,a.hand,sub(a.el,a.sh),.29,.255,.06);
     a.tip=add(a.hand,offset)
    }
   }
   // The raid owns the ballistic arc. Fold the legs relative to that root,
   // then settle both ankles onto the real ground, including after a mantle.
   if(G.falling&&!G.trav&&crawlPose<.1&&!seated){
    const fold=ease(0,.52,G.y)*(G.jump?1:.55);
    for(const leg of skeleton.legs){
     const front=leg.sg===1,drop=ease(-3.4,3.3,G.vy);
     const goal=mix(leg.goal,[leg.sg*.14,front?.19+.085*drop:.16,front?.18:-.34],fold);
     [leg.knee,leg.ankle]=solveChain(leg.h,goal,leg.pole,.448,.438,.11);
     leg.tilt-=fold*(front?.12:.52)
    }
   }
   return skeleton
  }finally{if(emp)K.clip='grenade'}
 }
 // Match the displacement in climbRig(), including the approach before
 // the hand makes contact. The high climb ends on top in the lab. A field
 // obstacle also needs an exit and a landing at the validated far edge.
 function mountLedge(t){
  G.trav=G.wall=t;G.contacts={};G.turn=null;G.falling=false;G.y=0;
  K.clip=t.high?'climb':'vault';K.total=K.left=t.duration
 }
 function traverse(v,dt){
  const t=v.traverse;
  t.t=Math.min(1,t.t+dt/t.duration);
  const p=t.poseProgress=Math.min(1,t.t/t.carry);
  const ledge=t.high?climbFront+Math.min(.46,t.span/2):t.distance-t.approach;
  t.onLip=p<1;
  const progress=t.approach*ease(0,.2,p)+ledge*(t.high?ease(.22,.96,p):ease(.27,.91,p));
  const across=t.high?(t.distance-t.approach-ledge)*ease(1,1/t.carry,t.t/t.carry):0;
  const d=(progress+across)/t.distance;
  v.x=t.x+t.dx*d;v.z=t.z+t.dz*d;
  v.air=t.high?t.h*ease(.16,1,p)*(1-ease(t.carry+.19*(1-t.carry),1,t.t)):
   .375*Math.sin(Math.PI*ease(.18,1,p));
  if(t.t===1){v.traverse=null;v.air=0;G.contacts={};return true}
  return false
 }
 // Local sleeve pattern for the close camera. All cloth bands, the wrist
 // instrument and articulated glove geometry come from the same wardrobe.
 function forearm(sg,small){
  const m=[],fit=animeHeads.checked,w=fit?.6:1;
  // Build the forearm down its own wrist-to-elbow line. The glove keeps
  // the prop frame. Turning the entire hand with the arm made it float.
  const el=sg>0?[-.157,-.167,.176]:[.099,-.155,.213],sh=mul(el,1.86),wrist=[0,0,0];
  const size=(fit?1:.75)/.654;
  const patrol=relayStyle();
  if(patrol){
   const at=studioLower(sg,el,wrist,[1,0,0]);
   studioPart(m,'lower',sg,at,sg>0?3:4);
   studioPart(m,'elbow',sg,at,sg>0?3:4)
  }else{
  const sections=[[0,.04],[.22,.041],[.56,.047],[.72,.052],[.91,.054],[1,.051]];
  for(let j=1;j<sections.length;j++){
   const [t,a]=sections[j-1],[u,b]=sections[j];
   band(m,wrist,el,t,u,a*w,b*w,fit?ink.cloth:gearColor.olive,'fore',16)
  }
  fieldSleeve(m,sh,el,wrist,[0,0,-.06],sg,false,true,w);
  if(fit)jacketTrim(m,sh,el,wrist,sg,w);
  }
  const frame=previewBasis(wrist,[0,0,-1]);
  const kind=sg>0?small?'cup':'fore':'grip';
  const center=kind==='fore'?[-.047,.042,.019]:[-sg*(kind==='cup'?.053:.043),.014,.035];
  gloveMesh(m,{hand:wrist,sg,grasp:{frame,kind,index:small?2:0,center}});
  if(fit)styleSuit(m,false);
  if(patrol)relayFinish(m);
  for(const f of m)f.v=f.v.map(p=>mul(p,size));
  m.gripPoint=mul(inPreview(frame,center),size);
  return m
 }
 function contact(rig,shadow){
  /*RIDGE_CONTACT*/
 }
 function frame(v){
  synchronizeWalls(v);const pose=rig();
  const faces=fitToScene(bodyMesh(pose));
  if(faces.mount)faces.mount.palm=artwork[activeIndex()].grip;
  return {faces,pose,mount:faces.mount}
 }
 return {version,look,dress,reset,advance,rig,frame,contact,unladen,traverse,mountLedge,climbFront,entry:normalRig,forearm,fit:fitCharacter,mesh:bodyMesh,
  get plant(){return plant},get motion(){return motion},get prone(){return crawlPose},get sit(){return pose},
  get phase(){return phase},get course(){return G},get yaw(){return G.yaw},
  get time(){return visual},get step(){return stepPhase()},
  silverData,portraitPaint:silverPaint,frostGL,design:{fieldSculpture,artwork,relayCuts,shadeWeave,clothNormals,weaveIndex,softIndex,shadeRing,facet,enamel,jewel,piping,compass,plumage},vertex:`/*RIDGE_HEAD*/`,fragment:`/*RIDGE_FACE*/`}
})();
