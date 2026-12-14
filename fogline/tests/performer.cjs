// Exercise the shipping movement solver. A test-only ledge covers the higher
// profile even on maps where all accessible drops are below one metre.
module.exports=async({ev})=>{
 console.log(await ev(()=>{
  const ok=(test,name)=>{if(!test)throw new Error(name)};
  const finite=(a,label)=>ok(a.every(Number.isFinite),label);
  deploy(false,true);
  const r=raid,v=r.p,step=(n=1)=>{while(n--)drive(1/60)};
  const skin=()=>{
   const {faces,pose}=Ridge.frame(v);
   for(const f of faces)for(const q of f.v)finite(q,f.id);
   for(const leg of pose.legs){
    finite(leg.ankle,'ankle');
    ok(Math.abs(Math.hypot(...leg.knee.map((n,j)=>n-leg.h[j]))-.448)<.001,'thigh length')
   }
   return {pose,count:faces.length,silver:faces.some(f=>f.silver)}
  };
  r.bots.forEach(b=>b.dead=true);
  step(3);
  const base=skin();ok(base.silver&&base.count>2000,'workbench character');
  for(const style of [{headStyle:'original'},{animeHeads:false},{commsOn:false,skirtOn:false},{}]){
   Ridge.dress(style);const q=skin();
   ok(q.silver===(style.headStyle!=='original'&&style.animeHeads!==false),'host appearance')
  }
  keys.add('KeyW');step(29);
  ok(Ridge.motion.stride>.96&&Object.keys(Ridge.course.contacts).length>0,'walking');
  const phase=Ridge.phase;
  keys.clear();step(60);
  const stopped=Ridge.phase;step(15);
  ok(stopped!==phase&&Math.abs(stopped-Ridge.phase)<.00001,'stance after braking');
  let pivot=0;
  keys.add('ArrowRight');
  for(let i=0;i<140;i++){step();pivot=Math.max(pivot,Ridge.course.turn?.lift||0);if(i%27===0)skin()}
  keys.clear();ok(pivot>.007&&Ridge.yaw>Math.PI,'shortest arc through north');
  v.yaw=0;step(65);
  const x=v.x,z=v.z;
  keys.add('AltLeft');keys.add('KeyA');step(45);
  const width=Math.abs(Ridge.step.shift);
  ok(width>.10&&Math.hypot(v.x-x,v.z-z)<.005,'step anchored');
  stance('crouch');step(20);ok(Math.abs(Ridge.step.shift)>width*.67,'step while crouching');skin();
  keys.clear();step(63);stance('crouch');step(45);
  ok(Math.abs(Ridge.step.shift)<.001,'step return');
  jump();step(18);
  const jumpPose=skin().pose;
  ok(v.air>.52&&Math.max(...jumpPose.legs.map(l=>l.ankle[1]))>.15,'jump flex');
  step(47);ok(!v.air&&!v.vy,'jump landing');
  const heights=[];
  const cross=(w,high)=>{
   v.x=w.x;v.z=w.z1+1;v.vx=v.vz=v.yaw=0;step(30);
   jump();
   ok(v.traverse&&v.traverse.high===high,'traversal start '+w.tag);
   const t=v.traverse;
   let maxHeight=0,last=Ridge.rig().hip[1],son=0;
   while(v.traverse&&son<190){
    step();son++;
    const pose=son%13?Ridge.rig():skin().pose,hip=pose.hip[1]+(v.traverse?.onLip?0:v.air);
    ok(Number.isFinite(hip)&&Math.abs(last-hip)<.16,'pose continuity '+son+' '+last+' '+hip);
    last=hip;maxHeight=Math.max(maxHeight,hip)
   }
   heights.push(+maxHeight.toFixed(3));
   ok(!v.traverse&&!v.air&&!solid(v.x,v.z)&&v.z<w.z0,'clear far side');
   ok(!Ridge.course.trav&&!Lab.K.left,'ground release');
   ok(maxHeight>(high?w.h+.83:1.14),'obstacle clearance');
   ok(Math.abs(t.z+t.dz-v.z)<.001,'validated landing');
   step(8)
  };
  cross(r.loot[0].wall,false);
  const high=collider(0,68.5,2.6,.92,1.36,0,'crate');
  cross(high,true);
  v.z=high.z1+.34;v.x=0;v.yaw=0;
  keys.add('KeyW');step(50);const stoppedAt=Ridge.phase;step(20);
  ok(stoppedAt===Ridge.phase&&Ridge.motion.stride<.001,'no wall skating');
  skin();keys.clear();walls.pop();
  return {source:Ridge.version,faces:base.count,pivot,width,heights,ok:true}
 }))
}
