
// UI for map selection, optional dispatch progress and the route recorder.
function assignment(task){
 if(!coastal())return task[1];
 if(task===tasks[1])return '带出 2 个铜线圈，修造棚和海事站有存货';
 if(task===tasks[4])return '从船坞配电室取证，打开海关北库加密箱并撤离';
 return task[1]
}
function districtPicker(){
 const silhouette={
  ridge:'<path d="M0 37 13 16 19 25 31 4 47 34 55 20 70 37Z" opacity=".26" fill="currentColor"/><path d="M1 37 18 15l5 8 9-16 16 26 7-12 13 16M24 23l8-4 6 2M13 37l5-11 5 11M36 37l6-10 5 10"/>',
  bay:'<path d="M0 32q8-4 16 0t16 0 16 0 16 0M4 37q8-4 16 0t16 0 16 0 16 0M23 31l4-19h9l4 19M27 21h10M24 12h15m-12-2V6l4.5-4L36 6v4M6 7l15 2M42 9l22-5M1 23l13 1 4 5M5 23v-6h7v6"/>'
 };
 return `<div class="destPicker" role="group" aria-label="行动区域">${Object.entries(districts).map(([code,d])=>btn('district:'+code,`<svg viewBox="0 0 70 40" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2" aria-hidden="true">${silhouette[code]}</svg><span>${d.name}<small>${d.code}　/　${d.tag}</small></span>`,code===districtId?'current':'')).join('')}</div>`
}
function dispatchCard(r,where='map'){
 const d=district(),step=r?.dispatch?.step||0,o=r?dispatchGoal(r):null;
 const nodes=[...d.stops.map(v=>v[2]),d.trip];
 return `<div class="dispatchCard ${where}">
 <div class="split"><strong>${icon('map',16)} 联运委托</strong><small>${r?.practice?'练习 · 不结算':'+1,200 – 2,100 CR'}</small></div>
 <div class="stages">${nodes.map((n,j)=>`<span class="${j<step?'done':j===step?'now':''}"><i>${j<step?'✓':['A','B','↗'][j]}</i>${n}</span>`).join('')}</div>
 ${where==='hero'?`<small>可选 · ${isTouch?'点「图」追踪，到站点「搜」登记':'按 M 追踪，到站按 F 登记'}</small>`:`<p>${step===2?serviceLabel(r)+'。':'依次在两站'+(isTouch?'点「搜」':'按 F ')+'登记，24 秒后接驳到站，停留 60 秒。'}${r?.practice?'练习可完整体验路线，仓库与积分保持不变。':'完成登记后撤离得 1,200 CR，搭乘接驳共得 2,100 CR。'}</p>
 ${o?btn('target:'+o.id,'追踪 '+o.n+'　'+Math.round(dist(o,r.p))+' m　›','trace'):''}`}</div>`
}
function serviceStats(){
 const t=profile.trips||{};
 return `<article class="dispatchBook">${head('联运记录','两地共用仓库和进度')}<div class="metric">${[['北岭完成',t.ridge],['港区完成',t.bay],['搭乘接驳',t.rides]].map(([k,v])=>`<div><b>${v||0}</b><small>${k}</small></div>`).join('')}</div>${dispatchCard(null,'book')}</article>`
}
function preparedKits(){
 const favorites=profile.kits||[];
 return `<div class="kitPresets">${head('快速整备','保留当前仓库库存')}<div>${[0,1].map(j=>{
  const p=favorites[j];
  return `<section><strong>${j?'方案 B':'方案 A'}</strong><small>${p?items[p.primary||'side'].n+' · '+tally(p.plan)+' 件':'未保存'}</small>
  <div>${btn('recall:'+j,'套用','',!p)}${btn('remember:'+j,p?'更新':'保存')}</div></section>`
 }).join('')}</div></div>`
}
function presetAction(k,id){
 const j=Number(id),p=profile;
 if((j!==0&&j!==1)||state!=='lobby'||raid)return;
 p.kits??=[null,null];
 if(k==='remember'){
  p.kits[j]={primary:p.primary,insured:p.insured,plan:{...p.plan},wear:{...p.wear}}
 }else{
  const a=p.kits[j];if(!a)return;
  p.primary=a.primary;p.insured=a.insured;p.plan={...a.plan};p.wear={...a.wear}
 }
 const top=el('menu').scrollTop;
 const saved=save();lobby('box');el('menu').scrollTop=top;
 if(saved)toast(k==='remember'?'携行方案已保存':(!plan().primary&&p.primary?'已套用 · 主设备缺货，使用备用':shortages(p).cost?'已套用 · 缺少部分物资，可手动补齐':'携行方案已套用'))
}
function protectNext(r){
 return Object.keys(r.bag).filter(id=>items[id].kind==='loot').sort((a,b)=>items[b].value-items[a].value)[0]
}
function takeValuables(o,r){
 const ids=Object.keys(o.bag).sort((a,b)=>items[b].value-items[a].value);
 let count=0;
 for(const id of ids)while(o.bag[id]&&exchange(id,o.bag,r.bag,false))count++;
 if(count)sound('pickup');
 toast(count?'按单件估值收取 '+count+' 件'+(tally(o.bag)?' · 剩余物资仍在原处':''):'空间或负重不足',!count)
}
function drawRouteReport(r){
 const target=el('reportMap');if(!target)return;
 const ctx=target.getContext('2d'),k=target.width/180;
 drawMap(target,false,true);
 ctx.strokeStyle='#78efcc';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(90*k,160*k);
 for(const p of [...r.trail,r.p])ctx.lineTo((p.x+90)*k,(p.z+90)*k);
 ctx.stroke();
 for(const [x,z,clr] of [[0,70,'#fff'],[r.p.x,r.p.z,r.win?'#76f2be':'#ff7855']]){
  ctx.fillStyle=clr;ctx.beginPath();ctx.arc((x+90)*k,(z+90)*k,6,0,TAU);ctx.fill()
 }
}
function fieldSummary(r){
 return `<div class="recap"><canvas width="520" height="520" id="reportMap" aria-label="本次路线"></canvas><section>
 <small>${district().code}　 /　 ${district().name}</small>
 <h3>${r.win?r.exit?.n||'已撤离':'行动终点'}</h3>
 ${line('联运登记',r.dispatch.step+' / 2 站',r.practice?'练习':r.bonus?'+'+money(r.bonus)+' CR':r.dispatch.step===2?'未撤离':'未完成')}
 ${line('保险箱',tally(r.safe)+' 件',money(calc(r.safe,'value'))+' CR')}
 ${line('步行里程','沿实际路线记录',Math.round(r.walked||0)+' m')}</section></div>`
}
function radarFrame(r){
 const c=el('radar'),d=el('districtStatus');
 const active=profile.settings.radar!==false;
 c.hidden=!active;
 const o=dispatchGoal(r),s=r.dispatch.step,tracked=o&&r.tag===o;
 const label=s===2?serviceLabel(r):tracked?'联运 '+o.code+' · '+o.n:district().name+'　/　'+(r.practice?'练习':modes[r.diff].n);
 if(d.textContent!==label)d.textContent=label;
 if(!active||isTouch&&innerWidth<830||innerWidth<=760||innerHeight<=550||r.time<(r.radarDue||0))return;
 r.radarDue=r.time+.14;
 const g=c.getContext('2d'),w=c.width,h=w/2,p=r.p,k=w/81;
 if(!siteArt.chart){
  const base=siteArt.chart=document.createElement('canvas');
  base.width=base.height=720;
  const ctx=base.getContext('2d');
  ctx.fillStyle=coastal()?'#112e38':'#142629';ctx.fillRect(0,0,720,720);
  ctx.translate(360,360);ctx.scale(4,4);
  ctx.fillStyle='#263535';ctx.fillRect(-81,-81,162,162);
  ctx.fillStyle='#42514f';
  for(const x of coastal()?[0,38,-53]:[0,31])ctx.fillRect(x-4,-81,8,162);
  for(const z of coastal()?[34,-25]:[3])ctx.fillRect(-81,z-4,162,8);
  for(const w of walls){
   if(w.y>1.86||['loot','tree','door'].includes(w.tag))continue;
   ctx.fillStyle='#667475';ctx.fillRect(w.x0,w.z0,w.w,w.d)
  }
  for(const l of landmarks){ctx.fillStyle='#526463';ctx.fillRect(l.x-l.w/2,l.z-l.d/2,l.w,l.d)}
 }
 g.fillStyle='#122428';g.fillRect(0,0,w,w);
 g.save();g.translate(h,h);g.scale(k,k);g.translate(-p.x,-p.z);
 g.drawImage(siteArt.chart,-90,-90,180,180);
 const dot=(o,c,v)=>{g.fillStyle=c;g.beginPath();g.arc(o.x,o.z,v,0,TAU);g.fill()};
 if(profile.settings.hints||r.tag){
  g.strokeStyle='#8cebd0';g.lineWidth=.62;g.setLineDash([1.55,1]);g.beginPath();g.moveTo(p.x,p.z);
  for(let q of r.path)g.lineTo(q.x,q.z);
  g.stroke();g.setLineDash([]);dot(r.goal,'#fff',1.55)
 }
 for(const o of r.loot)if(!o.opened&&dist(o,p)<9+profile.level.radio*6)dot(o,'#ffd077',.93);
 for(const o of exits)dot(o,exitActive(o,r)?'#76ffb8':'#fa964c',1.93);
 for(const a of devices)if(a.station==null||a.station>=s)dot(a,'#63cff2',1.31);
 g.translate(p.x,p.z);g.rotate(p.yaw);
 g.beginPath();g.moveTo(0,0);g.arc(0,0,21,-2.26,-.88);g.fillStyle='#90eafa4d';g.fill();
 g.beginPath();g.moveTo(0,-3.5);g.lineTo(2.6,2.55);g.lineTo(0,1.56);g.lineTo(-2.6,2.55);g.closePath();g.fillStyle='white';g.fill();
 g.restore();
 g.fillStyle='#f2f5ee';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText('N',h,20)
}
