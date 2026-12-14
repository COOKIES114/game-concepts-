// Field animation continuity and input conflicts, with isolated practice data.
module.exports=async({ev})=>{
 console.log(await ev(()=>{
  const check=(v,label)=>{if(!v)throw Error(label)};
  const names=[];
  deploy(false,true);
  const r=raid,v=r.p,k=Lab.K;
  for(const b of r.bots)b.stun=400;
  function tick(n){for(let i=0;i<n;i++)simulation(1/60)}
  function sample(label,held){
   const {faces,mount,pose}=Ridge.frame(v);
   check(faces.length>1000&&faces.some(f=>f.silver),'character vanished '+label);
   for(const f of faces)for(const pt of f.v)check(pt.every(Number.isFinite),'invalid '+label+'/'+f.id);
   if(held)check(mount&&mount.hand.every(Number.isFinite),'lost device '+label);
   for(const a of pose.arms)check(a.hand.every(Number.isFinite),'lost wrist '+label);
   const peak=Math.max(...pose.legs.map(l=>l.ankle[1]));
   check(Number.isFinite(peak)&&peak<2.5,'unstable foot '+label);names.push(label);return mount
  }
  const swap=()=>{keys.add('AltLeft');control('KeyH');keys.delete('AltLeft')};
  tick(8);sample('rest',true);
  const z=v.z;
  fire(true);reload(false);
  check(r.reload&&k.clip==='reload','load');
  swap();const active=k.left;
  for(const [pct,name] of [[.16,'raise'],[.33,'exchange'],[.22,'close']]){
   tick(Math.ceil(active*60*pct));sample(name,true);
   check(k.leftHand&&k.handProgress===0,'early hand switch');
   check(v.z===z&&v.vx===0&&v.vz===0,'glide')
  }
  while(r.reload)tick(1);
  tick(11);check(k.handProgress>0&&k.handProgress<1,'hand interpolation');sample('transfer',true);
  tick(16);check(k.handProgress===1,'left');sample('left',true);
  swap();tick(24);
  fire(true);reload(false);reload(true);tick(21);
  check(k.clip==='quick reload','quick');sample('quick',true);
  tick(46);changeSlot('side');tick(15);sample('equip',true);tick(15);
  control('KeyT');tick(34);sample('inspect',true);tick(55);
  pulse();tick(14);sample('pulse',false);tick(51);
  shove();tick(15);sample('push',false);tick(54);
  const yaw=v.yaw,shots=r.shots;
  pointer.free=true;turnCamera(280,66);
  tick(24);fire(true);check(r.shots===shots&&Math.abs(v.yaw-yaw)<.0001,'free look triggered action');
  pointer.aim=true;tick(22);const one=sample('one',true);
  check(k.oneBlend>.95&&Lab.ads===0&&k.camX>.3,'one hand gesture');
  fire(true);check(r.shots===shots+1,'gesture blocked');
  // The workbench's positive lateral axis points to the character's left.
  const handYaw=Math.atan2(-one.axis[0],one.axis[2]),handPitch=Math.asin(one.axis[1]);
  check(Math.abs(handYaw-v.freeX)<.02&&Math.abs(handPitch-v.pitch-v.freeY)<.02&&
   Math.abs(v.yaw-yaw)<.0001,'camera and arm disconnected '+[handYaw,v.freeX,handPitch,v.pitch,v.freeY]);
  pointer.aim=pointer.free=false;tick(36);
  keys.add('KeyW');keys.add('Sprint');tick(14);check(v.sprinting,'sprint state');
  control('ShiftLeft');keys.clear();tick(8);sample('slide',true);
  check(v.slide>0&&k.clip==='slide'&&k.stance==='crouch','slide not held');
  pointer.free=pointer.aim=true;tick(12);
  check(canAct(true)&&!canAct(),'sliding gesture must not unlock other activities');
  pointer.free=pointer.aim=false;tick(48);stance('crouch');tick(50);
  const wall=collider(7,70,2,.96,1.34,0,'crate');
  v.x=7;v.z=wall.z1+.93;v.yaw=v.vx=v.vz=0;tick(6);
  jump();check(v.traverse?.support===1,'climb support');
  pointer.free=pointer.aim=true;turnCamera(120,21);tick(33);
  check(k.oneBlend>.9&&canAct(true)&&!canAct(),'support gesture');
  sample('climb',true);pointer.free=pointer.aim=false;
  tick(128);check(!v.traverse&&!solid(v.x,v.z),'landing');
  sample('land',true);walls.pop();
  check(!profile.pending&&profile.stats.raids===0,'practice persisted');
  return {actions:names.length,names,passed:true}
 }))
}
