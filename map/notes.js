'use strict';
// Annotations stay in game coordinates. The drawing canvas uses screen-space strokes.
function makeNotes(){
 const key='survival.atlas.annotations.v1',colors=['#fff2b0','#ff736c','#9ff6c8','#56dfff','#debfff','#ffffff'];
 const glyphs={
  move:'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3M19 9l3 3-3 3M9 19l3 3 3-3',
  hand:'M8 13V5a1.6 1.6 0 1 1 3.2 0V3.5a1.6 1.6 0 0 1 3.2 0V6a1.6 1.6 0 0 1 3.2 0V9a1.6 1.6 0 0 1 3.2 0v5Q20 22 13 22H12Q9 22 6 18L2 12Q2 9 5 10Z',
  arrow:'M4 20L20 4M6 4H20V18',circle:'M22 12a10 8 0 1 1-20 0 10 8 0 1 1 20 0',
  pin:'M12 22Q4 13 4 9a8 8 0 0 1 16 0Q20 13 12 22M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  erase:'M3 13L14 2l8 8-11 11H8L3 16Z M8 8l8 8 M9 21h12',
  undo:'M9 4 3 10l6 6M3 10h11q7 0 7 6v3',redo:'M15 4l6 6-6 6M21 10H10q-7 0-7 6v3',
  import:'M4 15v5h16v-5M12 16V3 M6 9l6-6 6 6',export:'M4 15v5h16v-5M12 3v13M6 10l6 6 6-6',
  done:'M4 13l5 5L20 6'
 };
 Object.assign(icons,glyphs);
 const bar=$('inkBar'),canvas=$('ink'),state=$('inkStatus'),editor=$('editNote');
 const modes={hand:'平移地图',move:'移动或编辑',pen:'手绘',arrow:'箭头',circle:'圈选',text:'文字',pin:'标点',erase:'橡皮擦'};
 const title={hand:'拖动平移，双指缩放',move:'拖动批注，点按编辑',pen:'拖动画线',arrow:'从起点拖向箭头方向',circle:'拖动圈选范围',text:'点地图添加文字',pin:'点地图放置标记',erase:'点按要擦除的批注'};
 const roundPoint=p=>p.map(v=>Math.round(v*1000)/1000);
 let entries=[],past=[],future=[],active=false,tool='pen',color=colors[0],draft=null,editing=null,timer=0,stored=true;
 function validate(list){
  if(!Array.isArray(list)||list.length>3000)throw Error('invalid');
  let total=0;
  return list.map(v=>{
    if(!['pen','arrow','circle','pin','text'].includes(v.kind)||!/^#[a-f0-9]{6}$/i.test(v.color)||!Array.isArray(v.points)||v.points.length<1||v.points.length>20000||(total+=v.points.length)>150000||
    !v.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<50000))||
    v.kind!=='pen'&&v.points.length!==(['pin','text'].includes(v.kind)?1:2)||typeof v.text!=='string'||v.text.length>240)throw Error('invalid');
    return {kind:v.kind,color:v.color,text:v.text,points:v.points.map(roundPoint)}
  })
 }
 try{entries=validate(JSON.parse(localStorage.getItem(key)||'[]'))}catch{stored=false}
 const btn=(k,t,attr='data-note')=>'<button '+attr+'="'+k+'" title="'+t+'" aria-label="'+t+'">'+icon(k)+'</button>';
 bar.innerHTML='<div class="brushes">'+Object.entries(modes).map(([k,t])=>btn(k,t,'data-brush')).join('')+'</div><div class="swatches">'+colors.map((c,i)=>'<button aria-label="'+['黄','红','绿','蓝','紫','白'][i]+'色" data-ink="'+c+'" style="--ink:'+c+'"></button>').join('')+'</div><div class="noteops">'+btn('undo','撤销')+btn('redo','重做')+btn('import','导入批注 JSON')+btn('export','导出批注 JSON')+btn('done','完成批注')+'</div>';
 function sync(){
  bar.hidden=state.hidden=!active;
  $('penBtn').setAttribute('aria-pressed',String(active));$('atlas').classList.toggle('marking',active);
  surface.classList.toggle('inking',active&&tool!=='hand');
  for(let el of bar.querySelectorAll('[data-brush]'))el.setAttribute('aria-pressed',String(tool===el.dataset.brush));
  for(let el of bar.querySelectorAll('[data-ink]'))el.setAttribute('aria-pressed',String(color===el.dataset.ink));
  bar.querySelector('[data-note=undo]').disabled=!past.length;bar.querySelector('[data-note=redo]').disabled=!future.length;
  state.textContent=title[tool]+'  ·  '+entries.length+' 条'+(stored?' · 已本地保存':' · 未保存，请导出');
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(entries));stored=true}catch{stored=false;tip('浏览器未能保存，请导出批注备份')}
  sync();paint()
 }
 function commit(next){
  try{validate(next)}catch{tip('已达批注容量上限，请先导出');paint();return}
  past.push(entries);if(past.length>60)past.shift();entries=next;future=[];save()
 }
 function toggle(){
  active=!active;draft=null;probeOff();
  if(active){visible.notes=true;hideLayers();applyLayers()}
  sync();paint()
 }
 function probeOff(){$('probe').hidden=true}
 function lines(text){
  let res=[];for(const line of text.split('\n'))res.push(...(line.match(/.{1,16}/gu)||['']));
  return res
 }
 function labelRect(c,x,y,text){
  c.font='600 14px "Microsoft YaHei",sans-serif';
  const rows=lines(text),w=Math.max(15,...rows.map(t=>c.measureText(t).width))+17,h=rows.length*20+8;
  return {rows,w,h,x:x-w/2,y:y-h-14}
 }
 function paint(){
  canvas.hidden=!visible.notes;
  if(!visible.notes)return;
  const c=mapCanvas(canvas);c.lineCap='round';c.lineJoin='round';
  const items=draft?.item?[...entries,draft.item]:entries;
  for(let i=0;i<items.length;i++){
   if(i===draft?.moving)continue;
   const item=items[i],{color:col,kind,text}=item,pts=item.points.map(p=>project(...p)),[x,y]=pts[0],[u,v]=pts.at(-1);
   c.beginPath();c.moveTo(x,y);
   if(kind==='pen'){
    if(pts.length===1)c.lineTo(x+.01,y);
    for(let j=1;j<pts.length-1;j++){let [a,b]=pts[j],[xx,yy]=pts[j+1];c.quadraticCurveTo(a,b,(a+xx)/2,(b+yy)/2)}c.lineTo(u,v)
   }else if(kind==='circle'){
    c.beginPath();c.ellipse((x+u)/2,(y+v)/2,Math.abs(x-u)/2,Math.abs(y-v)/2,0,0,Math.PI*2);
    c.fillStyle=col+'1c';c.fill()
   }else if(kind==='arrow'){
    const a=Math.atan2(v-y,u-x),r=Math.min(18,Math.hypot(u-x,v-y)*.4);
    c.lineTo(u,v);for(let dir of [-1,1]){c.moveTo(u,v);c.lineTo(u-r*Math.cos(a+dir*.49),v-r*Math.sin(a+dir*.49))}
   }else{
    c.moveTo(x,y);c.lineTo(x,y-7);c.moveTo(x+5,y-9);c.arc(x,y-9,5,0,7);c.fillStyle=col;c.fill()
   }
   c.lineWidth=5;c.strokeStyle='#020c15bb';c.stroke();c.lineWidth=2.5;c.strokeStyle=col;c.stroke();
   if(text){
    const r=labelRect(c,x,y,text);
    c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,5);c.fillStyle='#0b141df2';c.fill();c.strokeStyle=col;c.lineWidth=1;c.stroke();
    c.textAlign='left';c.textBaseline='middle';c.fillStyle=col;r.rows.forEach((line,j)=>c.fillText(line,r.x+8,r.y+14+j*20))
   }
  }
 }
 function hit(a,b){
  const c=canvas.getContext('2d');
  for(let i=entries.length-1;i>=0;i--){
   let e=entries[i],pts=e.points.map(p=>project(...p)),[x,y]=pts[0],[u,v]=pts.at(-1);
   if(e.text){let r=labelRect(c,x,y,e.text);if(a>=r.x&&a<=r.x+r.w&&b>=r.y&&b<=r.y+r.h)return i}
   if(Math.hypot(a-x,b-y)<13||e.kind==='pin'&&Math.hypot(a-x,b-y+8)<14)return i;
   if(e.kind==='circle'){
    let rx=Math.max(1,Math.abs(u-x)/2),ry=Math.max(1,Math.abs(v-y)/2);
    if(Math.abs(Math.hypot((a-(u+x)/2)/rx,(b-(v+y)/2)/ry)-1)*Math.min(rx,ry)<10)return i;continue
   }
   for(let j=1;j<pts.length;j++){
    let [q,r]=pts[j-1],dx=pts[j][0]-q,dy=pts[j][1]-r,t=clamp(((a-q)*dx+(b-r)*dy)/(dx*dx+dy*dy||1),0,1);
    if(Math.hypot(q+dx*t-a,r+dy*t-b)<11)return i
   }
  }return -1
 }
 function edit(item,index=-1){
  editing={item,index};$('noteTitle').textContent=index===-1?'添加文字':'编辑批注';$('dropNote').hidden=index===-1;
  $('noteText').value=item.text;editor.showModal();$('noteText').focus()
 }
 $('noteForm').onsubmit=e=>{e.preventDefault();const {item,index}=editing,text=$('noteText').value.trim();
  if(!text&&item.kind==='text'){$('noteText').focus();return}
  const obj={...item,text};commit(index===-1?[...entries,obj]:entries.map((v,i)=>index===i?obj:v));editor.close()
 };
 $('cancelNote').onclick=()=>editor.close();$('dropNote').onclick=()=>{commit(entries.filter((v,i)=>i!==editing.index));editor.close()};
 $('noteText').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('noteForm').requestSubmit()};
 function act(k){
  if(k==='done')toggle();
  if(k==='undo'&&past.length){future.push(entries);entries=past.pop();save()}
  if(k==='redo'&&future.length){past.push(entries);entries=future.pop();save()}
  if(k==='import')$('importNotes').click();
  if(k==='export'){
   const b=new Blob([JSON.stringify({format:'survival-map/v1',annotations:entries})],{type:'application/json'}),url=URL.createObjectURL(b);
   const a=document.createElement('a');a.href=url;a.download='地图批注-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
 }
 $('importNotes').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>8e6)throw Error('size');
    const obj=JSON.parse(await f.text());
    if(obj.format!=='survival-map/v1')throw Error('format');
    const seen=new Set(entries.map(x=>JSON.stringify(x))),add=[];
    for(let item of validate(obj.annotations)){let key=JSON.stringify(item);if(!seen.has(key)){add.push(item);seen.add(key)}}
    if(add.length){validate([...entries,...add]);commit([...entries,...add])}
    tip(add.length?'已合并 '+add.length+' 条批注':'没有新批注')
  }catch{tip('文件无效或过大，原批注已保留')}
 };
 bar.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.brush)tool=d.brush;if(d.ink)color=d.ink;if(d.note)act(d.note);sync()
 };
 function event(e){
  if(!active||tool==='hand'||e.button>0&&e.type==='pointerdown')return;
  e.preventDefault();e.stopImmediatePropagation();
  const [u,v]=point(e),p=roundPoint(world(u,v));
  if(e.type==='pointerdown'){
   if(draft)return;surface.setPointerCapture(e.pointerId);
   const i=hit(u,v);
   if(tool==='erase'){if(i>=0)commit(entries.filter((v,j)=>i!==j));return}
   if(tool==='move'&&i<0){tip('点中批注后再拖动');return}
   draft={id:e.pointerId,origin:p,start:[u,v],moving:tool==='move'?i:-1,
     item:tool==='move'?entries[i]:{kind:tool,color,text:'',points:[p]}};
   paint();return
  }
  if(!draft||draft.id!==e.pointerId)return;
  const {start,item,moving,origin}=draft;
  const dist=Math.hypot(start[0]-u,start[1]-v);
  if(e.type==='pointercancel'||e.type==='lostpointercapture'){draft=null;paint();return}
  if(moving>=0){
    draft.item={...item,points:entries[moving].points.map(([x,y])=>roundPoint([x+p[0]-origin[0],y+p[1]-origin[1]]))}
  }else if(tool==='pen'){
    const q=item.points.at(-1);
    if(view.z*Math.hypot(q[0]-p[0],q[1]-p[1])>1.5&&item.points.length<20000)item.points.push(p)
  }else if(tool==='arrow'||tool==='circle')item.points=[origin,p];
  if(e.type==='pointerup'){
   const finish=draft.item;draft=null;
   if(moving>=0){
    if(dist<4)edit(entries[moving],moving);
    else commit(entries.map((v,i)=>i===moving?finish:v))
   }else if(tool==='text')edit(finish);
   else if(tool==='pin'||tool==='pen'||dist>=5)commit([...entries,finish])
  }
  paint()
 }
 for(const k of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])surface.addEventListener(k,event,true);
 surface.addEventListener('click',e=>{if(active){e.stopImmediatePropagation();e.preventDefault()}},true);
 document.addEventListener('keydown',e=>{
  if(editor.open||$('info').open||['INPUT','TEXTAREA'].includes(e.target.tagName))return;
  const k=e.key.toLowerCase();
  if(k==='b'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();toggle()}
  if(!active)return;
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(k)){e.preventDefault();act(k==='y'||e.shiftKey?'redo':'undo')}
  if(k==='escape'){e.stopImmediatePropagation();if(draft){draft=null;paint()}else toggle()}
 },true);
 sync();return {paint,toggle,get active(){return active},get drawing(){return !!draft},get count(){return entries.length}}
}
