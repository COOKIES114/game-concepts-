// Aurora Observatory · elevation bearings, reflector panels and feed move together.
const polar=()=>districtId==='polar';
const polarSpawns=[[-14,35],[46,9],[-28,5],[-33,-41],[28,-24],[10,-49],[-49,19],[39,50],[8,-5],[57,-41],[-61,-45],[24,29],[-61,-11],[-23,-28],[35,-54],[2,-35]];
function antenna(x,z,r,azimuth,tilt,near=true){
 const y=r*1.09+.7,stone=0x667987,rail=0x294250,white=0xcbdadc,red=0xf08542;
 if(near){collider(x,z,r*.65,r*.65,y,0,'dish');shade(x,z,r*1.19,r*1.19)}
 pole(x,.39,z,r*.382,.8,stone,12,.91,rough);
 pole(x,y*.31,z,r*.305,y*.59,stone,12,.62,iron);
 pole(x,y*.592,z,r*.23,r*.1,rail,16);pole(x,y*.66,z,r*.22,r*.046,red,16);
 const yaw=group(world,x,y*.68,z),tube=group(yaw,0,y*.32,0);
 for(const s of [-1,1]){
  block(yaw,white,s*r*.246,.147*y,0,.086*r,.36*y,.149*r);
  block(yaw,rail,s*r*.243,.22*y,0,.09*r,.068*y,.169*r)
 }
 mesh(yaw,cylinder(12),rail,0,y*.32,0,.103*r,.64*r,.103*r,0,0,PI/2);
 mesh(tube,cylinder(12,.45),stone,0,0,.078*r,.178*r,.17*r,.178*r,-PI/2);
 const steps=near?48:28,rings=near?10:5,sag=r*.33;
 const radius=(a,u,off=0)=>V(Math.cos(a)*u*r,Math.sin(a)*u*r,.165*r+sag*u*u+off);
 const verts=[],colors=[],indices=[],joints=[];
 const link=(a,b)=>joints.push(...a.toArray(),...b.toArray());
 for(let i=0;i<steps;i++){
  const a=TAU*i/steps,b=TAU*(i+1)/steps;
  for(let j=0;j<rings;j++){
   const p=j/rings,q=(j+1)/rings;
   const tint=new T.Color([0xc6d7dd,0xabc6d3,0x95b1c1,0xdbe4e8][(i*13+j*7+Math.floor(i/5))%4]);
   if(j===rings-1&&i%12<2)tint.set(red);
   const start=verts.length/3;
   for(const v of [radius(a,p),radius(a,q),radius(b,q),radius(b,p)]){
    verts.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b)
   }
   indices.push(start,start+1,start+2,start,start+2,start+3);
   link(radius(a,q,.018),radius(b,q,.018));
   if(i%2===0)link(radius(a,p,.018),radius(a,q,.018))
  }
  if(near){
   link(radius(a,1),radius(a,1,-r*.071));link(radius(a,1,-r*.071),radius(b,1));
   link(radius(a,1,-r*.071),radius(b,1,-r*.071))
  }
 }
 const skin=new T.BufferGeometry();
 skin.setAttribute('position',new T.Float32BufferAttribute(verts,3));skin.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 skin.setIndex(indices);skin.computeVertexNormals();
 mesh(tube,skin,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,1,1,1);
 const frame=new T.BufferGeometry();frame.setAttribute('position',new T.Float32BufferAttribute(joints,3));
 tube.add(new T.LineSegments(frame,new T.LineBasicMaterial({color:0x41596a,transparent:true,opacity:.57})));
 const beam=(a,b,d,color)=>{const m=a.clone().lerp(b,.5);let bar=mesh(tube,cylinder(6),color,m.x,m.y,m.z,d,a.distanceTo(b),d);
  bar.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())};
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4;
  for(const s of [-1,1])beam(radius(a+s*.081,.947),radius(a,.067,r*.76),r*.009,rail);
  if(near)for(let j=0;j<3;j++){
   const u=a+j*PI/6;
   beam(radius(u,.13,-.18*r),radius(u,.97,-.08*r),.009*r,rail);
   beam(radius(u,.53,-.199*r),radius(u,.53),.011*r,rail)
  }
 }
 for(const [h,w,c] of [[.172,.117,rail],[.209,.093,red],[.899,.085,red],[.956,.082,white],[1.018,.038,rail]])mesh(tube,cylinder(12),c,0,0,r*h,r*w,r*.062,r*w,PI/2);
 mesh(tube,cylinder(12),material(0xffd484,false),0,0,1.058*r,.022*r,.023*r,.022*r,PI/2);
 const tip=radius(PI/2,1);
 block(tube,material(0xff6551,false),tip.x,tip.y,tip.z,.26,.25,.26);
 yaw.rotation.y=azimuth;tube.rotation.x=tilt;
 siteArt.antennae.push({yaw,tube,azimuth,tilt,seed:x*.112})
}
// Round insulated roofs, service ribs and lit vestibules adapt the shared
// walkable hangar footprint to the snowfield.
function arcticHall(x,z,w,d,h,name,code,color,door=false){
 warehouse(x,z,w,d,h,name,code,color,door);
 const top=h+.24,rad=w*.5,front=z+d*.5;
 const at=a=>[Math.sin(a)*rad,top+Math.cos(a)*rad*.38];
 for(let i=0;i<16;i++){
  const [a,b]=at((i/16-.5)*PI),[c,e]=at(((i+1)/16-.5)*PI);
  const len=Math.hypot(a-c,b-e),angle=Math.atan2(e-b,c-a);
  box(x+(a+c)/2,(b+e)/2,z,len+.065,.21,d+1.12,0xc9dbdf,rough,false,angle);
  for(let k=0;k<5;k++)box(x+(a+c)/2,(b+e)/2,z+(k/4-.5)*(d+.85),len+.042,.28,.185,0x5e778c,plain,false,angle);
  for(const s of [-1,1]){
   let height=Math.max(.2,(b+e)/2-top);
   box(x+(a+c)/2,top+height*.5,z+s*(d/2+.11),c-a+.034,height,.12,0x4f6576,iron)
  }
 }
 for(const s of [-1,1])for(const u of [-1,1]){
  const zz=z+u*(d/2+.29),xx=x+s*w*.28;
  box(xx,h-.81,zz,w*.34,.78,.15,dark);
  for(let i=-1;i<=1;i++)box(xx+i*w*.101,h-.81,zz+u*.081,w*.094,.5,.03,i===-1?0xf6b46a:0xffda9c,unlit);
  box(x+s*w*.46,h*.5,zz,.52,h+1,.47,color,iron)
 }
 for(const s of [-1,1])box(x+s*2.62,1.66,front+.33,.08,3.12,.16,0xffac55,unlit);
 lampPool(x,front+2,9,6);
 lampPool(x,z,Math.min(14,w),Math.min(13,d))
}
function lampPool(x,z,w,d,c=0xffbd7d){
 if(!siteArt.lightPool)siteArt.lightPool=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending,map:paint(128,128,b=>{
  const g=b.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#ffffff79');g.addColorStop(1,'#ffffff00');b.fillStyle=g;b.fillRect(0,0,128,128)
 })});
 stamp(planeGeo,siteArt.lightPool,c,x,.058,z,w,d,1,-PI/2)
}
function observatoryLamp(x,z,side){
 pole(x,3.17,z,.106,6.3,0x2a465c);pole(x,.584,z,.23,1.13,0xcb5a28);
 collider(x,z,.38,.38,6.3);
 box(x+side*.65,6.25,z,1.62,.19,.2,dark);
 box(x+side*1.26,6.22,z,.7,.27,1.59,0x395069);
 box(x+side*1.26,6.077,z,.58,.045,1.4,0xffd19b,unlit);
 rod([x,5.2,z],[x+side*.92,6.2,z],.048,dark);
 lampPool(x+side*1.58,z,8.8,12)
}
function polarSky(){
 const verts=[],colors=[];
 for(let j=0;j<3;j++){
  let last=null;
  for(let i=0;i<=208;i++){
   const a=TAU*i/208,r=115+j*43+6*Math.sin(8*a+j),h=9+j*11+Math.sin(a*(6+j)+1)*9+Math.sin(a*16)*6+rand(0,12);
   const pt=(rad,y)=>[rad*Math.cos(a),y,rad*Math.sin(a)];
   const pts=[pt(r*.78,-3),pt(r*.95,h*.67),pt(r,h),pt(r*1.14,h*.5)];
   if(last)for(let k=0;k<3;k++)for(const tri of [[last[k],last[k+1],pts[k+1]],[pts[k],last[k],pts[k+1]]]){
    const c=new T.Color(k===0?0x1c354b:(k===1&&h>23?0x86afc9:0x395469)).multiplyScalar(rand(.72,1.12));
    for(const v of tri){verts.push(...v);colors.push(c.r,c.g,c.b)}
   }
   last=pts
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,(1.-exp(-.000021*vFogDepth*vFogDepth))*.8);');
 world.add(new T.Mesh(g,mat));
 const snow=siteArt.snow=new T.Group();world.add(snow);
 for(let k=0;k<2;k++){
  const pts=[],count=k?365:690;
  for(let j=0;j<count;j++)pts.push(rand(-20,20),rand(-14,14),rand(-20,20));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},speed:{value:k?1.6:.86},storm:{value:0}},
   vertexShader:`uniform float time,speed,storm; varying float fade;
    void main(){float t=time*speed;vec3 p=position;
     p.x+=sin(p.z*.86+t*.84)*.75+t*(.53+storm*2.8);p.y-=t*(1.64+storm*.52);p.z+=t*.47;
     p=mod(p-cameraPosition+vec3(20.,14.,20.),vec3(40.,28.,40.))-vec3(20.,14.,20.);
     vec4 v=viewMatrix*vec4(cameraPosition+p,1.);
     gl_Position=projectionMatrix*v;gl_PointSize=clamp(16.*speed/max(-v.z,1.),.7,4.);
     fade=(1.-smoothstep(10.,20.,length(p)))*smoothstep(.6,2.,-v.z);
    }`,
   fragmentShader:`varying float fade;void main(){float a=1.-smoothstep(.06,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.85,.96,1.,a*fade*.7);}`});
  const layer=new T.Points(geo,m);layer.frustumCulled=false;snow.add(layer)
 }
}
function polarLight(n){
 const on=polar();skyMat.uniforms.polarNight.value=on?1:0;
 armLight.color.set(on?0xb9e6ff:0xffdeb0);
 armLight.intensity=on?1.59:2.65;
 if(!on)return;
 world.fog.color.set([0x365871,0x3a5971,0x65828f][n]);world.fog.density=[.008,.011,.018][n];
 sun.intensity=[1.43,1.18,.91][n];sun.color.set(0xadd1ff);
 skyfill.intensity=1.28;skyfill.color.set(0x93cfee);skyfill.groundColor.set(0x7484ac);
 for(let p of siteArt.snow.children)p.material.uniforms.storm.value=n/2
}
function animatePolar(t){
 skyMat.uniforms.skyTime.value=t;
 if(!polar())return;
 for(const a of siteArt.antennae){
  a.yaw.rotation.y=a.azimuth+.21*Math.sin(t*.17+a.seed);
  a.tube.rotation.x=a.tilt+.066*Math.sin(t*.27-a.seed)
 }
 for(let g of siteArt.snow.children)g.material.uniforms.time.value=t;
 const under=landmarks.some(l=>Math.abs(eye.position.x-l.x)<l.w/2&&Math.abs(eye.position.z-l.z)<l.d/2);
 siteArt.snow.visible=!under
}
function buildPolar(){
 siteArt.antennae=[];polarSky();
 box(0,-.27,0,222,.54,222,0xd2e4ec,rough);
 for(const s of [-1,1]){
  box(81*s,1.43,0,.72,2.86,162,0x456072,rough,true);
  if(s===1){
   box(-35,1.43,81,92,2.86,.7,0x476174,rough,true);
   box(52,1.43,81,58,2.86,.7,0x476174,rough,true)
  }else box(0,1.43,-81,162,2.86,.7,0x476174,rough,true);
  for(let j=-80;j<=80;j+=8){
   box(s*81,1.58,j,.84,3.16,.42,dark);box(s*81,2.99,j,.88,.12,.5,0xc6ddf5,unlit);
   if(s===1&&j>10&&j<24)continue;
   box(j,1.58,81*s,.42,3.16,.84,dark);
   if(j%16===0)box(j,2.99,81*s,.5,.12,.88,0xc6ddf5,unlit)
  }
 }
 for(const a of [0,-48,47]){
  box(a,.004,0,8,.011,161,0x677c8b,road);
  for(let j=-78;j<81;j+=6)box(a,.019,j,.16,.012,2.3,0xd7b066);
  for(const s of [-1,1])box(a+s*3.84,.013,0,.19,.012,161,0xc6d4da)
 }
 for(const z of [34,-25]){
  box(0,.016,z,161,.019,8,0x5d7181,road);
  for(let j=-78;j<81;j+=6)box(j,.035,z,2.3,.012,.16,0xdfb85a)
 }
 for(const p of [[-25,54,22,20,6.75,'补给舱','01',0xb75d30],[-28,9,23,24,6.4,'低温实验楼','02',0x3d7588,true],[-28,-44,23,21,6.96,'配电室','03',0xbc5839],
  [10,-50,26,23,8,'极地北库','04',0xa65234,true],[25,9,21,19,5.94,'医务舱','05',0xb84945],
  [61,52,17,19,7.8,'雪地车库','06',0x446b94],[61,-10,18,17,6.7,'气象站','07',0x3a7c8b]])arcticHall(...p);
 antenna(-10,-5,15,.39,-.62);antenna(33,-45,11.3,-.61,-.54);
 antenna(-62,58,9.9,.95,-.57);antenna(-72,-105,22,.88,-.68,false);antenna(62,-109,26,-.51,-.6,false);
 antenna(112,12,19,-1.35,-.4,false);antenna(-98,-28,20,1.23,-.73,false);
 for(let i=0;i<102;i++){
  const x=rand(-108,108),z=rand(-103,79);
  if(Math.abs(x)>84||z< -85)pine(x,z,rand(4,14),true)
 }
 for(const [x,z] of [[-4.6,55],[4.6,55],[-4.6,27],[4.6,27],[-4.6,-17],[4.6,-17],[-43.3,10],[-43.3,55],[42,11],[42,56],[-52,-39],[51,-43],[14,-33],[-20,37],[29,38]])observatoryLamp(x,z,x<0?1:-1);
 for(const s of [-1,1]){
  box(s*5.21,3.25,42,.31,6.5,.51,dark,iron,true);
  box(s*5.21,1.34,42,.41,2.12,.67,0xc66232);
  box(s*5.21,5.91,42,.33,.42,.52,0xffb251,unlit);
  for(let n=0;n<3;n++)rod([s*5.15,3.96+.54*n,42],[s*(3.63+.5*n),5.9,42],.074,dark)
 }
 box(0,6.16,42,10.9,1.78,.62,0x234557,iron);
 sign('极 光 观 测 站',0,6.14,42.324,10.48,1.63,0,'#142e46','#f7f9ff','A U R O R A     /     A R R A Y    0 7');
 box(0,7.1,42,11,.14,.94,0xc6dde1);
 for(let s of [-1,1])box(s*2.5,5.24,42,3.78,.085,.32,0xffca8d,unlit);
 for(let j=0;j<8;j++){
  box(-52,3.02,-60+j*15,.31,6,.44,0x405465,iron,true);
  if(j<7)cable([-52,5.95,-60+j*15],[-52,5.95,-45+j*15],.67)
 }
 for(const [x,z,c,k,l] of [[15,55,rust,1,2],[30,62,teal,0,1],[32,48,0xd67737,1,1],[-40,52,rust,1,2],[-63,12,teal,1,2],[-63,23,rust,0,1],[-40,-18,teal,0,2],
 [-26,-13,0xb54e39,1,1],[-11,18,0xc77830,0,1],[15,-16,0x34687d,1,1],[36,-14,rust,0,2],[57,14,teal,1,2],[69,21,rust,0,2],
 [56,-35,rust,0,1],[68,-41,teal,1,1],[52,-51,rust,1,2],[17,-70,rust,0,1],[-22,-69,teal,1,2],[-61,-51,teal,0,2],[-60,-37,rust,1,1]]){
  for(let i=0;i<l;i++)container(x,z,i?0xe5ddc7:c,!!k,i);
  box(x,l*3+.036,z,k?3.06:8.07,.11,k?8.07:3.06,0xe3eef1,rough)
 }
 for(let [x,z] of [[-6,59],[41,45],[-63,43],[31,-6],[-27,-23],[-46,-53],[54,-67]])truck(x,z,0xbc5832);
 for(let v of [[-2,55],[5.6,37],[2,20],[14,26],[-20,30],[-41,16,1],[-15,-13,1],[19,-27],[-12,-31],[39,30],[58,31],[48,-4],[42,-56],[52,-28],[-51,26],[-67,-17],[-59,-62],[-5,-49,1]])barrier(...v);
 for(const [x,z] of [[16,66],[-31,50],[-18,60],[-35,6],[-20,13],[-35,-50],[-24,-45],[-44,-38],[5,-52],[19,-57],[19,5],[17,13],[55,49],[65,58],[64,-15],[69,45],[57,-50],[-55,56],[-41,40],[37,19],[-53,-10],[26,-61],[-9,25]])crate(x,z,1.51,1.4);
 tower(69,-62,19);tower(-71,-32,21);
 for(let z of [-54,-45,-36])silo(-71,z,12,0x4a6c7f);
 device(-9,-14,'signal','中继台');device(26,6,'med','复苏站');
 depotExit('north',-48,-73,'冰谷隧道',0);depotExit('east',74,34,'东坡营地',-PI/2);depotExit('west',-74,34,'西侧应急口',PI/2);
 chest(1.1,64,'box','雪原补给箱');chest(-22,57,'tech','补给舱工具箱');chest(-31,56);chest(23,57);chest(38,67,'tech');chest(-26,11,'tech','低温实验箱');
 for(let [x,z,k,n] of [[-35,16],[-21,4],[-29,0,'med','急救箱'],[20,14,'med','保温药箱'],[28,14,'med','医疗柜'],[30,5,'med','急救箱'],[-32,-43,'tech','通行证柜'],
 [-23,-48],[-31,-38,'tech'],[-60,-42],[55,-10],[65,-5,'tech'],[62,-16],[59,55],[64,44,'tech'],[10,-56,'vault','极地加密箱'],[1,-55],[15,-45,'tech'],[3,-44],[19,-54,'tech'],
 [-40,47],[-67,48,'tech'],[-61,7],[70,14],[64,26],[60,-30,'tech'],[57,-64],[40,-63,'med','医疗柜'],[26,-35],[26,45],[9,22],[11,-10,'tech'],[-15,12],[-22,-16],[-50,-3],[-39,-59]])chest(x,z,k,n);
 flush()
}
