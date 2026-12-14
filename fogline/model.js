const el=id=>document.getElementById(id), T=THREE,PI=Math.PI,TAU=2*PI, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), damp=(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t)), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), turn=a=>Math.atan2(Math.sin(a),Math.cos(a)), money=n=>Math.floor(n).toLocaleString('en-US'), fmt=t=>[Math.floor(Math.ceil(Math.max(0,t))/60),Math.ceil(Math.max(0,t))%60].map(n=>('0'+n).slice(-2)).join(':');
const escapeText=t=>String(t).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
function randomSeries(seed){return (a=0,b=1)=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return a+(b-a)*seed/4294967296}}
const names=['头部','胸部','腹部','左臂','右臂','左大腿','右大腿','左小腿','右小腿'];
const plateNames=['头盔','前胸 I','前胸 II','前胸 III','后背 I','后背 II','后背 III','前腹','后腹','侧甲','护肩','护足'];
const parts=Lab.spec.map(([id,,tier,max,on,kg],i)=>({id,name:plateNames[i],tier,max,on,kg,price:Math.round((max*10+tier*160)/50)*50}));
const items={};
function item(id,n,cost,weight,rank,icon,desc,stack=1,kind='loot'){
 items[id]={id,n,cost,value:kind==='loot'?cost:Math.floor(cost*.55),weight,rank,icon,desc,stack,kind}
}
const guns={
 pulse:['岚隼 · P30',2600,3.1,2,30,32,.122,1.9,'中距自动脉冲，稳定易控'],
 echo:['回声 · E18',4300,3.6,3,18,65,.275,2.25,'高能单发，远距放大'],
 drift:['流萤 · S40',3700,2.4,3,40,24,.079,1.65,'近距高频，装填迅速'],
 side:['短波 · K12',0,.65,1,12,24,.22,1.35,'随身备用，免费补发']
};
for(const [id,[n,c,w,r,cap,dmg,, ,desc]] of Object.entries(guns))item(id,n,c,w,r,id,desc+' · 容量 '+cap+' · 强度 '+dmg,1,'gun');
const medDefs={splint:['固定夹板','消除一级骨折'],band:['绷带','处理一处轻出血'],cat:['止血包','处理一处重出血'],pain:['镇痛剂','暂时抑制疼痛'],food:['口粮','饱食 +45'],water:['饮用水','水分 +45'],smoke:['卷烟','短暂镇静'],drink:['酒精饮料','平复恐惧，降低警觉'],splash:['消毒液','预防或消除肿胀'],antibiotic:['抗生素','消除一处肿胀'],enhancer:['战斗强化剂','提高自然恢复速率 300 秒']};
for(const [id,,c,t] of Lab.meds)item(id,medDefs[id][0],c,id==='water'?.45:.18,c>=450?2:1,id,medDefs[id][1]+' · '+t+' 秒',4,'med');
item('aid','复苏盒',420,.45,2,'aid','无出血时全身 +24，各未锁定部位 +12 · 4 秒',3,'med');
item('cell','能量盒',180,.35,1,'cell','补入 30 点主设备储备',4,'supply');
item('emp','震荡器',450,.5,2,'emp','使附近巡逻机短时停机',2,'supply');
item('wire','铜线圈',340,.4,1,'wire','工坊原料 · 编织背带',3);
item('chip','控制板',980,.35,2,'chip','工坊原料 · 加密模块',3);
item('bolt','机械零件',480,.8,1,'bolt','工坊原料 · 箱体加固',3);
item('medal','旧徽记',1250,.15,2,'medal','转运站守夜人的遗物',3);
item('lens','光学晶片',2150,.35,3,'lens','塔台拆下的高纯度晶片',2);
item('key','橙色通行证',1200,.04,3,'key','进入本局北库的加密货箱 · 可整备',1,'access');
item('gold','旧世金条',4650,1.6,4,'gold','稀有藏品 · 高额回收');
item('data','黑匣子',3400,1.1,4,'data','哨站的原始观测记录');
item('core','极光核心',6400,.9,4,'core','巡守长搭载的稀有能源');
item('tape','回声匣',0,.7,4,'tape','行动档案 · 占用一格，锁定携带。成功撤离时自动交付，无法放入保险箱。',1,'archive');
const extras=['band','cat','splint','aid','cell','emp','pain','food','water','enhancer','key','splash','antibiotic','smoke','drink'];
const initialPlan={band:2,cat:1,splint:1,aid:1,cell:2,emp:1};
const add=(bag,id,n=1)=>{bag[id]=(bag[id]||0)+n;if(!bag[id])delete bag[id]};
const tally=bag=>Object.values(bag).reduce((s,n)=>s+n,0),calc=(bag,key)=>Object.entries(bag).reduce((s,[id,n])=>s+n*items[id][key],0);
const slots=bag=>Object.entries(bag).reduce((s,[id,n])=>s+Math.ceil(n/items[id].stack),0);
const safeKeys=['band','cat','splint','aid'];
const modes=[
 {n:'巡查',desc:'低风险 · 熟悉路线',bots:6,power:.72,pay:1,time:900},
 {n:'封锁',desc:'增援巡逻 · 高价战利品',bots:11,power:1,pay:1.45,time:780},
 {n:'风暴',desc:'浓雾追捕 · 珍稀货物',bots:16,power:1.23,pay:2,time:600}];
