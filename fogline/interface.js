const icons={
 turntable:'M5 10C-1 12 1 17 12 17s13-5 7-7M8 14l4 3-4 3M12 3v8',
 base:'M3 19h18M5 19V9l7-6 7 6v10M9 19v-6h6v6',
 box:'M3 7l9-4 9 4v11l-9 4-9-4z M3 7l9 4 9-4m-9 4v11M8 5l9 4v4',
 shop:'M4 10v10h16V10M2 10l3-6h14l3 6M2 10q3 5 6 0 4 5 8 0 3 5 6 0M10 20v-5h4v5',
 craft:'M4 21l-1-3 10-10a6 6 0 017-5l-4 4 2 2 4-4a6 6 0 01-7 7L6 21z M5 4l5 5M4 2L2 4l3 3 2-2z M14 15l6 6 2-2-6-6',
 mission:'M7 4H4v17h16V4h-3M8 3h8v4H8zM8 14l3 3 5-6',
 lab:'M8 3h8m-6 0v7L3 20h18l-7-10V3M7 15h10',
 settings:'M3 6h5m4 0h9M3 12h12m4 0h2M3 18h3m4 0h11M8 4h4v4H8zM15 10h4v4h-4zM6 16h4v4H6z',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 go:'M3 12h17M13 5l7 7-7 7',close:'M5 5l14 14M5 19L19 5',up:'M5 14l7-7 7 7M5 20l7-7 7 7',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 heart:'M12 21L3 12C-1 5 6 1 12 7c6-6 13-2 9 5zM4 12h5l2-3 2 6 2-3h5',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14v3',
 armor:'M12 2l9 4-2 11-7 5-7-5L3 6zM7 7l5 2 5-2',
 clock:'M12 4a9 9 0 110 18 9 9 0 010-18m0 3v6l4 2M9 2h6',
 sound:'M3 10h4l5-5v14l-5-5H3zM16 8q5 4 0 8M19 5q7 7 0 14',
 info:'M12 2a10 10 0 100 20 10 10 0 000-20M12 11v6M12 7v.5',drop:'M12 2C-9 30 33 27 12 2ZM9 13q-1 3 2 4',
 exit:'M10 4H4v16h6m-3-8h14m-5-5 5 5-5 5',
 bag:'M9 5V2h6v3M4 20V10a5 5 0 015-5h6a5 5 0 015 5v10zM8 20v-7h8v7M9 9h6',
 check:'M4 12l5 5L20 6',radar:'M12 12l8-7M18 11a6 6 0 11-6-5m10 6a10 10 0 11-6-9',plus:'M12 4v16M4 12h16',minus:'M4 12h16'
};
function icon(id,size=18){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]||icons.box}"/></svg>`}
const logo=`<svg class="logo" viewBox="0 0 54 44" fill="currentColor"><path d="M0 39 22 3h8L8 39zm14 0L34 7l19 32h-9L34 21 23 39zM30 39l4-7 4 7zM0 22l7-11h7L7 22z"/></svg>`;
const drawings={
 tape:'M11 7h42v28H11z M15 11h34v13H15z M18 35l4-7h20l4 7 M24 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0 M46 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0 M26 17h12',
 pulse:'M4 20h8l3-4h21v-3h9v3h12v4h5v5H38l-2 8h-6l-3-8h-7l-2 9h-6l2-10H4z M25 20h26',
 drift:'M8 19h7l4-4h31v3h5v7H41v10h-6l-2-10h-7l-4 9h-7l3-11H8z M33 19h15',
 echo:'M4 20h12l4-4h26v3h16v4H35l-3 9h-5l1-8h-7l-4 8h-6l2-9H4z M26 16v-5h12v5',
 side:'M11 15h41v7H31l-6 12H14l4-12h-7zM18 18h27',
 wire:'M16 12q0-5 16-5t16 5v19q0 6-16 6t-16-6zM16 12q0 6 16 6t16-6M16 17q0 6 16 6t16-6M16 22q0 6 16 6t16-6M16 27q0 6 16 6t16-6M25 11h14',
 chip:'M17 8h30v28H17z M24 14h16v16H24z M21 3v5m7-5v5m8-5v5m7-5v5M21 36v5m7-5v5m8-5v5m7-5v5M12 14h5m-5 8h5m-5 8h5m30-16h5m-5 8h5m-5 8h5',
 bolt:'M25 7h16l8 14-8 15H25l-9-15zM33 14a7 7 0 100 14 7 7 0 000-14',
 medal:'M20 5h24l-7 14H27zM32 15a12 12 0 100 24 12 12 0 000-24M28 27l4-5 4 5-4 5z',
 lens:'M18 11h26l6 10-17 17L14 21zM14 21h36M25 11l-2 10 10 17 7-17-3-10',
 key:'M11 10h42v24H11zM11 16h42M16 21h9v8h-9zM30 23h17m-17 5h10',
 gold:'M6 28l5-11 31-9 10 2 6 12-34 12zM11 17l12 2 29-9M23 19l1 15',
 data:'M12 12h40v23H12zM20 12v23m24-23v23M27 12V8h10v4M26 20h12v7H26z',
 core:'M32 5l16 9v17l-16 9-16-9V14zM16 14l16 9 16-9m-16 9v17M23 18l9-5 9 5v9l-9 5-9-5z',
 cell:'M15 11h31v22H15zM46 17h4v10h-4M22 16v12m8-12v12m8-12v12',
 emp:'M30 5h7v7h-7zM23 12h19l4 8-2 13-11 5-12-5-2-13zM21 21h24m-23 7h21M38 7h8l5 9',
 water:'M26 5h12v6l5 6v19H21V17l5-6z M21 20h22m-22 9h22M26 9h12',
 band:'M10 21v9l12 5 20-5V17l-9-6z M10 21l12 6 20-5M22 27v8M34 14l16-4 5 7-13 5',
 splint:'M13 30L45 7l6 7-32 23zm3-19 6-4 28 23-5 6z',
 pain:'M21 7h22v7H21zM23 14h18l2 4v18H21V18zM27 25h10m-5-5v10',
 food:'M16 12q0-6 16-6t16 6v20q0 5-16 5t-16-5zM16 12q0 5 16 5t16-5M16 28q0 5 16 5t16-5',
 enhancer:'M18 28l21-18 8 8-21 18zM22 32l-8 7m28-25 6-5m-4-4 8 8M30 17l8 9',
 smoke:'M8 24h44v6H8zM22 24v6m27-10q-7-7 0-12',
 aid:'M13 13h38v22H13zM25 13V8h14v5M25 24h14m-7-7v14'
};
function art(id){
 let q=drawings[id]||drawings[({drink:'water',splash:'water',antibiotic:'pain'})[id]]||drawings.aid;
 return `<svg class="art" viewBox="0 0 64 44"><path d="${q}" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"/></svg>`
}
const tabs=[['base','行动'],['box','仓库'],['shop','交易'],['craft','工坊'],['mission','委托'],['lab','原版实验室']];
let lootPanel=null,overlay='',shopTab='buy',storeFilter='all',selectedId='',labFrame=null,menuTime=0,returnView='base',isTouch=matchMedia('(pointer:coarse)').matches;
const badge=(n,c='')=>`<span class="badge ${c}">${n}</span>`;
function btn(act,label,cl='',disabled=false,hint=''){return `<button data-a="${act}" class="${cl}" ${disabled?'disabled':''} ${hint?'title="'+hint+'" aria-label="'+hint+'"':''}>${label}</button>`}
function head(label,sub=''){return `<div class="split sectionHead"><h3>${label}</h3><small>${sub}</small></div>`}
function line(title,desc,right=''){return `<div class="split line"><div><strong>${title}</strong><small>${desc}</small></div>${right}</div>`}
function gauge(frac,col=''){return `<div class="track"><b style="width:${clamp(frac)*100}%;background:${col||'var(--teal)'}"></b></div>`}
const packSummary=k=>`${slots(k.bag)} / ${maxSlots()} 格 · ${kg(k).toFixed(1)} / ${maxWeight()} kg`;
const navbar=()=>`<header class="top"><div class="brand">${logo}<b>FOGLINE<small>SURVIVAL LAB</small></b></div>${returnButton()}<nav>${tabs.map(([k,t])=>btn('nav:'+k,icon(k)+t,view===k?'on':'')).join('')}</nav><div class="account"><b>${money(profile.cash)} <em>CR</em></b><i></i>${btn('guide',icon('info',20),'square',false,'操作与规则')}${btn('full',icon('full',19),'square',false,'全屏')}${btn('settings',icon('settings',21),'square',false,'设置与存档')}</div></header>`;
function landing(){
 let p=profile,t=tasks[p.task],k=plan(),m=modes[p.diff],s=p.stats;
 return `<div class="landing ${districtId}">
 <div class="hero"><div class="eyebrow"><span class="flare"></span> FOGLINE　 /　 ${district().en}　 ${district().code}</div>
 <h1>雾线<span>撤离</span></h1><div class="english">F O G L I N E <i></i> ECHO ARCHIVES</div>
 <div class="missionBrief"><small>${icon('mission',16)} 当前委托　/　0${p.task+1}</small><h2>${t[0]}</h2><div>${assignment(t)}</div><b>+ ${money(t[4])} CR</b></div>${dispatchCard(null,'hero')}
 ${echoBrief()}${districtPicker()}
 </div>
 <div class="brief"><div class="mapCard"><canvas id="map" width="670" height="670"></canvas><div class="mapTag"><span>${icon('map')} ${district().name}</span><small>${district().code}</small></div>${btn('preview',icon('full',16),'expand',false,'展开区域图')}</div>
 <div class="briefBody">${head('行动强度',fmt(m.time)+'　/　单人 PvE')}<div class="seg">${modes.map((o,i)=>btn('diff:'+i,o.n,p.diff===i?'on':'')).join('')}</div><div class="split describe"><small>${m.desc}</small><b>× ${m.pay.toFixed(2)}</b></div>
 ${instrumentCards()}
 ${btn('nav:box',icon('bag',22)+`<div>${k.primary?items[k.primary].n:'短波 · 仅备用'}<small>${packSummary(k)}</small></div><span>角色整备 ›</span>`,'equip')}
 ${btn('deploy','<strong>进入行动</strong><small>DEPLOY</small>'+icon('go',24),'cta',!loadOK(k))}
 ${!loadOK(k)?'<small class="badText">超出负重、背包格数或保费不足，请先整备。</small>':''}
 <div class="altplay">${btn('loan','免费补给出击','loan',false,'不带仓库装备，仅带短波、止血包和绷带')}${btn('practice','无损练习','loan',false,'全流程试跑，不修改任何仓库物资或结算进度')}</div></div>
 </div>
 <footer><div class="rank"><b>LV ${Math.floor(p.xp/600)+1}</b>${gauge((p.xp%600)/600)}<small>${p.xp%600} / 600 XP</small></div><span>撤离 ${s.wins} / ${s.raids}　 ·　 击毁 ${s.kills}</span><small>${(!canSave||brokenSave)?'⚠ 临时进度 · 请导出':'本机存档　•　离线可玩'}　 /　 V3.6.0</small></footer></div>`
}
function heading(title,sub,extra=''){return `<div class="pageTitle"><div><div class="eyebrow">${sub}</div><h2>${title}</h2></div>${extra}${btn('nav:base','返回行动 '+icon('go'))}</div>`}
function tile(id,n,act='',cls='',detail=''){
 let i=items[id];return btn(act,`${art(id)}<b>${i.n}</b><span>${detail||'×'+n}</span>`,`tile r${i.rank} ${cls}`,!act,i.desc+'　/　'+i.weight+' kg')
}
function shortages(p){
 let cost=0,list={};for(let [id,n] of Object.entries(p.plan))if(n>(p.stash[id]||0)){list[id]=n-(p.stash[id]||0);cost+=items[id].cost*list[id]}
 return {cost,list}
}
function kitView(){
 let p=profile,k=plan(),missing=shortages(p).cost;
 let gear=`${head('主设备','短波 K12 永久随身')}<div class="grid guns">${['pulse','drift','echo'].map(id=>tile(id,p.stash[id]||0,p.stash[id]?'equip:'+id:'',k.primary===id?'selected':'')).join('')}</div>
 <small class="desc">${items[k.primary||'side'].desc}</small>
 ${line('主设备保险',k.primary?money(Math.ceil(items[k.primary].cost*.22))+' CR · 行动失败时返还':'未携带主设备',btn('insure',p.insured?'已投保':'未投保',p.insured?'active':'',!k.primary))}
 ${head('携行预设','出击自动从仓库补齐')}<div class="list2">${extras.filter(id=>p.stash[id]||p.plan[id]||initialPlan[id]).map(id=>`<div class="count"><span>${items[id].n}<small>在库 ${p.stash[id]||0}</small></span>${btn('dec:'+id,'−','',!p.plan[id])}<b>${k.bag[id]||0}</b>${btn('inc:'+id,'+','',(p.plan[id]||0)>=Math.min(8,p.stash[id]||0))}</div>`).join('')}</div>
 <div class="row">${btn('default','默认预设')}${btn('empty','清空预设')}${btn('refill',missing?'补齐预设  −'+money(missing)+' CR':'预设已备齐','lineBtn',!missing)}</div>`;
 let armor=`${head('独立护甲',Object.keys(k.armor).length+' / 12 件穿戴')}<div class="armorList">${parts.map(part=>{
 let {id,name,tier,max,price}=part,h=p.armor[id]||0;
 return `<div class="part">${btn('wear:'+id,icon('armor',15)+' '+name,k.armor[id]?'active':'',!h)}<div><small>T${tier}　${h}/${max}</small>${gauge(h/max)}</div>${!h?btn('plate:'+id,'购 '+price,'',p.cash<price):btn('repair:'+id,h<max?'修 '+gearCost(part):'完好','',h===max||p.cash<gearCost(part))}</div>`
 }).join('')}</div>`;
 return `${heading('出击整备','EQUIPMENT　 /　 01',startViewControls())}<div class="columns kit"><article>${gear}${preparedKits()}</article><article>${armor}</article>
 <article class="fit">${dressingRoom(k)}
 ${line('当前负重',packSummary(k),icon('bag',24))}${gauge(kg(k)/maxWeight(),kg(k)>maxWeight()?'#f98':'')}
 <p>仓库存放未携带的物资。撤离后，携带的物资和剩余护甲会回到仓库。阵亡、超时、放弃或刷新会丢失未受保护的随身物品。</p>
 ${btn('deploy','立即进入「'+modes[p.diff].n+'」'+icon('go'),'cta',!loadOK(k))}${!loadOK(k)?'<p class="badText">请先减载或取消投保。</p>':''}<div class="altplay">${btn('stock','库存 · '+tally(p.stash)+' 件','loan')}${btn('shopBuy','购买物资','loan')}</div></article></div>`
}
function storeView(){
 let p=profile,buy=shopTab==='buy',list=Object.keys(items).filter(id=>id!=='side'&&id!=='tape'&&(buy?items[id].kind!=='loot':p.stash[id]));
 let all=Object.keys(p.stash).filter(id=>items[id].kind==='loot'&&!['wire','bolt','chip'].includes(id));
 let price=all.reduce((s,id)=>s+items[id].value*p.stash[id],0);
 return `${heading('仓储与交易','QUARTERMASTER　 /　 02')}
 <div class="row">${btn('shop:buy','购买物资',buy?'active':'')}${btn('shop:sell','仓库 · 出售 ('+tally(p.stash)+')',buy?'':'active')}<span class="grow"></span>${btn('sellRare','出售藏品  +'+money(price)+' CR','',!price,'保留工坊材料、装备、通行证和补给')}</div>
 <div class="ware">${list.map(id=>{let i=items[id],count=p.stash[id]||0;
 return `<article class="stock r${i.rank}"><div>${art(id)}</div><h3>${i.n} <small>×${count}</small></h3><p>${i.desc}</p><div class="split"><strong>${money(buy?i.cost:i.value)} CR</strong>${btn((buy?'buy:':'sell:')+id,buy?'购入 1 件':'出售 1 件','',buy?p.cash<i.cost:!count)}</div></article>`}).join('')||'<p>仓库暂无可售物资。免费补给出击也能带回战利品。</p>'}</div>`
}
function workshop(){
 return `${heading('工坊','WORKSHOP　 /　 03')}<div class="columns thirds">${Object.entries(projects).map(([id,[name,desc,mat,num,cost]])=>{
 let k=profile.level[id],c=(k+1)*cost,n=num+k;
 return `<article class="project"><div class="artBig">${icon(id==='pack'?'bag':id==='safe'?'lock':'radar',72)}</div>${head(name,'LV '+k+' / 3')}${gauge(k/3)}<p>${desc}</p>
 ${line(items[mat].n,'在库 '+(profile.stash[mat]||0)+' 件',art(mat))}
 ${btn('project:'+id,k>=3?'已达上限':'升级 · '+n+' 件 + '+money(c)+' CR','cta',k>=3||profile.cash<c||(profile.stash[mat]||0)<n)}</article>`}).join('')}</div><article class="footnote">升级在之后所有行动中生效。${coastal()?'修造棚、海事站和船坞配电室':'机修厂、南棚和配电室'}常有工坊用料，残骸也可能掉落。</article>`
}
function missionView(){
 let s=profile.stats;
 return `${heading('行动委托','DISPATCH　 /　 04')}<div class="columns halves dispatchGrid"><article>${head('委托链','第 '+(Math.floor(s.quests/tasks.length)+1)+' 轮 · 撤离自动结算')}
 ${tasks.map(([name,d,,,c],i)=>line((profile.task===i?'▶ ':profile.task>i?'✓ ':'0'+(i+1)+'　')+name,assignment(tasks[i]),badge('+'+money(c)+' CR',profile.task===i?'gold':''))).join('')}</article>
 <section class="records"><article>${head('行动记录','最近 8 次')}<div class="metric">${[['成功撤离',s.wins],['累计击毁',s.kills],['最高带出',money(s.best)]].map(([t,n])=>`<div><b>${n}</b><small>${t}</small></div>`).join('')}</div>
 ${profile.log.length?profile.log.map(l=>`<div class="record">${escapeText(l)}</div>`).join(''):'<p>还没有完成行动。</p>'}
 <p>每局可推进一份委托。完成第七份后可再次接取。任务之外收集的物品同样能带出。</p>${btn('preview',icon('map')+' 查看行动区域')}</article>${serviceStats()}</section></div>`
}
function lobby(next='base'){
 leavePortrait();
 if(!raid)switchDistrict(profile.district||'ridge');
 view=next;state='lobby';let q=el('menu');q.hidden=false;q.className=view==='base'?'home':'subpage';
 q.innerHTML=navbar()+(view==='base'?landing():`<main>${({box:kitView,shop:storeView,craft:workshop,mission:missionView})[view]()}</main>`);
 climate(profile.diff);if(el('map'))drawMap(el('map'),true);
 if(view==='box')mountPortrait(plan())
 ambience()
}

