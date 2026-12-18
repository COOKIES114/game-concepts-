'use strict';
const $=id=>document.getElementById(id);
const icons={
train:'M5 17V6Q5 2 12 2T19 6V17Q19 19 17 19H7Q5 19 5 17Z M5 7h14M5 13h14M12 7v6M8 16h.5M15.5 16h.5M8 19l-3 3M16 19l3 3',
sun:'M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 1 1 1 6 M9 13l-2 6 M14 13l-2 6 M18 16l-2 5',pines:'M9 2 2 13h3l-3 5h14l-3-5h3L9 2ZM9 18v4 M15 8l2-3 5 9h-2l2 4h-3',peaks:'M1 19 9 5l8 14H1ZM12.8 11.9 16 7l7 12h-6 M6 11l3 1 2.8-1',crop:'M3 4h18v16H3z M8 4v16m5-16v16 M3 12h10 M13 9h8 M13 15h8',river:'M2 6q5-4 10 0t10 0 M2 12q5-4 10 0t10 0 M2 18q5-4 10 0t10 0',
pen:'M4 16 16 4Q18 2 20 4Q22 6 20 8L8 20 3 21Z M14 6l4 4 M13 21h8',home:'M2 12 12 3 22 12M5 10V21H19V10M10 21V15H14V21',
search:'M20 20l-4.5-4.5 M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
collapse:'M4 4h16v16H4z M9 4v16 M16 9l-3 3 3 3',menu:'M3 6h18M3 12h18M3 18h18',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9.3 9a2.7 2.7 0 1 1 4.2 2.2Q12 12 12 14M12 17h.01',
layers:'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
expand:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
shrink:'M9 4v5H4 M15 4v5h5 M9 20v-5H4 M15 20v-5h5',
plus:'M4 12h16 M12 4v16',minus:'M4 12h16',locate:'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
x:'M5 5l14 14M5 19 19 5',next:'M9 5l7 7-7 7',back:'M11 5l-7 7 7 7 M4 12h16',link:'M9 15l6-6 M8.3 10.5l-3 3a4 4 0 1 0 5.6 5.7l3-3 M10.1 7.8l3-3a4 4 0 1 1 5.6 5.7l-3 3',
out:'M10 4H4v16h6 M9 12h12 M15 6l6 6-6 6',ship:'M2 12l10-3 10 3-4 7H6z M6 10V5h12v5 M12 9v9 M11 2h2',
blast:'M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M3 12a9 9 0 0 1 4.5-7.8L10 8 M16.5 4.2A9 9 0 0 1 21 12h-4 M16.5 19.8a9 9 0 0 1-9 0l2-3.7',
grid:'M4 4h16v16H4zM4 12h16M12 4v16',text:'M4 6V4h16v2M12 4v16M8 20h8',eye:'M2 12Q12-3 22 12 12 27 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'};
function icon(k){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const areas=Object.fromEntries(AREAS.map(a=>[a.id,a])),exits=Object.fromEntries(EXITS.map(e=>[e.code,e]));
const stage=$('stage'),surface=$('surface'),map=$('map'),pins=$('pins'),small=()=>stage.clientWidth<650;
const modes={all:'全域',core:'中心区',wild:'无人区',caltrain:'Caltrain'};
const layerNames={risk:['危险区','#ff6359'],exitkey:['撤离点','#a3f2cb'],safe:['安全区','#5fdb91'],un:['UN控制区域','#4fd8ff'],transit:['转运线','#d6baff'],rail:['Caltrain 线路','train'],text:['区域名称','text'],names:['撤离点全名','out'],plan:['外围建议点','eye'],trace:['区内动线','eye'],grid:['参考网格','grid'],climate:['季节地貌','peaks'],levels:['庇护所等级线','home'],notes:['我的批注','pen']};
const visible={risk:true,exitkey:true,safe:true,un:true,transit:true,rail:true,text:true,names:false,plan:true,trace:true,grid:false,climate:true,levels:true,notes:true};
let mode='core',area=null,exit=null,tab='areas',filter='all',hot='',listOffset=0;
let width=1,height=1,view={x:610,y:621,z:1.5},target=view,anim=0,toastTimer;
const initial={core:[611,625,423,372],all:[2300,220,17800,20100],near:[748.5,536,1775,1204],wild:areas.wild.cam};
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),svg=(tag,atts,child='')=>'<'+tag+' '+atts+'>'+child+'</'+tag+'>';
function path(d,stroke,thick=1,fill='none',more=''){
return '<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+thick+'" fill="'+fill+'" '+more+'/>'}
// Preserve original bends and endpoints, round only corners between adjacent line segments.
function smooth(d,r=3.3){
const chunks=d.match(/[MLQC][^MLQCZ]+|Z/g)||[];
let prev=null,s='';
for(let i=0;i<chunks.length;i++){
 const token=chunks[i],m=token[0];if(m==='Z'){s+='Z';continue}
 const pts=token.slice(1).trim().split(/\s+/).map(Number);
 for(let j=0;j<pts.length;){
  let n=m==='C'?6:m==='Q'?4:2,op=m==='M'&&j?'L':m;
  const a=pts.slice(j,j+n),p=a.slice(-2);j+=n;
  let q=j<pts.length?pts.slice(j,j+2):chunks[i+1]?.startsWith('L')?chunks[i+1].slice(1).trim().split(/\s+/).slice(0,2).map(Number):null;
  const towards=b=>{let f=Math.min(.4,r/(Math.hypot(b[0]-p[0],b[1]-p[1])||1));return p.map((v,i)=>(v+(b[i]-v)*f).toFixed(2)).join(' ')};
  if(op==='L'&&prev&&q)s+='L'+towards(prev)+' Q'+p.join(' ')+' '+towards(q);
  else s+=op+a.join(' ');
  prev=p;
 }
}
return s}
function group(id,s){return '<g data-layer="'+id+'">'+s+'</g>'}
function casing(d,c,w,fill='none',extra=''){return path(d,'#030e16ac',w+1.65,fill)+path(d,c,w,'none',extra)}
const zonePaths={};
const zoneOrder=['street','lab','test','gold','forest','campus','under','bridge'];
GEO.areas.forEach((p,i)=>zonePaths[zoneOrder[i]]=p);
zonePaths.port=GEO.un[0];zonePaths.west=GEO.un[1];zonePaths.carrier=GEO.un[2]+GEO.waters.slice('M614 705.6'.length);
zonePaths.blast='M539.5 623a51.5 51.5 0 1 1 103 0a51.5 51.5 0 1 1 -103 0Z';
const gatePaths=GEO.gates,linkPaths=GEO.links,coast=GEO.shore;
// The offshore mask is below the original survey and above the two extended terrain tiles.
// Clip the western edge independently of the zoom or visibility of the shelter layer.
function pacificWest(y) {
 const a=PACIFIC_EDGE;
 let lo=0,hi=a.length-1;
 while(hi-lo>1){const k=(lo+hi)>>1;if(a[k][1]>y)hi=k;else lo=k}
 const [x0,y0]=a[lo],[x1,y1]=a[hi];
 return x0+(x1-x0)*clamp((y-y0)/(y1-y0),0,1)
}
function paintBase(){
 const [edge,west,rim,coastal]=GEO.borders;
 let s='<defs><pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M0 50V0H50" stroke="#e0f6ff44" stroke-width="1" fill="none"/></pattern><pattern id="stripes" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0V5" stroke="#35d8fe50" stroke-width="1.2"/></pattern></defs>';
 s+='<defs><radialGradient id="fall"><stop offset="0%" stop-color="#040c1b" stop-opacity=".16"/><stop offset="83.3%" stop-color="#040c1b" stop-opacity=".16"/><stop offset="83.4%" stop-color="#09151e" stop-opacity=".5"/><stop offset="100%" stop-color="#09151e" stop-opacity="1"/></radialGradient></defs>';
 s+='<image id="farTile" href="frontier.webp" x="-11697" y="-11665" width="24576" height="24576"/>';
 const blend='preserveAspectRatio="none" style="mask-image:linear-gradient(to right,transparent,black 10%,black 90%,transparent),linear-gradient(to bottom,transparent,black 10%,black 90%,transparent);mask-composite:intersect;mask-size:100% 100%;transform-box:fill-box"';
 s+='<image id="midTile" href="approach.webp" x="-1457" y="-1425" width="4096" height="4096" '+blend+'/>';
 const edgeD='M-11702 -11670 L'+PACIFIC_EDGE.map(p=>p.join(' ')).join(' ')+' L-11702 12916Z';
 s+='<g id="pacific" pointer-events="none">'+path(edgeD,'none',0,'#081b2b')+'</g>';
 s+='<image href="world.webp" x="-139" y="-66" width="1775" height="1204" '+blend+'/>';
 s+='<image href="city.webp" x="335" y="413" width="570" height="430" preserveAspectRatio="none" style="mask-image:linear-gradient(to right,transparent,black 18%,black 81%,transparent),linear-gradient(to bottom,transparent,black 14%,black 84%,transparent);mask-composite:intersect;mask-size:100% 100%;transform-box:fill-box"/>';
 s+=terrain.layer();
 s+='<rect x="-11697" y="-11665" width="24576" height="24576" fill="url(#fall)"/>';
 s+='<defs><clipPath id="surveyGrid"><path clip-rule="evenodd" d="M-11697 -11665h24576v24576h-24576Z '+edgeD+'"/></clipPath></defs>';
 s+=group('grid','<rect x="-11697" y="-11665" width="24576" height="24576" clip-path="url(#surveyGrid)" fill="url(#grid)"/>');
 s+=group('safe',casing(rim,'#60dc97',2.05)+'<g class="cityDetail">'+casing(coastal,'#60dc97',1.7)+'</g>');
 let danger=[edge,west].map(x=>casing(x,'#ff6456',2.15)).join('')+'<g class="cityDetail">';
 for(let a of zoneOrder.map(id=>areas[id])){let d=zonePaths[a.id];danger+=casing(d,a.id==='lab'?'#ff554e':'#ff8272',a.id==='lab'?2:1.15,a.id==='lab'?'#ef58434f':'#ec50301c')}
 danger+=path('M511 532L525.2 530 526 541.4 511.9 543.15Z','#ff7162',1.15);
 for(let r of [51.5,19.4,6.5])danger+='<circle cx="591" cy="623" r="'+r+'" fill="#ff854115" stroke="'+(r>7?'#ffad68':'#ff6a59')+'" stroke-width="'+(r>7?1.45:2)+'"/>';
 s+=group('risk',danger+'</g>')+'<g class="cityDetail">';
 let blue=casing(zonePaths.port,'#56dafe',1.85,'#10bade33')+casing(zonePaths.west,'#56dafe',1.85,'#10bade33')+path(zonePaths.port+' '+zonePaths.west,'none',0,'url(#stripes)')+path(GEO.un[2],'#60dcff',1.85,'#15b3dc1f','stroke-dasharray="5 5"');
 blue+=path('M632.4 680.55 L641.85 675.85 644.1 676.65 643.4 679 634.3 683.8 632.2 683.1Z','#94edff',1.7,'#167395')+path('M633.9 681.9L642.6 677.45M636.3 679.9L638.7 680.85','#abdce7',1);
 s+=group('un',blue);
 let links=gatePaths.map(d=>casing(d,'#decbff',1.4,'#bca3fb37')).join('');
 for(let d of linkPaths)links+=casing(d,'#d7baff',4.3)+path(d,'#433c66',1.8,'none','stroke-dasharray="6 5"');
 for(let [x,y] of [[519,530],[565,525],[519,540],[645.6,590.1]])links+='<circle cx="'+x+'" cy="'+y+'" r="1.7" stroke-width="1.65" stroke="#f7e6ff" fill="#624694"/>';
 s+=group('transit',links)+group('risk','<circle cx="591" cy="623" r="3.3" stroke="white" fill="#ff504b" stroke-width="1.6"/>');
 s+=group('exitkey',coast.map((d,i)=>'<g id="shore'+i+'">'+casing(d,'#a3f2cb',4.1)+path(d,'#38876a',1.15,'none','stroke-dasharray="2 4"')+'</g>').join(''));
 s+='<g id="selected" pointer-events="none"></g><g fill="transparent" stroke="transparent" style="cursor:pointer" id="hits">';
 for(let id of ['blast','forest','street','lab','test','gold','campus','under','bridge','port','west','carrier'])s+=path(zonePaths[id],'transparent',0,'transparent','data-area="'+id+'" data-layer="'+(areas[id].tint==='un'?'un':'risk')+'"');
 s+=coast.map((d,i)=>path(d,'transparent',17,'none','pointer-events="stroke" data-layer="exitkey" data-exit="E'+(i+15)+'"')).join('')+'</g></g>';
 map.innerHTML=s+train.layer();
}
function highlight(){
 let a=area,el=$('selected'),s='';
 if(a&&zonePaths[a.id]&&visible[a.tint])s+=path(zonePaths[a.id],a.tint==='un'?'#8be9ff':'#ffad92',2.35,a.tint==='un'?'#3ad4ff21':'#ff724712');
 if(a&&visible.trace&&(!exit||exit.proposed)&&(!exit||visible.plan))s+=casing(a.id==='blast'?GEO.links.slice(3).join(' '):smooth(TRACES[a.id],a.tint==='outer'?6.5:2),'#ffe0a4',1.9,'none','stroke-dasharray="5 5"');
 if(exit&&visible.exitkey){if(exit.shore!=null)s+=path(coast[exit.shore],'#caffdc',6)+path(coast[exit.shore],'#208067',1.65,'none','stroke-dasharray="2 4"');s+='<circle id="focusRing" cx="'+exit.x+'" cy="'+exit.y+'" stroke="#adffcf" fill="#abfbd314" stroke-width="1.4" stroke-dasharray="4 4"/>'}
 el.innerHTML=s;
}
let cluster;const pinAreas=[],pinExits=[],pinMarks=[];
function makePins(){
 function add(cls,name,html,data){
 let p=document.createElement(data?'button':'span');p.className=cls;p.innerHTML=html;
 if(data){p.setAttribute('aria-label',name);Object.assign(p.dataset,data)}
 pins.appendChild(p);return p}
 cluster=add('pin cluster','展开中心区 22 处撤离位置',icon('out')+'中心区 <b>22</b>',{area:'core'});
 for(let a of AREAS){
 let sym=a.id==='blast'?'blast':a.id==='carrier'?'ship':'';
 let p=add('pin place '+a.tint+' '+a.id+(sym?' special':''),a.title,(sym?icon(sym):'')+a.name,{area:a.id});
 if(a.id==='wild'&&!small())p.lastChild.textContent='无人区（无缝地图）';p.style.setProperty('--tint','var(--'+a.tint+')');pinAreas.push([p,a]);
 for(let [x,y,name] of a.marks){pinMarks.push([add('landmark',name,name),a,x,y])}
 }
 for(let e of EXITS){
 let p=add('pin exit'+(e.shore!=null?' band':'')+(e.proposed?' proposal':''),e.code+' '+e.name,'<span class="symbol">'+icon('out')+'</span><b hidden></b>',{exit:e.code});pinExits.push([p,e,p.lastChild]);
 }
}
function project(x,y){return [width/2+(x-view.x)*view.z,height/2+(y-view.y)*view.z]}
function world(x,y){return [view.x+(x-width/2)/view.z,view.y+(y-height/2)/view.z]}
function position(){
 const z=view.z,mini=small(),boxes=[],{x,y}=view,far=z<.19;
 map.classList.toggle('overview',far);
 map.classList.toggle('distant',z<.09);
 const step=z<.12?2000:z<.5?500:50;
 if(visible.grid){let g=$('grid');g.setAttribute('width',step);g.setAttribute('height',step);g.firstChild.setAttribute('d','M0 '+step+'V0H'+step)}
 map.setAttribute('viewBox',[x-width/2/z,y-height/2/z,width/z,height/z].join(' '));
 if($('focusRing'))$('focusRing').setAttribute('r',27/z);
 function blocked(x,y,w,h,pad=0){
 return boxes.some(([a,b,u,v])=>Math.abs(a-x)<(u+w)*.5+pad&&Math.abs(b-y)<(h+v)*.5+pad)}
 function place(el,x,y,w,h){boxes.push([x,y,w,h]);el.style.left=x+'px';el.style.top=y+'px';el.hidden=false}
 function fits(x,y,p=3){return x>=p&&x<=width-p&&y>=p&&y<=height-p}
 for(let p of pins.children)p.hidden=true;
 if(mode!=='caltrain'){
 const grouped=z<1.12&&(!area||area.tint==='outer')&&mode!=='core';
 if(grouped&&visible.exitkey){let [i,j]=project(602,618);if(fits(i,j,24))place(cluster,i,j,110,33)}
 const isHot=e=>exit===e||hot===e.code;
 const active=p=>area===p||hot===p.id;
 const rank=e=>isHot(e)?0:e.area===area?.id?1:2;
 const order=pinExits.slice().sort((a,b)=>rank(a[1])-rank(b[1]));
 const labels=[];
 for(let [p,e,b] of order){
  if(far&&!isHot(e)||!visible.exitkey||grouped&&!e.proposed&&!isHot(e)||e.proposed&&!visible.plan)continue;
  const [u,v]=project(e.x,e.y);if(!fits(u,v,5)||!isHot(e)&&((v<57&&(Math.abs(u-width/2)<124||u>width-122))||v>height-(mini?50:85)&&u<(mini?width:465)))continue;
  const selected=isHot(e);
  if(!selected&&blocked(u,v,mini?17:20,mini?17:20,1.5))continue;
  place(p,u,v,mini?17:20,mini?17:20);p.classList.toggle('active',exit===e);p.classList.toggle('hot',hot===e.code);
  b.hidden=true;labels.push([p,e,b,u,v,selected])
 }
 function nameExit(p,e,b,u,v,selected){
  let extended=selected||visible.names||!exit&&area?.id===e.area||grouped&&e.proposed&&!mini,compact=!extended&&tab==='exits'&&!area;
  if(!extended&&!compact)return;
  let text=e.code+(extended?'  '+e.name:''),w=extended?40+e.name.length*12:38;
  let dirs=(u>width*.68)?[-1,1]:[1,-1];
  b.style.top='';b.style.left='';b.style.right='';b.style.transform='';
  for(let dir of dirs){
   let x=u+dir*(14+w/2);
   if(x-w/2<2||x+w/2>width-2||!selected&&blocked(x,v,w,22,1))continue;
   p.classList.toggle('flip',dir<0);b.textContent=text;b.hidden=false;
   boxes.push([x,v,w,22]);return}
  if(extended)for(let dir of [-1,1]){
    let rowY=v+dir*28;
    if(u<w/2+2||u>width-w/2-2||rowY<18||rowY>height-18||!selected&&blocked(u,rowY,w,22,1))continue;
    b.style.left='50%';b.style.right='auto';b.style.top='calc(50% + '+(dir*28)+'px)';b.style.transform='translate(-50%,-50%)';b.textContent=text;b.hidden=false;boxes.push([u,rowY,w,22]);return
  }
 }
 for(let k of labels)if(k[5])nameExit(...k);
 const sortA=a=>(active(a)?0:a.id==='blast'?1:a.id==='wild'||a.id==='edge'?2:3);
 if(visible.text)for(let [p,a] of pinAreas.slice().sort((a,b)=>sortA(a[1])-sortA(b[1]))){
  if(far)continue;let [u,v]=project(...a.pos);let focus=active(a);
  if(!fits(u,v)||!focus&&(v<(mini?55:72)||v>height-(mini?52:74))||(!focus&&a.tint!=='outer'&&grouped))continue;
  if(a.id==='wild')p.textContent=mini?'无人区':'无人区（无缝地图）';
  let w=a.id==='wild'&&!mini?217:a.name.length*(mini?11:14)+(mini?21:29),h=mini?22:26;
  if(a.id==='carrier')v=Math.max(v,project(640,688)[1]+14);if(a.id==='blast')v=Math.max(v,project(591,623)[1]+21);
  let options=[[0,0],[0,h*.65],[0,-h*.78],[-w*.42,0],[w*.42,0],[0,h*1.26],[0,-h*1.27]];
  for(let [dx,dy]of options){
   let i=u+dx,j=v+dy;
   if(!fits(i,j,9)||i<w/2||i>width-w/2||blocked(i,j,w,h,2))continue;
   p.classList.toggle('active',a===area&&!exit);p.classList.toggle('hot',hot===a.id);place(p,i,j,w,h);break
  }
 }
 for(let k of labels)if(!k[5])nameExit(...k);
 if(!far&&visible.text&&area&&!exit)for(let [p,a,x0,y0]of pinMarks){
  if(area!==a)continue;let [u,v]=project(x0,y0),w=p.textContent.length*12+14;
  if(!fits(u,v,20))continue;
  for(let d of [0,18,-18])if(!blocked(u,v+d,w,18,2)){place(p,u,v+d,w,18);break}
 }
 }
 train.paint(boxes,blocked,place);shelter.paint(boxes,blocked);
 if(mode!=='caltrain')terrain.labels(boxes,blocked);notes.paint();
 $('mag').textContent=(z/fit(initial.all).z).toFixed(1)+'×';
}
function bounds(v){
 const {cx,cy,extent}=PLOT,min=Math.min(width,height)/24576;
 const z=clamp(v.z,min,Math.max(28,width/64)),rx=Math.min(extent,width/(2*z)),ry=Math.min(extent,height/(2*z));
 const y=clamp(v.y,cy-extent+ry,cy+extent-ry);
 // Keep the Pacific as negative space. Only limited off-shore panning is useful.
 const minX=Math.max(cx-extent+rx,pacificWest(y)-rx*.15);
 const maxX=cx+extent-Math.min(rx,extent*.74);
 return {x:clamp(v.x,Math.min(minX,maxX),maxX),y,z}
}
function fit(frame){
 let [x,y,w,h]=frame,all=frame===initial.all;
 let sy=small()?119:165,sx=small()?42:106;
 if(all)return bounds({x,y,z:Math.min((width-sx*.62)/w,(height-sy*.92)/h)});
 return bounds({x,y,z:Math.min(Math.max(width*.7,width-sx)/w,Math.max(height*.57,height-sy)/h)})}
function fly(dest,animate=true){
 cancelAnimationFrame(anim);const start=view,t0=performance.now();target=bounds(dest);
 let duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?385:0;
 function step(t){let f=duration?Math.min(1,Math.max(0,(t-t0)/duration)):1;f=f*f*(3-2*f);
 view={x:start.x+(target.x-start.x)*f,y:start.y+(target.y-start.y)*f,z:start.z*Math.pow(target.z/start.z,f)};
 position();if(f<1)anim=requestAnimationFrame(step)}
 if(duration)anim=requestAnimationFrame(step);else step(t0)
}
function fitCurrent(smooth=true){
 const frame=mode==='caltrain'?train.frame():exit?[exit.x,exit.y,exit.proposed?290:exit.shore!=null?122:79,exit.proposed?210:exit.shore!=null?110:66]:area?area.cam:initial[mode];
 fly(fit(frame),smooth)
}
function zoomBy(k,x=width/2,y=height/2){
 let [a,b]=world(x,y),z=bounds({...view,z:view.z*k}).z;
 fly({x:a-(x-width/2)/z,y:b-(y-height/2)/z,z},false)
}
function resize(){
 width=stage.clientWidth;height=stage.clientHeight;
 if(width<1||height<1)return;
 fitCurrent(false);shelter.refresh()
}
const tip=s=>{clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,1650)};
const code=n=>'E'+String(n).padStart(2,'0'),byNum=n=>exits[code(n)];
function thumb(a){return 'background-image:url(places.webp);background-size:100% '+AREAS.length*100+'%;background-position:50% '+(AREAS.indexOf(a)/(AREAS.length-1)*100)+'%'}
function row(a){
 return '<button class="row" data-area="'+a.id+'"><span class="thumb" style="'+thumb(a)+'"></span><span class="copy"><strong>'+a.title+'</strong><small>'+a.type+' · '+(a.exits.length?a.exits.length+' 处撤离':'需转运')+'</small></span>'+icon('next')+'</button>'}
