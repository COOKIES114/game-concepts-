// Shared geometry for movement, vision, interactions, map and navigation.
const keys=new Set(),pointer={fire:false,aim:false,free:false,point:false,touchX:0,touchZ:0};
function solid(x,z,r=.32,y=0,height=1.77,skip=null){
 if(Math.abs(x)>80.64-r||Math.abs(z)>80.64-r)return true;
 for(const w of walls)if(w!==skip&&w.y<y+height&&w.y+w.h>y+.035&&x>w.x0-r&&x<w.x1+r&&z>w.z0-r&&z<w.z1+r)return w;
 return null
}
function stride(o,dx,dz,r=.32,y=0,h=1.72){
 if(!solid(o.x+dx,o.z,r,y,h))o.x+=dx;
 if(!solid(o.x,o.z+dz,r,y,h))o.z+=dz
}
function ray(ox,oy,oz,dx,dy,dz,max=160,skip=null,pad=0){
 const ix=1/(dx||1e-10),iy=1/(dy||1e-10),iz=1/(dz||1e-10);
 let hit=null,limit=dy<0?Math.min(max,-oy/dy):max;
 for(let w of walls){
  if(w===skip)continue;
  let ax=(w.x0-pad-ox)*ix,bx=(w.x1+pad-ox)*ix,az=(w.z0-pad-oz)*iz,bz=(w.z1+pad-oz)*iz;
  let start=Math.max(0,Math.min(ax,bx),Math.min(az,bz)),end=Math.min(limit,Math.max(ax,bx),Math.max(az,bz));
  if(start>end)continue;
  let ay=(w.y-oy)*iy,by=(w.y+w.h-oy)*iy;
  start=Math.max(start,Math.min(ay,by));end=Math.min(end,Math.max(ay,by));
  if(start<=end){limit=start;hit=w}
 }
 return {limit,hit}
}
function clear(a,b,ah=1.4,bh=1.4,pad=0,skip=null){return ray(a.x,ah,a.z,b.x-a.x,bh-ah,b.z-a.z,1,skip,pad).limit>.995}
const DIM=161,NAV=DIM*DIM,grid=new Uint8Array(NAV),queue=new Int32Array(NAV),parents=new Int32Array(NAV);
const navID=(x,z)=>clamp(Math.round(x)+80,0,160)+clamp(Math.round(z)+80,0,160)*DIM;
const navPoint=id=>({x:id%DIM-80,z:Math.floor(id/DIM)-80});
function navSetup(){
 grid.fill(0);for(let w of walls)if(w.y<1.89&&w.y+w.h>.05){
  for(let z=Math.max(0,Math.ceil(w.z0+79.57));z<=Math.min(160,Math.floor(w.z1+80.43));z++)
   grid.fill(1,z*DIM+Math.max(0,Math.ceil(w.x0+79.57)),z*DIM+Math.min(161,Math.floor(w.x1+80.43)+1))
 }
}
function navNear(o){
 let id=navID(o.x,o.z);if(!grid[id])return id;
 for(let d=1;d<=5;d++){let best=Infinity,k=-1;for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){
 let a=navID(o.x+i,o.z+j);if(grid[a])continue;let l=dist(o,navPoint(a));if(l<best){k=a;best=l}}
 if(k>=0)return k}
 return id
}
function route(a,b){
 const start=navNear(a),goal=navNear(b);if(start===goal)return [navPoint(goal)];
 parents.fill(-1);queue[0]=start;parents[start]=start;
 let size=1,head=0;
 while(head<size&&parents[goal]===-1){
 let id=queue[head++],x=id%DIM;
 for(let v of [id-1,id+1,id-DIM,id+DIM]){
 if(v<0||v>=NAV||grid[v]||parents[v]!==-1||Math.abs(v%DIM-x)>1)continue;
 queue[size++]=v;parents[v]=id
 }}
 if(parents[goal]===-1)return [];
 let path=[];for(let v=goal;v!==start;v=parents[v])path.push(navPoint(v));
 return path.reverse()
}
function contents(o,diff,index){
 let bag={},tech=['wire','bolt','chip','bolt','chip','lens'],basic=['food','band','cell','water','wire','bolt','wire','cell','aid','splint'],rare=['medal','chip','key','lens','gold','data','echo','drift','pulse'];
 if(o.kind==='vault')return {gold:1,data:1,lens:1,echo:1};
 if(index===0)bag={wire:1,band:1,cell:1,medal:1};
 else if(o.kind==='med')for(let i=0;i<4;i++)add(bag,pick(['aid','cat','band','cat','splint','enhancer','pain','water','splash','antibiotic']));
 else for(let j=0;j<3;j++)add(bag,pick(o.kind==='tech'?tech:basic));
 if(Math.random()<.19+diff*.14+(o.kind==='tech'?.16:0))add(bag,pick(rare));
 if(index===1||index===5)add(bag,'wire',2);
 if(o.n==='通行证柜')add(bag,'key');
 if(Math.random()<.21)add(bag,'emp');
 return bag
}
const spawns=[
 [14,37],[46,5],[-28,19],[-27,-16],[27,-8],[2,-40],[57,27],[-19,48],[0,12],[59,-16],[-50,-43],[22,39],[-54,12],[-8,-31],[43,-30],[19,-54]
];
function newBot(x,z,boss,level){
 let h=boss?288+level*40:83+level*12,q=navPoint(navNear({x,z}));
 const model=automaton(q.x,q.z,boss);
 const b={...q,model,boss,home:q,seed:rnd(0,7),hp:h,max:h,dir:rnd(-PI,PI),pace:0,stun:0,alert:0,charge:0,next:rnd(.4,1.2),target:null,step:0,phase:0,observe:0,nav:0,path:[],wait:rnd(0,.65),dead:false,fall:0,flash:0};
 return b
}
function deploy(loan=false,practice=false){
 if(state!=='lobby'||raid)return;
 let kit=practice?{loan:false,cost:0,primary:'pulse',armor:Object.fromEntries(parts.filter(q=>q.on).map(q=>[q.id,q.max])),bag:{...initialPlan}}:plan(loan);
 if(!loadOK(kit)){toast(kit.cost>profile.cash?'保费不足，请取消投保':'整备超出负重或格数，请先减载',true);return}
 leavePortrait();listen();cleanupScene();navSetup();Lab.init(kit.armor,profile.level.pack,kit.primary?1:3);let level=profile.diff,slot=kit.primary||'side';
 raid={...kit,practice,third:profile.settings.follow===true,district:districtId,dispatch:{step:0,due:null},trail:[{x:0,z:70}],walked:0,field:'',safe:{},initial:{...kit.bag},diff:level,time:0,left:modes[level].time,frame:0,ended:false,signal:false,vault:false,boss:false,
  kills:0,opened:0,shots:0,hits:0,bots:[],loot:[],effects:[],bolts:[],exit:null,interact:null,use:null,selected:1,aiming:false,
  slot,mag:{[slot]:guns[slot][4],side:12},reserve:{[slot]:guns[slot][4],side:48},swap:0,inspect:0,reload:null,cool:0,burst:0,mode:slot==='pulse'||slot==='drift'?2:0,flash:0,
  p:{x:0,z:70,ex:0,ez:70,yaw:.05,pitch:-.056,eye:1.65,base:1.65,freeX:0,freeY:0,ground:0,air:0,vy:0,vx:0,vz:0,run:0,tilt:0,sway:0,kick:0,lower:1,sprinting:false,stam:100,spent:false,slide:0,dodge:0,step:0,traverse:null},
  hit:0,hitAngle:0,marker:0,danger:0,medOnce:false,aid:0,flare:0,task:tasks[profile.task],lastHint:0,bird:5,heart:0,tag:null,scan:0,modeText:0,feed:[],path:null,pathAge:0
 };
 const r=raid;
 for(let [j,o] of boxes.entries()){r.loot.push({...o,bag:contents(o,level,j),opened:false,wall:walls.find(w=>w.x===o.x&&w.z===o.z&&w.tag==='loot')})}
 for(let j=0;j<modes[level].bots;j++){let [x,z]=(polar()?polarSpawns:coastal()?portSpawns:spawns)[j];const b=newBot(x,z,j===5,level);assignRole(b,j);r.bots.push(b)}
 initExpedition(r);initTool(r);prepareDrop(r);climate(level);equipment(slot);if(!practice)debit(r);
 newHud();resumeGame();sound('lock')
}
function say(text,life=2.8){if(raid){raid.feed.unshift({text,t:raid.time+life});raid.feed.length=Math.min(raid.feed.length,3)}}
function canInteractWith(o,y=.92,range=2.7){
 let v=raid.p,dx=o.x-v.x,dz=o.z-v.z,d=Math.hypot(dx,dz),near=d<1.36;
 if(d>range||(!near&&Math.abs(turn(Math.atan2(dx,-dz)-v.yaw))>1.08))return false;
 return clear({x:v.ex,z:v.ez},o,v.eye,y,0,o.wall||o.o||null)
}
function nearest(){
 let r=raid,v=r.p,best=99,target=null;
 const n=r.echo.node;
 if(r.bag.tape&&r.echo.due===null&&dist(siteArt.recovery.pad,v)<3.1)return siteArt.recovery.pad;
 if((!n.opened||tally(n.bag))&&canInteractWith(n,1.22)){best=dist(n,v);target=n}
 for(const x of r.loot)if((!x.opened||tally(x.bag))&&canInteractWith(x)){let d=dist(x,v);if(d<best){target=x;best=d}}
 for(let o of devices){if(o.station!=null?o.station!==r.dispatch.step:o.id==='signal'?r.signal:r.medOnce)continue;
 if(!o.wall)o.wall=walls.find(w=>w.x===o.x&&w.z===o.z);
 if(canInteractWith(o,1.28)&&dist(o,v)<best){target=o;best=dist(o,v)}}
 for(const g of gates)if(!g.open&&canInteractWith(g,1.2,3.3))target=g;
 return target
}
function interact(){
 let r=raid;
 if(Lab.med||Lab.job||r.use||r.aid||r.reload){cancelAction();return}
 if(!Lab.active()||Lab.ext||r.p.traverse)return;
 let o=nearest();if(!o){say('靠近并朝向亮灯的物资箱或设施');return}
 if(useEcho(r,o))return;
 if(o.id==='med'){
 if(Lab.woundLoss()>0){say('复苏站锁定 · 先处理出血');return}
 if(Lab.station()){r.medOnce=true;sound('med');Lab.K.stance='stand'}return
 }
 if(o.o){o.open=true;sound('lock');alertNoise(16);return}
 if(o.kind==='vault'&&!o.opened&&!(r.bag.key||r.safe.key)){say('需要橙色通行证 · 配电室的通行证柜内可找到',4);return}
 if(o.opened){openOverlay('bag',o);return}
 const t=o.station!=null?1.45:o.id==='signal'?3:o.kind==='vault'?2.4:o.kind==='body'?.75:1.05;
 r.use={o,t,left:t};Lab.clips('interact',t);sound(o.id==='signal'?'scan':'search')
}
function finishUse(){
 let r=raid,o=r.use.o;r.use=null;
 if(o===r.echo.node){startDecode(r);return}
 if(o.station!=null){stampDispatch(r,o);return}
 if(o.id==='signal'){r.signal=true;alertNoise(44);say('中继已启动 · 西侧应急口开放',5);sound('extract');return}
 if(o.kind==='vault'){let s=r.bag.key?r.bag:r.safe;add(s,'key',-1);if(s===r.safe)book(r);r.vault=true}
 o.opened=true;if(o.kind!=='body')r.opened++;if(o.lamp)o.lamp.material=glow(0x48544f);
 sound('pickup');openOverlay('bag',o)
}
function exchange(id,source,dest,noisy=true){
 if(!source[id])return false;
 if(id==='tape'&&(dest!==raid.bag||source!==raid.echo.node.bag||raid.echo.phase!=='ready')){if(noisy)toast('回声匣只能随身带出',true);return false}
 let r=raid;add(source,id,-1);add(dest,id);
 let fail=dest===r.safe&&tally(dest)>safeSize()?'保险箱已满':dest===r.safe&&items[id].kind==='gun'?'主设备放不进保险箱':slots(r.bag)>maxSlots()?'背包已满':kg(r)>maxWeight()?'超过负重上限':'';
 if(fail){add(dest,id,-1);add(source,id);if(noisy)toast(fail,true);return false}
 if(id==='tape')getArchive(r);
 if(source===r.safe||dest===r.safe)book(r);
 if(source===r.bag&&r.field===id&&!r.bag[id]){r.field='';if(r.slot===id){r.reload=null;r.swap=0;r.burst=0;r.slot='side';r.mode=0;Lab.K.slot=3;equipment('side')}}
 if(noisy)sound('pickup');return true
}
function loose(id,source){
 if(id==='tape')return;
 const r=raid;let dest=lootPanel;
 if(!dest){
 const x=r.p.x,z=r.p.z;
 dest={x,z,n:'卸下的物品',kind:'body',bag:{},opened:true};
 dest.lamp=block(dynamic,glow(0xefbe6c),x,.19,z,.46,.175,.32);r.loot.push(dest);lootPanel=dest
 }
 exchange(id,source,dest.bag)
}
function cancelAction(){
 let r=raid;r.reload=r.use=null;r.aid=0;r.inspect=0;Lab.cancel();Lab.K.clip='';Lab.K.left=0;Lab.K.total=0;say('动作已中止')
}
function medicine(id,auto=false){
 let r=raid,s=Lab.S,k=id;
 if(auto&&k==='quick')k=Lab.injuries.some(w=>w.bleeding&&w.kind==='heavy')?'cat':Lab.woundLoss()?'band':s.p.some(p=>p.f)?'splint':'aid';
 const fail=t=>{if(state==='play')say(t);else toast(t,true);return false};
 if(!r.bag[k])return fail('缺少'+items[k].n+' · 请检查背包或搜索医务所');
 if(r.use||r.reload||r.aid||Lab.ext||Lab.job||r.p.traverse||!Lab.active())return fail('当前动作未完成');
 if(k==='aid'){
 if(Lab.woundLoss())return fail('请先处理出血');
 if(s.hp>=99.99&&!s.p.some(p=>!p.lock&&p.h<p.max-.1))return fail('当前没有可恢复的损伤');
 if(Lab.med||!Lab.arm(3)&&!Lab.arm(4))return fail('当前无法使用');
 r.aid=4;Lab.clips('interact',4)
 }else{
 let wounds=Lab.injuries.filter(w=>k==='cat'?w.bleeding&&w.kind==='heavy':k==='band'?w.bleeding&&w.kind==='normal':k==='splash'?w.kind==='heavy'&&(!w.clean||w.swollen):k==='antibiotic'&&w.swollen);
 let w=wounds.find(q=>q.i===r.selected)||wounds[0];
 let i=k==='splint'?(s.p[r.selected].f?r.selected:s.p.findIndex(p=>p.f&&!p.lost)):w?.i??r.selected;
 if(i<0||!Lab.use(k,i,w?.id))return fail('当前不适用 · '+items[k].desc);
 r.selected=i
 }
 add(r.bag,k,-1);sound('med');if(state!=='play')resumeGame();say('正在使用 '+items[k].n);return true
}
function canAct(gesture=false){
 const r=raid,v=r.p;
 const hand=gesture&&pointer.free&&pointer.aim&&Lab.K.oneHand;
 if(v.traverse&&!(hand&&v.traverse.onLip&&v.traverse.support===1))return false;
 return Lab.weapon()&&!r.aid&&!r.use&&!r.reload&&!r.swap&&(!v.slide||hand)&&!v.dodge&&!r.inspect
}
function useFieldGear(id){
 const r=raid;
 if(!r.bag[id]||items[id].kind!=='gun'||id===r.primary||id===r.slot)return;
 if(!canAct()){toast('请先结束当前动作',true);return}
 // One energy pool per model per raid. Dropping and reclaiming it never fills it again.
 r.field=id;
 if(!(id in r.mag)){r.mag[id]=Math.ceil(guns[id][4]*.6);r.reserve[id]=0}
 changeSlot(id);resumeGame();say('已装备回收设备 · 3 切换')
}
function changeSlot(slot){
 const r=raid;if(!slot){say('该栏未装备 · 2 使用短波，背包中可装备缴获设备');return}
 if(r.slot===slot||!Lab.weapon()||r.use||r.aid||r.swap||r.p.traverse)return;
 r.reload=null;r.burst=0;r.inspect=0;r.slot=slot;r.swap=.42;r.mode=['pulse','drift'].includes(slot)?2:0;
 Lab.K.slot=slot==='side'?3:slot===r.field?2:1;Lab.clips('equip',.42);equipment(slot);sound('equip')
}
function reload(quick=false){
 const r=raid,s=r.slot,g=guns[s];
 if(r.reload&&quick&&r.reload.left>r.reload.duration-.34){r.reload.duration=r.reload.left=.85;r.reload.quick=true;Lab.clips('quick reload',.85);return}
 if(!canAct())return;
 if(r.mag[s]>=g[4]){say('能量已满');return}
 if(!r.reserve[s]&&(s==='side'||!r.bag.cell)){say(s==='side'?'备用能量耗尽 · V 近身冲击':'能量耗尽 · 2 切换短波');return}
 let t=g[7]*(Lab.arm(3)&&Lab.arm(4)?1:1.5);r.reload={duration:t,left:t,quick:false};r.burst=0;Lab.clips('reload',t);sound('reload')
}
function reloadDone(r){
 let s=r.slot,g=guns[s];if(r.reload.quick)r.mag[s]=0;
 while(s!=='side'&&r.reserve[s]<g[4]-r.mag[s]&&r.bag.cell){add(r.bag,'cell',-1);r.reserve[s]+=30}
 let n=Math.min(g[4]-r.mag[s],r.reserve[s]);r.mag[s]+=n;r.reserve[s]-=n;r.reload=null;sound('lock')
}
function alertNoise(range){
 let r=raid;
 for(let b of r.bots)if(!b.dead&&dist(b,r.p)<range){b.alert=Math.max(b.alert,4.2);b.target={x:r.p.x,z:r.p.z};b.wait=0}
}
function sphereHit(a,u,b,r){
 let tx=b.x-a.x,ty=b.y-a.y,tz=b.z-a.z,d=tx*u.x+ty*u.y+tz*u.z;
 if(d<-.04)return Infinity;let k=r*r-(tx*tx+ty*ty+tz*tz-d*d);return k>=0?Math.max(.01,d-Math.sqrt(k)):Infinity
}
function hitBot(b,amount,core=false){
 if(b.barrier>0){
  const n=Math.min(b.barrier,amount);b.barrier-=n;amount-=n;
  if(!b.barrier){b.bands.visible=false;sparks(V(b.x,1.41,b.z),0x80cfff,8)}
 }
 let r=raid;b.hp-=amount;b.flash=.19;b.alert=10;b.target={x:r.p.x,z:r.p.z};b.observe=0;b.wait=0;
 r.marker=.18;r.critical=core;
 if(b.hp>0){sound('spark');return}
 b.dead=true;r.kills++;r.marker=.34;r.critical=true;b.charge=0;
 let bag=b.boss?{core:1,gold:1,key:1,aid:2,echo:1}:{cell:1};
 if(!b.boss){add(bag,pick(['chip','wire','bolt','medal','cat','band','aid','emp']));if(Math.random()<.3)add(bag,pick(['lens','pulse','key','data']))}else r.boss=true;
 if(b.role&&b.role!=='patrol'&&!b.boss)add(bag,({guard:'bolt',healer:'aid',relay:'chip'})[b.role]);
 let x=b.x,z=b.z,lamp=block(dynamic,glow(0xffce67),x,.53,z,.32,.065,.25);
 r.loot.push({x,z,n:(patrolNames[b.role]||'巡逻机')+'残骸',kind:'body',bag,opened:false,lamp});
 sparks(V(x,1,z),0xffb64c,17);spatial('dead',b,1.28);say((b.boss?'巡守长已停机':'巡逻机已停机')+'  +35 XP  ·  F 回收')
}
function fire(single=false){
 const r=raid,v=r.p,s=r.slot,g=guns[s];
 const gesturing=pointer.free&&pointer.aim&&Lab.K.oneHand;
 if((pointer.free&&!gesturing)||!canAct(true)||r.cool>0||r.mode===3||(!single&&!r.burst&&r.mode!==2))return;
 if(r.mag[s]<=0){if(single||!r.empty){sound('click');say('能量不足  /  R 装填');r.empty=true}r.burst=0;return}
 if(single&&r.mode===1)r.burst=Math.min(3,r.mag[s]);
 if(r.burst)r.burst--;
 r.empty=false;r.mag[s]--;r.cool=g[6];r.flash=.067;r.shots++;
 sound(s==='side'?'side':'fire');alertNoise(s==='side'?28:46);
 let spread=(1-Lab.ads)*(.005+(v.sprinting?.043:0)+Math.hypot(v.vx,v.vz)*.0015)+.0007+(100-Lab.handling())*.000075+v.kick*.004;
 let ax=v.yaw+(gesturing?v.freeX:0)+rnd(-spread,spread);
 let ay=clamp(v.pitch+(gesturing?v.freeY:0)+v.kick*.031,-1.47,1.47)+rnd(-spread,spread);
 let a=V(v.ex,v.eye,v.ez),u=V(Math.sin(ax)*Math.cos(ay),Math.sin(ay),-Math.cos(ax)*Math.cos(ay));
 let {limit}=ray(a.x,a.y,a.z,u.x,u.y,u.z),target=null,core=false;
 for(let b of r.bots)if(!b.dead){
 let f=b.boss?1.19:1,assist=Math.min(.081,dist(v,b)*.0022)+(isTouch?.09:0);
 for(let [y,rad] of [[1.69,.262],[1.27,.435],[.86,.368],[.45,.31],[.18,.24]]){
 let h=sphereHit(a,u,V(b.x,y*f,b.z),rad*f+assist);
 if(h<limit){limit=h;target=b;core=y>1.6}
 }}
 let point=a.clone().addScaledVector(u,limit);
 if(target){r.hits++;hitBot(target,g[5]*(core?2.2:1),core)}
 if(limit<150)sparks(point,target?0xffc34a:0xbeedfe,5);
 fxLine(a.clone().addScaledVector(u,.53).add(V(.19*Math.cos(ax)*(1-Lab.ads),-.135,.19*Math.sin(ax)*(1-Lab.ads))),point,0xa4e5f1,.046,.008);
 v.kick=clamp(v.kick+(s==='echo'?.88:.54)*(1-Lab.ads*.48),0,1.6);Lab.K.recoil=1
}
function shove(quick=false){
 let r=raid,v=r.p;if(!canAct()||r.cool>0)return;
 r.cool=quick?.35:.66;Lab.clips(quick?'quick melee':'melee',r.cool);v.kick=.95;sound('melee',.86);alertNoise(8);
 let b=r.bots.filter(b=>!b.dead&&dist(b,v)<2.65&&Math.abs(turn(Math.atan2(b.x-v.x,v.z-b.z)-v.yaw))<.93&&clear(v,b,v.eye,1.1)).sort((a,b)=>dist(a,v)-dist(b,v))[0];
 if(b){hitBot(b,quick?27:56);b.stun=Math.max(.19,b.stun)}
}
function pulse(){
 let r=raid;if(!canAct())return;
 if(!r.bag.emp){say('未携带震荡器');return}
 add(r.bag,'emp',-1);r.cool=.7;Lab.clips('grenade',.67);r.flare=.55;sound('pulse');
 for(let b of r.bots)if(!b.dead&&dist(b,r.p)<17){b.stun=b.boss?2.4:5;b.charge=0;b.next=1.1;hitBot(b,27);sparks(V(b.x,1,b.z),0x55c9ff)}
 say('震荡已释放 · 17 m')
}


