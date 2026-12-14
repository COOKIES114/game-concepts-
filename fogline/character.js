// The live loadout inspector and the deployed character share these meshes.
// Keep the indexed Silver H sculpture resident. Only its articulated frame,
// gaze, hair motion and eyelid state change per pose.
const actorRoot=group(world),actorPack=group(actorRoot);
// Reuse the workbench's hip, heel, knee and hand contacts in one draw.
const contactGeo=new T.BufferGeometry();
const contactPos=new T.BufferAttribute(new Float32Array(8*6*3),3).setUsage(T.DynamicDrawUsage);
const contactFade=new T.BufferAttribute(new Float32Array(8*6*3),3).setUsage(T.DynamicDrawUsage);
contactGeo.setAttribute('position',contactPos);contactGeo.setAttribute('weight',contactFade);
const actorShade=new T.Mesh(contactGeo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`attribute vec3 weight;varying vec3 falloff;
  void main(){falloff=weight;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 falloff;
  void main(){
   float a=max(0.,1.-length(falloff.xy));
   gl_FragColor=vec4(.022,.044,.049,a*falloff.z);
  }`
}));
actorShade.frustumCulled=false;actorShade.renderOrder=-2;actorRoot.add(actorShade);
const shadowCorners=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
function contactShadow(pose,height,studio){
 let n=0;
 Ridge.contact(pose,([x,y,z],w,d,opacity)=>{
  const fade=opacity*clamp(1-height*.95);
  if(fade<=.01)return;
  for(const [a,b] of shadowCorners){
   contactPos.setXYZ(n,x+a*w,studio?.006:.047,z+b*d);
   contactFade.setXYZ(n,a,b,fade);n++
  }
 });
 contactGeo.setDrawRange(0,n);actorShade.visible=n>0;
 contactPos.needsUpdate=contactFade.needsUpdate=true
}
const actorLight={value:new T.Vector3(1,1,1)};
actorRoot.visible=false;
function silverMesh(){
 const {count,verts,indices,skins,details}=Ridge.silverData();
 const points=new Int16Array(verts.buffer,verts.byteOffset,count*7);
 const signs=new Int8Array(verts.buffer,verts.byteOffset,verts.length);
 const pos=new Int16Array(count*3),norm=new Int8Array(count*3),tint=new Uint8Array(count*3),part=new Uint8Array(count*2);
 for(let i=0;i<count;i++){
  for(let j=0;j<3;j++){
   pos[i*3+j]=points[i*7+j];norm[i*3+j]=signs[i*14+6+j];tint[i*3+j]=verts[i*14+9+j]
  }
  part[2*i]=verts[i*14+12];part[2*i+1]=verts[i*14+13]
 }
 const geo=new T.BufferGeometry();
 geo.setIndex(new T.BufferAttribute(indices,1));
 geo.setAttribute('position',new T.BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.BufferAttribute(norm,3,true));
 geo.setAttribute('col',new T.BufferAttribute(tint,3,true));
 geo.setAttribute('mat',new T.BufferAttribute(part,2));
 geo.setAttribute('detail',new T.BufferAttribute(details,4));
 const maps=skins.map(c=>{const t=new T.CanvasTexture(c);t.flipY=false;return t});
 const u={skin:{value:maps[0]},gaze:{value:new T.Vector2()},pose:{value:new T.Vector4()},
  neckline:{value:new T.Vector3()},lid:{value:0},drape:{value:0},closed:{value:false},comms:{value:true},envTint:actorLight};
 // Sample within each strand at subpixel coverage. Extrapolating the
 // normal to an empty pixel centre can leave white flecks in motion.
 const shared=`
 #if __VERSION__ >= 300
 centroid varying vec3 tint,local,axis,fibre;
 centroid varying float part,occlusion;
 #else
 varying vec3 tint,local,axis,fibre;
 varying float part,occlusion;
 #endif
 `;
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,
  vertexShader:shared+`
   attribute vec3 col;attribute vec2 mat;attribute vec4 detail;
   uniform vec3 neckline;uniform vec4 pose;uniform float lid,drape;uniform bool closed,comms;
   void main(){
    vec3 pos=position;
    ${Ridge.vertex}
    axis=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:shared+`
   uniform sampler2D skin;uniform vec2 gaze;uniform vec3 envTint;
   void main(){
    ${Ridge.fragment}
    gl_FragColor=vec4(rgb*envTint,1.);
   }`});
 const face=new T.Mesh(geo,material);
 face.frustumCulled=face.matrixAutoUpdate=false;
 actorPack.add(face);
 return {face,maps,u}
}
let silverRig=null;
function placeHead(f){
 if(!f){if(silverRig)silverRig.face.visible=false;return}
 const {face,maps,u}=silverRig??=silverMesh();
 const [o,x,y,z]=f.v,h=f.silver;
 face.visible=true;
 const e=face.matrix.elements;
 for(let i=0;i<3;i++){
  e[i]=(x[i]-o[i])*10;e[4+i]=(y[i]-o[i])*10;e[8+i]=(z[i]-o[i])*10;e[12+i]=o[i]
 }
 face.matrixWorldNeedsUpdate=true;
 u.neckline.value.fromArray(h.neckline);u.gaze.value.fromArray(h.gaze);u.lid.value=h.shut;u.comms.value=h.comms;
 u.drape.value=h.drape;u.closed.value=h.closed;u.pose.value.set(h.sway,h.lift,h.packHeight,+h.cap)
}

// Color values in the training mesh are artist-selected sRGB swatches.
// Preserve their palette and give cloth, skin and hard trim separate responses.
const clothMaterial=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{envTint:actorLight},
 vertexShader:`attribute vec4 dye;attribute vec3 weave;varying vec3 fabric;
 varying vec4 surface;varying vec3 axis;varying vec3 local;
 void main(){
  surface=dye;axis=normalMatrix*normal;local=position;fabric=weave;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec3 fabric;varying vec4 surface;varying vec3 axis;varying vec3 local;
 uniform vec3 envTint;
 ${Ridge.frostGL}
 void main(){
  vec3 n=axis;if(n.z<0.)n=-n;
  vec3 key=normalize(vec3(-.53,.84,.54));
  float code=floor(surface.a*255.+.5);
  vec3 rgb=code>=9.&&code<=13.?relayLight(surface.rgb,fabric,n,vec3(0.,0.,1.),key,1.,code,1.-smoothstep(1.2,3.,gl_FragCoord.w==0.?9.:1./gl_FragCoord.w)):frostLight(surface.rgb,n,vec3(0.,0.,1.),key,1.,code);
  rgb*=mix(.70,1.,smoothstep(.005,.29,local.y));
  gl_FragColor=vec4(rgb*envTint,1.);
 }`});
// Packed, reusable triangle pages. A pose never truncates a surface or writes
// past a buffer when the outfit, hairstyle or the visible armor layers change.
const pageLimit=18000,bodyPages=[];
function makePage(parent,pages){
 const g=new T.BufferGeometry(),grain=new Int16Array(pageLimit*3);
 const ids=new Uint16Array(pageLimit);
 g.setIndex(new T.BufferAttribute(ids,1).setUsage(T.DynamicDrawUsage));
 g.setAttribute('weave',new T.BufferAttribute(grain,3,true).setUsage(T.DynamicDrawUsage));
 const p=new Float32Array(pageLimit*3),n=new Int8Array(pageLimit*3),c=new Uint8ClampedArray(pageLimit*4);
 g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('normal',new T.BufferAttribute(n,3,true).setUsage(T.DynamicDrawUsage));
 g.setAttribute('dye',new T.BufferAttribute(new Uint8Array(c.buffer),4,true).setUsage(T.DynamicDrawUsage));
 g.setDrawRange(0,0);
 const m=new T.Mesh(g,clothMaterial);m.frustumCulled=m.visible=false;parent.add(m);
 const page={m,g,p,n,c,grain,ids};pages.push(page);return page
}
const actorGeo=makePage(actorPack,bodyPages).g;
function finishPage(page,count,used){
 page.m.visible=count>0;page.g.setDrawRange(0,count);
 if(!count)return;
 const ids=page.g.index;
 ids.clearUpdateRanges();ids.addUpdateRange(0,count);ids.needsUpdate=true;
 for(const attr of Object.values(page.g.attributes)){
  attr.clearUpdateRanges();attr.addUpdateRange(0,used*attr.itemSize);attr.needsUpdate=true
 }
}
// The studio's cut panels share the position, normal, grain and dye of each
// lattice point. Keep the cut edges split, including the open right edge.
function writePanel(faces,fi,page,first,cursor,normals){
 const [rows,cols,open]=faces[fi].grid,stride=open?cols+1:cols;
 const {p,n,c,grain,ids}=page;
 for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++){
  const end=j===rows,right=i===cols;
  const f=faces[fi+(end?j-1:j)*cols+(right?i-1:i)];
  const corner=end?(right?2:3):(right?1:0);
  const q=f.v[corner],t=f.grain[corner],d=f.dye[corner];
  const node=j*stride+i,v=first+node,at=3*v,k=4*v,h=3*node;
  p[at]=q[0];p[at+1]=q[1];p[at+2]=q[2];
  n[at]=127*normals[h];n[at+1]=127*normals[h+1];n[at+2]=127*normals[h+2];
  grain[at]=32767*t[0];grain[at+1]=32767*t[1];grain[at+2]=32767*t[2];
  c[k]=d[0];c[k+1]=d[1];c[k+2]=d[2];c[k+3]=f.finish;
  if(end||right)continue;
  const b=i+1===stride?v+1-stride:v+1;
  ids[cursor++]=v;ids[cursor++]=b;ids[cursor++]=b+stride;
  ids[cursor++]=v;ids[cursor++]=b+stride;ids[cursor++]=v+stride
 }
 return (rows+1)*stride
}
function writeSkin(faces,parent,pages){
 let page=pages[0]||makePage(parent,pages),index=0,count=0,used=0,head;
 function nextPage(){
  finishPage(page,count,used);page=pages[++index]||makePage(parent,pages);count=used=0
 }
 const e1=V(),e2=V();
 const {shadeWeave,clothNormals,weaveIndex,softIndex,shadeRing}=Ridge.design;
 let soft,columns;
 for(let fi=0;fi<faces.length;fi++){
  const f=faces[fi];if(f.grid)columns=shadeWeave(faces,fi,f.grid);
  if(f.ring)soft=shadeRing(faces,fi,f.ring);
  if(f.proxy)continue;
  if(f.silver){head=f;continue}
  if(f.panel){
   const cells=f.grid[0]*f.grid[1];
   if(cells*6<=pageLimit){
    if(count+cells*6>pageLimit)nextPage();
    used+=writePanel(faces,fi,page,used,count,clothNormals);
    count+=cells*6;fi+=cells-1;continue
   }
  }
  const a=f.v,col=f.c;
  const mat=f.finish||(f.toon===12||f.id.startsWith('anime-')?8:f.k||/^(ruck|clip|comms|boot|belt|guard|strap)/.test(f.id)?2:1);
  for(let j=2;j<a.length;j++){
   if(count===pageLimit)nextPage();
   const A=a[0],B=a[j-1],D=a[j];
   e1.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);e2.set(D[0]-A[0],D[1]-A[1],D[2]-A[2]);
   e1.cross(e2);const length=e1.lengthSq();if(length<1e-18)continue;
   e1.multiplyScalar(127/Math.sqrt(length));
   const {p,n,c}=page;
   for(let i=0;i<3;i++){
    const q=i===0?A:i===1?B:D,at=used*3,k=used*4;
    p[at]=q[0];p[at+1]=q[1];p[at+2]=q[2];
    if(f.stitch){
     const ix=weaveIndex(f.stitch,columns,i===0?0:i===1?j-1:j);
     n[at]=127*clothNormals[ix];n[at+1]=127*clothNormals[ix+1];n[at+2]=127*clothNormals[ix+2]
    }else if(f.fillet){
     const ix=softIndex(f.fillet,i===0?0:i===1?j-1:j);
     n[at]=127*soft[ix];n[at+1]=127*soft[ix+1];n[at+2]=127*soft[ix+2]
    }else{n[at]=e1.x;n[at+1]=e1.y;n[at+2]=e1.z}
    const idx=i===0?0:i===1?j-1:j;
    if(f.grain){
     const t=f.grain[idx];
     page.grain[at]=t[0]*32767;page.grain[at+1]=t[1]*32767;page.grain[at+2]=t[2]*32767
    }else page.grain[at]=page.grain[at+1]=page.grain[at+2]=0;
    const color=f.grain&&f.dye?f.dye[idx]:col;
    c[k]=color[0];c[k+1]=color[1];c[k+2]=color[2];c[k+3]=mat;page.ids[count++]=used++
   }
  }
 }
 finishPage(page,count,used);
 while(++index<pages.length)finishPage(pages[index],0,0);
 return head
}
const fieldProp=group(actorPack);
let fieldCell;
function syncProp(){
 fieldProp.clear();
 fieldProp.add(fittings.clone());
 fieldCell=clip.clone();fieldProp.add(fieldCell)
}
function poseProp(frame){
 fieldProp.visible=!!frame;if(!frame)return;
 const {hand,across,upward,axis,attached,offset,palm}=frame;
 // Align the local hand centre in the artwork with the glove socket of
 // the live animation, including the short pose and both handednesses.
 const scale=.654;
 fieldProp.position.fromArray(hand).addScaledVector(V(...axis),palm[2]-.097*scale)
  .addScaledVector(V(...upward),palm[1]+.103*scale);
 fieldProp.quaternion.setFromRotationMatrix(matrix.makeBasis(V(...across).negate(),V(...upward),V(...axis).negate()));
 fieldProp.scale.setScalar(scale);
 if(fieldCell){
  fieldCell.visible=!!attached;
  const [x,y,z]=offset||[0,0,0];fieldCell.position.set(-x,y,-z).multiplyScalar(1/scale)
 }
}
function skinAvatar(r,studio=false){
 const v=r.p,{faces,pose,mount}=Ridge.frame(studio?null:v);
 actorLight.value.set(...(studio?[.986,.979,.991]:polar()?[.79,.89,1.03]:coastal()?[1.04,1,.96]:[1,1.015,1.035]));
 placeHead(writeSkin(faces,actorPack,bodyPages));poseProp(mount);
 actorPack.position.y=.017+(v.traverse?.onLip?0:v.air);
 contactShadow(pose,v.air,studio);
 r.actorAt=r.time;return pose
}
function shoulderCamera(r,dir,pitch){
 let v=r.p,ret=el('sight'),cross=el('confirm');
 actorRoot.visible=false;
 let screenX=50,screenY=50;
 if(r.third&&Lab.ads<.07){
  let u=V(Math.sin(dir)*Math.cos(pitch),Math.sin(pitch),-Math.cos(dir)*Math.cos(pitch));
  let sideways=V(Math.cos(dir),0,Math.sin(dir));
  // Leave a strip for the left thumb on portrait screens. Narrow FOVs
  // move the boom back so heel contact stays above the bottom HUD.
  const narrow=clamp((1.02-eye.aspect)*1.85),tan=Math.tan(eye.fov*PI/360);
  const reach=(2.86+.40*narrow)*Math.max(1,.74/tan);
  const offset=Math.min(.69,.44*eye.aspect)*Math.cos(PI*Lab.K.handProgress);
  let boom=u.clone().multiplyScalar(-reach).addScaledVector(sideways,offset);boom.y+=.265-.224*narrow;
  let frac=ray(v.ex,v.eye,v.ez,boom.x,boom.y,boom.z,1,null,.18).limit;
  if(frac<1)frac=Math.max(0,frac-.072);
  v.camera=Math.min(frac,damp(v.camera??frac,frac,12,r.frame||.016));
  if(v.camera>.31){
   actorRoot.visible=true;
   actorRoot.position.set(v.x,0,v.z);actorRoot.rotation.y=PI-Ridge.yaw;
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
