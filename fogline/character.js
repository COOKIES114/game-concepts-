// Feed the V0.19.3 joint solver directly to a reusable, double-sided triangle
// buffer. The same surfaces are drawn by the original lab and the field view.
const actorGeo=new T.BufferGeometry(),actorRoot=group(world),actor=new T.Mesh(actorGeo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
actorRoot.add(actor);actor.frustumCulled=false;actor.receiveShadow=true;
const actorShadeMat=shadowMat.clone();actorShadeMat.vertexColors=false;
const actorShade=mesh(actorRoot,planeGeo,actorShadeMat,0,.073,0,1.51,1.25,1,-PI/2);
const actorPack=group(actorRoot),actorColor=new Map();
actorRoot.visible=false;
for(let attr of ['position','color','normal'])actorGeo.setAttribute(attr,new T.BufferAttribute(new Float32Array(18000*3),3).setUsage(T.DynamicDrawUsage));
function harness(){
 const p=actorPack;
 block(p,0x334342,0,-.075,-.279,.35,.42,.138);
 block(p,0x62674f,0,-.068,-.32,.33,.37,.117);
 block(p,0x3b4941,0,-.15,-.39,.255,.142,.074);
 block(p,0x292f2e,0,-.102,-.427,.26,.035,.02);
 block(p,0xd5a448,0,-.104,-.441,.077,.022,.005);
 block(p,0x293432,0,.057,-.383,.326,.049,.035);
 block(p,0x8c926f,0,.12,-.305,.37,.083,.12);
 for(let u of [-1,1]){
  block(p,0x273134,.12*u,-.058,-.38,.04,.424,.022);
  block(p,0x171f22,.12*u,.111,-.299,.045,.117,.153);
  block(p,0x29352f,.173*u,-.127,-.301,.081,.21,.124);
  block(p,0x41483a,.18*u,-.167,-.363,.047,.108,.037);
  block(p,0x262f2b,.132*u,.109,-.108,.057,.045,.315,-.26);
 }
 block(p,glow(0x8bf2d3),0,.061,-.403,.126,.012,.008);
 block(p,0x252e30,-.169,.088,-.29,.014,.35,.014,0,0,.067)
}
harness();
function skinAvatar(r){
 const rig=Lab.rig(),faces=Lab.mesh(rig),buf=actorGeo.attributes;
 const pos=buf.position.array,nor=buf.normal.array,tint=buf.color.array;
 let n=0,sa=V(),sb=V(),sc=V(),low=Infinity;
 for(const f of faces){
  let v=f.v,K=f.c,cid=(K[0]|0)*65536+(K[1]|0)*256+(K[2]|0);
  if(!actorColor.has(cid))actorColor.set(cid,new T.Color(cid));
  let c=actorColor.get(cid);
  sa.fromArray(v[0]);sb.fromArray(v[1]).sub(sa);sc.fromArray(v[2]).sub(sa);sb.cross(sc).normalize();
  for(let j=2;j<v.length;j++){
   for(let index of [0,j-1,j]){
    let a=v[index];low=Math.min(low,a[1]);
    pos[n]=a[0];pos[n+1]=a[1];pos[n+2]=a[2];
    nor[n]=sb.x;nor[n+1]=sb.y;nor[n+2]=sb.z;
    tint[n]=c.r;tint[n+1]=c.g;tint[n+2]=c.b;n+=3
   }
  }
 }
 if(n>pos.length)throw Error('Player draw buffer exceeded');
 for(let attr of Object.values(buf)){
  attr.clearUpdateRanges();attr.addUpdateRange(0,n);attr.needsUpdate=true
 }
 actorGeo.setDrawRange(0,n/3);
 // Ground contact comes from the foot positions in the animation, except when
 // the collision mover owns the character's world-space height.
 let y=.042+(r.p.air>0?r.p.air-low:0);
 actor.position.y=y;
 let f=rig.f,origin=V(...f([0,0,0])),x=V(...f([1,0,0])).sub(origin).normalize(),z=V(...f([0,0,1])).sub(origin).normalize();
 let by=z.clone().cross(x).normalize();z.crossVectors(x,by).normalize();
 actorPack.position.copy(origin);actorPack.position.y+=y;
 let shell=0;for(let k of ['back1','back2','back3'])if(Lab.A[k].on&&Lab.A[k].hp>0)shell+=.016+.0003*Lab.A[k].max;
 actorPack.position.addScaledVector(z,.07-shell);actorPack.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,by,z));
 actorPack.visible=Lab.awake()&&!Lab.med;
 actorShade.scale.y=1.15+Lab.crawl*1.5;actorShadeMat.opacity=1-r.p.air*.48;
 r.actorAt=r.time
}
function shoulderCamera(r,dir,pitch){
 let v=r.p,ret=el('sight'),cross=el('confirm');
 actorRoot.visible=false;
 let screenX=50,screenY=50;
 if(r.third&&Lab.ads<.07){
  let u=V(Math.sin(dir)*Math.cos(pitch),Math.sin(pitch),-Math.cos(dir)*Math.cos(pitch));
  let sideways=V(Math.cos(dir),0,Math.sin(dir));
  let boom=u.clone().multiplyScalar(-2.86).addScaledVector(sideways,.69);boom.y+=.29;
  let frac=ray(v.ex,v.eye,v.ez,boom.x,boom.y,boom.z,1,null,.18).limit;
  if(frac<1)frac=Math.max(0,frac-.072);
  v.camera=Math.min(frac,damp(v.camera??frac,frac,12,r.frame||.016));
  if(v.camera>.31){
   actorRoot.visible=true;
   actorRoot.position.set(v.x,0,v.z);actorRoot.rotation.y=PI-v.yaw;
   if(r.actorAt==null||r.time-r.actorAt>=.016||r.time<r.actorAt)skinAvatar(r);
   let a=eye.position.clone(),range=ray(a.x,a.y,a.z,u.x,u.y,u.z,85).limit;
   for(let b of r.bots)if(!b.dead){
    let k=b.boss?1.19:1;
    for(let h of [.42,1.03,1.49])range=Math.min(range,sphereHit(a,u,V(b.x,h*k,b.z),.44*k))
   }
   eye.position.addScaledVector(boom,v.camera);eye.position.y=Math.max(.23,eye.position.y);
   eye.updateMatrixWorld();
   let target=a.addScaledVector(u,Math.max(.4,range)).project(eye);
   screenX=clamp(50+target.x*50,2,98);screenY=clamp(50-target.y*50,2,98)
  }
 }
 ret.style.left=cross.style.left=screenX+'%';ret.style.top=cross.style.top=screenY+'%';
 return actorRoot.visible
}
