// Small original landscape vignettes mirror the selected district in the 3D viewport.
function vista(id){
 const [top,base,far,near,front,sun]=({
  ridge:['#506f83','#f6bf82','#967e66','#4c5147','#182c2e','#ffdf9a'],
  bay:['#416f87','#9ed7ca','#517c89','#305561','#102c38','#ffb46d'],
  polar:['#091733','#34758b','#5789ac','#254460','#102639','#99f2f3']
 })[id];
 let seed=randomSeries(2294),detail='';
 const stars=Array.from({length:24},()=>`<circle cx="${seed(0,160)}" cy="${seed(1,45)}" r="${seed(.18,.65)}" fill="#caeeee"/>`).join('');
 if(id==='polar'){
  detail=`<g fill="#dceffe"><path d="M0 43 18 25l16 14-14-6-6 2 3-5zM73 44l20-17 7 9 12-20 26 25-15-6-12-12-4 11-9 6-6-9z"/></g>
  <g transform="translate(69 35) rotate(19)"><path d="M-32-12Q0 35 32-12Z" fill="#b1dce6"/><path d="M-32-12Q0-8 32-12Q1-17-32-12" fill="#427497"/><path d="M-27-12 0-29 27-12M0-29V7M-15-11 0 10 15-11" stroke="#b9e1fa" stroke-width="1.35" fill="none"/><circle cy="-29" r="3" fill="#ffb870"/></g>
  <path d="M65 40h8l9 22h-7l-6-17-8 17h-7z" fill="#18344c"/>
  <path d="M112 40q9 16 26 4L124 51v10h-4V49z" fill="#b6cddd"/><path d="M94 55h44v7H94z" fill="#294159"/><path d="M97 57h6v2h-6zm10 0h8v2h-8zm12 0h6v2h-6zm10 0h6v2h-6z" fill="#ffd58a"/>`
 }else if(id==='bay'){
  detail=`<path d="M0 47H160V93H0z" fill="#397383"/>
  <path d="M88 61l7-33h10l7 33z" fill="#e7e2c4"/><path d="M91 46l2-8h14l2 8zM91 27v-3h18v3zm0-12 9-6 9 6z" fill="#ba5637"/>
  <path d="M96 15h8v9h-8z" fill="#ffd18d"/><path d="M99 19 0 34V22zm1 0 60-9v9z" fill="#fff2bc" opacity=".44"/>
  <path fill="#193d4e" d="M16 50V20h4v30zm3-27 39-5v3l-39 4zM31 50V24h3v26M14 44l22-23-2 5-20 22zm-7 8h44v4H7z"/>
  <path d="M0 60h35m-15 3h40m36-6h58M57 52h16m-32 6h18m72-6h24" stroke="#82bbb6"/>`
 }else{
  detail=`<path d="m66 46 27-26 16 18-16-9-7 5 4-8z" fill="#f9dbb5"/>
  <g fill="#273538" stroke="#26393a"><path d="M63 55l9-43 8 43h-2l-6-35-7 35z"/><path fill="none" d="M72 9v9m-10 9h19m-22 8h26M66 46l10-18m1 17L67 28M0 12q33 20 65 15m14 0q37 5 81-17M0 20q33 18 65 15m14 0q37 5 81-17"/></g>
  <path d="M32 58V45h38v13h5V42l31-4v4H81v16z" fill="#374341"/><path d="M35 48h32v3H35z" fill="#eeb770"/><path d="M91 63h40V49H91z" fill="#ab5031"/>`
 }
 const pine=Array.from({length:18},(_,i)=>{
  const x=i<9?seed(0,31):seed(131,160),h=seed(7,30);
  return `<path d="M${x} ${63-h}l${-h*.2} ${h*.66}h${h*.08}l${-h*.16} ${h*.39}h${h*.56}l${-h*.16} ${-h*.39}h${h*.08}z"/>`
 }).join('');
 return `<svg aria-hidden="true" class="vista" viewBox="0 0 160 92" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="sky${id}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".68" stop-color="${base}"/></linearGradient>
 <linearGradient id="haze${id}" x2="0" y2="1"><stop stop-color="${front}" stop-opacity="0"/><stop offset="1" stop-color="${front}"/></linearGradient></defs>
 <rect width="160" height="92" fill="url(#sky${id})"/>
 ${id==='polar'?stars+'<path d="M-5 32C50-4 92 44 165-3" stroke="#90ffdd" opacity=".41" stroke-width="8" fill="none"/><path d="M-5 33C50 7 100 47 165-2" stroke="#94ffe2" opacity=".77" stroke-width="2" fill="none"/>':'<circle cx="119" cy="24" r="13" fill="'+sun+'"/>'}
 <path fill="${far}" d="M0 42 18 25l17 13 12-8 15 14 14-9 17-15 7 15 12-19 30 25 18-8v37H0Z"/>
 <path fill="${near}" d="M0 30 23 47l11-7 31 8 38-7 10 3 47-15v49H0z"/>
 ${detail}<g fill="${front}">${id!=='bay'?pine:''}<path d="M0 55 42 62l42-3 7 3 69-6v36H0z"/></g>
 <path fill="url(#haze${id})" d="M0 39h160v34H0z"/></svg>`
}
function districtPicker(){
 return `<div class="sectorSelect" role="group" aria-label="选择行动区域">${['ridge','bay','polar'].map(id=>{
  const d=districts[id];
  return `<button class="sectorCell ${id===districtId?'current':''}" data-a="district:${id}" aria-pressed="${id===districtId}">${vista(id)}<em>${d.code}</em><span>${d.name}</span>${id==='polar'?'<i>新</i>':''}</button>`
 }).join('')}</div>`
}
function instrumentCards(){
 const id=equipped(),tool=instruments[id];
 return `<section class="rigChooser">
  <div class="split"><b>随身工具</b><small>${isTouch?'点「技」':'按 Y'} · 充能 ${cooldown(id)} s</small></div>
  <div role="group" aria-label="选择随身工具">${Object.entries(instruments).map(([k,t])=>`<button data-a="instrument:${k}" aria-pressed="${k===id}">${glyph(k)}<span>${t.n}</span></button>`).join('')}</div>
  <p>${tool.desc}</p></section>`
}
function echoBrief(){
 const active=profile.trackEcho,id=districtId,index=(profile.library?.[id]||0)%3;
 return `<section class="echoBrief"><button data-a="library" class="album">
  <svg viewBox="0 0 44 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect width="38" height="30" x="3" y="5" rx="4"/><rect x="7" y="10" width="30" height="15" rx="3"/><circle cx="14" cy="17" r="3"/><circle cx="30" cy="17" r="3"/><path d="m10 35 3-6h18l3 6m-16-18h8"/></svg>
  <span>回声档案　${totalEcho()} / 9<small>${echoSites[id].nodes[index][2]}　·　档案库 ›</small></span></button>
  <button class="trackEcho" data-a="trackEcho" aria-pressed="${!!active}">${active?'✓ 追踪中':'追踪回声'}</button></section>`
}
function tapeLibrary(){
 return `<div class="archiveLead"><div>从回声舱取回档案，带到任意出口。首次收录 +1,200 CR，再次回收 +450 CR，空运另加 900 CR。</div><span>空运交付　${profile.library?.flights||0} 次</span></div>
 <div class="recordShelf">${['ridge','bay','polar'].map(id=>{
  const count=foundEcho(id),k=Object.keys(instruments).find(k=>instruments[k].district===id);
  return `<article class="collection"><header>${vista(id)}<b>${districts[id].name}　${count} / 3</b></header>
  <div class="benefit">${glyph(k)}${instruments[k].n}　充能 −${count*2} 秒</div>
  ${echoSites[id].nodes.map(([x,z,title,body,notes],i)=>{
   const unlocked=i<count;
   return `<div class="recordEntry ${unlocked?'open':''}"><h3><small>0${i+1}</small>${unlocked||count===i?title:'等待解锁'}</h3>
   ${unlocked?`<p>${body}</p><button data-a="listen:${id}-${i}" aria-label="播放${title}"><span>▶　播放</span><span class="wave">${Array.from({length:29},(_,j)=>'<i style="height:'+(3+notes[j%6]*(1+Math.sin(j*3.45))*.014)+'px"></i>').join('')}</span></button>`:
    `<small>${i===count?'下次出发可收录':'先带回上一份回声匣'}</small>`}</div>`
  }).join('')}
  ${btn('trackRegion:'+id,id===districtId&&profile.trackEcho?'正在追踪 · 返回行动':'追踪此区域　›','trace')}</article>`
 }).join('')}</div><p class="archiveTip">一份新档案使对应工具的充能时间缩短 2 秒，每种最多缩短 6 秒。练习模式保留完整流程，不计入收藏。</p>`
}
function expeditionMenu(k,id){
 if(state!=='lobby'||raid)return false;
 if(k==='library'){showPanel('library',tapeLibrary(),'回声档案　'+totalEcho()+' / 9','large');return true}
 if(k==='listen'&&overlay==='library'){
  const [region,num]=id.split('-');
  if(Object.hasOwn(echoSites,region)&&/^[012]$/.test(num)&&Number(num)<foundEcho(region)){
   echoMusic(region,Number(num));toast('播放 · '+echoSites[region].nodes[num][2])
  }
  return true
 }
 const scroll=el('menu').scrollTop;
 if(k==='instrument'&&Object.hasOwn(instruments,id))profile.instrument=id;
 else if(k==='trackEcho')profile.trackEcho=!profile.trackEcho;
 else if(k==='trackRegion'&&Object.hasOwn(echoSites,id)){
  profile.trackEcho=true;profile.district=id;hidePanel()
 }else return false;
 save();lobby();el('menu').scrollTop=scroll;
 if(k==='trackEcho'||k==='trackRegion')toast(profile.trackEcho?'下次出发将导航至回声舱':'已恢复委托导航');
 return true
}
