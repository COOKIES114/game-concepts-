let lastFrame=0,frameAvg=16,badSeconds=0,lastLobby=-1,holdSprint=false,lastW=-1000,lastR=-1000,locked=false,mouseLook=false,cursorWanted=false,activeDrag=null;
const canvas=el('scene');
function clearInput(){
 keys.clear();holdSprint=false;lastW=lastR=-1000;pointer.aim=pointer.free=pointer.fire=false;pointer.touchX=pointer.touchZ=0;
 activeDrag=null;mouseLook=false;pointer.point=false;
 if(raid)raid.burst=0
}
// Only L, inside an active raid, can request pointer lock. Never warp the OS cursor.
let lockSerial=0,lockStarted=-Infinity,prevPacket=-Infinity,packetSpeed=0,lockMethod='',lastMouseX=0,lastMouseY=0;
function resetMouse(){
 activeDrag=null;mouseLook=false;pointer.aim=pointer.free=pointer.fire=pointer.point=false;
 Lab.K.free=Lab.K.point=false;Lab.K.camX=Lab.K.camY=0;
 packetSpeed=0;prevPacket=-Infinity;
 if(raid){raid.p.freeX=raid.p.freeY=raid.p.sway=0;raid.burst=0}
}
function releaseCursor(){
 cursorWanted=false;lockSerial++;resetMouse();if(document.pointerLockElement===canvas)document.exitPointerLock()
}
function cursorFailure(id){
 if(lockSerial!==id||!cursorWanted||document.pointerLockElement===canvas)return;
 cursorWanted=false;resetMouse();
 if(state==='play')say('浏览器未允许锁定 · 可拖动环视，按 J 发射',4)
}
async function requestCursor(){
 if(state!=='play'||document.pointerLockElement||cursorWanted)return;
 if(!canvas.requestPointerLock){say('浏览器不支持锁定，使用拖动或方向键环视');return}
 const id=++lockSerial;
 cursorWanted=true;resetMouse();lockMethod='原始';
 try{
  await canvas.requestPointerLock({unadjustedMovement:true})
 }catch(err){
  if(lockSerial!==id||!cursorWanted||state!=='play')return;
  if(err?.name!=='NotSupportedError'&&err?.name!=='TypeError'){cursorFailure(id);return}
  lockMethod='兼容';
  try{await canvas.requestPointerLock()}catch{cursorFailure(id)}
 }
}
document.addEventListener('pointerlockerror',()=>{let id=lockSerial;setTimeout(()=>cursorFailure(id),300)});
document.addEventListener('pointerlockchange',()=>{
 const was=locked;locked=document.pointerLockElement===canvas;resetMouse();
 if(locked){
  if(!cursorWanted||state!=='play'){releaseCursor();return}
  lockStarted=performance.now();say('鼠标已锁定 · '+lockMethod+'输入 · L 释放 · [ ] 调灵敏度',3.8)
 }else if(was&&state==='play'&&cursorWanted)openOverlay('pause')
});
function relativeMouse(dx,dy,t){
 // Discard recenter packets, not a running average of the camera. With no new
 // motion the angle stays exactly put. Keep real small movements even at entry.
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||(!dx&&!dy))return;
 const size=Math.hypot(dx,dy),gap=t-prevPacket;
 let prior=gap>75?0:packetSpeed;
 const ceiling=t-lockStarted<95?58:Math.min(360,Math.max(104,prior*5.5+42));
 if(size>ceiling)return;
 packetSpeed=prior*.54+size*.46;prevPacket=t;
 turnCamera(dx,dy,true)
}
function resumeGame(){
 if(!raid||raid.ended)return;
 if(overlay==='bag')sound('closeBag',.75);
 hidePanel();state='play';el('hud').hidden=false;nextHud=0;lastFrame=performance.now();clearInput();ambience();updateHud(true)
}
function turnCamera(dx,dy,relative=false){
 if(state!=='play'||!raid)return;
 let v=raid.p,s=profile.settings,k=(relative?.00084:.00203)*s.sens*(1-Lab.ads*.54);
 if(!Number.isFinite(dx+dy)||Math.abs(dx)>1600||Math.abs(dy)>1400)return;
 if(s.invert)dy*=-1;
 if(pointer.free){
 v.freeX=clamp(v.freeX+dx*k,-1.24,1.24);v.freeY=clamp(v.freeY-dy*k,-.84,.84);
 Lab.K.free=true;Lab.K.camX=v.freeX;Lab.K.camY=v.freeY;return
 }
 v.yaw=turn(v.yaw+dx*k);v.pitch=clamp(v.pitch-dy*k,-1.36,1.36);v.sway=clamp(v.sway-dx*.008,-1,1)
}
canvas.addEventListener('mousedown',e=>{
 if(state!=='play'||e.sourceCapabilities?.firesTouchEvents)return;
 e.preventDefault();listen();mouseLook=true;lastMouseX=e.clientX;lastMouseY=e.clientY;
 if(!locked&&!isTouch&&e.button===0&&!pointer.aim){activeDrag={distance:0};return}
 if(e.button===2)pointer.aim=true;
 if(e.button===0){pointer.fire=true;fire(true)}
 if(e.button===1){pointer.free=true;pointer.point=e.altKey;Lab.K.point=e.altKey}
});
document.addEventListener('mouseup',e=>{
 if(e.button===0){if(activeDrag&&activeDrag.distance<5&&state==='play')fire(true);activeDrag=null;pointer.fire=false}if(e.button===2)pointer.aim=false;
 if(e.button===1||e.button===2&&pointer.free){
  pointer.fire=false;if(raid)raid.burst=0
 }
 if(e.button===1){pointer.free=pointer.point=false;Lab.K.free=Lab.K.point=Lab.K.oneHand=false}
 if(!e.buttons)mouseLook=false
});
document.addEventListener('mousemove',e=>{
 if(state!=='play'||e.sourceCapabilities?.firesTouchEvents)return;
 if(document.pointerLockElement===canvas){
  if(cursorWanted&&locked)relativeMouse(e.movementX,e.movementY,performance.now());
  return
 }
 if(!mouseLook||locked)return;
 if(e.buttons===0){resetMouse();return}
 const dx=e.clientX-lastMouseX,dy=e.clientY-lastMouseY;
 lastMouseX=e.clientX;lastMouseY=e.clientY;
 if(activeDrag)activeDrag.distance+=Math.abs(dx)+Math.abs(dy);
 turnCamera(dx,dy)
});
window.addEventListener('blur',resetMouse);
window.addEventListener('contextmenu',e=>{if(state==='play')e.preventDefault()});
window.addEventListener('wheel',e=>{if(state==='play')changeSlot(raid.slot==='side'?raid.primary:'side')},{passive:true});
function control(c){
 let r=raid;
 switch(c){
 case 'BracketLeft':case 'BracketRight':{let s=profile.settings;s.sens=clamp(Math.round((s.sens+(c==='BracketLeft'?-.1:.1))*100)/100,.1,3);say('视角灵敏度  '+s.sens.toFixed(2));save();break}
 case 'KeyL':if(locked||cursorWanted){releaseCursor();say('已释放鼠标')}else requestCursor();break;
 case 'Pause':case 'KeyP':case 'Escape':openOverlay('pause');break;
 case 'Tab':case 'KeyI':openOverlay('bag');break;
 case 'KeyM':openOverlay('map');break;
 case 'KeyF':interact();break;
 case 'KeyN':r.third=!r.third;r.actorAt=null;say(r.third?'跟随视角 · 放大时回到第一人称':'第一人称');break;
 case 'KeyH':
  if(keys.has('AltLeft')||keys.has('AltRight')){
   if(Lab.active()&&!Lab.med&&!Lab.job){
    Lab.K.leftHand=!Lab.K.leftHand;
    say((Lab.K.leftHand?'左手持用':'右手持用')+(r.reload?' · 装填后切换':''))
   }
  }else medicine('quick',true);
  break;
 case 'Digit4':medicine('quick',true);break;
 case 'Digit3':changeSlot(r.field);break;
 case 'Digit2':changeSlot(isTouch?(r.slot==='side'?r.primary||r.field:r.slot===r.primary&&r.field?r.field:'side'):'side');break;
 case 'Digit1':changeSlot(r.primary);break;
 case 'KeyC':case 'ShiftLeft':case 'ShiftRight':stance('crouch');break;
 case 'KeyZ':stance('prone');break;
 case 'Space':jump();break;
 case 'KeyR':{let t=performance.now();reload(t-lastR<330);lastR=t;break}
 case 'KeyV':case 'KeyX':shove(c==='KeyX');break;
 case 'KeyG':pulse();break;
 case 'KeyY':activateTool();break;
 case 'KeyB':r.mode=(r.mode+1)%4;r.burst=0;sound('click');say(['单发','三连','自动','锁定'][r.mode]+' 模式');break;
 case 'KeyT':if(canAct()){r.inspect=1.15;Lab.clips('inspect',1.15)}break;
 case 'KeyW':{let t=performance.now();if(t-lastW<280&&!keys.has('Sprint')){holdSprint=true;keys.add('Sprint')}lastW=t;break}
 case 'KeyJ':case 'Fire':pointer.fire=true;fire(true);break;
 case 'KeyK':pointer.aim=true;break;
 case 'Aim':pointer.aim=!pointer.aim;break;
 case 'CapsLock':case 'Sprint':holdSprint=false;if(keys.has('Sprint'))keys.delete('Sprint');else keys.add('Sprint');break
 }
}
window.addEventListener('keydown',e=>{
 if(state==='lab'||fitting.zoom||e.code==='F11'||e.code==='F12')return;
 if(state==='play'){
 e.preventDefault();if(e.repeat)return;
 keys.add(e.code);control(e.code)
 }else if(overlay){
 if(e.repeat)return;
 if(e.code==='Escape'||(overlay==='bag'&&['Tab','KeyI'].includes(e.code))||(overlay==='map'&&e.code==='KeyM')||(overlay==='pause'&&e.code==='KeyP')){e.preventDefault();closePanel()}
 else if(overlay==='bag'&&e.code==='KeyF'&&lootPanel){e.preventDefault();processButton('takeAll')}
 else if(overlay==='bag'&&e.code==='KeyH')medicine('quick',true)
 }else if(state==='lobby'&&e.code==='Escape'&&view!=='base')lobby()
});
window.addEventListener('keyup',e=>{
 keys.delete(e.code);if(e.code==='KeyJ')pointer.fire=false;if(e.code==='KeyK')pointer.aim=false;
 if(e.code==='KeyW'&&holdSprint){keys.delete('Sprint');holdSprint=false}
});
const fingers=new Map();
function touchStart(e){
 if(state!=='play'||e.pointerType!=='touch')return;
 e.preventDefault();let k=e.target.closest('[data-key]')?.dataset.key;
 let pad=e.target.closest('#pad');if(pad)k='pad';
 if(!k&&e.clientX<innerWidth*.37&&e.clientY>innerHeight*.45)k='pad';
 if(!k)k='drag';
 let x=e.clientX,y=e.clientY;if(k==='pad'){let b=el('pad').getBoundingClientRect();x=b.left+b.width/2;y=b.top+b.height/2}
 fingers.set(e.pointerId,{k,x,y});if(k!=='pad'&&k!=='drag')control(k);else touchMove(e)
}
function touchMove(e){
 let f=fingers.get(e.pointerId);if(!f||state!=='play')return;
 let dx=e.clientX-f.x,dy=e.clientY-f.y;
 if(f.k==='pad'){pointer.touchX=clamp(dx/40,-1,1);pointer.touchZ=clamp(-dy/40,-1,1);el('pad').firstChild.style.transform='translate('+pointer.touchX*26+'px,'+(-pointer.touchZ*26)+'px)'}
 if(f.k==='drag'||f.k==='Fire'){turnCamera(dx*2.8,dy*2.8);f.x=e.clientX;f.y=e.clientY}
}
function touchEnd(e){
 let f=fingers.get(e.pointerId);if(!f)return;
 if(f.k==='pad'){pointer.touchX=pointer.touchZ=0;if(el('pad'))el('pad').firstChild.style.transform=''}
 if(f.k==='Fire')pointer.fire=false;fingers.delete(e.pointerId)
}
document.addEventListener('pointerdown',touchStart,{passive:false});document.addEventListener('pointermove',touchMove);
document.addEventListener('pointerup',touchEnd);document.addEventListener('pointercancel',touchEnd);
function focusLoss(){if(state==='play')openOverlay('pause')}
window.addEventListener('blur',focusLoss);document.addEventListener('visibilitychange',()=>{if(document.hidden)focusLoss()});
window.addEventListener('beforeunload',e=>{if(raid&&!raid.practice&&!raid.ended){e.preventDefault();e.returnValue=''}})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();focusLoss();toast('图形上下文中断 · 请等待浏览器恢复',true)});
canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;resize();toast('画面已恢复')});
let frameRequest=null;
function loop(t){
 frameRequest=null;if(hostParked)return;
 const dt=Math.min(.13,Math.max(0,(t-lastFrame)*.001));lastFrame=t;
 if(state==='play'&&raid){
 raid.frame=dt;
 let remain=dt;while(remain>.00001&&state==='play'){let step=Math.min(1/60,remain);simulation(step);remain-=step}
 if(state==='play'){
 renderGame();updateHud();
 frameAvg=damp(frameAvg,dt*1000,2,dt);
 if(profile.settings.autoScale&&frameAvg>35&&resolution>.65)badSeconds+=dt;else badSeconds=0;
 if(badSeconds>2.2){badSeconds=0;resolution=Math.max(.63,resolution-.13);resize()}
 }
 }else if((state==='lobby'||state==='result')&&t-lastLobby>40){
 if(state==='lobby'){renderLobby(t*.001);lastLobby=t}
 }
 frameRequest=requestAnimationFrame(loop)
}
lobby();renderLobby(0);el('loader').hidden=true;notifyLab('ready');
if(initialWarning)toast(initialWarning,true);frameRequest=requestAnimationFrame(loop);