// Patrol, sound investigation, sight confirmation, timed charge, last-known position.
function botMove(b,dt){
 const r=raid,v=r.p,mode=modes[r.diff],d=dist(b,v),delta=Math.atan2(v.x-b.x,b.z-v.z);
 b.flash=Math.max(0,b.flash-dt);b.stun=Math.max(0,b.stun-dt);
 if(b.dead||b.stun>0){b.pace=0;poseBot(b,dt);return}
 b.observe-=dt;b.nav-=dt;b.wait-=dt;b.next-=dt;b.alert=Math.max(0,b.alert-dt);
 if(b.observe<=0){
 b.observe=d<35?.098:.31;
 const vpos={x:v.ex,z:v.ez},fov=Math.abs(turn(delta-b.dir))<(b.alert>0?2.04:1.12),h=b.boss?1.83:1.54;
 let vision=(b.boss?42:34)*(r.diff===2?.88:1)*(Lab.K.stance==='prone'?.51:Lab.K.stance==='crouch'?.77:1);
 b.see=!(r.diff===0&&r.time<18&&v.z>57&&Math.abs(v.x)<10&&r.shots===0)&&d<(b.alert>0?Math.max(vision,32):vision)&&(fov||d<7||b.alert>5)&&clear(b,vpos,h,v.eye);
 if(b.see){
 if(!b.confirmed){b.next=Math.max(b.next,r.diff===0?1.31:.71);if(d<34)spatial('alert',b,.71);b.confirmed=true}
 b.alert=7.5;b.wait=0;b.target={x:v.x,z:v.z};r.danger=.55
 }
 if(!b.alert)b.confirmed=false
 }
 supportPatrol(b,r);
 if(b.see){
 b.dir+=clamp(turn(delta-b.dir),-dt*5,dt*5);b.dir=turn(b.dir);
 if(b.charge>0){
 b.charge-=dt;if(b.charge<=0){
 b.charge=0;if(clear(b,{x:v.ex,z:v.ez},b.boss?1.83:1.54,v.eye))launchBolt(b);
 b.next=rnd(1.27,2.23)/(mode.power*(b.boss?1.31:1))
 }}else if(b.next<=0&&d<33&&Math.abs(turn(b.dir-delta))<.17){
 b.charge=b.boss?.43:.64;spatial('scan',b,.8)
 }
 }else b.charge=0;
 if(b.alert<=0&&(b.investigate||!b.target)){
 b.investigate=false;
 if(b.wait<=0){let side=b.boss?7:10;b.target=navPoint(navNear({x:b.home.x+rnd(-side,side),z:b.home.z+rnd(-side,side)}));b.nav=0}
 }
 if(b.alert)b.investigate=true;
 let moving=0;
 if(b.target&&b.wait<=0&&!b.charge){
 let target=b.target,go=dist(b,target)>(b.see?(b.boss?7:12):1.15);
 if(!go&&!b.see){b.wait=rnd(1.2,3.9);b.target=null}
 if(go){
 if(b.nav<=0){
 b.nav=b.alert?.6:1.65;
 b.path=clear(b,target,.43,.43,.37)?[]:route(b,target)
 }
 while(b.path.length&&dist(b,b.path[0])<.33)b.path.shift();
 let next=b.path[0]||target,angle=Math.atan2(next.x-b.x,b.z-next.z);if(!b.see)b.dir=turn(b.dir+clamp(turn(angle-b.dir),-dt*3.81,dt*3.81));
 const speed=(b.alert?2.36:1.16)*(b.boss?.9:1),oldx=b.x,oldz=b.z;
 stride(b,Math.sin(angle)*dt*speed,-Math.cos(angle)*dt*speed,.31);
 if(Math.abs(oldx-b.x)+Math.abs(oldz-b.z)<dt*.17)b.stuck=(b.stuck||0)+dt;else b.stuck=0;
 if(b.stuck>.86){b.target=null;b.stuck=0;b.path=[];b.nav=0;b.wait=.25}
 moving=b.alert?1:.67;b.step-=dt;
 if(b.step<=0){b.step=b.alert?.34:.56;if(d<19)spatial('botstep',b,.8)}
 }}
 for(let other of r.bots)if(b!==other&&!other.dead&&dist(b,other)<.77)stride(b,(b.x-other.x)*dt*1.7,(b.z-other.z)*dt*1.7,.31);
 b.pace=damp(b.pace,moving,7,dt);poseBot(b,dt)
}
function launchBolt(b){
 let r=raid,v=r.p,d=dist(b,v),level=r.diff;
 const start=V(b.x,b.boss?1.83:1.54,b.z),err=(.24+d*.021)*(b.boss?.7:1)*(1.14-level*.14);
 const to=V(v.ex+rnd(-err,err),v.eye*.74+rnd(-err*.62,err*.62),v.ez+rnd(-err,err)),u=to.clone().sub(start).normalize();
 let q=block(dynamic,glow(0xff7e39),start.x,start.y,start.z,.079,.079,.96);q.lookAt(to);
 r.bolts.push({q,u,d:0,owner:b,travel:b.boss?33:27});
 spatial('enemy',b,1.45)
}
function hurt(b){
 let r=raid,v=r.p,s=Lab.S;if(!Lab.active()||s.dead)return;
 if(absorbHit(r))return;
 let angle=turn(Math.atan2(b.x-v.ex,v.ez-b.z)-v.yaw);
 let i=pick([0,1,1,1,1,1,2,2,2,3,4,5,6,7,8]),front=Math.abs(angle)<PI/2;
 let z=i===0?'helmet':i===1||i===2?(Math.abs(Math.cos(angle))<.35?'side':(i===2?'abd':'')+(front?'front':'back')):i<=4?'shoulder':i>=7?'foot':'bare';
 let force=(b.boss?23:11)+Math.floor(rnd(0,7))+r.diff*2,dmg=Math.round(rnd(11,17)*modes[r.diff].power*(b.boss?1.26:1));
 let before=Lab.S.p[i].h;const result=Lab.hit(i,z,dmg,force),blocked=result.includes('STOP')||result.includes('RICOCHET')||before-s.p[i].h<2;
 let loss=(blocked?3.3:dmg*.77)*modes[r.diff].power;
 s.hp=clamp(s.hp-loss,0,100);s.fear=clamp(s.fear+7,0,100);
 if(s.hp<25)s.hpLock=true;
 if(r.use)r.use=null;
 r.hit=.64;r.hitAngle=angle;r.lastWound=names[i];r.selected=i;v.kick=Math.max(.25,v.kick);sound('hurt',blocked?.53:1);
 say(names[i]+(blocked?' · 护甲吸收':'受创  −'+Math.ceil(loss)+' HP')+(Lab.woundLoss()?'  /  H 急救':''),2.3);
 if(s.hp<=0&&!s.dead)Lab.tick(.001,[],false)
}
function bolts(dt){
 let r=raid,v=r.p;
 for(let j=r.bolts.length-1;j>=0;j--){
 let bolt=r.bolts[j],{q,u,owner}=bolt,a=q.position,span=dt*bolt.travel,limit=ray(a.x,a.y,a.z,u.x,u.y,u.z,span).limit;
 let hit=false;
 for(let k of [.27,.56,.88])if(sphereHit(a,u,V(v.ex,k*v.eye,v.ez),.39)<limit){hit=true;break}
 if(hit||limit<span||bolt.d>58){if(hit)hurt(owner);else if(limit<span)sparks(a.clone().addScaledVector(u,limit),0xffbc64,3);
 dynamic.remove(q);r.bolts.splice(j,1)}else{a.addScaledVector(u,span);bolt.d+=span}
 }
}
function stance(k){
 if(!Lab.active()||Lab.med||Lab.job||raid.p.traverse)return;
 const v=raid.p;if(k==='crouch'&&v.sprinting&&v.stam>12&&!v.slide){v.slide=.77;v.stam-=12;Lab.clips('slide',.77)}
 Lab.K.stance=Lab.K.stance===k?'stand':k
}
function jump(){
 const r=raid,v=r.p,k=Lab.K;if(!Lab.walk()||v.air>.02||v.traverse||v.vy||!canAct())return;
 if(k.stance==='prone'){
 if(keys.has('KeyQ')||keys.has('KeyE')){v.dodge=keys.has('KeyQ')?-.55:.55;Lab.clips(v.dodge<0?'dodge left':'dodge right',.55)}else k.stance='stand';
 return
 }
 let ux=Math.sin(v.yaw),uz=-Math.cos(v.yaw);
 const contact=ray(v.x,.58,v.z,ux,0,uz,1.38),hit=contact.hit;
 if(hit&&['crate','low','loot'].includes(hit.tag)&&hit.y+hit.h<1.56&&(hit.y+hit.h>1?Lab.arm(3)||Lab.arm(4):Lab.arm(3)&&Lab.arm(4))){
 let end=0;
 for(let d=.3;d<4.15;d+=.07){
 let x=v.x+ux*d,z=v.z+uz*d;
 if(solid(x,z,.32,0,1.68,hit))break;
 if(hit===solid(x,z,.33)){end=d;continue}
 if(end&&d>end+.05){
  const h=hit.y+hit.h,high=h>1,run=v.sprinting;
  const far=Math.min(ux?(hit[ux>0?'x1':'x0']-v.x)/ux:Infinity,uz?(hit[uz>0?'z1':'z0']-v.z)/uz:Infinity);
  const span=Math.max(.06,far-contact.limit),reach=high?(h>1.3?1.66:1.42):1.04;
  const hold=reach*(run?.84:1),duration=hold+(high?.42+.10*span:0);
  v.traverse={x:v.x,z:v.z,dx:d*ux,dz:d*uz,distance:d,t:0,duration,h,height:h,high,
   span,depth:span,width:hit.w,support:high?(Lab.arm(3)?1:-1):0,heading:v.yaw,sprint:run,poseProgress:0,
   entry:Ridge.entry(),onLip:true,carry:hold/duration,approach:Math.max(0,contact.limit-Ridge.climbFront)};
  v.vx=v.vz=v.slide=0;Ridge.mountLedge(v.traverse);sound(high?'climb':'vault');return
 }
 }
 }
 if(v.stam<12)return;
 v.stam-=12;v.vy=4.05;Lab.clips('jump',.72);sound('jump')
}
function drive(dt){
 let r=raid,v=r.p,k=Lab.K,s=Lab.S;
 if(keys.has('ArrowLeft'))v.yaw-=1.85*dt;if(keys.has('ArrowRight'))v.yaw+=1.85*dt;
 if(keys.has('ArrowUp'))v.pitch=clamp(v.pitch+dt*1.3,-1.36,1.36);if(keys.has('ArrowDown'))v.pitch=clamp(v.pitch-dt*1.3,-1.36,1.36);
 v.yaw=turn(v.yaw);
 let alt=keys.has('AltLeft')||keys.has('AltRight'),f=+keys.has('KeyW')-+keys.has('KeyS')+pointer.touchZ,x=alt?0:+keys.has('KeyD')-+keys.has('KeyA')+pointer.touchX,move=Math.hypot(f,x);
 let can=(Lab.move()||Lab.ext>0&&Lab.active())&&!r.use&&!r.aid&&!v.traverse;
 if(!can)f=x=move=0;
 if(v.stam<=1)v.spent=true;else if(v.stam>28)v.spent=false;
 v.sprinting=!!(can&&move>.05&&k.stance==='stand'&&!v.spent&&Lab.sprint()&&!pointer.aim&&!pointer.fire&&!r.reload&&(keys.has('ControlLeft')||keys.has('ControlRight')||keys.has('Sprint')));
 v.stam=clamp(v.stam+dt*(v.sprinting?-14:move>0?5:12),0,100);
 let axis=[];
 if(can)for(let c of keys)if(!['Space','ControlLeft','ControlRight'].includes(c))axis.push(c);
 if(v.sprinting)axis.push('ControlLeft');
 if(pointer.touchZ>.15)axis.push('KeyW');else if(pointer.touchZ<-.15)axis.push('KeyS');
 if(pointer.touchX>.15)axis.push('KeyD');else if(pointer.touchX<-.15)axis.push('KeyA');
 let job=Lab.job;
 Lab.tick(dt,axis,pointer.aim&&canAct()&&!pointer.free);
 if(job&&!Lab.job&&!s.dead){say(Lab.active()&&(Lab.arm(3)||Lab.arm(4))?items[job.m[0]].n+' · 完成':'治疗中断');sound('pickup')}
 if(s.dead||s.extracted)return;
 let n=Math.max(1,move),speed=(v.sprinting?6.15:k.stance==='prone'||!Lab.walk()&&!Lab.limp()?1.03:k.stance==='crouch'?2.02:3.53);
 speed*=clamp(1-Math.max(0,kg(r)-13)*.016,.68,1)*(1-Lab.ads*.39)*(Lab.limp()?.61:1)*(r.reload?.72:1);
 if(f<0)speed*=.75;
 let a=Math.sin(v.yaw),b=Math.cos(v.yaw);
 if(v.slide>0){x=0;f=1;n=1;speed=2+v.slide*6;v.slide=Math.max(0,v.slide-dt)}
 if(v.dodge){x=Math.sign(v.dodge);f=0;n=1;speed=4;v.dodge=x*Math.max(0,Math.abs(v.dodge)-dt)}
 if(alt&&(keys.has('KeyA')||keys.has('KeyD'))||k.peekTime>.01||Math.abs(k.pronePeek)>.04){v.vx=v.vz=f=x=0}
 v.vx=damp(v.vx,(b*x+a*f)*speed/n,14,dt);v.vz=damp(v.vz,(a*x-b*f)*speed/n,14,dt);
 const px=v.x,pz=v.z;
 if(v.traverse){
 if(Ridge.traverse(v,dt))sound('land')
 }else{
 if(v.air>0||v.vy){v.vy-=dt*11.94;v.air=Math.max(0,v.air+v.vy*dt);if(v.air<=0){v.vy=0;sound('land')}}
 if(can)stride(v,v.vx*dt,v.vz*dt)
 }
 for(let bot of r.bots)if(!bot.dead&&dist(v,bot)<.82&&!v.traverse)stride(bot,(bot.x-v.x)*dt*6,(bot.z-v.z)*dt*6,.31);
 Ridge.advance(dt,v,v.x-px,v.z-pz,axis);
 let delta=Math.hypot(px-v.x,pz-v.z);v.step+=delta;r.walked+=delta;
 soundMotion(v,delta,k);
 if(v.step>(v.sprinting?2.13:1.57)&&v.air<.02&&!v.traverse){
 v.step=0;
 alertNoise(v.sprinting?20:k.stance==='stand'?8:3)
 }
 v.base=damp(v.base,!Lab.awake()?.42:1.66-k.crouch*.52-Lab.crawl*1.22-Lab.pose*.63,11,dt);
 v.eye=Math.max(.29,v.base+v.air+Lab.motion.bob*.011+Math.sin(r.time*2.7)*.004);
 v.tilt=damp(v.tilt,k.lean+k.peek*.42,13,dt);
 const step=Ridge.step;
 let offset=(k.lean*.38-step.shift-step.lean*.11)*Math.max(.55,1-Lab.crawl)+k.pronePeek*Lab.crawl*.26;
 if(solid(v.x+b*offset,v.z+a*offset,.17,v.eye-.17,.33))offset=0;
 v.ex=v.x+b*offset;v.ez=v.z+a*offset;
 if(!pointer.free){v.freeX=damp(v.freeX,0,13,dt);v.freeY=damp(v.freeY,0,13,dt)}
 v.kick=damp(v.kick,0,10,dt);v.sway=damp(v.sway,0,9,dt);
 s.water=Math.max(0,s.water-dt*(v.sprinting?.19:.075));s.food=Math.max(0,s.food-dt*(v.sprinting?.11:.048));
 s.fatigue=clamp(s.fatigue+dt*(v.sprinting?.47:move?-.11:-1.15),0,100)
}
function simulation(dt){
 let r=raid;if(!r||r.ended||state!=='play')return;
 let old=r.left;r.time+=dt;advanceDispatch(r);advanceExpedition(r,dt);advanceTool(r);
 if(dist(r.p,r.trail.at(-1))>=2.8)r.trail.push({x:r.p.x,z:r.p.z});
 r.left=Math.max(0,r.left-dt);
 for(let k of ['flash','cool','swap','hit','danger','marker','inspect','modeText','flare','bird','heart','pathAge'])r[k]=Math.max(0,r[k]-dt);
 if(r.left<=0){settle(false,'撤离超时');return}
 if(old>60&&r.left<=60||r.left<11&&Math.floor(old)!==Math.floor(r.left))sound('time');
 if(!r.bird){r.bird=rnd(8,22);sound(coastal()?'gull':'bird',rnd(.27,.79),rnd(-.88,.88))}
 if(Lab.S.hp<42&&!r.heart){r.heart=.94;sound('heart')}
 if(r.reload){r.reload.left-=dt;if(r.reload.left<=0)reloadDone(r)}
 if(r.aid){r.aid=Math.max(0,r.aid-dt);if(!r.aid){if(Lab.woundLoss()||!Lab.active()){say('复苏被中断')}else{Lab.patch();say('复苏完成');sound('pickup')}}}
 if(r.use){r.use.left-=dt;if(r.use.left<=0){finishUse();if(state!=='play')return}}
 drive(dt);
 if(Lab.S.dead){settle(false,Lab.S.cause.includes('Head')?'头部损毁':Lab.S.cause.includes('Thorax')?'胸部损毁':'生命耗尽');return}
 if(Lab.S.extracted){settle(true,r.exit.n+' · 已撤离');return}
 if(pointer.fire||r.burst>0)fire();
 for(let b of r.bots)botMove(b,dt);
 bolts(dt);updateFX(dt);airdrop(r,dt);
 if(Lab.S.dead){settle(false,'生命耗尽');return}
 r.interact=nearest();
 let e=exits.find(q=>dist(q,r.p)<3.1);r.locked=e&&!exitActive(e,r)?e.id:'';
 if(e&&!r.locked&&!r.use&&!r.aid&&!r.reload&&!Lab.job&&!Lab.med&&Lab.active()){
 if(!Lab.ext){r.exit=e;Lab.leave(exitTime(e));sound('scan');say('已进入撤离区 · 离开绿圈可中断')}
 }else if(Lab.ext){Lab.leave(0);r.exit=null;say('撤离中止')}
}
