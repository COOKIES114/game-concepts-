// The relay cabinets and landing aprons belong to the cached district.
// A raid owns all the timers, cargo and the choice of a live cabinet.
const echoSites={
 ridge:{pad:[-50,17],nodes:[
  [23,35,'最后一班','检票员把小站的钟拨慢了九分钟。等他终于关灯时，最后一名乘客也上了车。',[294,370,440,554,494,370]],
  [-45,-10,'林下回波','风吹过电线，雪面在振动。记录员对着空车厢说，桥那头的灯还亮着。',[370,330,247,294,370,440]],
  [42,-28,'零号月台','调度器每天给一条已拆除的支线留出空窗。空白的时刻表上，只写着返乡。',[494,440,370,330,294,220]]
 ]},
 bay:{pad:[40,-3],nodes:[
  [-43,27,'低潮来信','海水退下去，防波墙上露出一行被贝壳包住的小字。她已经把备用船的钥匙寄回来了。',[262,392,330,294,392,523]],
  [17,-27,'汽笛以后','那一夜没有雾。守塔人拉响汽笛，给最后一条没有灯的渡船指路。',[196,262,392,349,330,262]],
  [-45,-9,'浮标十二','港图上的蓝点每晚都向岸边偏移。维修日志翻到最后，夹着一朵用航图折的纸花。',[330,294,392,440,392,262]]
 ]},
 polar:{pad:[-36,-27],nodes:[
  [-16,26,'第一道绿光','天线还没转向北边，天幕就亮了。值夜的人忘了按下录音键，匣子里只剩半句惊呼。',[330,494,659,740,659,494]],
  [38,15,'静默频带','把每夜的底噪叠在一起，能听见山下广播站报时。那里已经断电整整三年。',[247,330,392,494,392,330]],
  [18,-30,'向晨线','最后一条记录上没有数据。观测员在图表背面画了三个人，沿着亮起来的雪坡往家走。',[494,587,740,659,494,392]]
 ]}
};
const uplinkTime=12,arrivalDelay=14,landingWindow=38;
const foundEcho=(id=districtId)=>Math.min(3,profile.library?.[id]||0);
const totalEcho=()=>Object.keys(echoSites).reduce((n,id)=>n+foundEcho(id),0);
function echoMusic(id,index,short=false){
 const notes=echoSites[id].nodes[index][4];
 if(!short)listen();
 notes.slice(0,short?3:6).forEach((f,i)=>{
  const d=i*.173+Math.floor(i/3)*.21;
  note(f,f,.58,.113,'sine',d);
  note(f*2,f*1.998,.39,.032,'triangle',d+.045);
  note(f,f,.42,.037,'sine',d+.263,i%2?.35:-.35)
 })
}
function recoveryAircraft(){
 const g=group(world),outer=0xd4e0dc,frame=0x26343c,strut=0x536a73,orange=0xeb622b,window=0x163544;
 const b=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>block(g,c,x,y,z,w,h,d,rx,ry,rz);
 const rotors=[],doors=[];
 const body=new T.IcosahedronGeometry(1,1);
 mesh(g,body,outer,0,.35,.17,1.53,1.22,2.68);
 mesh(g,body,window,0,.68,1.45,1.29,.86,1.72);
 b(frame,0,-.49,.24,1.87,.49,3.74);
 b(orange,0,.26,-3.04,.73,.8,3.41,.26);
 b(frame,0,1.41,-4.43,.34,2.09,.93,-.46);
 b(orange,0,2.3,-4.74,2.86,.15,.72);
 b(outer,0,1.12,-.52,6.57,.32,1.68);
 b(frame,0,1.17,-.62,4.83,.48,1.27);
 b(frame,0,1.09,2.39,.087,.15,1.58,.57);
 for(const s of [-1,1]){
  b(orange,s*1.19,.31,-.28,.53,1.34,2.34);
  b(frame,s*1.46,.19,-.38,.12,1.46,1.51);
  const door=group(g,s*1.54,.17,-.38);
  block(door,outer,0,0,0,.108,1.53,1.47);
  block(door,window,s*.072,.31,0,.06,.62,1.03);
  block(door,orange,s*.078,-.37,0,.076,.26,1.47);
  block(door,frame,s*.1,-.12,.52,.1,.21,.1);
  doors.push(door);
  for(const z of [-1.41,1.41])b(strut,s*.89,-.84,z,.12,.92,.18,0,0,s*.53);
  b(frame,s*1.09,-1.23,0,.19,.18,4.1);
  b(frame,s*1.09,-1.11,2.29,.19,.18,.6,-.44);
  b(glow(s>0?0x69ffc0:0xff685b),s*1.13,.43,2.09,.25,.2,.3);
  const engine=group(g,s*3.33,1.28,-.51);
  mesh(engine,cylinder(12,.88),orange,0,0,0,.61,1.35,.61);
  mesh(engine,cylinder(12),frame,0,.56,0,.63,.22,.63);
  mesh(engine,cylinder(12),strut,0,.79,0,.199,.48,.199);
  const hub=group(engine,0,1,0);rotors.push(hub);
  mesh(hub,cylinder(12,.36),outer,0,.056,0,.34,.24,.34);
  const disc=new T.MeshBasicMaterial({color:0xa8c6c6,transparent:true,depthWrite:false,opacity:.125,side:T.DoubleSide});
  mesh(hub,new T.RingGeometry(.29,2.32,32),disc,0,.026,0,1,1,1,-PI/2);
  for(let i=0;i<3;i++){
   const blade=group(hub);blade.rotation.y=TAU*i/3;
   block(blade,frame,1.21,0,0,2.22,.062,.23,-.185);
   block(blade,outer,2.21,0,0,.18,.071,.234,-.185)
  }
 }
 const lamp=b(glow(0xffeabf),0,-.69,1.73,.64,.24,.41);
 const beam=new T.MeshBasicMaterial({color:0xa9ffe1,opacity:.078,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const cone=mesh(g,cylinder(24,.07),beam,0,-2.1,1.73,1.69,3.1,1.69);
 const shadow=mesh(world,new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x111a23,transparent:true,opacity:.33,depthWrite:false}),0,.096,0,3.32,3.96,1,-PI/2);
 g.visible=shadow.visible=false;
 return {g,rotors,doors,shadow,lamp,cone}
}
function buildRecovery(){
 const {pad:[x,z],nodes}=echoSites[districtId],edge=0x95aeb4,stripe=0xe6e2c6,dark=0x2a3e48;
 const paint=new T.MeshBasicMaterial({color:0xe9964f,side:T.DoubleSide});
 const ring=mesh(world,new T.RingGeometry(3.03,3.16,72),paint,x,.079,z,1,1,1,-PI/2);
 const lamp=block(world,paint,x,.14,z+4.4,.98,.19,.16);
 pole(x,.027,z,5.12,.047,dark,24,1,iron);
 for(let i=0;i<20;i++){
  const a=i/20*TAU,s=Math.sin(a),c=Math.cos(a);
  box(x+s*4.69,.057,z+c*4.69,1.18,.009,.13,i%5===0?0xff984d:edge,plain,false,0,a);
  if(i%2===1)block(world,paint,x+s*4.9,.115,z+c*4.9,.23,.143,.23)
 }
 for(let s of [-1,1])box(x+s*.91,.06,z,.42,.011,3.33,stripe);
 box(x,.061,z,1.6,.011,.38,stripe);
 const pad={id:'sky',n:'空运坪',x,z,dir:0,ring,lamp};exits.push(pad);
 const cabinets=nodes.map(([x,z],i)=>{
  const wall=collider(x,z,1.34,.86,1.71,0,'terminal');
  box(x,.087,z,1.86,.162,1.35,dark,iron);
  box(x,.91,z,1.32,1.61,.79,0xb76c3c,iron);
  box(x,1.72,z,1.42,.15,.94,edge,iron);
  for(const s of [-1,1]){
   box(x+s*.604,.89,z,.11,1.59,.88,dark);
   box(x,1.18,z+s*.407,1.08,.67,.055,dark);
   box(x,.445,z+s*.405,.95,.38,.061,dark);
   for(let j=-2;j<=2;j++)box(x,.44+j*.056,z+s*.442,.77,.024,.024,edge);
   for(let j=-5;j<=5;j++)box(x+j*.081,1.17,z+s*.447,.034,.09+.33*(.5+.5*Math.sin(i+1.78*j)),.028,0x92dfdf)
  }
  pole(x-.47,2.14,z+.19,.034,1.02,dark);
  const light=block(world,glow(0x32494d),x,1.87,z,1.36,.14,.9);
  const signal=group(world,x,2.43,z);
  mesh(signal,new T.OctahedronGeometry(.335),glow(0x92f5ff),0,0,0,1,1.46,1);
  mesh(signal,new T.TorusGeometry(.59,.034,6,28),glow(0x66dbe7),0,.01,0,1,1,1,PI/2);
  signal.visible=false;
  return {x,z,wall,signal,light}
 });
 siteArt.recovery={pad,cabinets,craft:recoveryAircraft()};
 flush()
}
function initExpedition(r){
 const index=(profile.library?.[districtId]||0)%3,site=siteArt.recovery.cabinets[index];
 const title=echoSites[districtId].nodes[index][2];
 const node={...site,id:'recorder',kind:'archive',n:'回声舱 · '+title,opened:false,bag:{tape:1,chip:1}};
 r.echo={index,title,node,phase:'idle',progress:0,due:null};
 if(profile.trackEcho)r.tag=node
}
function flightStage(r){
 const e=r?.echo;
 if(e?.due==null)return 'idle';
 const at=r.time-e.due;
 return at<0?'coming':at<landingWindow?'boarding':'gone'
}
function flightText(r){
 const e=r?.echo;
 switch(flightStage(r)){
  case 'coming':return fmt(e.due-r.time)+' 后抵达 · 留在圈内可登机';
  case 'boarding':return '空运窗口 '+fmt(e.due+landingWindow-r.time)+' · 圈内停留 3 秒';
  case 'gone':return '航班已离开 · 任意常规出口可交付';
  default:return r?.bag.tape?'到坪内呼叫接驳机 · 14 秒后抵达':'携带回声匣可呼叫接驳机'
 }
}
function echoText(r){
 const e=r.echo;
 switch(e.phase){
  case 'idle':return '到回声舱启动解码 · 在 14 m 内守候 12 秒';
  case 'busy':return (dist(r.p,e.node)>14?'离舱太远 · 进度暂停 ':'正在解码 ')+Math.floor(e.progress/uplinkTime*100)+'%';
  case 'ready':return '解码完成 · 返回舱旁收取回声匣';
  default:return flightStage(r)==='idle'?'已携带 · 从任意出口交付，也可呼叫空运':flightText(r)
 }
}
function echoPrompt(r){
 const e=r.echo,action=isTouch?'搜':'F';
 if(r.locked==='sky')return r.bag.tape&&e.due===null?' <kbd>'+action+'</kbd> 呼叫接驳机 · 空运额外 +900 CR':flightText(r);
 if(r.interact===e.node){
  if(e.phase==='busy')return echoText(r)+gauge(e.progress/uplinkTime);
  if(e.phase!=='carried')return '<kbd>'+action+'</kbd> '+(e.phase==='idle'?'启动解码':'取回档案')+' · '+e.title
 }
 return ''
}
function useEcho(r,o){
 const e=r.echo;
 if(o.id==='sky'){
  if(e.due===null&&r.bag.tape){
   e.due=r.time+arrivalDelay;r.tag=o;r.pathAge=0;
   alertNoise(53);say('接驳机已响应 · 14 秒后到达，停留 38 秒',5);sound('scan')
  }
  return true
 }
 if(o!==e.node)return false;
 if(e.phase==='busy'){say(echoText(r));return true}
 if(e.phase==='ready'||e.phase==='carried'){
  o.opened=true;sound('pickup');openOverlay('bag',o);return true
 }
 return false
}
function startDecode(r){
 const e=r.echo;
 if(e.phase!=='idle')return;
 e.phase='busy';r.tag=e.node;r.pathAge=0;
 alertNoise(49);sound('scan');say('信标已发出 · 在 14 m 内守候 12 秒',4)
}
function getArchive(r){
 r.echo.phase='carried';r.tag=siteArt.recovery.pad;r.pathAge=0;
 say('回声匣已入包 · 任意出口可交付，已标记空运坪',6)
}
function advanceExpedition(r,dt){
 const e=r.echo;
 if(e.phase==='busy'&&dist(r.p,e.node)<=14){
  const before=e.progress;
  e.progress=Math.min(uplinkTime,e.progress+dt);
  if(before<6&&e.progress>=6){alertNoise(41);sound('scan')}
  if(e.progress>=uplinkTime){
   e.phase='ready';echoMusic(districtId,e.index,true);say('已解码 · 返回回声舱收取档案',5)
  }
 }
 if(e.due===null)return;
 const stage=flightStage(r),pad=siteArt.recovery.pad;
 if(stage==='boarding'&&!e.arrived){e.arrived=true;sound('lock');say('空运到达 · 进入绿圈 3 秒',5)}
 if(stage==='gone'&&!e.departed){
  e.departed=true;if(r.tag===pad){r.tag=null;r.pathAge=0}
  if(r.exit===pad){Lab.leave(0);r.exit=null}
  say('接驳机已离开 · 可从其余出口带回档案',5)
 }
 if(stage!=='gone'&&(!e.nextSound||e.nextSound<r.time)){
  const d=dist(r.p,pad),vol=.116*clamp(1-d/64)*clamp(1-(e.due-r.time)/17);
  if(vol>.002){note(95,79,.49,vol,'triangle');note(390,230,.28,vol*.32,'noise')}
  e.nextSound=r.time+.21
 }
}
function deliverArchive(r){
 if(!r.bag.tape||r.echo.phase!=='carried')return 0;
 const p=profile,log=p.library??={ridge:0,bay:0,polar:0,flights:0};
 const viaAir=r.exit?.id==='sky';
 r.discovery=log[r.district]<3;
 log[r.district]++;
 if(viaAir)log.flights++;
 return (r.discovery?1200:450)+(viaAir?900:0)
}
function animateRecovery(t){
 const a=siteArt.recovery,r=raid,e=r?.echo;
 for(let [i,q] of a.cabinets.entries()){
  const active=e&&e.index===i&&e.phase!=='carried';
  q.signal.visible=!!active;
  q.light.material=glow(active?e.phase==='ready'?0x76ffae:e.phase==='busy'?0xffb06a:0x74e8f4:0x485258);
  if(active){
   q.signal.position.y=2.62+.12*Math.sin(2.6*t);
   q.signal.rotation.y=t*(e.phase==='busy'?3:1.2)
  }
 }
 const {g,shadow,rotors,doors,cone}=a.craft;
 const dt=e?.due!=null?r.time-e.due:-Infinity;
 g.visible=shadow.visible=dt>=-arrivalDelay&&dt<landingWindow+10;
 if(!g.visible)return;
 const out=dt>landingWindow,travel=clamp(out?(dt-landingWindow)/10:-dt/arrivalDelay);
 const soft=travel*travel*(3-2*travel),height=4.16+30*soft+.09*Math.sin(t*3.1);
 const s=out?1:-1;
 g.position.set(a.pad.x+s*soft*36,height,a.pad.z-soft*62);g.rotation.set(.14*s*travel,.57,.07*s*travel);
 for(let j=0;j<2;j++){
  rotors[j].rotation.y=(1-j*2)*t*31;
  doors[j].position.z=-.38-1.37*clamp(Math.min(dt+1,landingWindow-dt))
 }
 shadow.position.set(g.position.x,.096,g.position.z);
 shadow.material.opacity=.38*(1-soft);cone.visible=travel<.095
}
function echoCard(r){
 const e=r?.echo,idx=e?.index??(profile.library?.[districtId]||0)%3;
 const title=echoSites[districtId].nodes[idx][2];
 const target=e?.phase==='carried'?siteArt.recovery.pad:e?.node;
 return '<article class="echoCard">'+head('◆ 回声档案 · '+title,foundEcho()+' / 3')+
  '<p>'+(r?echoText(r):'追踪蓝色回声舱，完成解码并带回档案。空运交付可获额外报酬。')+'</p>'+
  (r&&flightStage(r)!=='gone'?btn('target:'+target.id,'追踪 '+(target.id==='sky'?'空运坪':'回声舱')+'　'+Math.round(dist(r.p,target))+' m　›','trace'):'')+'</article>'
}
function archiveResult(r){
 if(!r.bag.tape)return '';
 return line('回声档案 · '+r.echo.title,r.practice?'练习不写入档案库':!r.win?'撤离失败 · 未交付':(r.discovery?'新收录':'再次回收')+(r.exit?.id==='sky'?' · 空运加成 +900':''),r.archiveReward?badge('+'+money(r.archiveReward)+' CR','gold'):'')
}