function erow(e){
 return '<button class="row" data-exit="'+e.code+'"><span class="exitCode '+(e.proposed?'suggest':'')+'">'+e.code+'</span><span class="copy"><strong>'+e.name+'</strong><small>'+areas[e.area].title+' · '+(e.proposed?'建议点':e.kind)+'</small></span>'+icon('next')+'</button>'}
const groupTitle=t=>'<div class="group">'+t+'</div>';
function drawList(){
 let s='',q=$('query').value.trim().toLowerCase().replace(/\s/g,'');
 const has=(...args)=>args.join('').toLowerCase().replace(/\s/g,'').includes(q);
 document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-pressed',tab===b.dataset.tab)});
 $('filters').hidden=!!q||tab!=='exits';
 $('filters').innerHTML=[['all','全部'],['point','点位'],['band','沿岸'],['new','外围建议']].map(([k,t])=>'<button class="'+(k===filter?'active':'')+'" data-filter="'+k+'">'+t+'</button>').join('');
 if(tab==='areas'||q){
 let found=AREAS.filter(a=>has(a.title,a.type,...a.marks.map(m=>m[2])));
 if(q&&found.length)s+=groupTitle('区域 · '+found.length);
 for(let a of found){
  if(!q&&a===areas.street)s+=groupTitle('中心区');
  if(!q&&a===areas.edge)s+=groupTitle('外围与无人区');
  s+=row(a)}
 }
 if(tab==='exits'||q){
 const found=EXITS.filter(e=>(q||filter==='all'||filter==='point'&&!e.proposed&&e.shore==null||filter==='band'&&e.shore!=null||filter==='new'&&e.proposed)&&(has(e.name,e.code,e.kind,areas[e.area].title,e.proposed?'外围建议':'')||q==='e'+e.n));
 if(found.length)s+=groupTitle('撤离位置 · '+found.length);
 s+=found.map(erow).join('')
 }
 if(q)s+=train.search(has);
 $('list').innerHTML=s||'<div class="empty">没有找到匹配的区域、撤离点或车站。<button data-act="clear">清除搜索</button></div>';
 $('list').scrollTop=0;
}
function detail(){
 let a=area,e=exit,connections=e?[]:a.exits.length?a.exits:TRANSFERS[a.id],heroTitle=e?e.name:a.title;
 let extra=e?(e.proposed?'外围建议点':e.kind)+'　/　'+e.code:a.type;
 let s='<div class="backline"><button data-act="back">'+icon('back')+(e?'返回区域':'返回目录')+'</button><button data-act="share" title="复制当前位置链接">'+icon('link')+'分享</button></div>';
 if(a.id==='wild'&&!e)s+=shelter.panel();else s+='<div class="hero" style="--tint:var(--'+(e?'green':a.tint)+');'+thumb(a)+'"><small><i></i>'+extra+'</small><h2>'+heroTitle+'</h2></div>';
 const para=t=>'<p class="desc">'+t+'</p>';
 if(e){
 s+=groupTitle('到达方式')+para(e.note)+para(e.shore!=null?'高亮的整段岸线都可用于撤离，圆形箭头是这段岸线的定位标记。':e.proposed?'这是给外围地图补充的建议点，使用虚线边框标记。':'在方形箭头标记的位置撤离。');
 s+=groupTitle('所在区域')+row(a)+groupTitle('附近撤离位置');
 s+=EXITS.filter(p=>p!==e).sort((u,v)=>Math.hypot(e.x-u.x,e.y-u.y)-Math.hypot(e.x-v.x,e.y-v.y)).slice(0,3).map(erow).join('')
 }else{
 if(a.id==='edge')s+=terrain.panel();
 if(a.tint==='outer')s+=groupTitle('地貌速览')+terrain.guide(a.id);
 s+=groupTitle('地形概况')+para(a.summary)+groupTitle('通行与撤离')+para(a.travel)+'<div class="links"><button data-toggle="trace" class="showTrace"></button></div>';
 s+=groupTitle((a.exits.length?'区内撤离':'转运后撤离')+' · '+connections.length)+connections.map(n=>erow(byNum(n))).join('');
 s+=groupTitle('相邻区域')+'<div class="links">'+a.near.map(k=>'<button data-area="'+k+'">'+areas[k].title+icon('next')+'</button>').join('')+'</div>';
 }
 $('detail').innerHTML=s;$('detail').scrollTop=0;
}
function applyLayers(){
 document.querySelectorAll('#map [data-layer]').forEach(g=>g.style.display=visible[g.dataset.layer]?'':'none')
 const btn=(id,pop=false)=>{let [t,c]=layerNames[id];return '<button data-toggle="'+id+'" aria-pressed="'+visible[id]+'" title="'+(visible[id]?'隐藏':'显示')+t+'">'+(c[0]==='#'?'<i class="key '+id+'" style="--k:'+c+'">'+(id==='exitkey'?icon('out'):'')+'</i>':icon(c))+t+(pop?'<em></em>':'')+'</button>'};
 const worldMode=(mode==='wild'||mode==='all')&&!exit&&area?.id!=='edge';
 $('legend').innerHTML=mode==='caltrain'?btn('rail'):worldMode&&visible.levels?'<div class="keyHelp"><i></i>可建陆地<i></i>当前等级<i></i>更高等级</div>':Object.keys(visible).slice(0,5).map(k=>btn(k)).join('');
 $('atlas').classList.toggle('wilderness',worldMode);
 terrain.refresh();shelter.refresh();
 $('layers').innerHTML=Object.keys(visible).map(k=>btn(k,true)).join('')+'<button data-act="default">恢复默认图层</button>';let tr=document.querySelector('.showTrace');if(tr)tr.innerHTML='<span class="traceKey"></span>'+(visible.trace?'隐藏':'显示')+'区内动线';highlight();position()
}
function hideLayers(){$('layers').hidden=true;$('layerBtn').setAttribute('aria-expanded','false')}
function select(id,write=true,animate=true){
 hot='';hideLayers();terrain.reset();$('probe').hidden=true;
 if(!area)listOffset=$('list').scrollTop;
 exit=exits[id]||null;area=areas[exit?exit.area:id]||null;
 train.read(id);
 if(!area)mode=train.station?'caltrain':modes[id]?id:'core';else mode=area.id==='wild'?'wild':area.id==='edge'?'all':'core';
 visible.levels=(id==='wild'||id==='all');
 if(area){
 $('atlas').classList.remove('closed');
 visible[area.tint==='outer'?'safe':area.tint]=true;visible.text=visible.exitkey=true;if(exit?.proposed||area.tint==='outer')visible.plan=true;
 if(!area.exits.length)visible.transit=true;
 }
 const onRail=mode==='caltrain';
 $('atlas').classList.toggle('railMode',onRail);
 if(onRail){visible.rail=true;$('atlas').classList.remove('closed')}
 $('detail').hidden=!(area||onRail);$('browse').hidden=!!area||onRail;
 if(onRail)train.panel();else if(area)detail();else{drawList();$('list').scrollTop=listOffset}
 const current=area?.id==='edge'?'edge':mode;
 document.querySelectorAll('[data-view]').forEach(p=>{p.classList.toggle('active',p.dataset.view===current);p.setAttribute('aria-pressed',p.dataset.view===current)});
 const name=train.station?'Caltrain · '+train.station.name:exit?exit.code+' '+exit.name:area?area.title:modes[mode];$('where').textContent=name;$('announce').textContent=name;document.title=name+' · 撤离地图';
 if(write&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
 width=stage.clientWidth;height=stage.clientHeight;
 applyLayers();fitCurrent(animate)
}
function back(){
 if(mode==='caltrain')select(train.station?'caltrain':'core');
 else if(exit)select(area.id);
 else if(area)select(mode==='wild'?'all':mode);
 else if($('query').value){$('query').value='';drawList()}
 else select('core')
}
async function share(){try{await navigator.clipboard.writeText(location.href);tip('已复制当前位置链接')}catch{window.prompt('复制当前位置链接',location.href)}}
const train=makeCaltrain(),terrain=makeTerrain(),notes=makeNotes(),shelter=makeShelter();
const actions={
 collapse(){ $('atlas').classList.toggle('closed');resize()},
 layers(){let open=$('layers').hidden;$('layers').hidden=!open;$('layerBtn').setAttribute('aria-expanded',open)},
 fullscreen:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tip('当前窗口不支持全屏')}},
 annotate(){notes.toggle()},panorama(){fly(fit(initial.all))},near(){fly(fit(initial.near))},fitLevel:shelter.fitLevel,zoomSite:shelter.zoomSite,clearSite:shelter.clearSite,
 lvlDown(){shelter.changeLevel(shelter.level-1)},lvlUp(){shelter.changeLevel(shelter.level+1)},
 in(){zoomBy(1.4)},out(){zoomBy(1/1.4)},fit(){fitCurrent()},share,back,
 info(){$('info').showModal()},closeInfo(){$('info').close()},clear(){$('query').value='';drawList();$('query').focus()},
 default(){Object.keys(visible).forEach(k=>visible[k]=k!=='grid'&&k!=='names'&&(k!=='levels'||(mode==='all'||mode==='wild')&&!exit));applyLayers()}
};
document.addEventListener('fullscreenchange',()=>{let b=document.querySelector('[data-act="fullscreen"]');b.innerHTML=icon(document.fullscreenElement?'shrink':'expand');b.title=document.fullscreenElement?'退出全屏':'全屏'});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!e.target.closest('#layers,#layerBtn'))hideLayers();if(!b)return;
 if(b.closest('#surface')&&performance.now()<blockClick)return;
 let d=b.dataset;
 if(d.season!=null){terrain.change(+d.season);return}
 if(d.scenery!=null){terrain.explore(d.scenery);return}
 if(d.act){actions[d.act]?.();return}
 if(d.view){$('query').value='';filter='all';listOffset=0;select(d.view);return}
 if(d.area||d.exit){select(d.area||d.exit);return}
 if(d.tab){tab=d.tab;$('query').value='';filter='all';drawList();position()}
 if(d.filter){filter=d.filter;drawList()}
 if(d.toggle){let id=d.toggle;visible[id]=!visible[id];if(id==='notes'&&notes.active&&!visible.notes)notes.toggle();if((id==='names'||id==='plan')&&visible[id])visible.exitkey=true;applyLayers()}
});
$('query').oninput=drawList;
$('query').onkeydown=e=>{if(e.key==='Enter')$('list').querySelector('.row')?.click()};
addEventListener('popstate',()=>select(shelter.read(location.hash.slice(1))||'wild',false));
document.addEventListener('keydown',e=>{
 if($('editNote').open||$('info').open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){if(!$('layers').hidden)hideLayers();else if(e.target===$('query')){actions.clear();e.target.blur()}else back();return}
 if(e.target.tagName==='INPUT')return;
 if(e.key==='/'){e.preventDefault();if(area||mode==='caltrain')select('core');$('atlas').classList.remove('closed');$('query').focus();return}
 const keys={'+':'in','=':'in','-':'out',r:'fit',R:'fit'};if(keys[e.key])actions[keys[e.key]]();
 let d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d&&stage.contains(e.target)){e.preventDefault();fly({x:view.x+d[0]*70/view.z,y:view.y+d[1]*70/view.z,z:view.z},false)}
});
const point=e=>{let r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
surface.addEventListener('wheel',e=>{e.preventDefault();if(notes.drawing)return;$('probe').hidden=true;zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-300,300)*.0017),...point(e))},{passive:false});
const pointers=new Map();let drag=null,blockClick=0,pressed=null;
function gesture(){
 const [a,b]=pointers.values(),[u,v]=b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a;
 return {u,v,dist:b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
}
function resetGesture(){
 if(!pointers.size){drag=null;surface.classList.remove('moving');return}
 const p=gesture();drag={...p,base:view,anchor:world(p.u,p.v)}
}
surface.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;hideLayers();cancelAnimationFrame(anim);
 let t=e.target.closest('[data-area],[data-exit]');if(!pointers.size){pressed=notes.active?null:t?.dataset.area||t?.dataset.exit||(area?.id==='wild'&&!exit?'@site':null);blockClick=0}else{pressed=null;blockClick=Infinity}
 pointers.set(e.pointerId,point(e));surface.setPointerCapture(e.pointerId);resetGesture()
});
surface.addEventListener('pointermove',e=>{
 let pt=point(e),[x,y]=world(...pt);$('coords').textContent='X '+Math.round(x)+'   Y '+Math.round(y);
 if(!pointers.has(e.pointerId)||!drag){shelter.peek(...pt,e);return}
 pointers.set(e.pointerId,pt);let p=gesture();
 if(!blockClick&&Math.hypot(p.u-drag.u,p.v-drag.v)<4)return;
 pressed=null;blockClick=Infinity;surface.classList.add('moving');hot='';
 let z=bounds({...drag.base,z:drag.base.z*(drag.dist?p.dist/drag.dist:1)}).z;
 fly({x:drag.anchor[0]-(p.u-width/2)/z,y:drag.anchor[1]-(p.v-height/2)/z,z},false)
});
function release(e){
 if(!pointers.delete(e.pointerId))return;
 let pick=pressed;pressed=null;resetGesture();
 if(!pointers.size){blockClick=performance.now()+250;if(pick&&e.type==='pointerup'){if(pick==='@site')shelter.pick(...world(...point(e)));else select(pick)}}
}
surface.addEventListener('pointerup',release);surface.addEventListener('pointercancel',release);
surface.addEventListener('lostpointercapture',release);
for(let parent of [$('rail'),pins]){
 parent.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch'||pointers.size)return;
 const el=e.target.closest('[data-area],[data-exit]');let value=el?.dataset.exit||el?.dataset.area||'';
 if(hot!==value){hot=value;position();document.querySelectorAll('.row').forEach(b=>b.classList.toggle('hot',!!hot&&(b.dataset.area===hot||b.dataset.exit===hot)))}
 });
 parent.addEventListener('pointerleave',()=>{if(hot){hot='';position();document.querySelectorAll('.row.hot').forEach(b=>b.classList.remove('hot'))}})
}
paintBase();makePins();train.markers();terrain.pins();terrain.load();select(shelter.read(location.hash.slice(1))||'wild',false,false);
new ResizeObserver(resize).observe(stage);
