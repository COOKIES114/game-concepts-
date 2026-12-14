// A second camera on the deployed character. The field canvas visits this
// panel while in the loadout menu. No second renderer, animation loop or save.
const fitting={
 stage:null,node:null,last:0,drag:null,visible:true,avatar:null,
 target:-.45,angle:-.45,pose:'rest',view:'body',bare:false,distance:0,zoom:null,preview:null,tilt:0,detail:false,light:false,kit:null
};
const poseList={rest:'待机',walk:'行走',run:'奔跑',low:'蹲伏',crawl:'匍匐'};
const framing={body:'全身',face:'近景',back:'背面',gear:'武器鉴赏'};
const studyLabels=Object.fromEntries(Object.entries(guns).map(([id,[name]])=>[id,name.split(' · ')[0]]));
function startViewControls(){
 return `<div class="startView" role="group" aria-label="出击视角">
  <small>出击视角</small>${btn('startView:first','第一人称')}${btn('startView:follow','跟随视角')}
 </div>`
}
function showStartView(){
 if(!fitting.node)return;
 for(const b of el('menu').querySelectorAll('.startView button')){
  const chosen=(b.dataset.a==='startView:follow')===!!profile.settings.follow;
  b.classList.toggle('active',chosen);b.setAttribute('aria-pressed',String(chosen))
 }
}
function zoomPortrait(on){
 const f=fitting,dialog=el('studioZoom'),stage=el('studioPanel');
 const button=stage.querySelector('[data-a="portrait:zoom"]');
 if(on){
  f.zoom=dialog;dialog.appendChild(stage);dialog.showModal();
  button.innerHTML=icon('close',17);button.title='收起预览';
  dialog.oncancel=e=>{e.preventDefault();zoomPortrait(false)}
 }else{
  f.zoom=null;dialog.close();dialog.before(stage);
  button.innerHTML=icon('full',17);button.title='放大预览'
 }
 button.setAttribute('aria-label',button.title);button.setAttribute('aria-expanded',String(on));
 button.focus({preventScroll:true});f.visible=true;resizePortrait()
}
function dressingRoom(k){
 const buttons=(action,list,val)=>Object.entries(list).map(([key,label])=>
  btn(action+':'+key,label,key===val?'active':'')).join('');
 return `<section id="studioPanel"><div class="studioBand">
  <div><span class="studioLamp"></span><span id="studioRole">行动员</span> <small id="studioName">FOGLINE</small></div>
  <div>${btn('portrait:outfit','轻装预览','studioOutfit studioCap',false,'仅在此处隐藏武器、护甲和背包')}
  ${btn('portrait:cap',fitting.bare?'显示头盔':'隐藏头盔','studioCap',!k.armor.helmet,'仅调整预览中的头盔显示')}
  ${btn('portrait:detail','放大细节','studioDetail studioCap',false,'切换模型远近')}
  ${btn('portrait:zoom',icon('full',17),'studioZoomButton',false,'放大预览')}</div>
 </div>
 <div class="studioSpace">
  <div id="mannequin" tabIndex="0" aria-label="角色预览。左右拖动或用方向键旋转，双击切换远近"></div>
  <div class="studioLabel" aria-hidden="true"><small>北岭工坊　/　外观预览</small><strong id="studyName"></strong></div>
  <div class="studioOrbit" aria-hidden="true">${icon('turntable',16)} 拖动旋转</div>
  <div id="rotationReadout" aria-hidden="true"></div>
 </div>
 <div class="studioTools">
  <div class="studioCameras" role="group" aria-label="观察角度">${buttons('portrait',framing,fitting.view)}</div>
  <div class="studioPoses" role="group" aria-label="动作预览">${buttons('motion',poseList,fitting.pose)}</div>
  <div class="studioStudies" role="group" aria-label="仅预览装备外观">${buttons('inspect',studyLabels,fitting.preview)}</div>
 </div></section><dialog id="studioZoom" aria-label="放大角色预览"></dialog>`
}
function makeStudio(){
 const room=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.035,14);
 const key=new T.DirectionalLight(0xffeac9,2.16);
 key.position.set(-3,4,3);
 const kicker=new T.DirectionalLight(0x96deff,2.78);kicker.position.set(2,3,-4);
 room.add(key,kicker,new T.HemisphereLight(0xe3f4ff,0x938487,1.92));
 // Frosted hangar light and an engraved turntable. Keep all information
 // behind the silhouette, including when the camera moves in for a close-up.
 const wall=new T.Mesh(planeGeo,new T.ShaderMaterial({depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 point;
   void main(){point=uv;gl_Position=vec4(uv*2.-1.,.9999,1.);}`,
  fragmentShader:`varying vec2 point;
   void main(){
    vec2 q=point-.5;
    float haze=clamp(1.-dot(q*vec2(1.48,1.12),q*vec2(1.48,1.12)),.0,1.);
    float beam=1.-smoothstep(.028,.16,abs(q.x-q.y*.34+.25));
    vec3 rgb=mix(vec3(.055,.108,.143),vec3(.32,.438,.474),haze*haze*.84);
    rgb+=vec3(.026,.048,.051)*beam*smoothstep(-.45,.47,q.y);
    rgb+=vec3(.018,.044,.049)*exp(-abs(point.x-.93)*54.);
    rgb+=vec3(.12,.11,.088)*exp(-abs(point.x-.064)*45.)*point.y;
    float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
    gl_FragColor=vec4(rgb+(dither-.5)*.012,1.);
   }`}));
 wall.frustumCulled=false;wall.renderOrder=-40;room.add(wall);
 const deck=new T.Mesh(planeGeo,new T.ShaderMaterial({
  vertexShader:`varying vec2 p;
   void main(){
    p=position.xy*6.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 p;
   void main(){
    float r=length(p),a=atan(p.y,p.x);
    float blur=clamp(fwidth(r)*.82,.001,.041);
    float circle=1.-smoothstep(.004,.004+blur,abs(r-.657));
    float etch=(1.-smoothstep(.004,.004+blur,abs(r-.719)))*.36;
    float ticks=smoothstep(.645,.65,r)*(1.-smoothstep(.708,.72,r));
    float mark=smoothstep(.87,.94,cos(40.*a));
    vec3 col=mix(vec3(.13,.222,.245),vec3(.055,.116,.139),smoothstep(.05,.72,r));
    col+=vec3(.21,.37,.39)*(circle+etch+mark*ticks);
    col+=vec3(.68,.42,.12)*smoothstep(.95,.99,cos(4.*a))*circle;
    col*=.49+.51*smoothstep(.13,.64,r);
    gl_FragColor=vec4(col,1.-smoothstep(.77,1.72,r));
   }`,transparent:true,depthWrite:false}));
 deck.rotation.x=-PI/2;deck.scale.setScalar(6);deck.renderOrder=-10;room.add(deck);
 return {room,cam,deck}
}
function resizePortrait(){
 if(!fitting.node)return;
 const w=fitting.node.clientWidth,h=fitting.node.clientHeight;
 if(!w||!h)return;
 const {cam}=fitting.stage;
 cam.aspect=w/h;cam.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(2,devicePixelRatio*1.45));renderer.setSize(w,h,false)
}
function refreshPortrait(){
 const f=fitting,look=Ridge.look();
 if(!f.node)return;
 const gear=f.view==='gear';
 actorRoot.visible=!gear;f.stage.deck.visible=!gear;
 if(f.stage.study)f.stage.study.pivot.visible=gear;
 el('studioPanel').classList.toggle('inspecting',gear);
 el('studioRole').textContent=gear?'外观':'行动员';
 el('studyName').textContent=gear?guns[f.preview][0]:'';
 el('mannequin').setAttribute('aria-label',gear?'外观预览。拖动或用方向键旋转，双击切换细节':'角色预览。左右拖动或用方向键旋转，双击切换远近');
 const detail=el('studioPanel').querySelector('[data-a="portrait:detail"]');
 detail.textContent=f.detail?'完整外观':'放大细节';detail.setAttribute('aria-pressed',String(f.detail));
 el('studioName').textContent=gear?'ATELIER':look.animeHeads?(look.headStyle==='silver'?'SILVER H':'ORIGINAL'):'STANDARD';
 const change=el('studioPanel').querySelector('[data-a="portrait:outfit"]');
 change.textContent=f.light?'恢复装备':'轻装预览';
 change.setAttribute('aria-pressed',String(f.light));
 const helmet=el('menu').querySelector('[data-a="portrait:cap"]');
 helmet.disabled=f.light||!f.kit.armor.helmet;
 helmet.textContent=f.light?'轻装中':helmet.disabled?'未戴头盔':f.bare?'显示头盔':'隐藏头盔';
 Lab.A.helmet.on=!helmet.disabled&&!f.bare;
 for(const b of el('menu').querySelectorAll('.studioTools button')){
  const [kind,id]=b.dataset.a.split(':'),on=id===(kind==='motion'?f.pose:kind==='inspect'?f.preview:f.view);
  b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
 }
}
function selectPortrait(kind,id){
 const f=fitting;
 if(state!=='lobby'||!f.node)return;
 if(kind==='motion'&&Object.hasOwn(poseList,id))f.pose=id;
 if(kind==='inspect'&&f.view==='gear'&&Object.hasOwn(guns,id))setStudy(id);
 if(kind==='portrait'){
  if(id==='zoom'){zoomPortrait(!f.zoom);return}
  if(id==='outfit'&&f.view!=='gear'){
   f.light=!f.light;dressPreview(f)
  }else if(id==='cap'&&f.view!=='gear')f.bare=!f.bare;
  else if(id==='detail'&&f.view==='gear')f.detail=!f.detail;
  else if(id==='gear'){
   if(f.view!=='gear'){
    f.previous=f.view;f.view='gear';setStudy(plan().primary||'side')
   }
  }
  else if(Object.hasOwn(framing,id)){
   if(f.view==='gear'){f.distance=0;f.angle=id==='back'?PI:id==='face'?-.18:-.45}
   f.view=id;
   f.target+=turn((id==='back'?PI:id==='face'?-.18:-.45)-f.target)
  }
 }
 refreshPortrait()
}
function dressPreview(f){
 const kit=f.kit;
 Lab.init(f.light?{}:kit.armor,profile.level.pack,kit.primary?1:3);
 if(f.light)Ridge.unladen();
 f.avatar={time:0,p:{x:0,z:0,air:0,vy:0,pitch:0,yaw:0,sprinting:false}};
 f.distance=0
}
function mountPortrait(kit){
 const f=fitting,node=el('mannequin');
 if(!node||!renderer.domElement)return;
 f.node=node;f.stage??=makeStudio();f.last=0;f.visible=true;
 f.stage.room.add(actorRoot);actorRoot.position.set(0,0,0);actorRoot.visible=true;
 node.appendChild(canvas);
 f.kit=kit;dressPreview(f);equipment(kit.primary||'side');
 showStartView();refreshPortrait();resizePortrait();
 node.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  node.setPointerCapture(e.pointerId);
  f.drag={id:e.pointerId,x:e.clientX,y:e.clientY,tilt:f.tilt,origin:f.target}
 };
 node.onpointermove=e=>{
  if(f.drag?.id!==e.pointerId)return;
  f.target=f.drag.origin+(e.clientX-f.drag.x)*5/node.clientWidth;
  if(f.view==='gear')f.tilt=clamp(f.drag.tilt+(e.clientY-f.drag.y)*3.2/node.clientHeight,-1.55,1.55)
 };
 node.onpointercancel=node.onlostpointercapture=node.onpointerup=e=>{
  if(f.drag?.id===e.pointerId)f.drag=null
 };
 node.onkeydown=e=>{
  if(f.view==='gear'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
   e.preventDefault();f.tilt=clamp(f.tilt+(e.key==='ArrowDown'?.16:-.16),-1.55,1.55)
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();f.target+=e.key==='ArrowLeft'?-.26:.26}
 };
 node.ondblclick=()=>selectPortrait('portrait',f.view==='gear'?'detail':f.view==='face'?'body':'face');
 if(window.ResizeObserver){f.observer=new ResizeObserver(resizePortrait);f.observer.observe(node)}
 if(window.IntersectionObserver){
  f.watcher=new IntersectionObserver(a=>{if(a[0].target===f.node)f.visible=a[0].isIntersecting});
  f.watcher.observe(node)
 }
 drawPortrait(performance.now()*.001)
}
function leavePortrait(){
 const f=fitting;
 if(!f.node)return;
 if(f.zoom)zoomPortrait(false);
 f.observer?.disconnect();f.watcher?.disconnect();
 if(f.stage.study)f.stage.study.pivot.visible=false;
 if(f.view==='gear')f.view=f.previous||'body';
 f.light=false;f.kit=f.avatar=f.node=f.drag=null;
 document.body.insertBefore(canvas,el('film'));
 actorRoot.visible=false;world.add(actorRoot);resize()
}
function drawPortrait(t){
 const f=fitting;if(!f.node||!f.visible||document.hidden)return;
 lacquerPhase.value=t;
 const {cam}=f.stage,{p:v}=f.avatar;
 const elapsed=f.last?clamp(t-f.last,.001,.115):.016;
 f.last=t;
 f.angle=damp(f.angle,f.target,f.drag?30:13,elapsed);
 if(f.view==='gear'){
  studyFrame(f,cam);paintStudio(f);return
 }
 const moving=f.pose==='run'||f.pose==='walk'||f.pose==='crawl';
 v.sprinting=f.pose==='run';
 Lab.K.stance=f.pose==='low'?'crouch':f.pose==='crawl'?'prone':'stand';
 const axis=v.sprinting?['KeyW','ControlLeft']:moving?['KeyW']:[];
 for(let left=elapsed;left>0;left-=1/60){
  const dt=Math.min(1/60,left),dz=-dt*(v.sprinting?5.1:f.pose==='walk'?1.84:f.pose==='crawl'?.74:0);
  v.z+=dz;f.avatar.time+=dt;
  Ridge.advance(dt,v,0,dz,axis)
 }
 actorRoot.rotation.y=f.angle;
 const pose=skinAvatar(f.avatar,true);
 const face=f.view==='face',crawl=Ridge.prone;
 // Keep the eye line centred in a portrait, and pull the lens back enough
 // for feet, pack and ponytail in every orientation in the wide view.
 // The near boot occupies more screen space during a prone roll. Leave
 // room for both ends of the body while the centre of the pose moves.
 const changing=4*crawl*(1-crawl);
 const size=face?.79:2.04-.31*Lab.K.crouch+.17*crawl+.31*changing;
 const w=face?.60:1.03+.18*Ridge.motion.stride+1.19*crawl+.21*changing;
 const dist=Math.max(size,w/cam.aspect)/(2*Math.tan(cam.fov*PI/360));
 const y=face?pose.head[1]-.13+.065*crawl:.89-.219*Lab.K.crouch-.54*crawl;
 const z=face?pose.head[2]*Math.cos(f.angle):0;
 const x=face?pose.head[2]*Math.sin(f.angle):0;
 if(!f.distance){f.distance=dist;f.y=y;f.x=x;f.z=z}
 f.distance=damp(f.distance,dist,10,elapsed);
 f.y=damp(f.y,y,11,elapsed);f.z=damp(f.z,z,10,elapsed);f.x=damp(f.x,x,10,elapsed);
 const lift=face?.025:.095+.29*crawl;
 cam.position.set(f.x,f.y+lift*f.distance,f.z+f.distance);
 cam.lookAt(f.x,f.y,f.z);
 paintStudio(f)
}
// Inspect the field meshes without equipping, buying or hiding inventory.
function setStudy(id){
 const f=fitting,stage=f.stage;
 const {shell,cell}=makeRelic(id);
 if(!stage.study){
  const pivot=group(stage.room),mount=group(pivot);
  const body=new T.Mesh(shell,lacquerMaterial),gem=new T.Mesh(cell,lacquerMaterial);
  mount.add(body,gem);
  stage.study={pivot,mount,body,gem}
 }
 const s=stage.study;
 s.body.geometry=shell;s.gem.geometry=cell;
 const bounds=shell.boundingBox.clone().union(cell.boundingBox);
 s.span=bounds.getSize(V());bounds.getCenter(s.mount.position).negate();
 s.pivot.visible=true;f.preview=id;
 f.tilt=.14;f.target=f.angle=-1.32;f.detail=false;
}
function studyFrame(f,cam){
 const {pivot,span}=f.stage.study;
 pivot.rotation.set(f.tilt,f.angle,.114,'ZXY');
 const box=Math.max((span.z+.12*span.x)*1.146/cam.aspect,span.y*1.23+.141*span.z,span.z*.52);
 const dist=box*(f.detail?.69:1)/(2*Math.tan(cam.fov*PI/360));
 cam.position.set(0,0,dist);
 cam.lookAt(0,0,0)
}
function paintStudio(f){
 const {room,cam}=f.stage;
 const value=String(Math.round((f.angle*180/PI%360+360)%360)%360).padStart(3,'0')+'°';
 if(el('rotationReadout').textContent!==value)el('rotationReadout').textContent=value;
 renderer.clear();renderer.render(room,cam)
}
