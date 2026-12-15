
// Districts have separate static geometry and navigation data. Transient raid
// objects stay under dynamic; only the selected district is attached to world.
const districts={
 polar:{name:'极光观测站',code:'AR 007',en:'AURORA',tag:'雪夜阵列',trip:'冰原列车',sign:'南坡月台',theme:0xa5baff,
  stops:[[9,44,'观测日志'],[-16,-22,'雪线回执']],platform:[17,76,Math.PI]},
 ridge:{name:'北岭转运站',code:'NR 019',en:'NORTH RIDGE',tag:'山谷铁道',trip:'南线列车',sign:'南站月台',theme:0xffb45f,
  stops:[[-9,46,'南线货单'],[19,-6,'编组回执']],platform:[17,76,Math.PI]},
 bay:{name:'潮汐港',code:'TP 027',en:'TIDEBREAK',tag:'海雾码头',trip:'北岸渡轮',sign:'北岸栈桥',theme:0x81ecda,
  stops:[[10,47,'潮位记录'],[-18,-17,'港务回执']],platform:[38,-76,0]}
};
const districtCache=new Map();
let districtId='',siteArt=null;
const coastal=()=>districtId==='bay',district=()=>districts[districtId];
function switchDistrict(id){
 if(raid||id===districtId||!Object.hasOwn(districts,id))return;
 const lists=[walls,boxes,gates,landmarks,devices,exits];
 if(siteArt)world.remove(siteArt.root);
 for(const arr of lists)arr.length=0;
 districtId=id;
 if(districtCache.has(id)){
  siteArt=districtCache.get(id);
  lists.forEach((list,i)=>list.push(...siteArt.data[i]));
 }else{
  const first=world.children.length;
  siteArt={root:new T.Group(),lamps:[],rotors:[],beacons:[],paving:[]};
  if(coastal()||polar()){
    const saved=rand;rand=randomSeries(polar()?72019:84291);
    if(polar())buildPolar();else buildBay();
    rand=saved
   }
  else mapBuild();
  buildTransit();buildRecovery();buildLids();
  for(const e of exits){
   e.smoke=smoke(e.x+Math.cos(e.dir)*2.54,e.z-Math.sin(e.dir)*2.54,0x43eb95,11);
   e.smoke.visible=false
  }
  for(const o of world.children.slice(first))siteArt.root.add(o);
  siteArt.data=lists.map(a=>a.slice());
  districtCache.set(id,siteArt)
 }
 world.add(siteArt.root);
 renderer.shadowMap.needsUpdate=true;
 climate(profile.diff)
}
function shoreWater(){
 const mat=new T.ShaderMaterial({
  uniforms:{time:{value:0},storm:{value:0},haze:{value:world.fog.color}},
  vertexShader:`uniform float time; varying vec3 p;
   void main(){p=position;p.y+=.055*sin(.73*p.x-.53*p.z+time*1.71)+.083*sin(.39*p.z+time);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p; uniform float time,storm;uniform vec3 haze;
   void main(){
    vec2 v=p.xz;float t=time*.73;
    vec3 eye=normalize(cameraPosition-p);
    float j=.045*sin(v.y*.95+v.x*.66+t)+.043*cos(v.x*.85+t+sin(v.y*1.4))+.022*cos(v.y*3.4+v.x*2.2+3.*t);
    float k=.073*sin(v.y*1.83+t*2.2)+.026*cos(v.x*1.2-v.y*2.3+t*1.2);
    vec3 normal=normalize(vec3(j,1.,k));
    float fres=pow(1.-max(dot(eye,normal),0.),3.);
    vec3 sun=normalize(vec3(.5,.4,-.71));
    float wake=pow(max(dot(reflect(-eye,normal),sun),0.),92.);
    vec3 c=mix(vec3(.022,.112,.144),vec3(.295,.518,.59),fres);
    c=(c+vec3(.97,.77,.51)*wake*1.8)*(1.-storm*.42);
    float distanceToEye=length(cameraPosition-p);
    gl_FragColor=vec4(mix(c,haze,smoothstep(36.,223.,distanceToEye)),1.);
    #include <colorspace_fragment>
   }`
 });
 const sea=new T.PlaneGeometry(590,590,108,108);sea.rotateX(-Math.PI/2);sea.translate(0,-1.21,0);
 const water=new T.Mesh(sea,mat);world.add(water);siteArt.sea=mat
}
function beaconTower(x,z,h){
 const orange=0xd05632,white=0xe4e1ce;
 pole(x,h*.43,z,3.15,h*.86,white,20,.61,rough);
 for(const f of [.18,.49,.73]){
  const r=3.15-(f-.0625)*1.2285/.86+.045;
  pole(x,h*f,z,r,h*.125,orange,20,(r-.1786)/r)
 }
 pole(x,h*.87,z,2.98,.56,dark,24);pole(x,h*.905,z,1.89,1.2,white,24);
 pole(x,h*.95,z,1.45,2.14,0x394f55,18);
 pole(x,h*.95,z,1.48,1.45,0xffdd89,18,1,unlit);
 for(let j=0;j<16;j++){
  let a=TAU*j/16,b=a+TAU/16;
  const pc=(a,r,y)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];
  const [u,,v]=pc(a,2.83,0);pole(u,h*.87+.8,v,.049,1.26,dark,5);
  rod(pc(a,2.83,h*.87+1.4),pc(b,2.83,h*.87+1.4),.068,dark);
  if(!(j%2))rod(pc(a,1.49,h*.95-1.1),pc(a,1.49,h*.95+1.1),.07,dark)
 }
 pole(x,h*.95+1.56,z,1.84,1.13,rust,20,.18);pole(x,h+1.82,z,.07,3.2,dark);
 box(x,1.45,z+3.06,1.63,2.9,.21,teal);collider(x,z,6.1,6.1,h,0,'tower');shade(x,z,11,11);
 const turn=group(world,x,h*.95,z);
 const mat=new T.MeshBasicMaterial({color:0xffe1a5,transparent:true,opacity:.088,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending});
 mesh(turn,new T.CylinderGeometry(4.4,.26,54,18,1,true),mat,0,-.47,27,1,1,1,PI/2+.026);
 siteArt.beacons.push(turn)
}
function freighter(x,z,yaw,scale=1){
 const hull=group(world,x,-.77,z);hull.rotation.y=yaw;hull.scale.setScalar(scale);
 // Bow and stern sections share a chine and a continuous deck.
 const sections=[[-32,1.2,5.3],[-26,5.2,4.35],[-19,6.6,4.2],[20,6.6,4.2],[27,5.2,4.25],[29,4.1,4.34]];
 const skin=(c,section)=>{
  let vertices=[];
  const tri=(a,b,c)=>vertices.push(...a,...b,...c);
  for(let i=1;i<sections.length;i++){
   const a=section(...sections[i-1]),b=section(...sections[i]);
   for(let j=1;j<a.length;j++){tri(a[j-1],a[j],b[j]);tri(b[j],b[j-1],a[j-1])}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
  hull.add(new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide})))
 };
 skin(0x27414d,(z,w,h)=>[[-w*.88,-1.3,z],[-w,h,z],[w,h,z],[w*.88,-1.3,z]]);
 for(const s of [-1,1])skin(0xc25835,(z,w,h)=>[[s*w*.91,-.78,z],[s*w*.94,1.3,z]]);
 for(const [z,w,h] of [sections[0],sections.at(-1)])block(hull,0x304a52,0,h*.44,z,w*1.97,h*1.11,.1);
 for(let s of [-1,1])block(hull,cream,0,4.36,s<0?-21:23,10,.26,5);
 for(let i=-2;i<=1;i++)for(let j=-1;j<=1;j++)for(let h=0;h<1+(i+j+4)%3;h++){
  let c=[0x297681,0xa85135,0xbc9346,0x57616b,0x448480][(i+2+j*2+h+5)%5];
  block(hull,c,j*3.6,5.48+h*2.52,i*6.7,3.49,2.43,6.6)
 }
 for(let j=0;j<4;j++)block(hull,j===3?0xf7e3b1:0xd4d5c5,0,5.1+j*1.55,18,9.4+(j===3?2.3:0),1.45,6.8);
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)block(hull,dark,s*(j===3?5.91:4.72),5.21+j*1.55,18,.09,.6,5);
  block(hull,0x284550,0,9.84,18+s*3.41,10.3,.74,.12)
 }
 block(hull,rust,1.68,11.5,18,1.95,3,2.6);block(hull,dark,1.68,13,18,2.07,.66,2.73);
 block(hull,dark,-1,13,16.7,.16,6,.16);block(hull,cream,-1,15,16.7,3,.22,.17);
 return hull
}
function turbine(x,z,h){
 pole(x,h/2-2,z,1.32,h+4,0xe7f2f1,12,.54);box(x,h,z,2.1,2.1,4.45,cream);
 const root=group(world,x,h,z+2.51);
 for(let i=0;i<3;i++){
  const arm=group(root);arm.rotation.z=i*TAU/3;
  mesh(arm,cylinder(5,.12),0xd9e8e5,0,10,0,1,20,.28);
  block(arm,rust,0,17.8,.02,.4,.92,.2)
 }
 mesh(root,cylinder(8,.62),0xedefe9,0,0,.4,1.2,1.8,1.2,PI/2);
 siteArt.rotors.push(root)
}
function dockFence(){
 for(let s of [-1,1])for(let axis of [0,1]){
  const side=80.98*s;
  for(let k=-78;k<=78;k+=6){
   const opening=!axis&&s===-1&&k===36;
   if(!opening){
    box(axis?side:k,.71,axis?k:side,axis?.085:6,.09,axis?6:.085,cream);
    box(axis?side:k,1.23,axis?k:side,axis?.095:6,.09,axis?6:.095,yellow);
   }
   box(axis?side:k-3,.64,axis?k-3:side,.15,1.32,.15,dark);
   if(k%18===0&&!opening){pole(axis?side-s:k,.34,axis?k:side-s,.41,.68,dark);pole(axis?side-s:k,.63,axis?k:side-s,.48,.13,yellow)}
   box(axis?side:k,.056,axis?k:side,axis?.62:5.8,.1,axis?5.8:.62,(k%12)?yellow:dark)
  }
 }
}

