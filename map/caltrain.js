'use strict';
// World controls follow the Golden Gate and inland reservoirs. The game peninsula
// narrows slightly from the north end through the tidal flats, so warp locally.
function registerTrack(lon,lat){
 const y=520+645*(37.8199-lat),x=482+523*(lon+122.4783);
 const bias=[[520,0],[548,-5],[587,-5],[611,-8.8],[634,-7.3],[663,-7.3],[690,-6],[723,-10],[753,-4],[780,0],[1050,0]];
 let j=1;while(j<bias.length-1&&y>bias[j][0])j++;
 let [a,u]=bias[j-1],[b,v]=bias[j];
 return [x+u+(v-u)*Math.min(1,Math.max(0,(y-a)/(b-a))),y]
}
const railVertex=TRAIN_PATH.map(p=>registerTrack(...p));
const realStations=TRAIN_STOPS.map(([name,lat,lon,t],i)=>{
 const k=Math.floor(t),a=railVertex[k],b=railVertex[k+1],mix=d=>a[d]+(b[d]-a[d])*(t-k);
 const zone=i<5?1:i<14?2:i<21?3:i<26?4:i<28?5:6;
 const service=i===6?'仅周末':i===16?'仅橄榄球比赛日':i>25?'工作日通勤时段':'';
 return {name,lat,lon,t,i,x:mix(0),y:mix(1),zone,service,slug:name.toLowerCase().replace(/ /g,'-')};
});