const tasks=[
 ['第一份货','搜查 1 个物资箱并撤离',r=>Math.min(1,r.opened),1,1800],
 ['回收线路','带出 2 个铜线圈，南棚和机修厂有存货',r=>(r.bag.wire||0)+(r.safe.wire||0),2,2400],
 ['消除干扰','单局击败 3 台巡逻机并撤离',r=>r.kills,3,3200],
 ['静默信号','启动中继台，从西侧应急口撤离',r=>+(r.signal&&r.exit?.id==='west'),1,3600],
 ['北库密件','凭通行证打开北库加密箱并撤离',r=>+r.vault,1,4700],
 ['最后的哨兵','击败北库巡守长并带出极光核心',r=>+(r.boss&&((r.bag.core||0)+(r.safe.core||0)>0)),1,6200],
 ['长夜远征','封锁或风暴中带出价值 6,000 的新物资',r=>r.diff?haul(r):0,6000,5100]
];
function freshSave(){
 const armor={},wear={}; for(const p of parts)if(p.on){armor[p.id]=p.max;wear[p.id]=true}
 return {v:1,cash:8500,xp:0,stash:{pulse:2,echo:1,band:7,cat:4,aid:5,splint:4,cell:9,emp:3,pain:2,food:2,water:2},armor,wear,plan:{...initialPlan},primary:'pulse',insured:false,
  level:{pack:0,safe:0,radio:0},stats:{raids:0,wins:0,kills:0,best:0,quests:0},task:0,diff:0,settings:{volume:.42,sens:1,quality:1,fov:74,invert:false,hints:true,autoScale:true},log:[],pending:null}
}
const SAVE='fogline.offline.1', BACKUP=SAVE+'.backup';
let state='lobby',view='base',raid=null,profile,brokenSave=false,canSave=true,initialWarning='',lastSave='',toastTimer;
function toast(text,bad=false){clearTimeout(toastTimer);el('notice').textContent=text;el('notice').className=bad?'up bad':'up';toastTimer=setTimeout(()=>el('notice').className='',3100)}
function checkSave(p){
 const nat=(v,t=1000000000)=>Number.isSafeInteger(v)&&v>=0&&v<=t;
 if(!p||p.v!==1||!nat(p.cash)||!nat(p.xp)||!nat(p.task,tasks.length-1)||!nat(p.diff,2)||!['pulse','drift','echo',''].includes(p.primary)||typeof p.insured!=='boolean')return false;
 if(p.district!==undefined&&!['ridge','bay','polar'].includes(p.district))return false;
 if(p.trips!==undefined&&(!p.trips||(p.trips.polar!==undefined&&!nat(p.trips.polar))||!['ridge','bay','rides'].every(k=>nat(p.trips[k]))))return false;
 if(p.settings?.follow!==undefined&&typeof p.settings.follow!=='boolean')return false;
 if(p.settings?.radar!==undefined&&typeof p.settings.radar!=='boolean')return false;
 const record=o=>o&&typeof o==='object'&&!Array.isArray(o);
 for(const k of ['stash','plan','armor','wear','level','stats','settings'])if(!record(p[k]))return false;
 if(p.library!==undefined&&(!record(p.library)||!['ridge','bay','polar','flights'].every(k=>nat(p.library[k]))||p.library.flights>p.library.ridge+p.library.bay+p.library.polar))return false;
 if(p.instrument!==undefined&&!['sweep','shield','beacon'].includes(p.instrument))return false;
 if(p.trackEcho!==undefined&&typeof p.trackEcho!=='boolean')return false;
 const bagOK=o=>record(o)&&!Object.hasOwn(o,'tape')&&Object.entries(o).every(([id,n])=>Object.hasOwn(items,id)&&nat(n,100000));
 if(p.kits!==undefined&&(!Array.isArray(p.kits)||p.kits.length!==2||!p.kits.every(a=>a===null||(
   record(a)&&['pulse','drift','echo',''].includes(a.primary)&&typeof a.insured==='boolean'&&
   bagOK(a.plan)&&Object.keys(a.plan).every(id=>extras.includes(id)&&a.plan[id]<=8)&&
   record(a.wear)&&Object.entries(a.wear).every(([id,w])=>parts.some(t=>t.id===id)&&typeof w==='boolean')
  ))))return false;
 if(!bagOK(p.stash)||!bagOK(p.plan)||!Object.keys(p.plan).every(k=>extras.includes(k)&&p.plan[k]<=8))return false;
 if(!Object.entries(p.armor).every(([id,n])=>parts.some(a=>a.id===id&&Number.isFinite(n)&&n>=0&&n<=a.max))||!Object.entries(p.wear).every(([id,n])=>parts.some(a=>a.id===id)&&typeof n==='boolean'))return false;
 let s=p.settings;
 return ['pack','safe','radio'].every(k=>nat(p.level[k],3))&&Object.keys(freshSave().stats).every(k=>nat(p.stats[k]))&&[s.volume,s.sens,s.fov].every(Number.isFinite)&&s.volume>=0&&s.volume<=1&&s.sens>=.1&&s.sens<=4&&s.fov>=55&&s.fov<=95&&nat(s.quality,2)&&[s.invert,s.hints,s.autoScale].every(b=>typeof b==='boolean')&&Array.isArray(p.log)&&p.log.length<=10&&p.log.every(l=>typeof l==='string'&&l.length<160)&&(!p.pending||bagOK(p.pending.safe)&&['','pulse','echo','drift'].includes(p.pending.insured))
}
function save(){
 if(brokenSave||!canSave)return false;
 try{
  if(!checkSave(profile))throw new Error('数据不完整');
  let s=JSON.stringify(profile);
  if(lastSave&&localStorage.getItem(SAVE)!==lastSave)throw new Error('其他窗口已更新存档');
  if(lastSave)localStorage.setItem(BACKUP,lastSave);
  localStorage.setItem(SAVE,s);lastSave=s;return true
 }catch(e){canSave=false;toast('存档未写入 · '+e.message+'。请在设置导出进度。',true);return false}
}
function loadSave(){
 let raw;
 try{raw=localStorage.getItem(SAVE); if(!raw){profile=freshSave();if(!save())initialWarning='当前浏览器无法保存，请在设置导出进度';return}
  let p=JSON.parse(raw);if(!checkSave(p))throw new Error('主档格式异常');profile=p;lastSave=raw;
 }catch(e){profile=freshSave();brokenSave=true;initialWarning='存档无法读取，已保留原档。可在设置导入备份。';
  try{let p=JSON.parse(localStorage.getItem(BACKUP));if(checkSave(p)){profile=p;lastSave=raw;initialWarning='已读入上次备份，请先从设置导出。主档未覆盖。'}}catch{}}
 if(profile.pending){for(const [id,n] of Object.entries(profile.pending.safe))add(profile.stash,id,n);if(profile.pending.insured)add(profile.stash,profile.pending.insured);
 profile.pending=null;profile.stats.raids++;addLog('中断行动 · 已回收保险箱和投保主设备');save();initialWarning='上次行动中断，保险物资已回仓。'}
}
function addLog(s){profile.log.unshift(s);profile.log.length=Math.min(profile.log.length,8)}
const maxSlots=()=>12+profile.level.pack*3,maxWeight=()=>29+profile.level.pack*4,safeSize=()=>1+profile.level.safe;
function plan(loan=false){
 let armor={},bag={},primary=loan||!profile.stash[profile.primary]?'':profile.primary;
 if(!loan){for(let p of parts)if(profile.wear[p.id]&&profile.armor[p.id]>0)armor[p.id]=profile.armor[p.id];
 for(let id of extras){const n=Math.min(profile.stash[id]||0,profile.plan[id]||0);if(n)bag[id]=n}}
 else bag={band:1,cat:1};
 let cost=primary&&profile.insured?Math.ceil(items[primary].cost*.22):0;
 return {bag,armor,primary,cost,loan}
}
function kg(kit){return calc(kit.bag,'weight')+calc(kit.safe||{},'weight')+parts.reduce((s,p)=>s+(kit.armor[p.id]?p.kg*p.tier/3:0),0)+(items[kit.primary]?.weight||0)+items.side.weight}
function loadOK(kit){return slots(kit.bag)<=maxSlots()&&kg(kit)<=maxWeight()&&kit.cost<=profile.cash}
function haul(r){let v=0;for(let id in items)v+=Math.max(0,(r.bag[id]||0)+(r.safe[id]||0)-(r.initial[id]||0))*items[id].value;return v}
function gearCost(p){return Math.ceil((1-(profile.armor[p.id]||0)/p.max)*p.price*.5)}
function book(r){if(r.practice)return;profile.pending={safe:{...r.safe},insured:r.cost?r.primary:''};save()}
function debit(r){
 if(!r.loan){profile.cash-=r.cost;if(r.primary)add(profile.stash,r.primary,-1);
 for(let [id,n] of Object.entries(r.bag))add(profile.stash,id,-n);
 for(let id in r.armor)delete profile.armor[id]}
 book(r)
}
function settle(win,reason){
 let r=raid;if(!r||r.ended)return;
 r.ended=true;r.win=win;r.reason=reason;r.archiveReward=0;r.bonus=serviceBonus(r,win);
 if(r.practice){r.done=false;r.reward=r.payout=r.xp=0;r.haul=win?haul(r):0;endScreen();return}
 const p=profile,m=modes[r.diff],st=p.stats;st.raids++;st.kills+=r.kills;
 const task=tasks[p.task];r.done=win&&task[2](r)>=task[3];r.reward=r.done?task[4]:0;
 r.haul=win?haul(r):calc(r.safe,'value');r.payout=win?Math.round(m.pay*(500+r.kills*170+r.opened*60)):0;
 r.xp=(win?120:10)+r.kills*35+r.opened*12+(r.done?180:0);
 if(win){
  st.wins++;st.best=Math.max(st.best,r.haul);
  if(!r.loan&&r.primary)add(p.stash,r.primary);
  for(const [id,n] of Object.entries(r.bag))if(id!=='tape')add(p.stash,id,n);
  r.archiveReward=deliverArchive(r);
  for(const id in r.armor){const hp=Math.ceil(Lab.A[id].hp);if(hp>0)p.armor[id]=hp}
  if(r.done){st.quests++;p.task=(p.task+1)%tasks.length}
 }else if(r.cost)add(p.stash,r.primary);
 for(const [id,n] of Object.entries(r.safe))add(p.stash,id,n);
 if(r.bonus){
  p.trips??={ridge:0,bay:0,rides:0};p.trips[r.district]=(p.trips[r.district]||0)+1;
  if(r.exit?.id==='service')p.trips.rides++
 }
 p.cash+=r.payout+r.reward+r.bonus+r.archiveReward;p.xp+=r.xp;p.pending=null;
 addLog('#'+String(st.raids).padStart(3,'0')+' · '+district().name+' · '+m.n+' · '+reason+(r.archiveReward?' · 回声 +'+r.archiveReward:'')+(r.bonus?' · 联运 +'+r.bonus:'')+' · '+r.kills+' 击毁 · 带回 '+money(r.haul)+' CR');
 save();endScreen()
}
const projects={
 pack:['扩充背包','每级 +3 格，负重上限 +4 kg','wire',2,1800],
 safe:['加固保险箱','每级多保护 1 件物品','bolt',2,2500],
 radio:['信号接收机','每级扩大附近物资探测距离 6 米','chip',1,1500]
};
loadSave();
