
// A second document owns the training simulation. Only the two direct frames
// exchange visibility and cosmetic choices. No saves or input events cross.
const inLab=window.parent && window.parent!==window;
// A bundled about:srcdoc inherits the parent origin. Local files are opaque.
const hostOrigin=inLab&&(window.origin==='null'||location.protocol==='file:')?'*':window.origin;
let hostParked=false,parkedAudio=false;
function notifyLab(kind){
 if(inLab)window.parent.postMessage({channel:'fogline',kind},hostOrigin)
}
function returnButton(text='返回训练基地'){
 return btn('training','<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M8 4 2 10l6 6M3 10h10q4 0 4-4V3"/></svg>'+text,'backTraining')
}
function goTraining(){
 if(state==='play')openOverlay('pause');
 if(state==='lab')pauseLab();
 releaseCursor();clearInput();
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 if(inLab)notifyLab('return');
 else if(raid&&!raid.ended)window.open('../index.html','_blank','noopener');
 else window.location.assign('../index.html')
}
window.addEventListener('message',e=>{
 if(!inLab||e.source!==window.parent||e.data?.channel!=='survival-lab'||(hostOrigin!=='*'&&e.origin!==hostOrigin))return;
 const on=e.data.active===true;
 if(on&&e.data.appearance){
  Ridge.dress(e.data.appearance);
  refreshPortrait();
  if(raid){raid.actorAt=null;dressSleeves(raid.slot==='side')}
 }
 if(on===!hostParked)return;
 hostParked=!on;
 if(!on){
  if(state==='play')openOverlay('pause');
  clearInput();releaseCursor();
  parkedAudio=audio?.state==='running';
  if(parkedAudio)audio.suspend().catch(()=>{});
  if(frameRequest!==null){cancelAnimationFrame(frameRequest);frameRequest=null}
 }else{
  if(state==='lab'&&labFrame)labFrame.hidden=false;
  lastFrame=performance.now();lastLobby=-1;resize();
  if(parkedAudio&&audio)audio.resume().catch(()=>{});
  if(frameRequest===null)frameRequest=requestAnimationFrame(loop)
 }
});