function makeCaltrain(){
 let station=null;
 const stops=realStations,order=[0,30,15,24,5,19,13,28,8,2,10,22,27,17,29,20];
 const ref=p=>'caltrain/'+p.slug;
 const labelRank=p=>order.includes(p.i)?order.indexOf(p.i):order.length+p.i;
 const sorted=stops.slice().sort((a,b)=>labelRank(a)-labelRank(b));
 function read(id){station=stops.find(p=>ref(p)===id)||null}
 function frame(){return station?[station.x,station.y,112,85]:[734,797,550,543]}
 function layer(){
  const d='M'+railVertex.map(p=>p.map(v=>v.toFixed(3)).join(' ')).join('L');
  return '<g id="caltrainTrack" data-layer="rail">'+
   path(d,'#110d07',4.8)+path(d,'#ffca61',2.35)+
   path(d,'transparent',10,'none','data-area="caltrain" pointer-events="stroke" style="cursor:pointer"')+'</g>'
 }
 function markers(){
  for(const p of stops){
   const b=document.createElement('button');
   b.className='pin trainStop';b.dataset.area=ref(p);b.title='Caltrain · '+p.name;
   b.setAttribute('aria-label',b.title);b.innerHTML='<b></b><i hidden></i>';b.hidden=true;
   pins.appendChild(b);p.el=b;
  }
 }
 const measure=document.createElement('canvas').getContext('2d');
 function paint(boxes,blocked,place){
  const z=view.z,focus=mode==='caltrain',mini=small();
  const show=visible.rail&&(focus||z>=.17);
  map.classList.toggle('noTrain',!show);
  if(!show)return;
  // Place dots before names. Exit and game labels retain priority outside the railway view.
  const queue=[],items=station?[station,...sorted.filter(p=>p!==station)]:sorted;
  const size=focus?(z<1?6:10):7,edge=mini?46:71;
  const crowded=focus&&!station&&z<2.1;
  for(const p of items){
   const [x,y]=project(p.x,p.y),b=p.el,chosen=p===station;
   if(x<2||x>width-2||y<2||y>height-2)continue;
   if(!focus&&(z<.8||z<2.6&&labelRank(p)>7||blocked(x,y,size,size,1)))continue;
   const dim=chosen?16:size;
   b.style.setProperty('--dot',dim+'px');
   b.classList.toggle('selected',chosen);b.classList.toggle('hot',hot===ref(p));
   b.firstChild.hidden=b.lastChild.hidden=true;place(b,x,y,dim,dim);
   if(!focus&&p.i!==15&&hot!==ref(p)&&z<3.7)continue;
   if(crowded&&labelRank(p)>=(z<.9?8:13)&&hot!==ref(p))continue;
   queue.push({p,x,y,chosen});
  }
  for(const {p,x,y,chosen} of queue){
   const t=p.el.firstChild;
   const name=!focus&&p.i===15?'Caltrain · Palo Alto':p.name;
   const font=chosen?14:mini?11:12;
   measure.font='600 '+font+'px "Segoe UI",sans-serif';
   const w=Math.ceil(measure.measureText(name).width)+17,h=font+10;
   const pref=p.i<14||[15,19,22,24,28].includes(p.i)?-1:1;
   // Offset text perpendicular to the peninsula where stations are close together.
   label: for(const rise of [0,16,28,41]){
    for(const dir of [pref,-pref]){
     const reach=rise?rise*.56+7:(chosen?16:10);
     const dx=dir*(reach+w/2),center=x+dx,dy=-dir*rise,row=y+dy;
     if(center<w/2+3||center>width-w/2-3||row<edge+h/2||row>height-edge-h/2||
        center+w/2>width-57&&row>height-210||blocked(center,row,w,h,1.5))continue;
     t.textContent=name;t.style.fontSize=font+'px';t.style.left='calc(50% + '+dx+'px)';t.style.top='calc(50% + '+dy+'px)';t.hidden=false;
     if(rise){
      const leader=p.el.lastChild;
      leader.style.width=(Math.hypot(reach,dy)+4)+'px';
      leader.style.transform='rotate('+Math.atan2(dy,dir*reach)+'rad)';
      leader.hidden=false;
     }
     boxes.push([center,row,w,h]);break label;
    }
   }
  }
 }
 function item(p){
  return '<button class="row trainRow" data-area="'+ref(p)+'" '+(station===p?'aria-current="true"':'')+'>'+
   '<span class="stopNum">'+String(p.i+1).padStart(2,'0')+'</span><span class="copy"><strong>'+p.name+'</strong>'+
   (p.service?'<small>'+p.service+'</small>':'')+'</span><span class="fare">Z'+p.zone+'</span>'+icon('next')+'</button>'
 }
 function search(has){
  const results=stops.filter(p=>has('Caltrain',p.name)||has(p.slug)||has('火车站')||has('铁路'));
  return results.length?groupTitle('Caltrain · '+results.length)+results.map(item).join(''):''
 }
 function panel(){
  const p=station,info=$('detail');
  let s='<div class="backline"><button data-act="back">'+icon('back')+(p?'查看全线':'返回中心区')+'</button><button data-act="share">'+icon('link')+'分享</button></div>';
  s+='<div class="trainCard"><div class="trainTag">'+icon('train')+'Caltrain <span>'+(p?'第 '+(p.i+1)+' 站 · 票区 '+p.zone:'31 站 · 6 个票区')+'</span></div>';
  if(p){
   s+='<h2>'+p.name+'</h2>'+(p.service?'<p>'+p.service+'停靠</p>':'')+
     '<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query='+p.lat+','+p.lon+'">现实站址 ↗ <span>'+p.lat.toFixed(5)+'° N · '+(-p.lon).toFixed(5)+'° W</span></a>'+
     '<div class="trainStep">'+(p.i?'<button data-area="'+ref(stops[p.i-1])+'">← 上一站</button>':'')+
     '<button data-view="caltrain">全线</button>'+(p.i<stops.length-1?'<button data-area="'+ref(stops[p.i+1])+'">下一站 →</button>':'')+'</div>';
  }else{
   s+='<h2>San Francisco <span>→</span> Gilroy</h2><p>沿海湾西岸南下，经过 Palo Alto 和 San Jose Diridon。点车站查看现实位置。</p>'+
      '<a target="_blank" rel="noopener noreferrer" href="https://www.caltrain.com/stations-zones">Caltrain 官方站点 ↗</a>';
  }
  s+='</div>';
  if(p){
   s+=groupTitle('相邻车站')+stops.slice(Math.max(0,p.i-1),p.i+2).map(item).join('');
   s+='<div class="links"><button data-view="core">对照中心区</button></div>';
  }else{
   s+=groupTitle('由北向南')+'<div class="trainList">'+stops.map(item).join('')+'</div>';
  }
  info.innerHTML=s+'<p class="desc trainNote">金色线按历史 GTFS 轨迹适配游戏底图。站址链接使用现实经纬度，实际班次请查官网。</p>';
  info.scrollTop=0;
 }
 return {read,layer,frame,markers,paint,search,panel,get station(){return station}};
}
