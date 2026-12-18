'use strict';
// Shelter eligibility, overlay and hit testing share these world coordinates.
const PLOT={cx:591,cy:623,step:88,first:296,max:114,extent:12288};
function radius(l){return PLOT.first+(l-1)*PLOT.step}
function requirement(d){return Math.max(1,Math.ceil((d-PLOT.first)/PLOT.step-1e-10)+1)}
function mapCanvas(canvas) {
 const ratio=Math.min(2,devicePixelRatio||1),w=Math.round(width*ratio),h=Math.round(height*ratio);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const c=canvas.getContext('2d');
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,width,height);return c
}
function makeShelter(){
 const {cx,cy,max,extent}=PLOT,limit=radius(max),canvas=$('rings'),probe=$('probe');
 const district=new Path2D(GEO.borders[2]+' L490 1060 L410 830 L383 555 L135 430 L60 195 Z');
 const ctx=document.createElement('canvas').getContext('2d'),tiles=[];
 const isWild=()=>area?.id==='wild'&&!exit;
 const fmt=n=>Math.round(n).toLocaleString('en-US');
 const enabled=()=>visible.levels;
 let level=45,site=null;
 for(const [i,src] of LAND_TILES.entries()){
   const img=new Image();
   img.onload=()=>{
    const t=document.createElement('canvas'),s=img.width;t.width=t.height=s;
    const c=t.getContext('2d'),step=i?2:8;c.drawImage(img,0,0);const pixels=c.getImageData(0,0,s,s),bits=new Uint8Array(s*s);
    const data=pixels.data;
    for(let k=0,p=0;k<data.length;k+=4,p++) {
      const land=data[k]>127;bits[p]=land?1:0;
      data[k]=85;data[k+1]=245;data[k+2]=172;data[k+3]=land?255:0;
    }
    c.putImageData(pixels,0,0);tiles[i]={t,s,bits,step};
    refresh();position()
   };
   img.src='data:image/png;base64,'+src
 }
 function check(x,y){
  const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),need=requirement(d);
  if(d>limit+1e-6)return {d,reason:'超出无人区'};
  if(x<pacificWest(y)||terrain.riverAt(x,y))return {d,reason:'水域'};
  const tile=(Math.max(Math.abs(dx),Math.abs(dy))<2048&&tiles[1])||tiles[0];
  if(!tile)return {d,reason:'正在读取地形'};
  const {bits,s,step}=tile;
  if(!bits[Math.floor(dy/step+s/2)*s+Math.floor(dx/step+s/2)])return {d,reason:'水域'};
  if(ctx.isPointInPath(district,x,y))return {d,reason:'中心区或过渡区'};
  return {d,need,ok:level>=need}
 }
 function read(hash){
  const [id,query]=hash.split('?');
  if(id==='wild'){
    const q=new URLSearchParams(query||'');
    if(q.has('lv')&&Number.isInteger(+q.get('lv')))level=clamp(+q.get('lv'),1,max);
    if(q.has('x')&&q.has('y')&&[q.get('x'),q.get('y')].every(v=>Number.isFinite(+v)&&Math.abs(+v)<20000))site=[+q.get('x'),+q.get('y')];
    else if(query)site=null
  }
  return id
 }
 function saveLink(){
  if(isWild())history.replaceState(null,'','#wild?lv='+level+(site?'&x='+site[0]+'&y='+site[1]:''))
 }
 function panel(){
  return '<section id="shelterPanel"><div class="plannerTitle"><i>'+icon('home')+'</i><div><small>无人区 · 无缝地图</small><h2>庇护所选址</h2></div></div>'+terrain.panel()+
   '<div id="levelBlock"><div class="lvrow"><label for="lv">角色等级</label><div><button data-act="lvlDown" aria-label="降低一级">−</button><input id="lvNum" aria-label="输入角色等级" type="number" min="1" max="114" step="1" inputmode="numeric" value="'+level+'"><button data-act="lvlUp" aria-label="提高一级">+</button></div></div>'+
   '<input id="lv" type="range" min="1" max="114" value="'+level+'" step="1" aria-label="角色等级"><div class="ticks">'+[1,30,60,90,114].map(i=>'<button data-level="'+i+'">'+i+'</button>').join('')+'</div>'+
   '<div class="radiusRow"><span>可建半径</span><b id="radiusValue"></b></div>'+
   '<div class="tools"><button class="eyeLevel" data-toggle="levels"></button><button data-act="fitLevel">'+icon('locate')+'查看范围</button></div></div>'+
   '<div id="siteResult" aria-live="polite"></div><div class="tools"><button data-act="near">原图范围</button><button data-act="panorama">无人区全景</button></div></section>'
 }
 function refresh(){
  if($('lv')){
   $('lv').value=level;
   if(document.activeElement!==$('lvNum'))$('lvNum').value=level;
   $('lv').style.setProperty('--value',((level-1)/113*100)+'%');
   $('radiusValue').innerHTML=fmt(radius(level))+' <small>/ 10,240</small>';
   document.querySelector('.eyeLevel').innerHTML=icon('eye')+(enabled()?'隐藏':'显示')+'等级线';
   let t='<div class="hint"><strong>点地图查看地块要求</strong><p>绿色高亮为当前可建陆地。离中心区越远，所需等级越高。海面不显示等级线。</p></div>';
   if(site){
    const {d,need,ok,reason}=check(...site);
    t='<div class="plot '+(ok?'available':'held')+'"><div><strong>'+(reason?'不可建造':ok?'可建庇护所':'还差 '+(need-level)+' 级')+'</strong><button title="清除选址" aria-label="清除选址" data-act="clearSite">'+icon('x')+'</button></div>'+
    '<p>'+(reason||'需要 Lv. '+need)+'　·　距圆心 '+fmt(d)+'</p>'+(need?terrain.describe(...site):'')+'<div class="xy">X '+site[0]+'　Y '+site[1]+'</div><div class="tools"><button data-act="zoomSite">放大地块</button>'+(need&&!ok?'<button data-level="'+need+'">预览 '+need+' 级</button>':'')+'</div></div>'
   }
   $('siteResult').innerHTML=t
  }
  const bar=$('siteBar');
  bar.hidden=!(mode==='wild'&&!exit&&$('atlas').classList.contains('closed')||mode==='all'&&!area)||!enabled();
  if(!bar.hidden)bar.innerHTML='<button data-view="wild">'+icon('home')+'庇护所　Lv. '+level+' '+icon('next')+'</button>';
 }
 function changeLevel(n){
   if(!Number.isFinite(n))return;
   level=clamp(Math.round(n),1,max);
   if(!enabled()){visible.levels=true;applyLayers()}
   refresh();position();saveLink()
 }
 function pick(x,y){
   if(!isWild())return;
   if(check(x,y).reason==='水域'||Math.hypot(x-cx,y-cy)>limit){probe.hidden=true;return}
   site=[x,y].map(q=>Math.round(q*10)/10);
   if(!enabled()){visible.levels=true;applyLayers()}
   refresh();position();saveLink();probe.hidden=true;
   if($('atlas').classList.contains('closed')){const p=check(...site);tip(p.reason||'Lv. '+p.need+(p.ok?' · 可建庇护所':' · 还差 '+(p.need-level)+' 级'))}
 }
 function peek(u,v,e){
   if(!isWild()||!enabled()||e.pointerType==='touch'||e.buttons||notes.active||e.target.closest('button')||u<10||v<8){probe.hidden=true;return}
   let p=check(...world(u,v));
   if(p.reason){probe.hidden=true;return}
   probe.hidden=false;
   const ground=visible.climate&&terrain.at(...world(u,v));
   probe.textContent=(ground&&ground!==HABITATS[0]?ground[0]+'  ·  ':'')+'Lv. '+p.need+'  ·  '+(p.ok?'可建造':'还差 '+(p.need-level)+' 级');
   probe.classList.toggle('ok',!!p.ok);
   probe.style.left=clamp(u+14,5,width-probe.offsetWidth-8)+'px';probe.style.top=(v<58?v+20:v-40)+'px'
 }
 surface.addEventListener('pointerleave',()=>probe.hidden=true);
 surface.addEventListener('pointerdown',()=>probe.hidden=true,{capture:true});
 document.addEventListener('input',e=>{
   if(e.target.id==='lv'||e.target.id==='lvNum'&&e.target.validity.valid&&e.target.value)changeLevel(+e.target.value);
 });
 document.addEventListener('change',e=>{if(e.target.id==='lvNum'){if(e.target.value)changeLevel(+e.target.value);e.target.value=level}});
 document.addEventListener('click',e=>{const el=e.target.closest('[data-level]');if(el)changeLevel(+el.dataset.level)});
 function fitLevel(){const r=radius(level);fly(fit([cx+.16*r,cy-.035*r,1.8*r,2*r]))}
 function zoomSite(){if(site)fly(fit([...site,740,545]))}
 function clearSite(){site=null;refresh();position();saveLink()}
 function paint(boxes,blocked){
   canvas.hidden=!enabled()||!tiles[0]||!tiles[1];if(canvas.hidden)return;
   const c=mapCanvas(canvas),[ox,oy]=project(cx,cy),z=view.z,limitPx=z*limit,r=z*radius(level);
   const toScreen=(i,a)=>[ox+Math.cos(a)*radius(i)*z,oy+Math.sin(a)*radius(i)*z];
   const arc=(r)=>{c.beginPath();c.arc(ox,oy,r,0,Math.PI*2)};
   const maxD=Math.hypot(Math.max(Math.abs(ox),Math.abs(ox-width)),Math.max(Math.abs(oy),Math.abs(oy-height)));
   const minD=Math.hypot(Math.max(0,-ox,ox-width),Math.max(0,-oy,oy-height));
   // Exclude the *same* district path as the drawn perimeter, including its curves.
   c.save();c.translate(ox-cx*z,oy-cy*z);c.scale(z,z);
   const clip=new Path2D(district);clip.rect(cx-extent,cy-extent,2*extent,2*extent);
   c.clip(clip,'evenodd');c.scale(1/z,1/z);c.translate(cx*z-ox,cy*z-oy);
   c.save();arc(r);c.fillStyle="rgba(85,245,172,.155)";c.fill();c.restore();
   const spacing=PLOT.step*z,minor=spacing>6?1:spacing>2.3?5:10;
   const major=spacing>34?1:spacing>8?5:spacing>3?15:30;
   const levels=Array.from({length:max},(_,i)=>i+1).filter(l=>l===level||l===max||l===1||l%minor===0||l%major===0);
   const line=(r,color,w,dash=[])=>{arc(r);c.setLineDash(dash);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
   for(let l of levels){
     const d=radius(l)*z,heavy=l%major===0||l===max||l===1;
     if(d<minD||d>maxD||d<4||l===level||Math.abs(d-r)<3)continue;
     const col=l<level?'129,251,201':'255,217,166';
     if(heavy)line(d,'#05131f88',2.7);
     line(d,'rgba('+col+','+(heavy?.85:minor===1?.34:.39)+')',heavy?1.2:.85,heavy||spacing>16?[]:[3,4])
   }
   line(r,'#03231dc9',4.5);line(r,'#80ffd0',2.3);
   if(r<=maxD+10&&r>=minD-10)for(let i=0;i<48;i++){
     const a=i*Math.PI/24;
     let d=i%4===0?7:3;if(r<55&&i%4)continue;
     c.beginPath();c.moveTo(ox+r*Math.cos(a),oy+r*Math.sin(a));c.lineTo(ox+(r+d)*Math.cos(a),oy+(r+d)*Math.sin(a));c.lineWidth=1.4;c.strokeStyle='#adffdc';c.stroke()
   }
   c.restore();
   // Apply the same two-scale land mask to the fill, rings, outer edge and tick marks.
   // Use the near mask exclusively inside its tile. This also removes the joins over water.
   const side=tiles[1].s*tiles[1].step*z,nearX=ox-side/2,nearY=oy-side/2;
   for(const [i,m] of tiles.entries()){
     const size=m.s*m.step*z,ax=ox-size/2,ay=oy-size/2;
     if(ax>width||ay>height||ax+size<0||ay+size<0)continue;
     if(i===0&&nearX<0&&nearY<0&&nearX+side>=width&&nearY+side>=height)continue;
     c.save();c.beginPath();if(!i)c.rect(-1,-1,width+2,height+2);
     c.rect(nearX,nearY,side,side);c.clip('evenodd');
     c.globalCompositeOperation='destination-in';
     c.imageSmoothingEnabled=m.step*z<1.25;
     c.drawImage(m.t,ax,ay,size,size);c.restore()
   }
   terrain.eraseWater(c,z,ox,oy);
   const label=(txt,x,y,fg,bg,dim=1)=>{
      c.font='bold '+(small()?10.5:12)+'px Consolas, "Microsoft YaHei", sans-serif';
      const w=Math.ceil(c.measureText(txt).width+14),h=small()?18:21;
      if(x<w/2+7||x>width-w/2-7||y<(small()?57:73)||y>height-(small()?52:78)||blocked(x,y,w,h,5))return false;
      if(x>width-88&&y>height-189||x<185&&y<117&&$('siteBar').hidden===false)return false;
      boxes.push([x,y,w,h]);c.globalAlpha=dim;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,4);c.fillStyle=bg;c.fill();
      c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.6);c.globalAlpha=1;return true
   };
   if(site&&isWild()&&check(...site).reason!=='水域'){
     const [a,b]=project(...site),p=check(...site),col=p.ok?'#84ffcc':'#ffd091';
     c.beginPath();c.arc(a,b,7,0,Math.PI*2);c.fillStyle='#0d1c26';c.fill();c.lineWidth=2;c.strokeStyle=col;c.stroke();c.beginPath();c.arc(a,b,2.3,0,7);c.fillStyle=col;c.fill();
     const t=p.reason||'Lv.'+p.need+(p.ok?' 可建造':' 未解锁');
     label(t,a,b-24,'#0e1c24',col)||label(t,a,b+24,'#0e1c24',col)
   }
   for(const i of [...new Set([level,max,...levels.filter(i=>i%major===0||i===1).reverse()])]){
     const focus=i===level,d=z*radius(i);
     if(d<minD||d>maxD||d<(focus?8:22))continue;
     const mid=Math.atan2(height/2-oy,width/2-ox);
     let angles=[-.73,-.12,.54,-1.20,-1.79,.93,-2.15,1.23,mid];
     if(focus)angles.unshift(-.33);
     // A cropped high-zoom ring may only present a very small arc on screen.
     for(let off=1;off<=10;off++)angles.push(mid-off*29/d,mid+off*29/d);
     for(let a of angles){
       const [x,y]=toScreen(i,a);
       if(x<18||x>width-18||y<50||y>height-40||!check(...world(x,y)).need)continue;
       // When possible keep the entire badge on dry ground, including at the coast.
       if([[23,0],[-23,0],[0,9],[0,-9]].some(([dx,dy])=>{
         const [u,v]=world(x+dx,y+dy);return u<pacificWest(v)||check(u,v).reason==='水域';
       }))continue;
       if(label('Lv.'+i,x,y,focus?'#0b241b':i<level?'#a5ffde':'#ffe0b7',focus?'#8affc9':'#0b141bef'))break
     }
   }
 }
 return {check,paint,read,refresh,panel,pick,peek,saveLink,fitLevel,clearSite,zoomSite,changeLevel,get level(){return level},get site(){return site},get ready(){return !!tiles[0]&&!!tiles[1]}}
}