function guide(){
 const help=[['Y','使用随身工具 · 出发前选择'],['W A S D','移动'],['L / [ ]','锁定或释放 / 调低或调高灵敏度'],['鼠标 / 方向键','拖动环视 · 锁定后直接环视'],['左键 / J','发射 · 拖动模式按住 J 连发'],['右键 / K','按住放大'],['CapsLock / 双击 W','切换冲刺 / 按住冲刺'],['Shift 或 C / Z','蹲下、滑行 / 趴下'],['空格','跳跃 · 贴近矮障碍翻越'],['Q E / Alt + A D','侧倾 / 探步'],['鼠标中键 / N','自由观察 / 切换跟随视角'],['Alt + H','左右换手 · 装填时自动顺延'],['中键 + 右键','单手指向 · 跟随视角中观察手臂'],['F','搜索、开门、操作或中断'],['Tab / M','背包与医疗 / 地图导航'],['H / 4','自动选择急救物资'],['R / 双击 R','装填 / 舍弃剩余能量快速装填'],['1 / 2 / 3','主设备 / 备用 / 缴获设备'],['B / T','切换模式 / 检视'],['G / V / X','震荡 / 近身 / 快速冲击'],['Esc / P','暂停并释放鼠标']];
 return `<div class="guide"><div class="helpList">${help.map(([a,b])=>`<div><kbd>${a}</kbd><span>${b}</span></div>`).join('')}</div>
 <article>${head('回声档案','每区 3 份')}<p>在行动基地选择追踪，或在地图中标记回声舱。靠近启动后在 14 m 内停留 12 秒，取回回声匣。带到任意出口即可交付。空运坪可呼叫接驳机，14 秒后到达，停留 38 秒。</p><p>紫色通讯机会呼叫同伴，绿色维修机恢复附近受损单位，蓝色护盾机带有额外防护。扫描标出物资与巡逻机，护盾可抵消三次命中，虚像引开普通巡逻机。</p></article>
 <article>${head('首次行动',district().name)}<p>键鼠游玩时按 L 可锁定鼠标，按 Esc 释放。默认可拖动环视，点左键或按 J 发射，右键放大时也可按住左键连发。</p><p>走近黄灯箱按 F 搜索。绿灯代表仍有物资，灯灭代表已搜空。一键收取后，点选物品放入保险箱，阵亡也能带回。</p><p>跟随绿色路线到常开撤离区，留在圈内 7 秒。中继台能解锁西侧 4 秒应急口。M 打开地图，可点击任意位置设导航。</p>
 <p>红光巡逻机会追查声响。受伤按 H 自动处理重出血、轻出血、骨折或恢复生命，Tab 可选具体部位和补给。</p>
 <p>按 M 追踪联运，依次到蓝色 A、B 点按 F 登记。接驳停靠时走进对应绿圈 4 秒即可离开。错过班次仍可走常规出口。</p><p>暂停后选「回训练基地」可保留当前局，再从「继续雾线撤离」回来。仅在本标签页保持打开时有效。</p><p>背包、地图与暂停菜单都会暂停单人行动。死亡、超时、放弃或关闭页面会失去未保险的物资。行动途中不支持读档续局。</p>
 <p>在「仓库」里可以旋转、放大角色并选择出击视角。训练基地的发型、耳机和服装显示会一起带过来。局内按 N，手机点「视」，都能切换跟随视角。</p>
 <small>角色与动作来自 COOKIES114 的 Player Framework ${Ridge.version}。伤情模拟沿用 V0.19.3，所有数值仅供游戏。原版实验室可查看历史版本。</small></article></div>`
}
function settings(){
 let s=profile.settings;
 const slider=(k,n,a,b,step)=>`<label class="setting"><span>${n}</span><input type="range" data-slider="${k}" min="${a}" max="${b}" step="${step}" value="${s[k]}"><output>${Number(s[k].toFixed(2))}</output></label>`;
 return `<article>${slider('volume','声音',0,1,.01)}${slider('sens','视角灵敏度',.1,3,.05)}${slider('fov','视野',60,95,1)}
 ${line('画质','影响画面分辨率与阴影细节',`<div class="row">${['流畅','标准','高清'].map((n,i)=>btn('quality:'+i,n,i===s.quality?'active':'')).join('')}</div>`)}
 ${[['invert','反转纵向视角'],['hints','行动提示和路线指引'],['autoScale','帧率不足时降低渲染分辨率']].map(([k,n])=>line(n,'',btn('toggle:'+k,s[k]?'开启':'关闭',s[k]?'active':''))).join('')}
 ${line('局部地图','大屏行动时显示附近道路与路线',btn('toggle:radar',s.radar===false?'关闭':'开启',s.radar!==false?'active':''))}
 ${line('显示模式','推荐全屏游玩',btn('full',icon('full')+' 切换全屏'))}</article>
 ${!raid?`<article>${head('本机进度',canSave&&!brokenSave?'自动存档':'写入受限，请导出')}<p>进度保存在当前浏览器和文件位置。换浏览器、移动文件或转发游戏前，请导出 JSON 存档。</p><div class="row">${btn('export','导出存档')}${btn('import','导入存档')}<input id="choose" type="file" accept=".json,application/json" hidden></div></article>`:''}`
}
function directionalTarget(r){
 if(r.tag&&((!r.tag.id&&dist(r.tag,r.p)<2.7)||(r.tag.id==='signal'&&r.signal)||(r.tag.id==='med'&&r.medOnce)||(r.tag.id==='drop'&&r.drop.box?.opened)))r.tag=null;
 if(r.tag?.id==='sky'&&flightStage(r)==='gone')r.tag=null;
 if(r.tag?.id==='service'&&serviceAt(r)==='gone')r.tag=null;
 if(r.tag)return r.tag;
 const nearest=list=>list.reduce((best,o)=>!best||dist(o,r.p)<dist(best,r.p)?o:best,null);
 const evac=()=>nearest(exits.filter(q=>exitActive(q,r)));
 if(r.left<90)return evac();
 switch(profile.task){
 case 0:
  if(!r.opened)return dist(r.loot[0],r.p)<12?r.loot[0]:nearest(r.loot.filter(o=>!o.opened&&!['body','vault'].includes(o.kind)))||evac();
  break;
 case 1:
  if((r.bag.wire||0)+(r.safe.wire||0)<2){
   const target=nearest([r.loot[1],r.loot[5]].filter(o=>o.bag.wire));
   if(target)return target
  }break;
 case 3:return r.signal?exits.find(o=>o.id==='west'):devices.find(o=>o.id==='signal');
 case 4:
  if(!r.vault){
   const target=r.bag.key||r.safe.key?r.loot.find(o=>o.kind==='vault'):r.loot.find(o=>o.n==='通行证柜'&&o.bag.key);
   if(target)return target
  }break;
 case 5:
  if(r.boss&&!r.bag.core&&!r.safe.core)return r.loot.find(o=>o.bag.core)||evac();
  if(!r.boss)return r.loot.find(o=>o.kind==='vault');
  break
 }
 return evac()
}
function updatePath(){
 let r=raid;if(!r)return;
 let goal=directionalTarget(r);
 if(r.pathAge>0&&goal===r.goal)return;
 r.goal=goal;r.pathAge=.56;
 let path=route(r.p,goal);
 r.path=path;r.guide=goal;
 for(let i=Math.min(15,path.length-1);i>1;i--)if(clear(r.p,path[i],.37,.37,.33)){r.guide=path[i];break}
 if(dist(r.p,goal)<4||clear(r.p,goal,.37,.37,.33))r.guide=goal
}
function drawMap(canvas,mini=false,report=false){
 const g=canvas.getContext('2d'),w=canvas.width,s=w/180,pt=v=>w/2+v*s,v=raid?.p||{x:0,z:70,yaw:0};
 const rect=(x,z,a,d,c)=>{g.fillStyle=c;g.fillRect(pt(x-a/2),pt(z-d/2),a*s,d*s)};
 const path=(pts,c,l,fill=false)=>{g.strokeStyle=c;g.fillStyle=c;g.lineWidth=l;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(pt(x),pt(y)):g.moveTo(pt(x),pt(y)));fill?g.fill():g.stroke()};
 const label=(txt,x,z,size,col,align='center')=>{g.font='bold '+size*s+'px "Microsoft YaHei",sans-serif';g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(txt,pt(x),pt(z))};
 const dot=(x,z,r,c,body='')=>{g.beginPath();g.arc(pt(x),pt(z),s*r,0,TAU);g.fillStyle=c;g.fill();if(body)label(body,x,z+.14,r*1.33,'#102526')};
 g.clearRect(0,0,w,w);g.fillStyle='#14201f';g.fillRect(0,0,w,w);
 const rng=randomSeries(5985);
 for(let k=0;k<20;k++){
 let x=rng(-90,90),z=rng(-90,90);for(let j=0;j<9;j++){let p=[];for(let i=0;i<=50;i++){let a=i*TAU/50,b=(j+1.3)*(2+.24*Math.sin(a*4)+.31*Math.cos(a*3));p.push([x+Math.cos(a)*b,z+Math.sin(a)*b])}path(p,'#8fa87922',.22*s)}}
 for(let j=-80;j<=80;j+=20){path([[-90,j],[90,j]],'#a1b9aa28',s*.18);path([[j,-90],[j,90]],'#a1b9aa28',s*.18)}
 if(polar()){
  rect(0,0,180,180,'#344665');rect(0,0,162,162,'#425665');
  for(let x of [0,-48,47])rect(x,0,8,162,'#293948');
  for(let z of [34,-25])rect(0,z,162,8,'#293948')
 }else if(coastal()){
  rect(0,0,180,180,'#153844');rect(0,0,162,162,'#213136');
  for(let x of [0,-53,38])rect(x,0,8,162,'#405458');
  for(let z of [-25,34])rect(0,z,162,8,'#405458')
 }else{
  rect(0,0,10,162,'#3e4a46');rect(0,3,162,8,'#414c46');rect(31,0,5,162,'#514d41');
 path([[31,-81],[31,81]],'#95835e',.54*s);}path([[-81,-81],[81,-81],[81,81],[-81,81],[-81,-81]],'#889382',s*.62);
 for(let o of walls){
 if(o.tag==='tree'){dot(o.x,o.z,1.7,'#394d3b');continue}
 if(o.y>1.9||o.tag==='loot')continue;
 rect(o.x,o.z,Math.max(.45,o.w),Math.max(.45,o.d),o.tag==='low'?'#908264':'#6b776b')
 }
 for(let l of landmarks)rect(l.x,l.z,l.w,l.d,'#657266');
 if(raid&&!report){
 for(let o of raid.loot)if(!o.opened||tally(o.bag))rect(o.x,o.z,1.46,1.46,o.opened?'#c9d4c3':o.kind==='body'?'#ec9869':'#ffcf66');
 updatePath();let r=raid;g.setLineDash([s*1.7,s*.77]);path([[v.x,v.z],...r.path.map(o=>[o.x,o.z]),[r.goal.x,r.goal.z]],'#7ef6c7',s*.56);g.setLineDash([]);
 if(r.drop.announced&&!r.drop.box?.opened){dot(r.drop.x,r.drop.z,3.31,'#f59851','↓');label('空投',r.drop.x,r.drop.z+6.5,3.4,'#ffbe76')}
 if(r.tag)dot(r.tag.x,r.tag.z,2.25,'#f9bc64','+')
 }
 for(let l of landmarks){g.shadowBlur=4;g.shadowColor='#000';label(l.name,l.x,l.z,mini?5.2:4.3,'#fff7df');g.shadowBlur=0}
 for(let e of exits){let on=exitActive(e,raid);cMark(e,on)}
 const live=raid?.echo?.node||siteArt.recovery.cabinets[(profile.library?.[districtId]||0)%3];
 if(!raid?.bag.tape&&!report){dot(live.x,live.z,3,'#8cdff4','◆');label('回声舱',live.x,live.z-5.3,3.66,'#b6eafe')}
 function cMark(e,on){const color=on?'#8be7bd':'#e6ab61',u=e.x>0?-1:1;dot(e.x,e.z,3.06,color,on?'↗':'×');label(e.n,e.x+u*4.9,e.z,mini?4.64:3.71,color,u<0?'right':'left')}
 for(let o of devices){
  if(o.id==='signal'){dot(o.x,o.z,2.47,'#e8b961','!');label('中继',o.x+4,o.z,3.62,'#e9c881','left')}
  if(o.id==='med'&&!mini&&!raid?.medOnce)dot(o.x,o.z,2.1,'#95efc1','+');
  if(o.station!=null)dot(o.x,o.z,mini?3.45:2.95,raid?.dispatch.step>o.station?'#7fb4a7':'#78dbfa',o.code)
 }
 if(!mini){const o=boxes.find(o=>o.kind==='vault');dot(o.x,o.z,1.74,'#eac087');label('加密箱',o.x,o.z-5,2.84,'#ffda94')}
 label('N',0,-85.5,4.1,'#fff');label('S',0,86.4,3.4,'#b0c6b5');
 g.save();g.translate(pt(v.x),pt(v.z));g.rotate(v.yaw);g.fillStyle='#5ccfff44';g.beginPath();g.moveTo(0,0);g.arc(0,0,17*s,-2.18,-.97);g.fill();
 g.beginPath();g.moveTo(0,-4.05*s);g.lineTo(3.45*s,3*s);g.lineTo(0,1.82*s);g.lineTo(-3.45*s,3*s);g.closePath();g.fillStyle='white';g.lineWidth=s*.55;g.strokeStyle='#33849e';g.stroke();g.fill();g.restore()
}
function mapView(){
 return `<div class="mapLayout"><canvas width="920" height="920" id="mapLarge"></canvas><div>${head(district().name,raid?'地图暂停中':'出击预览')}
 ${echoCard(raid)}
 ${dispatchCard(raid)}
 ${exits.map(o=>line(o.n,o.id==='sky'?flightText(raid):o.id==='service'?serviceLabel(raid):!exitActive(o,raid)?'未开放 · 先启动中继台':'开放 · 留在绿圈 '+exitTime(o)+' 秒',raid?btn('target:'+o.id,Math.round(dist(o,raid.p))+' m ›','',!exitActive(o,raid)&&!(o.id==='sky'&&raid.bag.tape&&flightStage(raid)!=='gone')&&!(o.id==='service'&&serviceAt(raid)==='coming')):'')).join('')}
 ${raid?line('中继台',raid.signal?'已启动':'解锁西侧应急口',btn('target:signal','导航','',raid.signal)):''}
 ${raid&&!raid.medOnce?line('复苏站','每局一次 · 先处理出血',btn('target:med','导航')):''}
 ${raid?.drop?.announced&&!raid.drop.box?.opened?line('应急空投',raid.drop.landed?'已落地 · 有巡逻机靠近':Math.ceil(raid.drop.eta-raid.time)+' 秒后落地',btn('target:drop','导航')):''}
 <p>${raid?'点击地图任意位置设置目标，虚线表示建议步行路线。黄色方块是未搜物资。':'白色箭头是南侧入场点，绿色标记是常开撤离口。'}</p>
 ${raid?btn('autoNav','恢复自动导航','lineBtn'):''}
 <p class="highlight">${assignment(tasks[profile.task])}</p></div></div>`
}
function pocket(bag,where){
 let html='';
 for(let [id,num] of Object.entries(bag)){
 const i=items[id],cap=i.stack;
 for(let j=num;j>0;j-=cap)html+=tile(id,Math.min(j,cap),where+':'+id,selectedId===id&&where==='pick'?'selected':'')
 }
 return html
}
function inventory(){
 let r=raid,o=lootPanel,b=r.bag,i=items[selectedId];
 return `<div class="bagLayout">
 <article>${head('随身背包',packSummary(r))}${gauge(kg(r)/maxWeight())}
 <div class="grid pack">${pocket(b,'pick')}${'<div class="vacant"></div>'.repeat(Math.max(0,maxSlots()-slots(b)))}</div>
 ${head(icon('lock',15)+' 保险箱',tally(r.safe)+' / '+safeSize()+' 件 · 失败保留')}<div class="grid pack safe">${pocket(r.safe,'unseal')}${'<div class="vacant"></div>'.repeat(Math.max(0,safeSize()-tally(r.safe)))}</div>
 ${protectNext(r)&&tally(r.safe)<safeSize()?btn('protectNext','保护最贵藏品 · '+items[protectNext(r)].n+'　+'+money(items[protectNext(r)].value),'secureBtn'):''}
 ${i&&b[selectedId]?`<div class="choice r${i.rank}">${head(i.n,(i.kind==='archive'?'档案':'回收 '+i.value+' CR')+' · '+i.weight+' kg')}<p>${i.desc}</p><div class="row">
 ${i.kind==='med'?btn('use:'+i.id,'使用','active'):i.kind==='gun'&&i.id!==r.primary?btn('field:'+i.id,r.slot===i.id?'已装备':'装备到 3 号位','active',r.slot===i.id):''}${i.id==='tape'?badge('已锁定 · 撤离后自动交付','gold'):btn('seal:'+i.id,'放入保险箱','',i.kind==='gun')+btn('drop:'+i.id,o?'放回容器':'丢到脚下')}</div></div>`:'<small>点选背包物资以使用、保护或移出。点击保险箱物品即可取回。</small>'}
 </article>
 <div>${o?`<article>${head(o.n,money(calc(o.bag,'value'))+' CR')}<div class="grid pack">${pocket(o.bag,'take')||'<p>已搜空</p>'}</div>${btn('takeBest',o.bag.tape?'优先收取回声匣':'优先收取高价值物资','secureBtn',!tally(o.bag))}${btn('takeAll',(isTouch?'一键收取 ':'一键收取  [ F ] ')+icon('go'),'cta',!tally(o.bag))}<p>${o.kind==='archive'?'回声匣占一格，不能丢弃或放入保险箱，撤离后自动交付。':'点击单件收取。带出后可在交易页出售。'}</p></article>`:''}
 <article>${head('行动状态',fmt(r.left))}${line(items[r.slot].n,'备用 · 短波 K12'+(r.field?'　缴获 · '+items[r.field].n:''),r.mag[r.slot]+' / '+available(r))}${line('新物资估值','本局已搜 '+r.opened+' 箱，击毁 '+r.kills,money(haul(r))+' CR')}
 ${head('护甲耐久',Lab.weight().toFixed(1)+' kg')}<div class="list2">${parts.filter(p=>r.armor[p.id]).map(p=>`<div class="bodyrow">${p.name}<small>${Math.ceil(Lab.A[p.id].hp)}/${p.max}</small>${gauge(Lab.A[p.id].hp/p.max)}</div>`).join('')||'<small>未携带护甲</small>'}</div></article></div>
 <article>${head('身体状况','HP '+Math.ceil(Lab.S.hp))}<div class="health"><div class="bodymap">${Lab.healthMap}</div><div>${Lab.S.p.map((q,j)=>btn('part:'+j,`<span>${names[j]}</span><b>${q.lost?'缺失':Math.ceil(q.h)+' / '+q.max}</b>${gauge(q.h/q.max,q.h/q.max<.45?'#f18866':'')}`,'bodyrow '+(r.selected===j?'active':''))).join('')}</div></div>
 ${line(names[r.selected],injuryDetail(r.selected),btn('firstaid','H 急救','active'))}
 <div class="list2">${[['水分',Lab.S.water],['饱食',Lab.S.food],['意识',Lab.S.aware],['疲劳',Lab.S.fatigue],['恐惧',Lab.S.fear],['操控',Lab.handling()]].map(([k,n])=>`<div class="bodyrow">${k}<b>${Math.round(n)}</b>${gauge(n/100)}</div>`).join('')}</div>
 <p>可先点选身体部位，再从背包使用物资。H 会按伤情自动选择。</p></article></div>`
}
function injuryDetail(i){
 let q=Lab.S.p[i],a=[];if(q.lost)return '部位已缺失';if(q.f)a.push(q.f===2?'严重骨折':'骨折');
 for(let w of q.w){if(w.bleeding)a.push(w.kind==='heavy'?'重出血':'轻出血');if(w.swollen)a.push('肿胀')}
 if(q.lock)a.push('恢复锁定');if(Lab.pain(i)>5)a.push('疼痛 '+Math.round(Lab.pain(i)));return a.join(' · ')||'无明显异常'
}
function available(r){return r.reserve[r.slot]+(r.slot==='side'?0:30*(r.bag.cell||0))}
function pauseBody(){
 return `<div class="pauseBody"><p>${raid.practice?'无损练习 · 仓库、经验和委托均不变化。':'本局已暂停，离开页面将视为放弃行动。'}</p>${btn('resume','继续行动  '+icon('go'),'cta')}${btn('pack',icon('bag')+' 背包与医疗')}${btn('map',icon('map')+' 行动地图')}${btn('guide',icon('info')+' 操作与规则')}${btn('settings',icon('settings')+' 设置')}${returnButton('回训练基地 · 暂存本局')}${raid.practice?btn('base','退出练习') :btn('abandon','放弃行动','danger')}</div>`
}
function showPanel(type,body,title,size=''){
 let m=el('modal');overlay=type;m.hidden=false;m.innerHTML=`<div class="dialog ${size}"><div class="modalHead"><div><small class="eyebrow">FOGLINE　/　${district().name}</small><h2>${title}</h2></div>${type!=='result'?btn('close',icon('close')+' '+(raid&&type!=='settings'&&type!=='guide'?'继续':'返回'),'close'):''}</div><div class="scroll">${body}</div></div>`;
 if(el('mapLarge'))drawMap(el('mapLarge'))
}
function openOverlay(type,o=null){
 if(raid&&!raid.ended){state='pause';clearInput();releaseCursor();el('hud').hidden=true}
 if(type==='bag'){if(!o&&overlay!=='bag')sound('bag');if(lootPanel!==o)selectedId='';lootPanel=o;showPanel(type,inventory(),'背包与医疗','wide')}
 if(type==='map')showPanel(type,mapView(),'行动地图','large');
 if(type==='pause')showPanel(type,pauseBody(),'行动暂停','small');
 if(type==='guide')showPanel(type,guide(),'操作与规则','large');
 if(type==='settings')showPanel(type,settings(),'设置与存档','medium');
 ambience()
}
function hidePanel(){el('modal').hidden=true;el('modal').innerHTML='';overlay='';lootPanel=null;selectedId=''}
function closePanel(){
 if(overlay==='result'){toBase();return}
 if(raid&&['guide','settings','abandon'].includes(overlay)){openOverlay('pause');return}
 if(raid)resumeGame();else hidePanel()
}
function endScreen(){
 const r=raid;
 state='result';clearInput();releaseCursor();el('hud').hidden=true;ambience();sound(r.win?'extract':'fail');
 let a=r.win?{...r.bag}:{};delete a.tape;
 for(let [id,n] of Object.entries(r.safe))add(a,id,n);
 if(r.primary&&(r.win||r.cost))add(a,r.primary);
 showPanel('result',`<div class="result"><h1 class="${r.win?'win':'loss'}">${r.win?'撤离成功':'行动失败'}</h1><p>${r.reason}　 /　 ${fmt(r.time)}　 /　 ${modes[r.diff].n}</p>
 <div class="metric">${[['击毁',r.kills],['物资箱',r.opened],['新带出估值',money(r.haul)],['行动经验','+'+r.xp]].map(([k,n])=>`<div><b>${n}</b><small>${k}</small></div>`).join('')}</div>
 ${r.practice?'<p>练习结束，物资、经验与委托进度保持不变。</p>':line(r.task[0],r.done?'委托完成 · 酬金 +'+money(r.reward)+' CR':'委托未完成 · '+assignment(r.task),badge('+'+money(r.payout+r.reward+r.bonus+r.archiveReward)+' CR','gold'))}
 ${archiveResult(r)}
 ${fieldSummary(r)}
 ${r.practice?head('模拟带出物资','仅供练习'):head('已送回仓库',r.win?'剩余护甲一并回收':'仅保留保险箱与投保主设备')}<div class="grid pack">${Object.entries(a).map(([k,n])=>tile(k,n)).join('')||'<small>无</small>'}</div>
 ${btn('base','返回行动基地 '+icon('go'),'cta')}${returnButton()}</div>`,'行动报告','medium');drawRouteReport(r)
}
function toBase(){
 clearInput();cleanupScene();raid=null;el('film').style.cssText='';el('film').className='';hidePanel();el('hud').hidden=true;lobby()
}
const labFrames=new Map();
function pauseLab(){
 const doc=labFrame?.contentDocument,run=doc?.getElementById('run');
 if(doc?.pointerLockElement)doc.exitPointerLock();
 if(run?.textContent.includes('Pause'))run.click();
 if(labFrame)labFrame.hidden=true
}
function original(version='0.20.6'){
 if(raid)return;
 state='lab';let q=el('lab');q.hidden=false;
 if(!labFrame)q.innerHTML=`<div class="labHead">${btn('backLab','‹ 返回游戏')}${returnButton()}<b>PLAYER FRAMEWORK</b>${btn('labVersion:0.20.6','V0.20.6')}${btn('labVersion:0.19.3','V0.19.3')}<span>原版实验室 · 不影响行动存档</span></div>`;
 if(labFrames.get(version)!==labFrame)pauseLab();
 if(!labFrames.has(version)){
  const frame=document.createElement('iframe');frame.title='Player Framework V'+version;
  frame.srcdoc=version==='0.20.6'?CURRENT:ORIGINAL;q.appendChild(frame);labFrames.set(version,frame)
 }
 labFrame=labFrames.get(version);labFrame.hidden=false;
 for(const button of q.querySelectorAll('[data-a^="labVersion:"]'))button.classList.toggle('active',button.dataset.a==='labVersion:'+version)
}

