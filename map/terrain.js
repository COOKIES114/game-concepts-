'use strict';
// Channel centerlines and bank-to-bank widths in game-map units. Both the shoreline
// mask and the visible river network are built from the same paths.
const CHANNELS=[
 [39,'M10940 -932 C10510 -1100 10420 -1225 10115 -1130 C9930 -1110 9770 -1340 9430 -1264 C9005 -1150 8840 -1029 8490 -1120 C8130 -1214 7870 -1150 7620 -1090 C7327 -1030 7460 -696 7070 -570 C6720 -426 6490 -665 6170 -620 C5810 -605 5537 -454 5445 -627 C5321 -847 5619 -909 5636 -976 C5692 -1267 5114 -1084 5058 -1200 C5030 -1226 5044 -1384 4890 -1390 C4468 -1438 4196 -1066 3860 -1183 C3745 -1236 4090 -1570 3898 -1694 C3732 -1810 3632 -1704 3516 -1736 C3321 -1784 3209 -1501 3020 -1613 Q2960 -1653 2978 -1739'],
 [28,'M1422 -4990 Q1602 -4620 2028 -4140 Q2454 -3660 2544 -3334 C2779 -3252 2370 -2975 2645 -2758 Q2710 -2690 2930 -2760 C3197 -2810 2924 -2195 3110 -2318 C3480 -2570 3820 -2135 3546 -2010 C3350 -1950 2960 -2045 2978 -1739'],
 [24,'M2978 -1739 C2998 -1411 2756 -1560 2733 -1236 Q2680 -1024 2507 -915 Q2436 -884 2474 -796 Q2513 -713 2380 -632 Q2238 -536 2116 -594 Q2045 -627 1947 -482 Q1885 -350 1778 -366 Q1664 -361 1652 -277 L1618 -210'],
 [16,'M1618 -210 Q1559 -173 1561 -114 Q1565 -40 1538 -6 Q1530 16 1555 32 C1583 52 1569 104 1600 110 Q1640 116 1638 140 Q1637 166 1618 171 C1608 176 1640 211 1599 215 Q1580 219 1586 244 Q1586 267 1557 253 Q1543 251 1536 266 Q1527 288 1494 289 Q1465 298 1453 321'],
 [9,'M1453 321 Q1427 328 1409 354 Q1399 366 1383 356 Q1369 350 1358 365 Q1344 392 1319 396 Q1285 400 1266 381 C1237 357 1222 395 1188 376 Q1172 365 1157 372 C1131 387 1119 356 1095 366 Q1072 380 1057 367 Q1043 355 1032 365 Q1005 383 987 366 L944 356'],
 [11,'M1200 1016 C1194 1054 1218 1056 1236 1085 Q1250 1137 1310 1153 Q1370 1169 1398 1046 C1444 995 1410 939 1481 911 Q1523 888 1510 848 Q1493 811 1537 786 Q1571 766 1545 718 C1515 678 1611 645 1584 636 Q1578 627 1556 632 Q1536 633 1527 609 Q1503 584 1518 566 C1531 550 1494 527 1516 496 Q1537 469 1518 446 Q1510 425 1534 423 C1568 422 1578 438 1568 405 Q1564 391 1544 391 C1504 390 1549 350 1502 320 Q1475 305 1453 321'],
 [16,'M4644 -3459 Q4651 -3224 4490 -3143 Q4245 -2987 4168 -2686 C4106 -2421 3861 -2228 3643.36 -2174.91'],
 [18,'M10580 615 C10343 399 10553 107 10140 -16 Q9836 -67 9699 -275 Q9568 -400 9620 -566 C9690 -829 10058 -632 10220 -803 L10115 -1130'],
 [15,'M3204 198 Q3602 -164 3874 -236 Q4146 -308 4440 -458 C4568 -469 4746 -344 4818 -470 Q4895 -619 5095 -569 Q5197 -536 5317 -623 L5445 -627'],
 [9,'M960 -852 Q909 -684 914 -523 C929 -405 836 -363 871 -243 Q911 -181 890 -110 Q841 -35 882 26 Q923 87 908 120 L903 191'],
 [8,'M903 191 L903 215 C921 272 891 329 849 358 C811 375 791 340 768 344 Q726 353 698 335'],
 [7,'M1247 249 Q1227 269 1194 277 C1168 282 1187 318 1144 321 Q1110 321 1130 352 L1130.59 373.38'],
 [6,'M1555 32 Q1690 -151 1830 -123 Q1896 -102 1960 -149 Q2024 -196 2179 -167'],
 [6,'M1057 367 Q1025 346 1001 352 Q978 357 969 347 L944 356'],
 [6,'M849 358 C872 351 884 323 940 335 Q955 341 944 356']
];
// These are landscape descriptions. They do not replace the names on the original map.
const HABITATS=[
 ['水域','#5888a4','河道与水库保留水面。','雨水沿支流汇入主河道。'],
 ['沿海雾林','#7bb5a2','晨雾沿山沟深入林间，谷底比山脊湿润。','西风带来降水，林下溪沟水量增加。'],
 ['山地针叶林','#8cb59b','高处较凉，谷底针叶林沿溪流延伸。','迎风坡多雨，海拔较高的山头可积雪。'],
 ['山麓疏林','#c9bd85','背风坡较暖，橡树散布在干草坡上。','开阔林地返青，浅沟恢复流水。'],
 ['干草丘陵','#e6bc73','草坡转为金黄，沟底仍留有绿色植被。','降水让坡面返青，低处有季节性积水。'],
 ['河谷农田','#b8c981','灌渠维持田地和果园的绿色，田埂干燥。','平坦的冲积地上，田沟把降水引入干渠。'],
 ['河岸林带','#88c8af','主河两侧保留连续的林带和浅滩。','上游来水增加，弯道内侧的低滩易积水。'],
 ['干谷灌丛','#d4a472','背风谷地炎热干燥，灌木散布在砾质缓坡。','短时径流汇入冲沟，坡脚草地开始返青。'],
 ['河口湿地','#8badbc','浅滩边缘裸露，潮沟仍然相连。','淡水沿堤岸汇入潮沟，低洼地更湿润。'],
 ['裸岩山脊','#d3c8b5','山脊风大，裸岩和碎石之间植被稀疏。','山坡汇水进入沟谷，北部高地可能积雪。'],
 ['城郊台地','#bfc7c7','开阔台地较热，沿水渠有带状绿地。','排水沿路沟汇入低处，坡地逐渐返青。']
];

