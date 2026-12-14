// FOGLINE / the station. Metres, +X east and -Z north.
const renderer=new T.WebGLRenderer({canvas:el('scene'),antialias:true,powerPreference:'high-performance',alpha:false});
renderer.autoClear=false;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const world=new T.Scene(),eye=new T.PerspectiveCamera(74,1,.045,460),armsScene=new T.Scene(),armsCam=new T.PerspectiveCamera(58,1,.015,10);
eye.rotation.order='YXZ';armsCam.rotation.order='YXZ';
const sun=new T.DirectionalLight(0xffdfac,2.48),skyfill=new T.HemisphereLight(0xc8e0fa,0xaa947d,1.62);
sun.position.set(83,83,-125);sun.castShadow=true;sun.shadow.normalBias=.035;sun.shadow.bias=-.00017;sun.shadow.radius=2;
Object.assign(sun.shadow.camera,{left:-105,right:105,bottom:-108,top:108,near:4,far:350});sun.shadow.camera.updateProjectionMatrix();
world.add(sun,sun.target,skyfill);world.fog=new T.FogExp2(0xdfccb0,.0107);world.background=new T.Color(0xdfccb0);
const armLight=new T.DirectionalLight(0xffdeb0,2.65);armLight.position.set(-1,4,2);
armsScene.add(armLight,new T.HemisphereLight(0xd3e8ff,0x827868,1.85));
let resolution=1;
function resize(){
 if(renderer.domElement?.parentElement?.id==='mannequin'){resizePortrait();return}
 let w=innerWidth,h=innerHeight,s=profile.settings;
 let dpi=Math.min(devicePixelRatio,[.82,1.2,1.8][s.quality],Math.sqrt([1050000,2400000,4300000][s.quality]/(w*h)))*resolution;
 renderer.setPixelRatio(dpi);renderer.setSize(w,h,false);
 for(let c of [eye,armsCam]){c.aspect=w/h;c.updateProjectionMatrix()}
 let size=[1536,3072,4096][s.quality];
 if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null;renderer.shadowMap.needsUpdate=true}
}
window.addEventListener('resize',resize);resize();
let rand=randomSeries(19771);
const walls=[],boxes=[],gates=[],landmarks=[],devices=[],exits=[],batches=new Map(),dynamic=new T.Group(),deco=new T.Group();
world.add(dynamic,deco);
const cubeGeo=new T.BoxGeometry(), planeGeo=new T.PlaneGeometry(),geoCache=new Map(),matCache=new Map();
function cylinder(n=10,top=1){let k=n+'_'+top;if(!geoCache.has(k))geoCache.set(k,new T.CylinderGeometry(top,1,1,n));return geoCache.get(k)}
function paint(w,h,draw,repeat=false){
 let c=document.createElement('canvas');c.width=w;c.height=h;let b=c.getContext('2d');draw(b,w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),6);
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function surface(type){
 let t=paint(512,512,(b,w,h)=>{
 b.fillStyle=type==='grass'?'#c1c1ad':'#dfdfdf';b.fillRect(0,0,w,h);
 for(let k=0;k<3;k++)for(let j=0;j<[260,10000,62000][k];j++){
 let x=rand(0,512),y=rand(0,512),r=rand(.1,[70,8,2.2][k]);b.fillStyle=rand()>.46?'#ffffff':'#25251d';b.globalAlpha=rand(.015,[.06,.16,.4][k]);
 if(type==='grass'&&k===1)b.fillRect(x,y,r,rand(2,15));else b.fillRect(x,y,r,rand(.7,r+1));
 }
 b.globalAlpha=1;
 if(type==='slab'||type==='floor'){
 for(let i=0;i<512;i+=256){b.fillStyle='#0003';b.fillRect(i,0,2,512);b.fillRect(0,i,512,2);b.fillStyle='#fff4';b.fillRect(i+2,0,2,512);b.fillRect(0,i+2,512,2);
 for(let j=0;j<512;j+=256)for(let u of [18,238])for(let v of [18,238]){b.fillStyle='#3a373149';b.beginPath();b.arc(i+u,j+v,3,0,TAU);b.fill()}}
 }
 if(type==='iron'){
 for(let j=0;j<512;j+=32){b.fillStyle='#24282a44';b.fillRect(j,0,5,512);b.fillStyle='#ffffff99';b.fillRect(j+6,0,3,512);b.fillStyle='#52544b22';b.fillRect(j+10,0,10,512);
 for(let h of [12,253,500]){b.fillStyle='#38372066';b.fillRect(j+23,h,4,4)}}
 }
 if(type==='road'||type==='floor')for(let i=0;i<24;i++){let x=rand(0,512),y=rand(0,512);b.beginPath();b.moveTo(x,y);for(let j=0;j<16;j++){x+=rand(-9,7);y+=rand(-3,8);b.lineTo(x,y)}b.strokeStyle='#251d1536';b.lineWidth=rand(.5,2);b.stroke()}
 if(type==='bark')for(let i=0;i<400;i++){b.fillStyle=rand()>.5?'#2f231837':'#fff3';b.fillRect(rand(0,512),rand(0,512),rand(1,10),rand(15,160))}
 },true);
 return new T.MeshLambertMaterial({map:t,vertexColors:true})
}
const rough=surface('slab'),iron=surface('iron'),grass=surface('grass'),road=surface('road'),floor=surface('floor'),bark=surface('bark'),plain=new T.MeshLambertMaterial({vertexColors:true}),unlit=new T.MeshBasicMaterial({vertexColors:true}),leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function material(color,lit=true){let k=color+'_'+lit;if(!matCache.has(k))matCache.set(k,lit?new T.MeshLambertMaterial({color}):new T.MeshBasicMaterial({color}));return matCache.get(k)}
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(g,geo,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const q=new T.Mesh(geo,typeof m==='object'?m:material(m));g.add(q);q.position.set(x,y,z);q.scale.set(w,h,d);q.rotation.set(rx,ry,rz);return q
}
const block=(g,...a)=>mesh(g,cubeGeo,...a);
const vec=V(),col=new T.Color(),matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),euler=new T.Euler(),quat=new T.Quaternion(),trans=V(),scale3=V();
function stamp(geo,m,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 if(!batches.has(m))batches.set(m,{p:[],n:[],c:[],u:[],i:[]});
 let b=batches.get(m),pos=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,base=b.p.length/3;
 matrix.compose(trans.set(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale3.set(w,h,d));normalMatrix.getNormalMatrix(matrix);col.set(color);
 const unit=m===road||m===grass?7:m===iron?3:4;
 for(let i=0;i<pos.count;i++){
  vec.fromBufferAttribute(pos,i).applyMatrix4(matrix);b.p.push(vec.x,vec.y,vec.z);
  vec.fromBufferAttribute(n,i).applyMatrix3(normalMatrix);b.n.push(vec.x,vec.y,vec.z);
  let k=geo===cubeGeo&&vec.y<.1&&pos.getY(i)<0?.77:1;b.c.push(col.r*k,col.g*k,col.b*k);
  let u=uv.getX(i),v=uv.getY(i);
  if(m.map?.wrapS===T.RepeatWrapping){u*=Math.max(.25,(geo===cubeGeo?(Math.abs(n.getX(i))>.5?d:w):w*5)/unit);v*=Math.max(.25,(geo===cubeGeo&&Math.abs(n.getY(i))>.5?d:h)/unit)}
  b.u.push(u,v)
 }
 if(geo.index)for(let i of geo.index.array)b.i.push(base+i);else for(let i=0;i<pos.count;i++)b.i.push(base+i)
}
function flush(){
 for(let [m,b] of batches){
  let geo=new T.BufferGeometry();
  for(let [n,k,s] of [['position','p',3],['normal','n',3],['color','c',3],['uv','u',2]])geo.setAttribute(n,new T.Float32BufferAttribute(b[k],s));
  geo.setIndex(b.i);
  let q=new T.Mesh(geo,m);q.castShadow=q.receiveShadow=!m.isMeshBasicMaterial;q.frustumCulled=false;world.add(q)
 }
 batches.clear()
}
function collider(x,z,w,d,h,y=0,tag=''){let o={x,z,w,d,h,y,tag,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2};walls.push(o);return o}
function box(x,y,z,w,h,d,c,m=plain,collide=false,rz=0,ry=0,rx=0){
 stamp(cubeGeo,m,c,x,y,z,w,h,d,rx,ry,rz);
 if(collide)return collider(x,z,w,d,h,y-h/2,collide===true?'wall':collide)
}
function pole(x,y,z,r,h,c,n=10,top=1,m=plain){stamp(cylinder(n,top),m,c,x,y,z,r,h,r)}
function rod(a,b,r,c,m=plain,n=6){
 const v=V(...b).sub(V(...a)),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize()),e=new T.Euler().setFromQuaternion(q,'YXZ');
 stamp(cylinder(n),m,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,v.length(),r,e.x,e.y,e.z)
}
function cable(a,b,dip=1.3){
 let p=a;for(let j=1;j<=9;j++){let k=j/9,q=a.map((v,i)=>v+(b[i]-v)*k-(i===1?Math.sin(k*PI)*dip:0));rod(p,q,.026,0x242b2a,plain,4);p=q}
}
function stripe(x,y,z,w,h,dir=1,bg='#1b2524',fg='#edae46'){
 const k='stripe'+bg+fg;if(!matCache.has(k))matCache.set(k,new T.MeshLambertMaterial({vertexColors:true,map:paint(256,128,(b)=>{b.fillStyle=bg;b.fillRect(0,0,256,128);b.fillStyle=fg;for(let j=-128;j<384;j+=128){b.beginPath();b.moveTo(j,128);b.lineTo(j+90,0);b.lineTo(j+154,0);b.lineTo(j+64,128);b.fill()}},true)}));
 for(let i=0;i<Math.ceil(w/(2*h));i++){let n=Math.ceil(w/(2*h));stamp(planeGeo,matCache.get(k),0xffffff,x-w/2+(i+.5)*w/n,y,z,w/n,h,1,0,dir===1?0:PI)}
}
function sign(text,x,y,z,w,h,dir=0,bg='#1e3334',fc='#f0eadd',sub=''){
 let key='t'+text+bg+fc+sub;
 if(!matCache.has(key))matCache.set(key,new T.MeshLambertMaterial({vertexColors:true,map:paint(768,Math.max(100,Math.round(768*h/w)),(b,W,H)=>{
  b.fillStyle=bg;b.fillRect(0,0,W,H);b.strokeStyle=fc;b.lineWidth=3;b.strokeRect(9,9,W-18,H-18);
  b.fillStyle=fc;b.textAlign='center';b.textBaseline='middle';
  b.font='900 '+Math.floor(H*(sub?.52:.66))+'px "Microsoft YaHei",Arial';b.fillText(text,W/2,H*(sub?.41:.53),W-60);
  if(sub){b.font='bold '+Math.round(H*.155)+'px monospace';b.fillText(sub,W/2,H*.81,W-50)}
  for(let i=0;i<1400;i++){b.fillStyle=rand()>.5?'#fff2':'#0002';b.fillRect(rand(0,W),rand(0,H),rand(1,7),rand(.6,3))}
 })}));
 stamp(planeGeo,matCache.get(key),0xffffff,x,y,z,w,h,1,0,dir)
}
const shadowMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,map:paint(128,128,b=>{let g=b.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#110e09a8');g.addColorStop(.55,'#110e0959');g.addColorStop(1,'#110e0900');b.fillStyle=g;b.fillRect(0,0,128,128)})});
function shade(x,z,w,d){stamp(planeGeo,shadowMat,0xffffff,x,.048,z,w,d,1,-PI/2)}
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{storm:{value:0},marine:{value:0},polarNight:{value:0},skyTime:{value:0},lightDir:{value:sun.position.clone().normalize()}},
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v; uniform float storm,marine,polarNight,skyTime; uniform vec3 lightDir;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 n=normalize(v);float y=max(.001,n.y); float l=max(dot(n,lightDir),0.);
 vec3 hz=mix(vec3(.82,.70,.51),vec3(.34,.42,.46),storm);
 hz=mix(hz,mix(vec3(.53,.74,.8),vec3(.16,.29,.37),storm),marine);
 vec3 col=mix(hz,mix(vec3(.10,.27,.41),vec3(.052,.086,.12),storm),smoothstep(0.,.85,pow(y,.63)));
 vec2 p=n.xz/(y+.06)*2.2;float cloud=.52*noise(p)+.25*noise(p*2.6)+.14*noise(p*5.7)+.09*noise(p*11.);
 col=mix(col,mix(vec3(.96,.88,.74),vec3(.23,.28,.32),storm),smoothstep(.46,.78,cloud)*smoothstep(.015,.28,y)*.82);
 col+=vec3(1.,.73,.38)*(pow(l,7.)*.34+pow(l,110.)*.76+smoothstep(.99950,.99965,l)*4.)*(1.-.86*storm);
  if(polarNight>.5){
   // Shifting curtains across a blue-hour sky. Noise stays in world directions.
   float u=atan(n.x,-n.z);float alt=n.y;float t=skyTime*.075;
   float band=sin(u*3.4+t*.26)*.058+sin(u*8.8+t)*.024;
   vec3 aura=vec3(0.);
   for(int i=0;i<3;i++){
    float j=float(i);float x=u*4.+j*.85;
    float h=alt-(.135+.086*j+band+.051*sin(x*1.5+t+j)+.018*sin(x*3.2+t*1.3+j));
    float ray=x-alt*.67+sin(alt*5.+t)*.07;
    float fade=smoothstep(-.025,.013,h)*exp(-max(0.,h)*10.);
    float strands=noise(vec2(ray*11.,t*.33))* .7+noise(vec2(ray*58.-t,t*.2))*.3;
    float curtain=(.2+strands*.86)*fade*(.23+.74*noise(vec2(x*1.45-t*.28,.81+j)));
    aura+=mix(vec3(.025,.91,.62),vec3(.29,.135,.82),smoothstep(.002,.21,h+.017*j))*curtain*(1.-.12*j);
   }
   vec3 night=mix(vec3(.055,.148,.21),vec3(.005,.012,.054),smoothstep(0.,.58,alt));
   float stars=0.;
   for(int k=0;k<2;k++){
    vec2 uv=vec2(u,alt)*vec2(132.,137.)*(1.+float(k)*.6);vec2 cell=floor(uv);
    vec2 f=fract(uv)-.5;
    float seed=hash(cell+float(k));stars+=smoothstep(.977,1.,seed)*(1.-smoothstep(.015,.16,length(f)))*.68;
   }
   night+=stars*smoothstep(.03,.28,alt)+aura*.92;
   float moon=max(0.,dot(n,normalize(vec3(.43,.28,-1.))));
   night+=vec3(.71,.91,1.)*(smoothstep(.99918,.9993,moon)*1.5+pow(moon,110.)*.24+pow(moon,17.)*.051);
   vec2 fp=n.xz/max(.06,n.y+.15);
   float clouds=noise(fp*2.1+t*.14)*.74+noise(fp*7.+t*.18)*.26;
   col=mix(night,vec3(.15,.26,.36),min(.8,storm*.39+smoothstep(.45,.83,clouds)*(.1+storm*.31)));
   col=mix(mix(vec3(.045,.108,.158),vec3(.13,.25,.33),storm),col,smoothstep(-.004,.13,alt));
  }
  gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
const sky=new T.Mesh(new T.SphereGeometry(390,32,24),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;world.add(sky);
function climate(n){
 const storm=n===2?1:n===1?.38:0;
 skyMat.uniforms.storm.value=storm;world.fog.color.set(n===2?0x8da2a8:n===1?0xbec4bb:0xdfccb0);world.fog.density=[.0107,.0135,.0205][n]||.0107;
 sun.intensity=2.48-1.43*storm;skyfill.intensity=1.62-.24*storm;
 portLighting(n);
}
function mountains(){
 const g=new T.BufferGeometry(),verts=[],cs=[];
 for(let j=0;j<3;j++){
 let last;for(let i=0;i<=220;i++){
 let a=i*TAU/220,r=116+j*38+Math.sin(a*15)*7,h=10+12*j+(7+j*6)*Math.sin(a*(j+4)+j)+Math.sin(a*13)*6+rand(0,7),pt=[Math.cos(a)*r,Math.sin(a)*r];
 let q=[[pt[0]*.78,-5,pt[1]*.78],[pt[0],h*.74,pt[1]],[pt[0]*1.035,h,pt[1]*1.035]];
 if(last)for(let k=0;k<2;k++)for(let tri of [[last[k],last[k+1],q[k]],[q[k],last[k+1],q[k+1]]]){
 let c=new T.Color(k===1&&j&&h>32?0xd1d6cc:0x455860).multiplyScalar(rand(.79,1.16));for(let p of tri){verts.push(...p);cs.push(c.r,c.g,c.b)}}
 last=q
 }}
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>','float depthFog=1.0-exp(-0.000044*vFogDepth*vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,depthFog);')};
 world.add(new T.Mesh(g,m))
}
function pine(x,z,h,far=false){
 if(far&&z>80&&z<91)z+=14; // keep the south rail corridor clear
 let t=h/10;
 if(!far){collider(x,z,.5*t,.5*t,h*.75,0,'tree');shade(x,z,4*t,4*t)}
 pole(x,h*.38,z,.235*t,h*.76,0x594637,far?5:8,.42,bark);
 const green=[0x24453a,0x344c3e,0x2c423d,0x324b43,0x42533a][Math.floor(rand(0,5))];
 if(far){for(let k=0;k<3;k++)pole(x,h*(.47+k*.18),z,h*(.19-.039*k),.43*h,green,6,0);return}
 for(let j=0;j<7;j++){
 let y=h*(.28+j*.103),r=h*(.196-j*.019)*rand(.87,1.12);
 pole(x,y+.094*h,z,r*.82,h*.279,green,7,0);
 for(let k=0;k<6;k++){
 let a=TAU*(k/6+j*.24),len=r*rand(.78,1.21);
 stamp(cylinder(4,.025),leaves,green,x+Math.sin(a)*len*.47,y+rand(-.018,.038)*h,z+Math.cos(a)*len*.47,.31*r,len*1.28,.39*r,2.04,a,rand(-.25,.25))
 }}
}
function verge(){
 for(let i=0;i<550;i++){let a=rand(0,TAU),r=rand(84,134)/Math.max(.78,Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));pine(Math.sin(a)*r,Math.cos(a)*r,rand(5,19),true)}
 for(let i=0;i<210;i++){
 let x=rand(-79,79),z=rand(-79,79);
 if((x>9&&x<25&&z>65)||Math.abs(x)<10||Math.abs(z-3)<9||Math.abs(x)<54&&Math.abs(z)<50||Math.abs(x+37)<18&&z>45||Math.abs(x-40)<14&&z>47||Math.abs(x)<15&&z>50)continue;
 if(walls.some(q=>x>q.x0-2&&x<q.x1+2&&z>q.z0-2&&z<q.z1+2)||boxes.concat(exits,devices).some(b=>Math.hypot(x-b.x,z-b.z)<5))continue;
 pine(x,z,rand(6.8,15.7))
 }
 for(let i=0;i<4800;i++){let x=rand(-81,81),z=rand(-81,81);
 if((x>11&&x<23&&z>70)||Math.abs(x)<5.4||Math.abs(z-3)<4.8||Math.abs(x-31)<4||landmarks.some(l=>Math.abs(l.x-x)<l.w/2+.8&&Math.abs(l.z-z)<l.d/2+.8))continue;
 let h=rand(.09,.43),a=rand(0,TAU),c=rand()>.5?0x81834a:0x696e3a;
 for(let j=0;j<3;j++)stamp(cylinder(3,.01),leaves,c,x+rand(-.2,.2),h*.36,z+rand(-.2,.2),.06,h,.065,rand(-.8,.8),a+j)
 }
}

const rust=0xab5131,teal=0x386269,cream=0xd7cbb2,dark=0x263537,yellow=0xe1a541;
function gate(x,z,w,k,color){
 const g=group(world,x,0,z);g.rotation.y=k;
 block(g,color,0,1.6,0,w,3.2,.16);
 for(let i=0;i<14;i++)block(g,0x343e3e,0,.16+i*.222,.09,w,.026,.034);
 for(let sx of [-1,1]){block(g,0x282f31,sx*(w/2-.13),1.6,0,.16,3.21,.24);block(g,yellow,sx*.35,1.25,.14,.13,.33,.1)}
 const o=collider(x,z,k?.25:w,k?w:.25,3.2,0,'door');gates.push({x,z,g,o,k,w,open:false,lift:0,n:'卷帘门'})
}
function warehouse(x,z,w,d,h,name,code,color,door=false){
 const f=z+d/2,b=z-d/2,l=x-w/2,r=x+w/2;
 landmarks.push({x,z,w,d,name,code});
 box(x,.01,z,w+.8,.04,d+.8,0x9d9a8f,floor);
 for(let a of [l,r]){
  box(a,h/2,z,.34,h,d,0xada99c,rough,true);box(a,1.16,z,.38,2.32,d,color,iron);
  for(let i=1;i<6;i++){let p=b+i*d/6;box(a,h*.5,p,.56,h,.26,dark);box(a,3.7,p-d/12,.37,1.1,d/6-.4,0x344549);box(a,3.7,p-d/12,.42,.065,d/6-.4,0x69736e)}
  sign(code,a+(a===l?-.202:.202),2.95,z+1.3,3.9,3.1,a===l?-PI/2:PI/2,'#444c44','#eee7ce')
 }
 for(let a of [b,f]){
  let front=a===f,wide=front?4.8:3.6,q=(w-wide)/2;
  for(let s of [-1,1]){
   let X=x+s*(w-q)/2;
   box(X,h*.5,a,q,h,.32,cream,rough,true);box(X,1.15,a,q,2.3,.37,color,iron);
   box(x+s*(wide/2+.12),1.68,a,.25,3.4,.47,yellow);
   for(let u=0;u<4;u++)box(x+s*(wide/2+.12),.34+.73*u,a,.26,.34,.48,dark);
   box(x+s*w/2,h*.5,a,.5,h,.52,dark)
  }
  box(x,3.2+(h-3.2)/2,a,wide,h-3.2,.32,cream,rough,true);box(x,3.24,a,wide+.5,.16,.52,dark);
  box(x,3.43,a,1.43,.075,.69,0x273336);box(x,3.376,a,1.2,.05,.63,0xffebbb,unlit);
  if(front){
   sign(code+'   '+name,x,4.36,a+.177,Math.min(w*.7,8.7),1.46,0,'#253639','#f9d889',polar()?'AURORA   /   RESEARCH STATION':coastal()?'TIDEBREAK    /    PORT AUTHORITY':'NORTH RIDGE   /   TRANSFER STATION');
   sign('◀  EXIT',x-(w+wide)*.25,1.63,a+.204,Math.min(q-.4,3.3),.8,0,'#205448');
   if(door)gate(x,a,wide,0,color)
  }else sign(name+'   '+code,x,4.19,a-.19,6.1,1.16,PI,'#38403a')
 }
 box(x,h+.12,z,w+.95,.26,d+.95,0x444f4e,iron,true);
 box(x,h-.18,f+.22,w+.86,.47,.16,color);box(x,h-.18,b-.22,w+.86,.47,.16,color);
 for(let i=0;i<4;i++){let X=x+(i-1.5)*w/5;box(X,h-.21,z,.14,.5,d,dark);box(X,h-.52,z,.12,.13,d-2,0xffedbc,unlit)}
 for(let a of [l+2,r-2]){box(a,h+.56,z,2,.8,2.7,0x717e77,iron);pole(a,h+1,z,.8,.14,dark)}
 for(let a of [l+1.22,r-1.22])for(let dz of [-1,1])rack(a,z+dz*d*.24);
 shade(x,f,w+1,3);shade(x,b,w+1,3)
}
function rack(x,z){
 for(let u of [-.53,.53])for(let v of [-1.93,1.93])box(x+u,1.38,z+v,.09,2.76,.09,rust);
 collider(x,z,1.22,4,2.74,0,'rack');
 for(let i=0;i<4;i++){
 box(x,.15+.85*i,z,1.31,.1,4,0x435356);
 if(i!==3)for(let j=-1;j<=1;j++)if(rand()>.23)box(x,.5+.85*i,z+1.17*j,.88,.6,rand(.5,1.14),rand()>.3?0xb19365:0x434d40,bark)
 }}
function container(x,z,c,turn=false,level=0){
 let w=turn?3:8,d=turn?8:3,y=1.5+level*3;
 box(x,y,z,w,3,d,c,iron,true);
 for(let i of [-1,1])for(let j of [-1,1]){box(x+i*(w/2-.08),y,z+j*(d/2-.08),.19,3,.19,0x303a38);box(x,y+i*1.39,z+j*d/2,w,.17,.09,0x373b35);box(x+j*w/2,y+i*1.39,z,.09,.17,d,0x373b35)}
 for(let i of [-1,-.3,.3,1])box(x+(turn?i:w/2+.02),y,z+(turn?d/2+.02:i),.07,2.68,.07,0xbcbdb2);
 if(!turn)sign('F L  /  '+Math.floor(rand(103,931)),x-.6,y+.28,z+d/2+.02,3.9,.88,0,'#d6cfae','#24302a');
 else sign('CX    '+Math.floor(rand(10,99)),x+w/2+.015,y,z,3.8,1.1,PI/2,'#d6cfae','#24302a');
 if(!level)shade(x,z,w+3,d+3)
}
function crate(x,z,w=1.6,h=1.4,d=w){
 box(x,h/2,z,w,h,d,0x9a7b53,bark,'crate');for(let i of [-1,1]){
 box(x+i*w*.39,h/2,z,.087,h+.06,d+.05,0x474c40);box(x,h/2,z+i*d*.39,w+.05,h+.065,.085,0x524f41)}
 shade(x,z,w+1.6,d+1.6)
}
function barrier(x,z,k=0,w=4.8){
 let a=k?.75:w,b=k?w:.75;box(x,.48,z,a,.96,b,0xa7a797,rough,'low');box(x,.21,z,a+.14,.41,b+.14,0x6f716a,rough);
 for(let s of [-1,1]){box(x+s*a*.28,.77,z+s*b*.28,k?a+.02:.46,.39,k?.45:b+.03,yellow)}
 if(!k)stripe(x,.72,z+b*.5+.025,w-.24,.33)
}
function truck(x,z,c){
 truckDetails(x,z,c);
 collider(x,z,3.2,7.9,2.7,0,'truck');shade(x,z,5,11);
 box(x,.81,z,2.88,.65,8,0x232b29);box(x,1.76,z+2.92,3,2.09,2.36,c,iron);
 box(x,2.19,z+3.06,3.07,.83,2.34,0x213337);
 box(x,2.17,z+4.247,.085,.87,.085,c);
 for(let j=0;j<5;j++)box(x,1.22+.126*j,z+4.23,1.45,.047,.07,0x637371);
 for(let u of [-1,1]){
  box(x+u*1.44,2.17,z+4.21,.15,.92,.13,c);
  box(x+u*1.54,2.13,z+2.37,.09,.98,.16,c);
  box(x+u*1.16,2.71,z+4.16,.29,.14,.13,0xffc368,unlit);
  box(x+u*1.24,.42,z+2.65,.71,.53,1.12,0x1b2322);
  for(let f of [-2.87,-1.5,2.6])shade(x+u*1.31,z+f,2.62,2.3)
 }box(x,2.64,z+3,3.12,.11,2.5,dark);
 box(x,1.43,z+4.15,1.7,.72,.1,dark);box(x,.91,z+4.15,3.1,.29,.15,0x434d49);
 box(x,2.21,z-1.2,3.11,2.3,5.6,0x79827b,iron);box(x,1.34,z-1.2,3.15,.38,5.64,c);
 for(let u of [-1,1]){box(x+1.12*u,1.55,z+4.17,.45,.26,.16,0xffdda1,unlit);box(x+.68*u,2.18,z+4.21,.085,.84,.08,c);
 for(let v of [-2.86,-1.51,2.6]){rod([x+1.17*u,.6,z+v],[x+1.65*u,.6,z+v],.6,0x232524,plain,12);rod([x+1.66*u,.6,z+v],[x+1.69*u,.6,z+v],.31,0x60655b,plain,10)}}
}
function tower(x,z,h){
 collider(x,z,4.4,4.4,3.1,0,'tower');box(x,1.52,z,4.5,3.04,4.5,0x89918a,rough);
 for(let k=0;k<9;k++){
 let y=3+k*h/9,w=2.2-k*.18,t=w-.18,c=k%3===0?cream:rust;
 for(let u of [-1,1])for(let v of [-1,1]){
 let a=[x+u*w,y,z+v*w],b=[x+u*t,y+h/9,z+v*t];rod(a,b,.138,c);
 rod(a,[x-u*t,b[1],b[2]],.065,c);rod(a,[b[0],b[1],z-v*t],.065,c);
 rod(a,[x-u*w,y,a[2]],.073,c);rod(a,[a[0],y,z-v*w],.077,c)
 }
 if(k===6||k===8){box(x,y,z,4,.21,4,dark);for(let v of [-1,1]){box(x+v*1.67,y+1.8,z,.24,3.6,.56,cream);rod([x,y+1,z+1.24*v],[x,y+1,z+2.27*v],1.21,0x9da59d,plain,16)}}
 }
 pole(x,h+4,z,.16,5,rust);pole(x,h+6.6,z,.31,.6,0xff5730,8,1,unlit)
}
function silo(x,z,h,c){
 collider(x,z,7.45,7.45,h,0,'silo');shade(x,z,12,12);
 pole(x,h*.5,z,4,h,0xb8b3a2,24,1,iron);pole(x,h*.78,z,4.04,h*.22,c,24);
 for(let j=0;j<6;j++)pole(x,h*(.05+j*.18),z,4.1,.18,0x44504c,24);
 pole(x,h+.83,z,4.16,1.7,0x485252,24,.26);pole(x,h+2,z,.6,1.1,0x333c37);
 for(let s of [-.38,.38])pole(x+s,h*.5,z+4.21,.055,h+.5,0x364440);
 for(let y=.5;y<h;y+=.47)box(x,y,z+4.21,.8,.052,.078,dark);
 sign(coastal()?'TP':'NR',x+1.92,h*.78,z+3.55,2,h*.13,.5,'#eee2c6','#313939')
}
function crane(x,z){
 for(let a of [-1,1]){
 let X=x+a*11;
 for(let b of [-1,1]){
 box(X,.33,z+b*2,1.7,.66,2.3,dark,plain,true);
 rod([X,.64,z+b*2],[X,11.7,z+b*.55],.54,yellow,plain,6);collider(X,z+b*1.55,1.18,1.24,11.7);
 box(X,1,z+b*2,1.35,.76,1.36,yellow);stripe(X,1.15,z+b*2+.691,1.3,.32)
 }
 box(X,10.4,z,1.3,.58,4.6,rust);
 for(let j=0;j<4;j++)rod([X,1+j*2.3,z-1.92+j*.26],[X,3.32+j*2.3,z+1.78-j*.26],.14,yellow)
 }
 box(x,12,z,29,.6,2.3,yellow);box(x,14,z,29,.45,2.18,yellow);
 for(let j=0;j<14;j++)for(let u of [-1,1])rod([x-14+j*2,12,z+u],[x-12+j*2,14,z+u],.14,yellow);
 box(x+6,10.7,z,2.54,2.3,2.8,yellow);box(x+6,11,z,2.62,1.04,2.87,0x2a3c43);
 for(let u of [-.6,.6])pole(x-2+u,8.9,z,.043,5.85,dark);
 box(x-2,6.2,z,1.74,.58,.83,rust);sign(coastal()?'TIDE     /    03':'NORTH   /   04',x,12.97,z+1.19,7.1,1.59,0,'#df9b30','#262f2a')
}
function post(x,z){
 pole(x,4.7,z,.17,9.4,0x564637,8,.74,bark);
 for(let h of [7.8,9.1]){box(x,h,z,3.6,.14,.18,dark);for(let u of [-1.55,-1,1,1.55])pole(x+u,h+.16,z,.085,.26,0xb6b1a8)}
 collider(x,z,.38,.38,9,0,'post')
}
function depotExit(id,x,z,n,dir){
 let obj={id,x,z,n,dir};exits.push(obj);
 const fx=Math.sin(dir),fz=Math.cos(dir),dx=fz,dz=-fx;
 for(let s of [-1,1]){
 let a=x+dx*s*3.35-fx*2.7,b=z+dz*s*3.35-fz*2.7;
 box(a,2.2,b,.68,4.4,.68,dark,iron,true);box(a,1.6,b,.72,1.23,.72,0x8ec096);
 for(let j=0;j<4;j++)box(a,3+.33*j,b,.77,.16,.77,yellow)
 }
 box(x-fx*2.7,4.25,z-fz*2.7,Math.abs(dx*7.5)+.51,.56,Math.abs(dz*7.5)+.51,dark);
 sign(n,x-fx*2.3,4.26,z-fz*2.3,6.4,1.44,dir,'#174839','#d6ffd3','E X T R A C T I O N    /    '+id.toUpperCase());
 obj.ring=mesh(world,new T.RingGeometry(3.02,3.21,72),new T.MeshBasicMaterial({color:0x8fffbd,side:T.DoubleSide}),x,.072,z,1,1,1,-PI/2);
 obj.lamp=block(world,material(0x85ffd5,false),x-fx*2.7,5.11,z-fz*2.7,1.25,.28,1.25)
}
function device(x,z,id,n){
 let color=id==='signal'?0xeeb245:0x76f2ce;
 box(x,.75,z,1.2,1.5,.87,0x304341,iron,true);box(x,1.5,z,1.4,.16,1.12,0x626e63);
 for(let s of [-1,1])box(x,1.12,z+.44*s,.71,.48,.05,color,unlit);
 pole(x-.5,2.1,z,.04,1.9,0x222827);pole(x-.5,3,z,.084,.18,color,7,1,unlit);
 sign(n,x,1.94,z,2.4,.65,0,'#253839','#fef0c2');devices.push({x,z,id,n})
}
function mapBuild(){
 mountains();box(0,-.16,0,235,.32,235,0x77794f,grass);
 box(0,.006,0,10,.016,164,0x777870,road);box(0,.013,3,164,.014,9,0x6e716e,road);
 box(31,.008,0,7,.018,164,0x908a7d,road);
 for(let k=-80;k<82;k+=6){box(.05,.029,k,.115,.013,2.9,0xe2c682);box(k,.027,3,3.2,.011,.105,0xd8b05f)}
 for(let u of [-1,1]){
 box(4.53*u,.026,0,.12,.01,163,cream);box(0,.026,3+u*4.12,163,.01,.11,cream);
 box(31+.84*u,.14,0,.107,.15,162,0x453c33);
 box(81*u,1.94,0,.65,3.88,162,0x797e70,rough,true);if(u===1){
   box(-35,1.94,81,92,3.88,.65,0x7b8178,rough,true);
   box(52,1.94,81,58,3.88,.65,0x7b8178,rough,true)
  }else box(0,1.94,-81,162,3.88,.65,0x7b8178,rough,true);
 for(let k=-80;k<=80;k+=5){box(81*u,2,k,.94,4.14,.3,0x37443f);if(u<0||k<11||k>23)box(k,2,81*u,.3,4.14,.94,0x37443f)}
 }
 for(let k=-80;k<=80;k+=1.18)box(31,.065,k,3.08,.106,.33,0x574637,bark);
 for(let k=-68;k<=68;k+=17){post(-6.3,k);if(k<68)for(let u of [-1,1])cable([-6.3+u*1.55,9.37,k],[-6.3+u*1.55,9.37,k+17],1.18)}
 warehouse(-30,29,24,22,6.3,'机修厂','01',teal);
 warehouse(19,23,15,18,5.5,'医务所','02',rust);
 warehouse(2,-48,29,25,7.5,'北库','04',teal,true);
 warehouse(55,-29,20,23,6,'货运站','05',0x907944,true);
 warehouse(-40,-27,18,16,5.6,'配电室','03',0x76743d);
 warehouse(-29,62,15,13,5.4,'南棚','00',0x64735c);
 tower(-10,-10,28);device(-6.3,-8,'signal','中继台');device(15.7,25,'med','复苏站');
 for(let k of [-22,-12,-2])silo(-57,k-19,rand(13,18),rust);
 for(let k of [47,57,67])silo(k,45,rand(10,17),teal);
 crane(39,2);crane(-38,-51);tower(68,62,23);
 for(let v of [-65,-40,24,53]){
 box(31,1.15,v,3.5,1.15,12,0x342e27,plain,true);
 box(31,2.92,v,3.39,2.4,11.8,v===24?rust:teal,iron,true);
 for(let dz of [-4.5,4.5])rod([29.15,.61,v+dz],[32.85,.61,v+dz],.54,0x262c29,plain,12);
 for(let s of [-1,1])box(31,3.4,v+5.95*s,3.32,.19,.11,cream);
 sign('N R    /   R A I L',29.27,2.97,v,5.4,1.17,-PI/2,'#ded5b6','#3c473d')
 }
 for(let [x,z,c,t] of [[-16,56,rust,1],[15,52,teal],[20,44,rust,1],[24,55,rust],[45,24,teal,1],[55,25,rust],[63,13,teal,1],[54,13,teal],[44,-9,rust],[21,-20,teal,1],[12,-25,rust],[-17,-26,rust,1],[-27,-44,teal],[-39,-59,teal],[-34,-9,rust],[-24,-9,teal],[-59,18,rust,1],[-53,32,teal],[19,-59,rust,1],[-9,24,teal,1]])container(x,z,c,!!t);
 container(-24,-9,rust,false,1);container(54,13,rust,false,1);container(15,52,0xb58e44,false,1);
 truck(-2.15,36,0x536553);truck(9,-8,0x934528);truck(-49,6,0x927346);truck(38,36,0x48544a);truck(-21,-64,0x43574f);
 for(let v of [[-2,57],[4,49],[1,18],[-11,17,1],[-35,6],[-24,1],[19,5],[36,8,1],[49,6],[-7,-20],[-2,-31],[4,-27],[25,-32,1],[36,-19,1],[57,-11],[18,34],[5,27],[15,61],[-13,44],[-53,-6],[-42,41],[-62,26],[-57,-51]])barrier(...v);
 for(let v of [[-21,24],[-24,24],[-33,33],[-35,33],[-35,31],[-32,60],[-25,64],[22,19],[14,29],[25,25],[-3,-44],[-4,-46],[7,-51],[8,-52],[12,-42],[-44,-23],[-36,-30],[52,-28],[58,-23],[57,-32],[49,-37],[7,58],[8,56.4],[11,55],[12,-18],[14,-18],[42,14],[40,12],[16,47],[-17,13],[-20,14],[-43,-14],[-50,26],[28,-12],[-12,62],[-42,56],[-58,52],[48,60],[25,-55],[-20,-53]])crate(...v);
 for(let [x,z,h] of [[-12,69,13],[8.5,74,10],[8,33,13],[-14,30,9],[-11,1,11],[13,9,8],[25,-9,13],[-28,-16,11],[-42,12,10],[-60,10,10],[39,-16,12],[-18,-35,15],[20,-40,12]])pine(x,z,h);
 depotExit('north',-63,-65,'北岭隧道',0);depotExit('east',74,3,'东线道口',-PI/2);depotExit('west',-74,37,'西侧应急口',PI/2);
 chest(1.1,64,'box','前哨补给箱');chest(-26,59,'tech','南棚工具箱');chest(-33,65);chest(12.7,58);chest(23.3,46,'tech');
 chest(-27,35,'tech','维修工具箱');chest(-36,26);chest(-23,31,'med','急救箱');chest(22,27,'med','医疗柜');chest(16,19,'med','药品箱');chest(18.9,35,'box');
 chest(-10.4,14);chest(-52,24,'tech');chest(-61,4);chest(-39,-13,'box');chest(-37,-23,'tech','通行证柜');chest(-44,-30,'tech');
 chest(-12.8,-7,'tech');chest(14,-14,'med','急救箱');chest(26,-26);chest(-14,-32);chest(-39,-46,'box');chest(-25,-55,'med','急救箱');
 chest(-4.4,-51,'tech');chest(7,-44,'box');chest(2,-55,'vault','北库加密箱');chest(22,-62,'tech');
 chest(51,-31,'tech');chest(60,-24,'box');chest(52,-38,'med','急救箱');chest(38,-4,'tech');chest(49,17);chest(54,32,'tech');chest(40,56);chest(64,54,'box');
 sign('北岭转运站',.1,5.2,53,11.2,2,0,'#244245','#f7e7be','NORTH RIDGE   /   TRANSFER STATION     019');
 for(let x of [-5.3,5.3]){pole(x,2.61,52.91,.16,5.22,0x333b36);collider(x,52.91,.34,.34,5.22)}
 box(0,5.22,52.89,11.35,2.12,.12,dark);
 verge();flush()
}


// Articulated survey units. The visor, chest core and power pack have separate states.
const glow=(color)=>material(color,false);
function automaton(x,z,boss=false){
 const root=group(dynamic,x,0,z),body=group(root,0,1.2),head=group(body,0,.49);
 let a=boss?0x33383e:0xddd3b7,b=boss?0xeca83a:0xb94424,c=0x273238;
 block(body,c,0,0,0,.54,.68,.36);block(body,a,0,.09,.08,.48,.36,.37);
 block(body,b,0,.11,.281,.31,.12,.05);block(body,b,0,.06,-.23,.54,.56,.18);block(body,c,0,-.32,0,.47,.14,.4);
 block(head,a,0,0,0,.39,.37,.38);block(head,c,0,0,.176,.414,.19,.09);
 let visor=block(head,glow(0xff5421),0,.006,.229,.315,.089,.019);
 block(head,b,0,.19,.014,.405,.054,.41);block(body,c,-.21,.47,-.22,.036,.71,.036);
 let leg=[],fore=[];
 for(let u of [-1,1]){
  let pivot=group(root,.16*u,.9),knee=group(pivot,0,-.419);
  block(pivot,c,0,-.19,0,.212,.412,.233);block(knee,a,0,-.19,.022,.22,.4,.24);
  block(knee,b,0,-.035,.127,.185,.15,.105);block(knee,c,0,-.407,.045,.237,.139,.35);leg.push({pivot,knee,u});
  let q=group(body,.36*u,.21);block(q,b,0,-.021,0,.22,.25,.4);block(q,c,0,-.216,0,.159,.39,.193);
  block(q,a,0,-.386,.156,.183,.226,.433);block(q,c,0,-.386,.41,.182,.19,.159);fore.push(q);
  if(boss){block(q,a,0,.082,0,.303,.245,.49);block(q,glow(0xffb742),0,.13,.25,.25,.055,.022)}
 }
 let muzzle=block(fore[0],glow(0xff6a4a),0,-.386,.495,.112,.12,.022);
 let sh=mesh(dynamic,planeGeo,shadowMat.clone(),x,.061,z,1.78,1.4,1,-PI/2);sh.material.vertexColors=false;
 if(boss)root.scale.setScalar(1.19);
 return {root,head,body,leg,fore,visor,muzzle,sh}
}
function poseBot(b,dt){
 let {root,head,body,leg,fore,visor,muzzle,sh}=b.model;
 if(b.dead){b.fall=Math.min(1,b.fall+dt*2.3);root.rotation.x=-b.fall*1.52;root.position.y=.25*b.fall;visor.material=glow(0x283633);muzzle.visible=false;return}
 root.position.set(b.x,0,b.z);root.rotation.y=PI-b.dir;sh.position.x=b.x;sh.position.z=b.z;
 body.rotation.x=b.stun>0?.32:b.charge?.12:0;head.rotation.z=b.stun>0?.41:0;
 let mark=b.stun>0?0x6be9fa:b.charge>0?0xffef97:b.alert>0?0xff3024:0xfe6726;
 visor.material=glow(mark);muzzle.material=glow(mark);muzzle.scale.setScalar(b.charge?.19:.096);
 let gait=b.pace;b.phase+=dt*gait*5.5;
 for(let {pivot,knee,u} of leg){let k=Math.sin(b.phase)*u*gait;pivot.rotation.x=k*.55;knee.rotation.x=Math.max(.02,-k*.61+.22*gait)}
 body.position.y=1.2+Math.sin(2*b.phase)*gait*.038+Math.sin(raid.time*3+b.seed)*.014;
 for(let j=0;j<2;j++)fore[j].rotation.x=damp(fore[j].rotation.x,b.alert>0&&b.stun<=0?-.64:.39+Math.sin(b.phase+PI*j)*.29*gait,9,dt)
}
const fpsRig=group(armsScene),fittings=group(fpsRig),flame=group(fpsRig),clip=group(fpsRig);
let handL=group(fpsRig),handR=group(fpsRig),deviceReadout;
const display=paint(256,100,()=>{}),displayMat=new T.MeshBasicMaterial({map:display});
function sleeve(g,x,y,z,rx,ry,rz){
 g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');
 const pages=g.userData.pages??=[];
 writeSkin(Ridge.forearm(g===handL?1:-1,z>-.18),g,pages);
 for(const page of pages)if(page.m.parent!==g)g.add(page.m)
}
function dressSleeves(short){
 sleeve(handL,-.113,-.104,short?-.14:-.405,.63,-.73,.18);
 sleeve(handR,.048,-.133,-.091,.46,.37,.14)
}
function equipment(id){
 fittings.clear();flame.clear();clip.clear();handL.clear();handR.clear();deviceReadout=-1;
 const shell=id==='pulse'?0xb18e54:id==='echo'?0xc3cabc:id==='drift'?0x478a8b:0x8e6551,black=0x1b2124,steel=0x404b50,rim=0x75807b,light=glow(0x81f4e8),short=id==='side',length=short?.28:id==='echo'?.81:.62;
 function part(c,x,y,z,w,h,d,...a){return block(fittings,c,x,y,z,w,h,d,...a)}
 part(black,0,0,-length/2,.152,.138,length);
 part(shell,0,.025,-length*.55,.165,.121,length*.71);
 part(steel,0,-.009,-.062,.178,.151,.127);
 part(black,0,-.001,.004,.145,.091,.016);
 mesh(fittings,planeGeo,displayMat,0,-.002,.014,.118,.046,1);
 part(black,0,.091,-.18,.13,.032,.287);
 part(steel,0,-.104,-.123,.108,.14,.127,.12);
 for(let u of [-1,1]){
  part(rim,u*.083,.028,-.059,.016,.111,.067);
  part(steel,u*.088,-.012,-length*.52,.018,.072,length*.49);
  part(light,u*.099,.003,-length*.54,.006,.014,length*.29);
  for(let j=0;j<5;j++)part(black,u*.077,.078,-.147-j*.025,.017,.025,.011,0,0,u*.19);
 }
 for(let j=0;j<(short?2:6);j++)part(j%2?steel:black,0,.027,-length+j*.022,.186,.15,.018);
 part(black,0,.005,-length-.04,.14,.11,.12);part(rim,0,.005,-length-.104,.102,.09,.015);
 part(light,0,.005,-length-.116,.061,.055,.013);
 for(let u of [-1,1]){
  part(black,.072*u,.16,-.197,.014,.122,.042);
  part(steel,.066*u,.22,-.197,.024,.028,.042,0,0,u*.6);
  part(light,u*.043,.117,-.171,.013,.011,.007)
 }
 part(black,0,.232,-.197,.127,.014,.04);
 part(steel,0,.104,-.197,.168,.021,.064);
 if(!short){part(shell,-.11,.021,-.315,.071,.109,.228);part(black,-.154,.012,-.315,.016,.088,.187);part(light,-.165,.01,-.315,.007,.02,.14)}
 block(clip,steel,0,-.113,-.243,.107,.2,.111,-.1);block(clip,shell,0,-.194,-.253,.115,.056,.122,-.1);
 dressSleeves(short);
 flame.position.set(0,.005,-length-.156);
 for(let j=0;j<3;j++)block(flame,glow(j===0?0xfffadb:0x72f7ff),0,0,0,.3,.022,.194,0,0,j*PI/3);flame.visible=false;syncProp()
}
function viewModel(r){
 let v=r.p,aim=Lab.ads,k=Lab.K,m=Lab.motion,s=r.slot,ammo=r.mag[s],sprint=v.sprinting?1:0;
 if(deviceReadout!==ammo){
  deviceReadout=ammo;let b=display.image.getContext('2d');b.fillStyle='#112024';b.fillRect(0,0,256,100);b.fillStyle=ammo<5?'#ff9266':'#a3f7df';b.font='bold 88px monospace';b.fillText(String(ammo).padStart(2,'0'),13,80);b.font='bold 21px monospace';b.fillText('FL // 19',132,41);for(let i=0;i<8;i++){b.fillStyle=i<ammo/guns[s][4]*8?'#a3f7df':'#47585c';b.fillRect(134+i*13,57,9,16)}display.needsUpdate=true
 }
 const reload=r.reload?Math.sin(PI*r.reload.left/r.reload.duration):0,sw=r.swap>0?Math.sin(PI*r.swap/.42):0,check=r.inspect>0?Math.sin(PI*r.inspect/1.15):0;
 // Cross at the bottom of the transfer. Do not mirror text or scale the
 // model through zero at the midpoint of the hand change.
 const h=Lab.K.handProgress,side=h<.5?1:-1,pass=Math.sin(PI*h);
 if(fpsRig.scale.x!==side){
  fpsRig.scale.x=side;display.repeat.x=side;display.offset.x=side===1?0:1
 }
 let motion=Math.min(1,Math.abs(m.sway)+.25)*(1-aim),drop=r.use||Lab.job||Lab.med||Lab.ext||v.traverse&&!Lab.K.oneHand||!Lab.awake()?1:0;
 v.lower=damp(v.lower,drop,10,r.frame||.016);v.run=damp(v.run,sprint,8,r.frame||.016);
 const tuck=Math.min(1,eye.aspect/1.5);
 fpsRig.position.set((.251*tuck+m.sway*.006+v.sway*.03)*(1-aim)-check*.066,-.254+.086*aim+m.bob*.004*(1-aim)-reload*.095-v.lower*.42-sw*.33-v.run*.071+v.kick*.024+check*.08,-.525+.189*aim+v.kick*.069-.045*check);
 fpsRig.rotation.set(.043*(1-aim)+v.kick*.092-reload*.33-v.lower*.31-v.run*.28+check*.14,.202*(1-aim)*tuck+v.run*.49+check*.61,-.034*(1-aim)+.48*reload-.36*check+motion*.006*Math.cos(r.time*3.6)+v.sway*.042);
 fpsRig.position.x*=Math.cos(PI*h);
 fpsRig.position.y-=.36*pass+Ridge.step.drop*.26+Lab.K.oneBlend*.08;
 fpsRig.rotation.z=(fpsRig.rotation.z+pass*.29)*side;
 fpsRig.rotation.y*=side;
 handL.position.y=-.104-reload*.22-Lab.K.oneBlend*.46;handL.position.z=(s==='side'?-.14:-.405)+reload*.17;
 clip.position.y=-.235*reload;flame.visible=r.flash>.01;flame.rotation.z=Math.random()*PI;
 fpsRig.visible=Lab.awake()&&(Lab.arm(3)||Lab.arm(4));handL.visible=Lab.arm(3);handR.visible=Lab.arm(4)
}
function fxLine(a,b,c,life=.083,size=.014){
 let diff=b.clone().sub(a),len=diff.length();if(!len)return;
 let q=block(dynamic,glow(c),(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,size,size,len);q.lookAt(b);raid.effects.push({q,life})
}
function sparks(at,c,count=7){
 for(let i=0;i<count;i++){const size=rnd(.016,.047),q=block(dynamic,glow(c),at.x,at.y,at.z,size,size,size);raid.effects.push({q,life:rnd(.09,.32),v:V(rnd(-2,2),rnd(.1,2.7),rnd(-2,2))})}
}
function updateFX(dt){
 let r=raid;
 for(let i=r.effects.length-1;i>=0;i--){let f=r.effects[i];f.life-=dt;if(f.life<=0){dynamic.remove(f.q);r.effects.splice(i,1)}else if(f.v){f.q.position.addScaledVector(f.v,dt);f.v.y-=dt*9}}
 for(let o of gates)if(o.open&&o.lift<1){o.lift=Math.min(1,o.lift+dt*1.3);o.g.position.y=o.lift*3.34;o.o.y=o.g.position.y;if(o.lift===1)navSetup()}
 for(let e of exits){let on=exitActive(e,r);e.lamp.material=e.ring.material;e.ring.material.color.set(on?0x82ffbf:0xe9964f)}
}
function cleanupScene(){
 actorRoot.visible=false;carrier.visible=cargo.visible=dropSmoke.visible=false;
 if(raid?.drop?.box?.wall){let i=walls.indexOf(raid.drop.box.wall);if(i>=0)walls.splice(i,1)}
 if(raid)for(const b of raid.bots)b.model.sh.material.dispose();
 dynamic.clear();for(const q of gates){q.g.position.y=0;q.lift=q.o.y=0;q.open=false}
 paintCases(null)
}
function renderGame(){
 const r=raid,v=r.p;
 const dir=v.yaw+(v.freeX||0),pitch=clamp(v.pitch+v.kick*.031+(v.freeY||0),-1.47,1.47);
 eye.position.set(v.ex,v.eye,v.ez);eye.rotation.set(pitch,-dir,-v.tilt*.063+Math.sin(r.time*2)*Lab.S.dizzy*.00082,'YXZ');
 eye.fov=profile.settings.fov-(r.slot==='echo'?42:23)*Lab.ads+v.run*4;eye.updateProjectionMatrix();let third=shoulderCamera(r,dir,pitch);sky.position.copy(eye.position);
 viewModel(r);paintCases(r);animateDistrict(r.time);weather(r.time,r.diff);renderer.clear();renderer.render(world,eye);sensorOverlay(r);if(!third){renderer.clearDepth();renderer.render(armsScene,armsCam)}
}
function renderLobby(t){
 if(fitting.node){drawPortrait(t);return}
 const u=t*.052;eye.position.set(-1.5+Math.sin(u)*.84,5.45+Math.sin(u*.73)*.24,46+Math.cos(u)*.95);
 eye.rotation.set(-.038,-.174+Math.sin(u*.7)*.03,0,'YXZ');eye.fov=51;
 if(coastal()){
  eye.position.set(15+Math.sin(u)*1.92,8.67+.3*Math.cos(u),65);
  eye.rotation.set(-.045,.48+Math.sin(u*.7)*.055,0,'YXZ');eye.fov=57
 }
 if(polar()){
  eye.position.set(6.9+Math.sin(u)*1.82,9.5+Math.sin(u*.6)*.5,49+Math.cos(u)*.78);
  eye.rotation.set(.061,.202+.035*Math.cos(u*.77),0,'YXZ');eye.fov=58
 }
 animateDistrict(t);eye.updateProjectionMatrix();sky.position.copy(eye.position);weather(t,profile.diff);renderer.clear();renderer.render(world,eye)
}