function buildBay(){
 shoreWater();
 box(0,-1.55,0,162,3.1,162,0x939389,rough);
 for(let x=-72;x<=72;x+=16)for(let z=-72;z<=72;z+=16){
  box(x,.006,z,15.95,.011,15.95,(Math.abs(x+z)%32)?0x787e7b:0x868b84,floor)
 }
 // A north quay, two transverse roads and a service road behind the silos.
 for(const x of [0,-53,38])box(x,.012,0,8,.02,161,0x535d5d,road);
 for(const z of [-25,34])box(0,.017,z,161,.02,8,0x566161,road);
 for(let k=-77;k<81;k+=7){
  for(let x of [0,-53,38])box(x,.028,k,.135,.008,3.4,0xded3af);
  for(let z of [-25,34])box(k,.034,z,3.36,.009,.15,0xc6c3ae);
  for(let s of [-1,1])box(s*3.7,.029,k,.124,.009,6.9,yellow)
 }
 for(let j=0;j<11;j++)box(-3.6+j*.72,.036,41,.4,.01,1.6,cream);
 dockFence();
 freighter(94,-7,.022,1.15);freighter(-97,-46,-.13,.92);
 siteArt.outbound=freighter(-62,-125,Math.PI/2,.84);
 for(const [x,z,h] of [[-92,-110,42],[-53,-131,37],[-17,-123,47],[78,-145,37],[130,-96,51],[129,75,34]])turbine(x,z,h);
 beaconTower(-14,25,27);beaconTower(-99,14,22);
 crane(3,33);crane(62,-50);crane(-46,-63);
 warehouse(-30,55,26,21,6.8,'修造棚','01',0x2c7c85);
 warehouse(-28,5,22,22,6.1,'海事站','02',0x43616a,true);
 warehouse(-31,-40,26,18,6.6,'船坞配电室','03',0xc07643);
 warehouse(7,-52,27,26,8.6,'海关北库','04',0x38637b,true);
 warehouse(20,10,19,18,6.3,'港口医务所','05',0xb0553b);
 warehouse(56,50,21,24,6.2,'冷链库','06',0x657988,true);
 warehouse(59,-7,19,21,6.6,'集散中心','07',0x4a7479);
 tower(-67,7,24);tower(31,-59,28);
 device(8,-17,'signal','中继台');device(17,12,'med','复苏站');
 for(let k=0;k<3;k++){
  silo(-67,-43+10*k,15+k*1.6,0x408695);
  silo(21+10*k,68,12+k*1.9,rust)
 }
 for(let [x,z,c,across,levels] of [
  [-12,56,teal,1,2],[-9,55,rust,1,1],[-9,46,0x315671,1,2],[17,55,teal,0,1],[22,46,rust,0,2],[28,54,0xc39b59,0,2],
  [54,22,0x4d8991,1,2],[58,22,rust,1,3],[63,21,teal,1,1],[70,46,teal,1,2],[70,57,rust,1,1],
  [-59,50,teal,1,2],[-60,63,rust,1,1],[-68,52,rust,0,2],[-68,46,0x3c7388,0,1],
  [-37,25,rust,0,1],[-27,24,teal,0,2],[-62,22,rust,0,1],[-72,13,teal,1,1],[-9,-4,teal,1,1],
  [-44,-15,0xab873b,1,2],[-40,-15,rust,1,1],[-9,-35,teal,1,2],[17,-14,rust,0,1],[28,-14,teal,0,3],
  [50,-35,teal,0,3],[61,-35,rust,0,2],[61,-39,0x435664,0,1],[69,-33,rust,1,2],[24,-42,rust,1,1],
  [-26,-58,teal,0,2],[-19,-67,rust,0,3],[10,-73,rust,0,1],[-41,-70,rust,0,1],[62,-69,teal,0,2],
  [-70,-62,0xb2843c,1,1],[-64,-62,teal,1,2],[-12,77,teal,0,1],[12,77,0x9c5b45,0,1]
 ])for(let l=0;l<levels;l++)container(x,z,l===1?0xbe8746:l?0x34727a:c,!!across,l);
 for(let [x,z,c] of [[7.3,55,0x386c7a],[-23,33,0xa0572c],[32,5,teal],[37,-14,rust],[-52,13,0x53707b],[46,-64,0x8a9a9c],[-6,-43,0x353e47]])truck(x,z,c);
 for(let v of [[-3,51],[5,38],[-13,34,1],[9,23,1],[-3,13],[22,28],[49,29],[38,41],[4,-5],[22,-26],[48,-45,1],[-19,-23,1],[-46,-32],[-56,-8],[-33,40],[-9,64],[-64,24]])barrier(...v);
 for(let [x,z] of [[-25,52],[-37,58],[19,14],[22,6],[-35,6],[-26,10],[6,-57],[-1,-49],[-33,-36],[-41,-42],[55,-11],[50,54],[59,44],[-15,-11],[48,19],[24,51],[12,60],[19,37],[-63,59],[-49,67],[-38,73],[44,-31],[50,-57]]){
  crate(x,z);crate(x+.1,z+1.55)
 }
 for(let x of [-45,44])for(let z of [-67,-37,15,47,71]){
  pole(x,5,z,.14,10,0x313c43,8,.7);collider(x,z,.36,.36,10);
  box(x,10.14,z,2.63,.26,.82,dark);box(x,9.97,z,2.38,.15,.62,0xffe9b3,unlit);
  box(x,.72,z,.47,1.44,.47,0x657076)
 }
 // Stable ordering keeps the supply-chain jobs compatible on either map.
 depotExit('north',-62,-73,'西北引桥',0);
 depotExit('east',74,34,'东堤道口',-PI/2);
 depotExit('west',-74,34,'西侧应急口',PI/2);
 chest(1.1,64,'box','码头补给箱');chest(-23,57,'tech','船厂工具箱');chest(-34,52);chest(16,49);chest(33,55,'tech');
 chest(-30,11,'tech','航标工具箱');chest(-34,0);chest(-31,18,'med','急救箱');chest(25,13,'med','医疗柜');chest(15,5,'med','药品箱');
 chest(16,26);chest(-18,30);chest(-47,50,'tech');chest(-56,5);chest(-47,-19);chest(-26,-37,'tech','通行证柜');chest(-37,-45,'tech');
 chest(-12,-10,'tech');chest(23,-19,'med');chest(33,-31);chest(-19,-57);chest(-41,-54);chest(-49,-69);
 chest(1,-56,'tech');chest(14,-47);chest(8,-61,'vault','北库加密箱');chest(28,-63,'tech');
 chest(64,-12,'tech');chest(53,-2);chest(63,0,'med');chest(44,-16,'tech');chest(52,17);chest(67,28,'tech');chest(61,53);chest(52,44);
 chest(56,-44,'tech');chest(-71,-7);chest(-64,71,'med');chest(72,-61);
 sign('潮 汐 港',3,13.1,34.29,10,1.61,0,'#184352','#ffefcf','T I D E B R E A K   /   Q U A Y   0 3');
 flush()
}
function portLighting(n){
 if(coastal()){
  world.fog.color.set([0x96b5c1,0x849ba9,0x526571][n]);world.fog.density=[.0088,.012,.018][n];
  sun.color.set(0xffe0b8);skyfill.color.set(0xb4d8ef);skyfill.groundColor.set(0x83959d);
  sun.intensity*=1.04;siteArt.sea.uniforms.storm.value=n/2
 }else{sun.color.set(0xffdfac);skyfill.color.set(0xc8e0fa);skyfill.groundColor.set(0xaa947d)}
 skyMat.uniforms.marine.value=coastal()?1:0;polarLight(n)
}

const portSpawns=[
 [-12,35],[40,29],[-25,10],[12,-16],[48,-23],[6,-50],[-52,20],[39,54],[7,2],[53,-46],[-48,-41],[24,25],[-61,-9],[-20,-29],[28,-51],[7,-36]
];
