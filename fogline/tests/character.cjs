module.exports=async({ev})=>{
 console.log(await ev(()=>{
 deploy(false);for(let b of raid.bots)b.stun=200;
 control('KeyN');const check=(c,s)=>{if(!c)throw Error(s)};
 let min=1e9,max=0,reports=[];
 function sim(t){
 for(let j=0;j<t*30;j++){
  simulation(1/30);renderGame();
  let b=actorGeo.attributes.position.array,n=actorGeo.drawRange.count;check(n>800&&n<=18000,'buffer overflow '+n);min=Math.min(n,min);max=Math.max(n,max);
  for(let k=0;k<3*n;k++)if(!Number.isFinite(b[k]))throw Error('invalid position');
  if(actorRoot.visible){
   check(silverRig?.face.visible&&silverRig.face.geometry.index.count>10000,'missing head');
   check(bodyPages.length>1,'missing clothing pages');
   for(const page of bodyPages){
    const size=page.g.drawRange.count;
    check(size>=0&&size<=page.p.length/3&&size%3===0&&page.m.visible===(size>0),'invalid skin range');
    for(let j=0;j<3*size;j++)if(!Number.isFinite(page.p[j]))throw Error('invalid skin surface')
   }
   check(silverRig.face.matrix.elements.every(Number.isFinite),'invalid face basis')
  }
  for(let m of [eye.matrixWorld,actorPack.matrixWorld])check(m.elements.every(Number.isFinite),'invalid transform');
 }}
 for(let part of parts){Lab.A[part.id].on=true;Lab.A[part.id].hp=part.max}
 sim(.15);
 let v=raid.p;check(actorRoot.visible,'actor hidden');
 for(let k of ['KeyW','KeyQ','KeyE']){keys.add(k);sim(.48);keys.delete(k)}
 for(let k of ['KeyC','KeyZ','KeyZ','Space','KeyT']){control(k);sim(1.18);reports.push([k,Lab.K.stance,Lab.crawl])}
 pointer.aim=true;sim(.94);check(!actorRoot.visible,'ads');
 pointer.aim=false;sim(1.4);
 v.x=-26;v.z=40.6;v.yaw=Math.PI;sim(.25);check(!actorRoot.visible,'collision');
 v.z=44;sim(.6);check(actorRoot.visible,'camera recovery');
 control('KeyN');sim(.05);check(!actorRoot.visible,'fps');
 return {min,max,reports,ok:true}
 }))
}