// Lowlands, coastal slopes and the interior have separate dry and wet palettes.
// A class raster, rather than a second copy of the basemap, keeps all views registered.
const SEASONS=[
 ['#000000','#378077','#357263','#bda464','#ecbb76','#abbc65','#39a9a2','#d1894a','#55a69c','#d2c4a5','#a3a79f'],
 ['#000000','#328777','#498171','#80a251','#a6bf5a','#83b560','#3dafa7','#ae9858','#5caaa8','#ced5d7','#8b9b99']
];
const OUTLOOKS={
 wild:[
  [1,-2392,-3134,3300,"向海坡的红杉林沿雾带分布，低洼处视线受限。"],
  [5,5520,-1624,3630,"沿河谷寻找灌渠和田埂，观察支流在何处汇入主河。"],
  [2,2850,-6090,4130,"沿山谷向北走，针叶林在高处渐渐稀疏，露出岩脊。"],
  [4,3906,2020,3460,"两侧山脊之间留有水库和狭长的山口。"],
  [7,7038,5608,3880,"山脚的冲沟逐渐展开，裸露的坡面多，树荫稀疏。"]
 ],
 edge:[
  [1,321,367,347,"西北海岬被山脊环抱，沿岸道路跟着峭壁弯曲。"],
  [8,736,338,410,"堤岸在泵站旁转弯，几条水道在湿地东侧汇流。"],
  [4,918,549,332,"山脊向东南延伸，坡脚通往东岭隘口。"],
  [3,692,877,402,"南坡林地与开阔草地交错，防火道沿山脚穿过。"]
 ]
};
const RELIEF_NAMES=[
 [1,-2616,-3562,0,0.17],
 [7,6536,5346,0,0.23],
 [5,5080,-1880,0,0.24],
 [2,1910,-5920,0,0.19],
 [4,3916,2018,0,0.19],
 [3,6442,-4098,0,0.2],
 [9,5270,-6732,0.022,0.24],
 [1,2070,4670,0,0.25],
 [6,7310,-654,0.044,0.28],
 [3,1250,-1340,0.078,0.49],
 [2,1506,2248,0.082,0.49],
 [1,-210,-638,0.082,0.52],
 [5,1266,104,0.22,1.75],
 [1,321,370,0.24,2.8],
 [8,736,338,0.25,2.8],
 [3,662,892,0.28,2.5],
 [4,916,549,0.28,2.65],
 [5,1286,727,0.35,2.25],
 [2,523,175,0.35,2.05]
];
function makeTerrain(){
 const tiles=[],channels=CHANNELS.map(([w,d])=>{
    const pts=d.match(/-?[\d.]+/g).map(Number),xs=pts.filter((_,i)=>!(i%2)),ys=pts.filter((_,i)=>i%2);
    return {path:new Path2D(d),w,d,x0:Math.min(...xs)-w,y0:Math.min(...ys)-w,x1:Math.max(...xs)+w,y1:Math.max(...ys)+w}
 });
 const minRiverX=Math.min(...channels.map(a=>a.x0));
 const check=document.createElement('canvas').getContext('2d');check.lineCap=check.lineJoin='round';
 let season=0,active='',focus='';
 function riverAt(x,y){
   if(x<minRiverX)return false;
   for(const a of channels){
     if(x<a.x0||x>a.x1||y<a.y0||y>a.y1)continue;
     check.lineWidth=a.w;
     if(check.isPointInStroke(a.path,x,y))return true
   }
   return false
 }
 function eraseWater(c,z,u,v){
   if(u+(minRiverX-PLOT.cx)*z>width)return;
   c.save();c.translate(u,v);c.scale(z,z);c.translate(-PLOT.cx,-PLOT.cy);
   c.globalCompositeOperation='destination-out';c.lineCap=c.lineJoin='round';c.strokeStyle='black';
   for(const a of channels){c.lineWidth=a.w;c.stroke(a.path)}
   c.restore()
 }
 function layer(){
  let html='<g id="habitatLayer" data-layer="climate" pointer-events="none">';
  for(let i=0;i<2;i++){
   const size=i?4096:24576;
   html+='<image id="eco'+i+'" x="'+(591-size/2)+'" y="'+(623-size/2)+'" width="'+size+'" height="'+size+'" style="mix-blend-mode:soft-light" opacity=".76"/>'+
    '<use href="#eco'+i+'" opacity=".22" style="mix-blend-mode:normal"/>'
  }
  html+='</g><g id="watershed" pointer-events="none">';
  for(const {w,d} of channels)html+='<path d="'+d+'" fill="none" stroke-width="'+w+'" style="vector-effect:none"/>';
  html+='</g><g id="fieldCrossings" class="cityDetail" pointer-events="none">';
  for(const d of ['M808 346 L810 384','M1172 281 L1188 294.33','M1174 358 L1175.2 384.4']){
    html+='<path d="'+d+'" fill="none" stroke="#16201e" stroke-width="4.7"/><path d="'+d+'" fill="none" stroke="#b2ac8f" stroke-width="3.1"/>';
  }
  return html+'</g>'
 }
 function load(){
   for(const [i,base64] of ECO_TILES.entries()){
    const im=new Image();
    im.onload=()=>{
     const s=im.width,t=document.createElement('canvas');t.width=t.height=s;
     const c=t.getContext('2d');c.drawImage(im,0,0);
     const raw=c.getImageData(0,0,s,s),data=raw.data,field=new Uint8Array(s*s),alpha=new Uint8Array(s*s),step=i?4:16;
     for(let p=0;p<field.length;p++){
       let key=data[p*4];if(!key)continue;
       const dx=(p%s+.5-s/2)*step,dy=(Math.floor(p/s)+.5-s/2)*step,d=Math.max(Math.abs(dx),Math.abs(dy)),r=Math.hypot(dx,dy);
       field[p]=key;
       const overlap=clamp((2048-d)/470,0,1);
       const strength=clamp((r-200)/175,0,1)*(i?overlap:1-overlap);
       alpha[p]=Math.round((key===10?90:key===4?255:key===2?157:218)*strength)
     }
     tiles[i]={t,c,s,raw,field,alpha,step,urls:[]};
     recolor(i);shelter.refresh();position()
    };im.src='data:image/png;base64,'+base64;
   }
 }
 function recolor(i){
   if(!tiles[i])return;
   const {t,c,s,raw,field,alpha,urls}=tiles[i],el=$('eco'+i);
   if(urls[season]){el.setAttribute('href',urls[season]);return}
   const colors=SEASONS[season].map(h=>parseInt(h.slice(1),16)),pixels=new Uint32Array(raw.data.buffer);
   const pack=v=>(v>>16)|(v&0xff00)|((v&255)<<16),lut=colors.map(pack);
   const fields=(season?[0x66904a,0xb3be61,0x608949,0x79854a,0x90af4c]:[0xc3b474,0xa39d4d,0x6d9248,0x8aaa54,0xd2a567]).map(pack);
   for(let p=0;p<field.length;p++){
    let k=field[p],tone=lut[k],a=alpha[p];
    if(k===5){
     // Seeded parcels within mapped, low-relief cultivated ground.
     const x=p%s,y=Math.floor(p/s),u=x*.965+y*.263,v=y*.965-x*.263;
     const row=Math.floor(v/6),col=Math.floor((u+(row%3)*3)/8),seed=(Math.imul(row+415,24491)^Math.imul(col+365,13877))>>>0;
     tone=fields[seed%fields.length];
     if(v-row*6<.55||u+row%3*3-col*8<.5)a=Math.floor(a*.56)
    }
    pixels[p]=tone|(a<<24)
   }
   c.putImageData(raw,0,0);
   const k=season;
   const raster=document.createElement('canvas');raster.width=raster.height=s;
   const g=raster.getContext('2d');g.filter='blur('+(i?1.2:1.65)+'px)';g.drawImage(t,0,0);
   g.filter='none';g.globalAlpha=.31;g.drawImage(t,0,0);
   raster.toBlob(b=>{
    if(!b)return;
    if(urls[k])URL.revokeObjectURL(urls[k]);
    urls[k]=URL.createObjectURL(b);
    if(k===season)el.setAttribute('href',urls[k])
   })
 }
 function at(x,y){
   const dx=x-591,dy=y-623,t=tiles[Math.max(Math.abs(dx),Math.abs(dy))<2048?1:0];
   if(!t)return null;
   const col=Math.floor(dx/t.step+t.s/2),row=Math.floor(dy/t.step+t.s/2);
   if(0>col||0>row||col>=t.s||row>=t.s)return null;
   return HABITATS[t.field[row*t.s+col]]||null
 }
 function panel(){
  return '<div class="weather"><span>地貌</span><div role="group" aria-label="外围地貌"><button data-season="0">'+icon('sun')+'旱季</button><button data-season="1">'+icon('rain')+'雨季</button><button data-season="2">原图</button></div></div>'
 }
 function guide(id){
  return '<div class="ecoGuide">'+OUTLOOKS[id].map(([k,x,y,span,description],i)=>'<button data-scenery="'+i+'" title="'+description+'"><i style="--dot:'+HABITATS[k][1]+'"></i>'+HABITATS[k][0]+icon('next')+'</button>').join('')+'</div><p id="ecoStory" class="desc" aria-live="polite"></p>'
 }
 function refresh(){
   $('watershed').setAttribute('stroke',season===1?'#224b59':'#173946');
   $('watershed').setAttribute('opacity',visible.climate?(season===1?.81:.65):.45);
   for(const b of document.querySelectorAll('[data-season]'))b.setAttribute('aria-pressed',+b.dataset.season===(visible.climate?season:2));
   let a=area&&OUTLOOKS[area.id]?.[focus],story=$('ecoStory');
   if(story)story.textContent=a&&active===area.id?a[4]+(visible.climate?HABITATS[a[0]][2+season]:''):'';
   for(const b of document.querySelectorAll('[data-scenery]'))b.setAttribute('aria-pressed',active===area?.id&&focus===b.dataset.scenery)
 }
 function change(k){
   visible.climate=k<2;
   if(k!==season&&k<2){season=k;recolor(0);recolor(1)}
   applyLayers()
 }
 function explore(k){
   const id=area?.id,t=OUTLOOKS[id]?.[k];if(!t)return;
   active=id;focus=k;refresh();fly(fit([t[1],t[2],t[3],t[3]*.78]))
 }
 function reset(){active='';focus=''}
 function describe(x,y){
   const a=at(x,y);
   return !visible.climate||!a||a===HABITATS[0]?'':'<div class="ecoResult"><span style="color:'+a[1]+'">'+a[0]+'</span>　'+a[season+2]+'</div>'
 }
 function labels(boxes,blocked){
   if(!visible.climate||!visible.text||view.z>3||notes.active)return;
   const nodes=document.querySelectorAll('.habitatName'),used=new Set();
   for(let i=0;i<RELIEF_NAMES.length;i++){
    const [id,x,y,lo,hi]=RELIEF_NAMES[i];
    if(view.z<lo||view.z>hi||used.has(id))continue;
    const [u,v]=project(x,y),tiny=small(),w=HABITATS[id][0].length*(tiny?13:17)+28,h=22;
    if(u<w/2+6||u>width-w/2-6||v<(tiny?62:90)||v>height-(tiny?60:91)||u>width-95&&v>height-202)continue;
    if(!$('siteBar').hidden&&v<123&&u<195||blocked(u,v,w,h,10))continue;
    used.add(id);const p=nodes[i];p.hidden=false;p.style.left=u+'px';p.style.top=v+'px';boxes.push([u,v,w,h])
   }
 }
 function pins(){
   const marks={1:'pines',2:'pines',3:'peaks',4:'peaks',5:'crop',6:'river',7:'peaks',8:'river',9:'peaks'};
   for(const [id] of RELIEF_NAMES){
    let p=document.createElement('span');p.className='habitatName';p.hidden=true;p.style.setProperty('--zone',HABITATS[id][1]);
    p.innerHTML=icon(marks[id])+HABITATS[id][0];$('pins').appendChild(p)
   }
 }
 return {load,layer,at,riverAt,eraseWater,panel,labels,pins,refresh,change,guide,explore,reset,describe,get season(){return season},get ready(){return !!($('eco0')?.getAttribute('href')&&$('eco1')?.getAttribute('href'))}}
}
