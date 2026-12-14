// Local atmospheric effects and one contested delivery per raid.
const vaporMap=paint(96,96,b=>{const g=b.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#ffffffff');g.addColorStop(.45,'#ffffffa0');g.addColorStop(1,'#ffffff00');b.fillStyle=g;b.fillRect(0,0,96,96)});
function smoke(x,z,c,h=11){
 const g=group(world,x,0,z);
 for(let i=0;i<14;i++){
  let q=new T.Sprite(new T.SpriteMaterial({map:vaporMap,color:c,opacity:.3,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  g.add(q)
 }
 g.userData.h=h;return g
}
function plume(g,t){
 let h=g.userData.h;
 for(let i=0;i<g.children.length;i++){
  let q=g.children[i],a=(t*.195+i/14)%1,scale=.48+a*3.3;
  q.position.set(Math.cos(t*.85+i)*a*.54+a*a*2.4,.46+a*h,Math.sin(t*.64+i)*a*.55+.52*a);
  q.scale.set(scale,scale*1.4,1);q.material.opacity=(1-a)*.52;q.material.rotation=i*.92+t*.125
 }
}
switchDistrict(profile.district||'ridge');
const rainGeo=new T.BufferGeometry(),rainPoints=new Float32Array(580*6),rainRandom=randomSeries(341);
for(let j=0;j<rainPoints.length;j+=6){
 let x=rainRandom(-17,17),y=rainRandom(0,17),z=rainRandom(-17,17);
 rainPoints.set([x,y,z,x-.081,y+.46,z-.04],j)
}
rainGeo.setAttribute('position',new T.BufferAttribute(rainPoints,3).setUsage(T.DynamicDrawUsage));
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xddebee,transparent:true,opacity:.28,depthWrite:false}));rain.frustumCulled=false;world.add(rain);
const fireflyGeo=new T.BufferGeometry(),flecks=new Float32Array(570*3);
for(let i=0;i<flecks.length;i+=3)flecks.set([rainRandom(-24,24),rainRandom(.25,9),rainRandom(-24,24)],i);
fireflyGeo.setAttribute('position',new T.BufferAttribute(flecks,3));
let motes=new T.Points(fireflyGeo,new T.PointsMaterial({size:.047,transparent:true,color:0xffdea3,sizeAttenuation:true,map:vaporMap,opacity:.86,depthWrite:false,blending:T.AdditiveBlending}));world.add(motes);
let weatherLast=0;
function weather(t,diff){
 const dt=clamp(t-weatherLast,0,.1);weatherLast=t;
 motes.visible=!polar()&&diff!==2;rain.visible=!polar()&&diff===2;
 if(motes.visible){motes.position.set(eye.position.x+Math.sin(t*.054)*6,Math.sin(t*.29)*.21,eye.position.z);motes.rotation.y=t*.026}
 if(rain.visible){
 rain.position.set(eye.position.x,0,eye.position.z);
 for(let i=0;i<rainPoints.length;i+=6){
  let x=rainPoints[i]+dt*3.15,y=rainPoints[i+1]-dt*18.2,z=rainPoints[i+2]+dt*1.58;
  if(x>17)x-=34;if(z>17)z-=34;if(y<.08)y+=17;
  let under=landmarks.some(o=>Math.abs(x+eye.position.x-o.x)<o.w/2+.25&&Math.abs(z+eye.position.z-o.z)<o.d/2+.25);
  rainPoints[i]=x;rainPoints[i+1]=y;rainPoints[i+2]=z;rainPoints[i+3]=x-(under?0:.081);rainPoints[i+4]=y+(under?0:.46);rainPoints[i+5]=z-(under?0:.04)
 }
 rainGeo.attributes.position.needsUpdate=true
 }
 for(let e of exits){
 e.smoke.visible=!!raid&&exitActive(e,raid);
 if(e.smoke.visible)plume(e.smoke,t)
 }
 if(raid?.drop?.landed)plume(dropSmoke,t)
}
const carrier=group(world),cargo=group(world),chute=group(cargo),props=[],dropSmoke=smoke(0,0,0xff9238,14);
function localBeam(parent,a,b,size,c){
 let vec=b.clone().sub(a),q=mesh(parent,cylinder(7),c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,size,vec.length(),size);
 q.quaternion.setFromUnitVectors(V(0,1,0),vec.normalize());return q
}
function airframe(){
 carrier.visible=cargo.visible=dropSmoke.visible=false;
 let hull=0x455558,trim=0xe19a3d;
 block(carrier,hull,0,0,0,7.6,1.84,2.48);block(carrier,trim,2.69,-.05,0,2.92,1.97,2.56);
 block(carrier,0x172627,3.93,.21,0,1.13,1.1,2.36,0,0,.24);
 block(carrier,0xa9b6b2,-4.65,.23,0,2.27,.93,.73,0,0,-.23);
 block(carrier,trim,-5.64,1.04,0,1.04,2.13,.25,0,0,.34);
 for(let a of [-1,1]){
  block(carrier,dark,0,-1.23,a*.84,6.4,.16,.24);
  for(let b of [-1,1]){
   localBeam(carrier,V(1.42*a,0,0),V(2.66*a,.42,3.14*b),.3,hull);
   mesh(carrier,cylinder(12),a===1?trim:hull,2.66*a,.49,3.14*b,.61,1.16,.61);
   const rotor=group(carrier,2.66*a,1.2,3.14*b);props.push(rotor);
   for(let r of [0,PI/2])block(rotor,dark,0,0,0,4.78,.067,.19,0,r);
   block(carrier,glow(b>0?0xff713c:0xb6ffdf),a*2.66,.018,3.14*b,.82,.07,.83)
  }
 }
 block(cargo,0xb05d2b,0,.58,0,1.5,1.12,1.26);block(cargo,dark,0,1.21,0,1.58,.16,1.31);
 for(let u of [-.55,.55]){block(cargo,0x323f3f,u,.66,0,.14,1.36,1.41);block(cargo,trim,u,.81,0,.113,.25,1.47)}
 for(let u of [-1,1]){block(cargo,0xf1d5a2,0,.63,.64*u,.51,.17,.05);block(cargo,0xf1d5a2,0,.63,.64*u,.16,.53,.05)}
 const canopy=new T.SphereGeometry(3.85,12,5,0,TAU,0,PI*.47),fabric=new T.MeshLambertMaterial({color:0xd76c2e,side:T.DoubleSide});
 mesh(chute,canopy,fabric,0,6.78,0,1,.58,1);
 for(let i=0;i<12;i++){
 let a=i*TAU/12;localBeam(chute,V(.64*Math.sin(a),1.32,.58*Math.cos(a)),V(3.82*Math.sin(a),7,3.82*Math.cos(a)),.019,cream);
 if(i%3===0)mesh(chute,new T.SphereGeometry(3.869,3,5,a,PI/7,0,PI*.47),0xd9cfb2,0,6.78,0,1,.58,1)
 }
}
airframe();
function supplySites(){
 const candidates=polar()
  ?[[0,-17],[0,6],[-48,23],[47,16],[-48,-25],[42,-25],[26,34],[58,34],[-35,34]]
  :coastal()
  ?[[0,-18],[38,18],[35,-29],[-53,-21],[-53,34],[-13,18],[33,34],[0,3],[60,34]]
  :[[15,3],[-24,4],[0,4],[-15,-13],[26,8],[25,-7],[-44,11],[-45,-4],[0,-13]];
 return candidates.filter(([x,z])=>!solid(x,z,2.1,0,35)
  &&!landmarks.some(l=>Math.abs(l.x-x)<l.w/2+2&&Math.abs(l.z-z)<l.d/2+2))
}
function prepareDrop(r){
 const [x,z]=pick(supplySites());
 r.drop={x,z,id:'drop',n:'应急空投',eta:Math.floor(rnd(67,91)),announced:false,landed:false};
 carrier.visible=cargo.visible=chute.visible=dropSmoke.visible=false
}
function airdrop(r,dt){
 const d=r.drop,t=r.time-d.eta;
 if(t< -24)return;
 if(!d.announced){
  d.announced=true;sound('scan');say('空投即将抵达 · M 查看落点',5)
 }
 if(t<13){
  carrier.visible=true;carrier.position.set(d.x+(t+9)*9.2,36+Math.sin(t*.48)*.61,d.z);carrier.rotation.x=Math.sin(t*.41)*.05;
  for(let [i,q] of props.entries())q.rotation.y+=dt*(i%2?50:-50);
  if(!d.sound||r.time>d.sound){d.sound=r.time+.31;let vol=clamp(1-dist(carrier.position,r.p)/135)*.29;
   note(90,65,.79,vol,'triangle',0,clamp((carrier.position.x-r.p.x)/60,-1,1));note(550,420,.53,vol*.7,'noise')
  }
 }else carrier.visible=false;
 if(t>=-9&&t<0){
  cargo.visible=true;let a=t+9,k=clamp((a-.61)/1.21);
  // The first half second is free fall. The canopy reduces descent to a drift.
  let y=a<.52?34-.5*9.81*a*a:(34-.5*9.81*.52*.52)*(-t/8.48);
  cargo.position.set(d.x+Math.sin(a*1.17)*.87*(-t/9),y,d.z+Math.cos(a*1.17)*.45*(-t/9));
  chute.visible=k>0;chute.scale.set(k,.31+.69*k,k);chute.rotation.z=Math.sin(t*1.79)*.063;cargo.rotation.z=Math.sin(t*1.79)*.052*(-t/9)
 }
 if(t>=0&&!d.landed){
  d.landed=true;chute.visible=false;cargo.visible=true;cargo.position.set(d.x,0,d.z);cargo.rotation.z=0;
  dropSmoke.visible=true;dropSmoke.position.set(d.x+.86,0,d.z);
  d.box={x:d.x,z:d.z,n:d.n,kind:'drop',opened:false,bag:{gold:1,chip:2,key:1,aid:1,cell:2,[pick(['drift','echo'])]:1}};
  r.loot.push(d.box);say('空投已落地 · 巡逻机正在接近',4.5);spatial('dead',d,.77);
  let near=r.bots.filter(q=>!q.dead&&!q.boss&&!q.see).sort((a,b)=>dist(a,d)-dist(b,d)).slice(0,2+r.diff);
  for(let b of near){b.alert=23;b.target={x:d.x,z:d.z};b.investigate=true;b.wait=b.nav=0}
 }
 if(d.landed&&!d.box.wall&&dist(r.p,d)>1.85&&!r.bots.some(b=>!b.dead&&dist(b,d)<1.85)){
  d.box.wall=collider(d.x,d.z,1.5,1.26,1.27,0,'crate');navSetup()
 }
 if(d.landed&&d.box.opened){dropSmoke.visible=false;if(r.tag===d){r.tag=null;r.pathAge=0}}
}
