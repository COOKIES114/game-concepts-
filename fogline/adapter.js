
// The original page is separately available byte for byte. Only the raid runs
// this adapter, with the original DOM detached and a single shared game clock.
return {
  get S(){return S}, get A(){return A}, get K(){return K}, get ads(){return ads},
  get job(){return job}, get med(){return station}, get ext(){return extracting},
  get pose(){return Ridge.sit}, get motion(){return Ridge.motion}, get crawl(){return Ridge.prone},
  get logs(){return events},get injuries(){return all()}, get healthMap(){updateHealthDoll();return $('healthDoll').outerHTML},
  spec,meds,weapon,walk,limp,move,awake,active,sprint,weight,handling,arm,action,woundLoss,fn,pain,
  clips:kPlay,held,
  init(gear,tier=0,slot=1){
    reset(); S.money=100000; S.run=true; K.use=true; K.equipment='ak'; K.mode=2;
    for(const [id] of spec){A[id].on=!!gear[id]; A[id].hp=gear[id]||0}
    S.food=82; S.water=78;
    Ridge.reset(tier,slot);
  },
  tick(dt,axis,aim){
    // The legacy sandbox only runs vitals. Field movement advances the
    // workbench solver once, after collision, using the final displacement.
    if(seated&&!station&&!job)seated=false;
    const moving=axis.some(c=>/^Key[WASD]$/.test(c));
    $('activity').value=move()&&moving?(K.stance==='prone'?'crawl':axis.includes('ControlLeft')?'sprint':'walk'):'rest';
    K.recoil*=Math.exp(-dt*18);
    if(K.left>0){
      K.left=Math.max(0,K.left-dt);
      if(!K.left){K.clip='';K.total=0}
    }
    if(!active()){K.left=K.total=0;K.clip='';K.point=K.free=false}
    let want=aim&&weapon()&&!K.left?1:0;
    if(adsTarget!==want){adsTarget=want;adsElapsed=0}
    tick(dt);visual+=dt;
  },
  hit(i,z,d,force){
    if(S.p[i].lost){i=1;z='front'}
    selectRegion(i,z);$('pen').value=force;$('dmg').value=d;$('ric').value=6;
    impact();return result;
  },
  use(key,i,id){
    const m=meds.find(m=>m[0]===key);
    selectRegion(i);wid=id||0;
    if(!m||!canTreat(m))return false;
    job={m,i,id:wid,left:m[3]};adsTarget=0;start();log(m[1]+' started');return true
  },
  station(){
    if(!active()||busy()||woundLoss()>0||!(arm(3)||arm(4)))return false;
    seated=true;station={left:30,restored:0};adsTarget=0;return true;
  },
  cancel(){job=null;stopStation('Cancelled');seated=false;extracting=0},
  leave(t){extracting=t},
  patch(){S.hp=Math.min(100,S.hp+24);for(const p of S.p)if(!p.lock&&!p.lost)p.h=Math.min(p.max,p.h+12)},
};