function confirmDialog(title,caption,act,ok){
 showPanel(act,`<p>${caption}</p><div class="row">${btn('close','取消') }${btn('yes:'+act,ok,'danger')}</div>`,title,'small')
}
let importing=null;
function processButton(code){
 const [k,id]=code.split(':'),p=profile,r=raid,part=parts.find(o=>o.id===id),i=items[id];
 if(!code)return;
 if(k==='startView'&&state==='lobby'&&view==='box'){
  p.settings.follow=id==='follow';save();
  showStartView();return
 }
 if(k==='portrait'||k==='motion'||k==='inspect'){selectPortrait(k,id);return}
 if(expeditionMenu(k,id))return;
 if(k==='training'){goTraining();return}
 if(k==='district'&&state==='lobby'&&!raid&&Object.hasOwn(districts,id)){
  if(id!==districtId){p.district=id;switchDistrict(id);save();lobby()}
  return
 }
 if(k==='remember'||k==='recall'){presetAction(k,id);return}
 if(k==='stock'||k==='shopBuy'){shopTab=k==='stock'?'sell':'buy';lobby('shop');return}
 if(k==='nav'){if(id==='lab')original();else lobby(id);return}
 if(k==='labVersion'){original(id);return}
 if(k==='backLab'){pauseLab();el('lab').hidden=true;lobby(view);return}
 if(k==='deploy'||k==='loan'||k==='practice'){deploy(k==='loan',k==='practice');return}
 if(k==='preview'||k==='map'||k==='pack'||k==='guide'||k==='settings'){openOverlay(k==='preview'?'map':k==='pack'?'bag':k);return}
 if(k==='full'){
  if(!document.fullscreenElement&&!document.documentElement.requestFullscreen){toast('此浏览器不支持全屏，可使用 F11',true);return}
  (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('浏览器未允许全屏，可使用 F11',true));return
 }
 if(k==='close'){closePanel();return}
 if(k==='resume'){resumeGame();return}
 if(k==='base'){toBase();return}
 if(k==='abandon'){confirmDialog('放弃本局？','将失去未受保护的装备和物资，保险箱和投保主设备会送回仓库。','abandon','确认放弃');return}
 if(k==='quality'||k==='toggle'){
 if(k==='quality')p.settings.quality=+id;else p.settings[id]=id==='radar'?p.settings[id]===false:!p.settings[id];
 resolution=1;resize();save();openOverlay('settings');return
 }
 if(k==='export'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));
 a.download='Fogline-'+new Date().toISOString().slice(0,10)+'.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);return
 }
 if(k==='import'){el('choose').click();return}
 if(k==='yes'){
 if(id==='abandon')settle(false,'主动放弃');
 if(id==='import'&&importing){
 try{const prev=localStorage.getItem(SAVE);if(prev)localStorage.setItem(SAVE+'.preImport',prev);
 localStorage.setItem(SAVE,JSON.stringify(importing));profile=importing;lastSave=JSON.stringify(profile);canSave=true;brokenSave=false;resize();hidePanel();lobby();toast('存档已导入，覆盖前进度已备份')}
 catch(e){toast('导入失败 · '+e.message,true)}
 importing=null;
 }
 if(id==='sellRare'){
 let total=0;for(let [id,n] of Object.entries(p.stash))if(items[id].kind==='loot'&&!['wire','bolt','chip'].includes(id)){total+=items[id].value*n;delete p.stash[id]}
 p.cash+=total;save();hidePanel();lobby('shop');toast('已出售藏品 +'+money(total)+' CR')
 }
 return
 }
 if(k==='sellRare'){confirmDialog('出售全部藏品？','出售所有徽记、金条、晶片、黑匣子和极光核心。保留铜线圈、机械零件、控制板、整备物资和通行证。','sellRare','确认出售');return}
 if(r){
 if(k==='target'||k==='autoNav'){
 r.tag=k==='target'?exits.concat(devices,r.drop,r.echo.node).find(o=>o.id===id):null;r.pathAge=0;resumeGame();return
 }
 if(k==='firstaid'){medicine('quick',true);return}
 if(k==='use'){medicine(id);return}
 if(k==='field'){useFieldGear(id);return}
 const o=lootPanel,b=r.bag;
 if(k==='takeBest'&&o)takeValuables(o,r);
 if(k==='protectNext'&&protectNext(r))exchange(protectNext(r),r.bag,r.safe);
 if(k==='takeAll'&&o){
 let taken=0;for(let [id,n] of Object.entries(o.bag))for(let j=0;j<n;j++){if(exchange(id,o.bag,b,false))taken++;else break}
 if(tally(o.bag))toast('已收取 '+taken+' 件 · 空间或负重不足',true);
 if(taken)sound('pickup')
 }
 if(k==='pick')selectedId=selectedId===id?'':id;
 if(k==='part')r.selected=+id;
 if(k==='take'&&o)exchange(id,o.bag,b);
 if(k==='seal')exchange(id,b,r.safe);
 if(k==='unseal')exchange(id,r.safe,b);
 if(k==='drop')loose(id,b);
 if(!b[selectedId])selectedId='';
 if(overlay==='bag'){
 let q=el('modal').querySelector('.scroll'),top=q.scrollTop;
 q.innerHTML=inventory();q.scrollTop=top
 }
 return
 }
 switch(k){
 case 'diff':p.diff=+id;break;
 case 'equip':p.primary=p.primary===id?'':id;break;
 case 'insure':p.insured=!p.insured;break;
 case 'inc':if((p.plan[id]||0)<Math.min(p.stash[id]||0,8))add(p.plan,id);break;
 case 'dec':if(p.plan[id])add(p.plan,id,-1);break;
 case 'empty':p.plan={};break;
 case 'default':p.plan={...initialPlan};break;
 case 'refill':{
 const {cost,list}=shortages(p);
 if(p.cash<cost){toast('还需要 '+money(cost-p.cash)+' CR',true);return}
 for(let [id,n] of Object.entries(list))add(p.stash,id,n);p.cash-=cost;toast(cost?'已补齐预设 · −'+money(cost)+' CR':'预设中的物资已备齐');break
 }
 case 'wear':if(p.armor[id])p.wear[id]=!p.wear[id];break;
 case 'plate':if(p.cash>=part.price&&!p.armor[id]){p.cash-=part.price;p.armor[id]=part.max;p.wear[id]=true}break;
 case 'repair':{let cost=gearCost(part);if(cost<=p.cash&&p.armor[id]){p.cash-=cost;p.armor[id]=part.max}break}
 case 'shop':shopTab=id;break;
 case 'buy':if(p.cash>=i.cost&&i.kind!=='loot'&&i.kind!=='archive'){p.cash-=i.cost;add(p.stash,id);sound('pickup');toast('已购入 '+i.n+'  ×1')}break;
 case 'sell':if(p.stash[id]){add(p.stash,id,-1);p.cash+=i.value;toast('已回收 +'+i.value+' CR')}break;
 case 'project':{let [, ,m,num,cost]=projects[id],lv=p.level[id],n=num+lv,c=cost*(lv+1);
 if(lv<3&&p.cash>=c&&p.stash[m]>=n){p.level[id]++;p.cash-=c;add(p.stash,m,-n);sound('extract');toast('升级完成')};break}
 default:return
 }
 let last=el('menu').scrollTop;save();lobby(view);el('menu').scrollTop=last
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-a]');if(b&&!b.disabled){listen();sound('ui');processButton(b.dataset.a);return}
 const part=e.target.closest('[data-part]');if(part&&overlay==='bag')processButton('part:'+part.dataset.part);
 if(e.target.id==='mapLarge'&&raid){let box=e.target.getBoundingClientRect();raid.tag={x:clamp((e.clientX-box.left)/box.width*180-90,-79,79),z:clamp((e.clientY-box.top)/box.height*180-90,-79,79),n:'标记地点'};raid.pathAge=0;resumeGame()}
});
document.addEventListener('input',e=>{const k=e.target.dataset.slider;if(k){profile.settings[k]=+e.target.value;e.target.nextElementSibling.textContent=e.target.value;ambience()}});
document.addEventListener('change',async e=>{
 if(e.target.dataset.slider){save();sound('ui');return}
 if(e.target.id!=='choose'||!e.target.files[0])return;
 try{
 let file=e.target.files[0];if(file.size>128000)throw new Error('文件过大');
 const p=JSON.parse(await file.text());if(!checkSave(p)||p.pending)throw new Error('格式不兼容或不是基地存档');
 if(raid||overlay!=='settings')return;importing=p;
 confirmDialog('导入存档？','将切换为 '+money(p.cash)+' CR、成功撤离 '+p.stats.wins+' 次的进度。当前进度会在本机保留一个导入前备份。','import','导入')
 }catch(err){toast('导入失败 · '+err.message,true)}
});
function newHud(){
 clearTimeout(toastTimer);el('notice').className='';
 el('menu').hidden=true;el('menu').innerHTML='';nextHud=0;
 el('vital').innerHTML=`<div id="sil"></div><div class="vdata"></div>`;
 el('scanMarks').innerHTML='';hudHTML(el('ammo'),'');el('confirm').innerHTML='';el('hit').className='';hudHTML(el('clock'),'');el('film').className='inGame';
 el('touch').innerHTML=isTouch?`<div id="pad"><i></i></div><div class="touchTop">${[['Pause','Ⅱ'],['KeyM','图'],['Tab','包'],['KeyY','技'],['KeyN','视']].map(([k,t])=>`<button data-key="${k}">${t}</button>`).join('')}</div><div class="touchMain">${[['KeyF','搜'],['KeyH','医'],['KeyR','装'],['Aim','瞄'],['Space','跳'],['KeyC','蹲'],['Sprint','跑'],['Digit2','切'],['Fire','射击']].map(([k,t])=>`<button data-key="${k}">${t}</button>`).join('')}</div>`:'';
 updateHud(true)
}
let nextHud=0;
// The HUD is redrawn only when its rendered value changes.
function hudHTML(node,html){
 if(node.lastHudHTML!==html){node.innerHTML=html;node.lastHudHTML=html}
}
function localHint(r){
 if(r.danger)return '⚠ 巡逻机已发现你';
 if(r.drop.announced&&!r.drop.box?.opened)return r.drop.landed?(isTouch?'空投已抵达 · 点「图」查看':'空投已抵达 · M 查看'):'空投倒计时 '+Math.ceil(r.drop.eta-r.time)+' s';
 const obj=r.interact;
 if(obj?.opened&&obj.bag)return '还剩 '+tally(obj.bag)+' 件物资';
 if(!r.opened&&!r.tag&&!r.use&&r.time<7&&profile.settings.hints)return isTouch?'靠近黄灯箱点「搜」 · 点「图」看路线':'靠近黄灯箱按 F 搜索 · M 查看路线';
 let near=0;
 for(const o of r.loot)if((!o.opened||tally(o.bag))&&dist(o,r.p)<4+profile.level.radio*6)near++;
 return near?'附近有 '+near+' 处物资':isTouch?'点「图」查看地图 · 点「包」整理物资':'M 查看地图　 Tab 背包'
}
function updateHud(force=false){
 let r=raid,v=r.p,k=Lab.K,s=Lab.S,aim=Lab.ads,u=r.time;
 el('film').style.boxShadow=`inset 0 0 15vw rgba(${r.flare?'76,200,255':r.hit||s.hp<65?'148,27,10':'6,13,18'},${clamp(.19+r.hit+(100-s.hp)*.006+r.flare,.12,.94)})`;
 el('film').style.backgroundColor=!Lab.awake()?'rgba(3,8,11,.93)':'transparent';
 el('hit').style.opacity=r.hit*1.5;el('hit').style.transform='rotate('+r.hitAngle+'rad)';
 el('confirm').className=r.marker>0?r.critical?'crit':'show':'';
 let ret=el('sight');ret.style.setProperty('--gap',(6+v.kick*18+Math.hypot(v.vx,v.vz)*1.25)*(1-aim)+'px');ret.className=aim>.83?'ads':'';ret.style.opacity=canAct()?'1':'0';
 let deg=(Math.round(v.yaw*180/PI)+360)%360;
 if(r.heading!==deg){
  let comp='';for(let i=-4;i<=4;i++){let start=Math.round(deg/15)*15+i*15,num=(start+360)%360;comp+=`<span class="${num%45?'':'cardinal'}" style="left:calc(50% + ${(start-deg)*4.9}px)">${num%45?num:['北','NE','东','SE','南','SW','西','NW'][num/45]}</span>`}
  el('compass').innerHTML=comp+'<b>⌃</b>';r.heading=deg}
 updatePath();
 let target=r.guide,goal=r.goal,ang=turn(Math.atan2(target.x-v.x,v.z-target.z)-v.yaw),md=el('marker'),x=clamp(.5+ang/(eye.fov*PI/180*eye.aspect),.31,innerWidth<=760?.75:.805);
 let show=profile.settings.hints||!!r.tag,range=dist(v,goal);
 md.hidden=!show||Lab.ext>0||r.use||aim>.45||range<2.1;
 if(!md.hidden){md.style.left=x*100+'%';md.className=exits.includes(goal)&&exitActive(goal,r)?'green':'amber';
 hudHTML(md,`<div style="transform:rotate(${ang.toFixed(3)}rad)">${icon('up',22)}</div><b>${profile.task===5&&!r.boss&&goal.kind==='vault'?'北库警戒区':goal.n}　${Math.round(range)} m</b>`)}
 if(!force&&u<nextHud)return;
 nextHud=u+.075;radarFrame(r);instrumentHud(r);
 const injury=Lab.injuries.filter(w=>w.bleeding),heavy=injury.filter(w=>w.kind==='heavy').length,fract=s.p.some(q=>q.f>0);
 let stateText=Lab.ext?'撤离中':v.sprinting?'冲刺':!Lab.awake()?'昏迷':!Lab.walk()?Lab.limp()?'跛行':'爬行':k.stance==='stand'?'站立':k.stance==='crouch'?'蹲伏':'卧倒';
 hudHTML(el('sil'),Lab.healthMap);
 let status=[heavy?'重出血 ×'+heavy:'',injury.length-heavy?'轻出血 ×'+(injury.length-heavy):'',fract?'骨折':'',s.dizzy>10?'眩晕':'',s.enhancer?'强化中':'',s.painkiller?'镇痛中':''].filter(Boolean);
 hudHTML(el('vital').querySelector('.vdata'),`<div class="fxText">${status.join(' · ')}</div><div class="hp"><b>${Math.ceil(s.hp)}</b> HP <span>${stateText}</span></div>${gauge(s.hp/100,s.hp<48?'#ff8664':'#edf1dc')}${gauge(v.stam/100,'#75dab5')}<div class="met">${icon('drop',14)}${Math.ceil(s.water)}　食 ${Math.ceil(s.food)}　甲 ${Math.ceil(Object.values(Lab.A).filter(q=>q.on).reduce((n,q)=>n+q.hp,0))}</div>`);
 hudHTML(el('ammo'),`<small>${items[r.slot].n}　 <strong>${['单发','三连','自动','锁定'][r.mode]}</strong></small><div><b class="${r.mag[r.slot]<5?'badText':''}">${String(r.mag[r.slot]).padStart(2,'0')}</b> / ${available(r)}</div><span>${icon('bag',14)} ${slots(r.bag)}/${maxSlots()}　${kg(r).toFixed(1)} kg　${money(haul(r))} CR</span>`);
 hudHTML(el('clock'),`<b class="${r.left<60?'badText':''}">${icon('clock',16)} ${fmt(r.left)}</b><small>${r.practice?'无损练习':modes[r.diff].n} · 击毁 ${r.kills}</small>`);
 let current=Math.min(r.task[3],r.task[2](r));r.feed=r.feed.filter(f=>f.t>u);
 const objective=`<b>${icon('mission',15)} ${r.task[0]}　${current}/${r.task[3]}</b><span>${current>=r.task[3]?'目标达成 · 前往撤离区':assignment(r.task)}</span><small>${localHint(r)}</small>`+r.feed.map(f=>`<div>${escapeText(f.text)}</div>`).join('');
 hudHTML(el('objective'),objective);
 let a=r.use||r.reload,job=Lab.job,med=Lab.med,display='';
 if(!Lab.awake())display='意识丧失 '+Math.ceil(s.blackout);
 else if(a||job||med||Lab.ext||r.aid){
 let left=a?.left||job?.left||med?.left||Lab.ext||r.aid,total=a?.duration||a?.t||job?.m[3]||(med?30:r.aid?4:r.exit?exitTime(r.exit):1);
 let title=r.use?r.use.o.id==='recorder'?'正在连接回声舱':r.use.o.station!=null?'登记 '+r.use.o.n:r.use.o.id?'正在启动中继台':'搜索 '+r.use.o.n:r.reload?'重新装填':job?'使用 '+items[job.m[0]].n:med?'复苏站运行中':r.aid?'使用复苏盒':'撤离 · '+r.exit.n;
 display=`${title}　 ${left.toFixed(1)} s${gauge(1-left/total)}<small>${Lab.ext?'离开绿圈取消':isTouch?'再点「搜」中止':'F 中止'}</small>`
 }else if(echoPrompt(r))display=echoPrompt(r);
 else if(r.locked)display=r.locked==='service'?serviceLabel(r):'应急口未供电 · 前往中继台';
 else if(r.interact)display=`<kbd>${isTouch?'搜':'F'}</kbd> ${r.interact.o?'开启':r.interact.id?'使用':r.interact.opened?'继续收取':'搜索'}　${r.interact.n}`;
 else if(injury.length||fract)display=isTouch?'点「医」急救 · 点「包」查看伤情':'<kbd>H</kbd> 急救　 <kbd>Tab</kbd> 查看伤情';
 else if(r.mode===3)display='<kbd>B</kbd> 解除锁定';
 else if(!r.mag[r.slot])display=isTouch?'点「装」装填 · 点「切」换备用':'<kbd>R</kbd> 装填 / <kbd>2</kbd> 备用';
 hudHTML(el('interact'),display);el('interact').hidden=!display;
 el('quick').classList.toggle('closeView',Lab.ads>.24||r.inspect>0);
 hudHTML(el('quick'),`<div class="lockHelp">${locked?'L 释放':'<kbd>L</kbd> 锁定鼠标 · 拖动环视'}</div><div><kbd>H</kbd> 急救 ${(r.bag.aid||0)+(r.bag.band||0)+(r.bag.cat||0)+(r.bag.splint||0)}</div><div><kbd>G</kbd> 震荡 ${r.bag.emp||0}</div><div><kbd>Tab</kbd> 背包</div><div><kbd>M</kbd> 地图</div><div><kbd>N</kbd> 视角</div><div><kbd>P</kbd> 暂停</div>`)
}
