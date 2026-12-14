// Each district recovers the tuning records for one portable instrument.
const instruments={
 sweep:{n:'脉冲扫描',district:'ridge',color:'#80dfec',cd:32,duration:8,desc:'标出 36 m 内的高价物资和巡逻机，持续 8 秒。',glyph:'M5 11a8 8 0 1 0 8-8M8 11a5 5 0 1 0 5-5M13 11l7-7M13 11v.01'},
 shield:{n:'折光护盾',district:'bay',color:'#9de7bd',cd:45,duration:8,desc:'8 秒内抵消最多 3 次巡逻机的命中。',glyph:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5L12 2Zm0 5v9m-4-5h8'},
 beacon:{n:'虚像信标',district:'polar',color:'#d7b3ff',cd:38,duration:9,desc:'在原地留下虚像，吸引 26 m 内的普通巡逻机 9 秒。',glyph:'M12 2 5 7v9l7 5 7-5V7l-7-5Zm0 10 7-5m-7 5L5 7m7 5v9'}
};
const patrolNames={patrol:'巡逻机',relay:'通讯机',healer:'维修机',guard:'护盾机',chief:'巡守长'};
const patrolColors={patrol:0xffab66,relay:0xf1a2ff,healer:0x71f9ba,guard:0x8bd7fc,chief:0xff7243};
const equipped=()=>profile.instrument||'sweep';
const cooldown=id=>instruments[id].cd-2*foundEcho(instruments[id].district);
const glyph=id=>`<svg class="rigIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="${instruments[id].color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${instruments[id].glyph}"/></svg>`;
function assignRole(b,index){
 const role=b.role=b.boss?'chief':['patrol','relay','guard','healer','patrol'][index%5];
 const {body,head}=b.model,c=glow(patrolColors[role]);
 b.barrier=role==='guard'?35:0;b.assist=0;
 if(role==='relay'){
  for(let s of [-1,1]){
   block(head,0x282a30,s*.18,.28,-.05,.041,.38,.038);
   block(head,c,s*.18,.46,-.05,.057,.073,.058)
  }
  block(body,c,0,.25,.276,.31,.058,.047)
 }else if(role==='guard'){
  const bands=b.bands=group(body);
  for(let s of [-1,1]){
   block(bands,0x21425a,s*.32,.13,.216,.17,.58,.19,0,s*.24);
   block(bands,c,s*.32,.13,.322,.07,.43,.025,0,s*.24)
  }
  block(bands,c,0,.25,.3,.46,.062,.054)
 }else if(role==='healer'){
  for(let s of [-1,1]){
   block(body,0x2a7365,s*.28,.06,-.27,.21,.7,.18);
   block(body,c,s*.28,.33,-.276,.23,.095,.2)
  }
  block(body,c,0,.11,.31,.26,.087,.03);
  block(body,c,0,.11,.31,.08,.27,.036)
 }
}
function supportPatrol(b,r){
 const tool=r.tool;
 if(tool.id==='beacon'&&tool.until>r.time&&!b.boss&&dist(tool.point,b)<=26){
  if(!b.lured){b.nav=0;b.wait=0;b.lured=true}
  b.alert=2.4;b.charge=0;b.confirmed=false;b.see=false;b.target=tool.point;
  return
 }
 if(b.lured){b.lured=false;b.observe=b.nav=0;b.wait=0;b.target=null}
 if(r.time<b.assist)return;
 if(b.role==='relay'&&b.see){
  b.assist=r.time+8;
  const friends=r.bots.filter(o=>o!==b&&!o.dead&&!o.stun&&dist(o,b)<22&&o.alert<3);
  for(const o of friends){
   o.alert=4.6;o.wait=0;o.nav=0;o.target={x:r.p.x,z:r.p.z};
   fxLine(V(b.x,1.91,b.z),V(o.x,1.65,o.z),0xd984e3,.26,.023)
  }
  if(friends.length&&dist(b,r.p)<28)say('通讯机已呼叫支援',2.2)
 }else if(b.role==='healer'){
  b.assist=r.time+.45;
  const ally=r.bots.find(o=>o!==b&&!o.dead&&o.hp<o.max&&dist(o,b)<13&&clear(b,o,1.42,1.42));
  if(ally){
   ally.hp=Math.min(ally.max,ally.hp+18);b.assist=r.time+5;
   fxLine(V(b.x,1.42,b.z),V(ally.x,1.41,ally.z),0x65f7ac,.6,.037);
   sparks(V(ally.x,1.62,ally.z),0x76f9a6,5)
  }
 }
}
function initTool(r){
 const id=equipped();
 r.tool={id,ready:0,until:0,hits:0,point:null,scanned:[]};
 if(id==='beacon'){
  const g=r.tool.prop=group(dynamic);
  const c=glow(0xb999ff);
  block(g,0x473b58,0,.127,0,.51,.22,.51);
  block(g,c,0,.239,0,.37,.014,.37);
  for(let i=0;i<7;i++)block(g,c,0,.58+i*.12,0,[.24,.32,.42,.52,.39,.31,.2][i],.02,.21);
  block(g,c,0,1.49,0,.19,.18,.195);
  g.visible=false
 }
}
function activateTool(){
 const r=raid;
 if(!r||state!=='play'||r.ended||!Lab.active()||Lab.ext)return;
 const q=r.tool,id=q.id,tool=instruments[id];
 if(q.ready>r.time){say(tool.n+'充能中 · '+Math.ceil(q.ready-r.time)+' 秒',1.4);return}
 q.ready=r.time+cooldown(id);q.until=r.time+tool.duration;
 q.point={x:r.p.x,z:r.p.z};
 if(id==='sweep'){
  q.scanned=r.loot.filter(o=>!o.opened&&dist(o,r.p)<=36&&Object.keys(o.bag).some(k=>items[k].rank>=2));
  q.scanned.sort((a,b)=>calc(b.bag,'value')-calc(a.bag,'value'));
  q.machines=r.bots.filter(b=>!b.dead&&dist(r.p,b)<=36);
  say('扫描 · '+q.scanned.length+' 处物资 / '+q.machines.length+' 台巡逻机',3)
 }else if(id==='shield'){q.hits=3;say('折光护盾 · 8 秒内抵消 3 次命中')}
 else{
  q.prop.visible=true;q.prop.position.set(r.p.x,r.p.ground||0,r.p.z);
  for(const b of r.bots)if(!b.boss&&!b.dead&&dist(b,q.point)<=26)b.charge=0;
  say('虚像已部署 · 持续 9 秒，巡守长免疫')
 }
 sound('scan');note(280,590,.35,.09,'triangle',.14)
}
function advanceTool(r){
 const q=r.tool;
 if(q.prop){
  q.prop.visible=q.until>r.time;
  if(q.prop.visible){q.prop.rotation.y=r.time*2.4;q.prop.scale.y=.97+.05*Math.sin(r.time*16)}
 }
}
function absorbHit(r){
 const q=r.tool;
 if(q.id!=='shield'||q.until<=r.time||!q.hits)return false;
 if(--q.hits===0)q.until=r.time;
 r.flare=.27;sound('spark');say(q.hits?'护盾吸收 · 剩余 '+q.hits+' 次':'护盾耗尽',1.3);
 return true
}
function sensorOverlay(r){
 const tool=r.tool,layer=el('scanMarks');
 const live=tool.id==='sweep'&&tool.until>r.time;
 if(!live){if(r.markup){r.markup='';layer.innerHTML=''}return}
 // Sort priority markers in view space. Keep them apart and off the crosshair.
 const points=[],v=V();
 let html='';
 for(const o of [...tool.machines,...tool.scanned]){
  if(o.dead||o.opened||points.length===10)continue;
  v.set(o.x,o.role?2.28:1.24,o.z).project(eye);
  if(Math.abs(v.x)>.87||Math.abs(v.y)>.72||v.z>1||v.z<0)continue;
  const x=Math.round(innerWidth*.5*(v.x+1)),y=Math.round(innerHeight*.5*(1-v.y));
  if(points.some(q=>Math.abs(q.x-x)<105&&Math.abs(q.y-y)<29))continue;
  points.push({x,y});
  const label=o.role?patrolNames[o.role]+' '+Math.ceil(o.hp+o.barrier):'◆ '+o.n;
  html+=`<span class="${o.role?'hostile':'supply'}" style="left:${x}px;top:${y}px">${escapeText(label)} · ${Math.round(dist(r.p,o))}m</span>`
 }
 if(html!==r.markup){layer.innerHTML=html;r.markup=html}
}
function instrumentHud(r){
 const q=r.tool,id=q.id,m=instruments[id],active=q.until>r.time;
 const sec=Math.ceil(Math.max(0,(active?q.until:q.ready)-r.time));
 const label=active?(id==='shield'?q.hits+' 层 · ':'')+sec+' s':sec?sec+' s':'就绪';
 const hud=el('deviceHud'),hint=el('echoHud');
 const state=active?'running':sec?'charging':'ready';
 const progress=clamp(1-(q.ready-r.time)/cooldown(id));
 const step=Math.floor(progress*40);
 const key=id+label+state+step;
 if(r.toolDisplay!==key){
  r.toolDisplay=key;hud.className=state;hud.hidden=isTouch;
  if(isTouch){
   const pad=el('touch').querySelector('[data-key="KeyY"]');
   if(pad){pad.className=state;pad.textContent=!sec?'技':active?'技'+sec:sec+'s';pad.setAttribute('aria-label',m.n+' '+label)}
  }
  hud.innerHTML=`${glyph(id)}<b>${m.n}</b><span>${label}</span>${isTouch?'':'<kbd>Y</kbd>'}<i style="width:${step*2.5}%"></i>`
 }
 const e=r.echo;
 const status=r.locked==='sky'||r.interact===e.node||Lab.ext?'':e.phase==='busy'||e.phase==='ready'||e.phase==='carried'?echoText(r):r.tag===e.node?'◆ 回声舱 · 靠近后解码':'';
 if(r.echoDisplay!==status){
  hint.hidden=!status;r.echoDisplay=status;hint.textContent=status
 }
}
