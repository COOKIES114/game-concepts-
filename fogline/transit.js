
// Two optional local dispatches make one scheduled service. The train and ferry
// stay outside the pedestrian boundary. The platform is the extraction trigger.
const timetable={travel:24,dwell:60,boarding:4};
function transitVehicle(boat){
 const root=group(world);root.visible=false;
 const slab=(...v)=>block(root,...v);
 if(boat){
  const outline=new T.Shape();
  outline.moveTo(-9,-2.6);outline.lineTo(6,-2.6);outline.quadraticCurveTo(11,-2.1,13,0);
  outline.quadraticCurveTo(11,2.1,6,2.6);outline.lineTo(-9,2.6);outline.closePath();
  const hull=new T.ExtrudeGeometry(outline,{depth:2.25,bevelEnabled:true,bevelSegments:2,bevelSize:.19,bevelThickness:.21});
  mesh(root,hull,0x286074,0,-1.78,0,1,1,1,-Math.PI/2);
  slab(cream,-1,.64,0,16,.21,5.1);
  slab(0xe6dfca,-1.2,1.82,0,11.4,2.17,3.87);
  slab(0x243a48,-1.2,2.96,0,12.27,.24,4.43);
  slab(0xeee3cd,1.59,3.74,0,4.11,1.49,3.92);
  slab(rust,1.55,4.62,0,4.61,.27,4.35);
  slab(dark,-3,4,0,.17,3.31,.19);slab(cream,-3,5.24,0,1.6,.16,.18);
  for(let s of [-1,1]){
   for(let j=0;j<8;j++)slab(0x29404b,-5.9+j*1.33,2.12,s*1.94,1.1,.96,.06);
   slab(0x253744,1.5,3.93,s*1.99,3.74,.82,.1);
   slab(0xffa138,-1.26,1.18,s*1.99,11.3,.28,.1);
   // Interrupt the rails at the gangway, on the pier-facing side only.
   const rails=s===1?[[-8.65,-1.18],[1.18,6.68]]:[[-8.65,6.68]];
   for(const [a,b] of rails){
    slab(0xd8ddd4,(a+b)*.5,1.63,s*2.4,b-a,.065,.07);
    const count=Math.ceil((b-a)/1.42);
    for(let k=0;k<=count;k++)slab(cream,a+(b-a)*k/count,1.16,s*2.4,.07,.94,.07)
   }
  }
  slab(0x203744,3.69,3.92,0,.05,.8,3.4)
 }else{
  for(let x of [-17.8,0,17.8]){
   slab(0x1a252a,x,.85,0,16.8,.86,3.06);
   slab(0xebe0c7,x,2.72,0,17.31,2.87,3.47);
   slab(0x384a50,x,4.25,0,17,.42,3.47);
   slab(0xbc5631,x,1.65,0,17.37,.83,3.55);
   slab(0x30454e,x,3.27,0,17.38,1.33,3.5);
   for(let u of [-1,1]){
    for(let i=-7;i<8;i+=2)slab(0x131f24,x+i,3.3,u*1.76,1.6,1.05,.06);
    for(let d of [-1,1]){
     slab(0x2b434b,x+d*5.88,2.61,u*1.82,1.93,2.69,.09);
     slab(0x81e8cb,x+d*5.88,3.99,u*1.83,2,.13,.1);
     for(let j of [-1,1]){
      slab(0xa7c6be,x+d*5.88+j*.42,3.1,u*1.89,.69,1.18,.07);
      mesh(root,cylinder(12),0x131b1e,x+d*5.86+j*.91,.58,u*1.31,.49,.34,.49,Math.PI/2)
     }
    }
   }
   slab(dark,x,4.58,0,7.72,.55,2.6)
  }
  slab(0x303a3c,0,2.17,0,43,1.8,2.44);
  for(let s of [-1,1])slab(material(0xffe9ac,false),26.55,2.14,s*1.2,.1,.37,.55)
 }
 // Sliding doors and a telescoping ramp face the extraction circle.
 const side=boat?1:-1,face=boat?2.03:-1.81,deck=boat?.73:1.03;
 slab(0x14232a,0,deck+1.01,face,2.066,2.04,.09);
 slab(material(0xffd89d,false),0,deck+1.91,face+side*.06,1.9,.071,.05);
 siteArt.doors=[];
 for(const s of [-1,1]){
  slab(0xedbe64,s*.85,deck+.97,face+side*.059,.052,1.68,.05);
  const leaf=group(root,s*.515,deck,face+side*.14);
  block(leaf,boat?0x3c7887:0x9a432c,0,.997,0,1.01,2.02,.092);
  block(leaf,0x223640,0,1.27,side*.056,.67,.96,.041);
  block(leaf,0x91c6c4,0,1.3,side*.08,.54,.83,.027);
  block(leaf,cream,-s*.42,1.02,side*.081,.05,1.94,.05);
  siteArt.doors.push(leaf)
 }
 siteArt.doorStatus=slab(material(0xe8a95a,false),0,deck+2.12,face+side*.16,2.2,.09,.122);
 const ramp=siteArt.ramp=group(root,0,deck-.045,face+side*.025);
 const run=boat?1.72:2.97,len=Math.hypot(deck-.15,run);
 ramp.rotation.x=side*Math.atan2(deck-.15,run);
 block(ramp,0x536367,0,0,side*len/2,1.98,.104,len);
 for(let s of [-1,1])block(ramp,0xffc256,s*.89,.06,side*len/2,.1,.029,len);
 for(let j=0;j<8;j++)block(ramp,0xb4c0b7,0,.06,side*len*(j+.4)/8,1.62,.02,.055);
 return root
}
function buildTransit(){
 const d=district(),[x,z,dir]=d.platform;
 const south=coastal()?-1:1;
 depotExit('service',x,z,d.sign,dir);
 const dock=exits.at(-1);
 dock.ring.material.color.set(0xe9a559);dock.lamp.material=dock.ring.material;
 d.stops.forEach(([a,b,n],i)=>{
  const code=i?'B':'A';
  box(a,.85,b,1.8,1.7,1.14,0x253740,iron,true);
  box(a,1.79,b,2.17,.16,1.48,d.theme);
  for(let side of [-1,1]){
   box(a,1.16,b+.58*side,1.49,.7,.07,0x14212a);
   for(let j=0;j<3;j++)box(a-.28,1+j*.16,b+.62*side,.73-j*.1,.052,.04,0x8bdbc8,unlit);
   sign(code+'    '+n,a,2.69,b+.085*side,3.07,.9,side===1?0:PI,'#1a3f4b','#e2f5e8','D I S P A T C H   /   '+code)
  }
  for(let j of [-.82,.82])pole(a+j,2.52,b,.049,1.65,dark);
  const lamp=block(world,material(0x88fbd9,false),a,3.24,b,1.8,.13,.25);
  siteArt.lamps.push(lamp);
  devices.push({id:'desk'+i,station:i,x:a,z:b,n,code,wall:walls.at(-1)})
 });
 for(const s of [-1,1]){
  box(x+s*4.7,2.54,z+s*.03, .28,5,.29,0x37494b,plain,true);
  box(x+s*4.7,5.06,z, .22,.24,7.2,dark);
  rod([x+s*4.7,3.55,z],[x+s*4.7,4.99,z+south*2.63],.084,dark)
 }
 box(x,5.27,z,10.3,.22,7.5,0x3b5459,iron);
 for(let j=-2;j<=2;j++)box(x+j*1.68,5.08,z,.11,.14,6,cream);
 for(let y of [-1,1])box(x,5.01,z+y*2,7,.09,.18,0xffebcf,unlit);
 if(!coastal()){
  box(0,-.095,85.34,234,.19,8,0x4b514b,rough);
  for(let j=-114;j<116;j+=1.1)box(j,.03,85.34,.26,.14,3.07,0x45372c,bark);
  for(let s of [-1,1])box(0,.18,85.34+s*1.24,234,.17,.1,0x63605a);
  for(let j=-95;j<96;j+=18)post(j,89)
 }
 // Leave an unobstructed, level boarding apron across both districts.
 box(x,.022,z+south*.35,11.65,.036,9.21,coastal()?0x4c686d:0x9d9c8d,floor);
 for(let s of [-1,1]){
  box(x+s*4.02,.048,z+south*.16,.124,.012,9.2,cream);
  box(x+s*3.29,.048,z+south*4.26,4.06,.017,.41,dark);
  for(let j=0;j<7;j++)box(x+s*(1.55+j*.58),.061,z+south*4.26,.25,.013,.44,yellow,plain,false,0,.4);
  for(let j=-3;j<4;j++)box(x+s*5.36,.049,z+j*1.3,.92,.011,.027,0x3b4545)
 }
 for(let j=-5;j<=5;j++)box(x+j*.42,.047,z-south*3.86,.22,.012,.56,cream);
 siteArt.vehicle=transitVehicle(coastal());
 flush()
}
function serviceAt(r){
 if(!r||r.dispatch?.step!==2)return 'locked';
 const elapsed=r.time-r.dispatch.due;
 if(elapsed<0)return 'coming';
 return elapsed<timetable.dwell?'boarding':'gone'
}
function exitActive(o,r){
 if(o.id==='sky')return !!r?.bag.tape&&flightStage(r)==='boarding';
 if(o.id==='west')return !!r?.signal;
 if(o.id==='service')return serviceAt(r)==='boarding';
 return true
}
const exitTime=e=>e.id==='sky'?3:e.id==='west'?4:e.id==='service'?timetable.boarding:7;
function serviceLabel(r){
 switch(serviceAt(r)){
  case 'coming':return fmt(r.dispatch.due-r.time)+' 后到站';
  case 'boarding':return '停靠中 · '+fmt(r.dispatch.due+timetable.dwell-r.time)+' 后离开';
  case 'gone':return '已离站 · 改走常规出口';
  default:return '依次登记 A、B 两站'
 }
}
function animateDistrict(t){
 animatePolar(t);animateRecovery(t);
 const a=siteArt,r=raid;
 if(a.sea){
  a.sea.uniforms.time.value=t;
  for(const [i,v] of a.rotors.entries())v.rotation.z=t*(.37+.043*i)+i;
  for(const [i,v] of a.beacons.entries())v.rotation.y=t*.52+i*2.1;
  a.outbound.position.x=75*Math.sin(t*.009);a.outbound.position.y=-.52+.21*Math.sin(t*.69);a.outbound.rotation.z=.012*Math.cos(.45*t)
 }
 const due=r?.dispatch?.due,step=r?.dispatch?.step||0;
 for(let i=0;i<2;i++)a.lamps[i].material=material(i<step?0x425555:i===step?0x74ffe0:0xb98349,false);
 const vehicle=a.vehicle;
 const dt=r&&step===2?r.time-due:Infinity;
 vehicle.visible=dt>=-timetable.travel&&dt<timetable.dwell+19;
 if(vehicle.visible){
  const offset=Math.min(0,dt)+Math.max(0,dt-timetable.dwell);
  const boat=coastal();
  vehicle.position.set(district().platform[0]+Math.sign(offset)*offset*offset*(boat?.24:.4),boat?.07*Math.sin(t*1.8):0,boat?-84.49:85.34);
  const opening=clamp(Math.min(dt,timetable.dwell-dt)*1.4);
  const slide=opening*opening*(3-2*opening);
  a.doors[0].position.x=-.515-.92*slide;a.doors[1].position.x=.515+.92*slide;
  a.doorStatus.material=material(opening>=.9?0x83fac1:0xe8a95a,false);
  a.ramp.visible=slide>0;a.ramp.scale.z=slide;
  vehicle.rotation.z=boat?.012*Math.sin(t*1.5):0
 }
}
function dispatchGoal(r){
 if(r.dispatch.step<2)return devices.find(o=>o.station===r.dispatch.step);
 if(serviceAt(r)!=='gone')return exits.find(o=>o.id==='service');
 return null
}
function stampDispatch(r,o){
 if(o.station!==r.dispatch.step)return;
 r.dispatch.step++;r.pathAge=0;
 if(r.dispatch.step===1){
  say('已登记 A · 前往 B 站确认联运',5);sound('pickup')
 }else{
  r.dispatch.due=r.time+timetable.travel;
  say(district().trip+'已出发 · 24 秒后到站，停留 60 秒',6);sound('extract')
 }
 r.tag=dispatchGoal(r)
}
function advanceDispatch(r){
 if(r.dispatch.step!==2)return;
 const d=r.dispatch,diff=d.due+timetable.dwell-r.time;
 if(!d.arrived&&r.time>=d.due){
  d.arrived=true;say(district().trip+'已到站 · 绿圈内停留 4 秒',5);
  const [x,z]=district().platform;
  sound(coastal()?'ferry':'train',1,.72*listenerPan({x,z},12))
 }
 if(diff<=10&&!d.warning){d.warning=true;say('接驳即将结束 · 保留常规出口',3);sound('time')}
 if(diff<=0&&!d.left){
  d.left=true;
  if(r.exit?.id==='service'&&Lab.ext){Lab.leave(0);r.exit=null}
  if(r.tag?.id==='service'){r.tag=null;r.pathAge=0}
  say('接驳已离站 · 另选出口仍能结算联运',5)
 }
}
function serviceBonus(r,won){
 if(!won||r.practice||r.dispatch?.step!==2)return 0;
 return r.exit?.id==='service'?2100:1200
}
