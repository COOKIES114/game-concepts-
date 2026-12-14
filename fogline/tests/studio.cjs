// Verify the joins at the saddle, inside legs and knees through transitions.
// Use the live posed vertices before rendering, with an isolated inventory.
module.exports=async({ev})=>{
 console.log(await ev(()=>{
  const original=JSON.stringify(profile);
  const check=(test,why)=>{if(!test)throw Error(why)};
  let samples=0,pairs=0,maximum=0,peak=0;
  const actor={x:0,z:0,pitch:0,yaw:0,air:0,vy:0,sprinting:false};
  function compare(p,q,label){
   const d=Math.hypot(...p.map((x,i)=>x-q[i]));
   check(d<.00002,label+' split by '+d+' m');
   maximum=Math.max(maximum,d);pairs++
  }
  // Compare the new seam-preserving index path to the ordinary triangle
  // writer. Reuse both sets of pages across gear changes to catch stale data.
  const stage=new T.Group(),packed=[],reference=[];
  let compared=0;
  function compareSkin(faces){
   writeSkin(faces,stage,packed);
   writeSkin(faces.map(f=>f.panel?{...f,panel:false}:f),stage,reference);
   const length=pages=>pages.reduce((n,p)=>n+p.g.drawRange.count,0);
   const total=length(reference);
   check(total>0&&total===length(packed),'triangle count changed');
   let page=0,offset=0;
   for(const out of packed){
    for(let j=0;j<out.g.drawRange.count;j++){
     if(offset===reference[page].g.drawRange.count){page++;offset=0}
     const src=reference[page],a=out.ids[j],b=src.ids[offset++];
     for(const key of ['p','n','grain','c']){
      const size=key==='c'?4:3;
      for(let k=0;k<size;k++)if(out[key][a*size+k]!==src[key][b*size+k])
       throw Error('panel '+key+' changed at triangle corner '+(compared+j))
     }
    }
    compared+=out.g.drawRange.count
   }
  }
  for(const pack of [false,true]){
   Ridge.dress({commsOn:true});
   Lab.init(pack?plan().armor:{},2,1);
   if(!pack)Ridge.unladen();
   for(const pose of ['stand','walk','run','crouch','prone','stand']){
    const move=pose==='run'||pose==='walk';
    Lab.K.stance=move?'stand':pose;actor.sprinting=pose==='run';
    for(let k=0;k<48;k++){
     const dz=move?(actor.sprinting?-.085:-.031):0;
     actor.z+=dz;
     Ridge.advance(1/60,actor,0,dz,move?(actor.sprinting?['KeyW','ControlLeft']:['KeyW']):[]);
     if(k!==2&&k!==16&&k!==47)continue;
     const {faces}=Ridge.frame(null);
     if(k===47)compareSkin(faces);
     const row=(id,region,last=false)=>{
      const start=faces.findIndex(f=>f.id===id&&f.grid&&f.i===region);
      check(start>=0,'missing '+id+' '+region);
      const [n,w,open]=faces[start].grid;
      check(!open,'open loop '+id);
      return Array.from({length:w},(_,j)=>faces[start+(last?n-1:0)*w+j].v[last?3:0])
     };
     const seat=row('hose-seat',2),left=row('hose-thigh',5),right=row('hose-thigh',6);
     const half=seat.length/2;
     check(left.length===right.length&&left.length>half+1,'missing bridge');
     for(let j=0;j<=half;j++){
      compare(left[j],seat[j],pose+' left hip');
      compare(right[j],seat[(seat.length-j)%seat.length],pose+' right hip')
     }
     for(let j=half+1;j<left.length;j++)compare(left[j],right[j],pose+' inner seam');
     for(const i of [5,6]){
      const shin=row('hose-calf',i+2);
      row('hose-thigh',i,true).forEach((q,j)=>compare(shin[j],q,pose+' knee '+i))
     }
     const {drape,neckline}=faces.find(f=>f.silver).silver;
     check(neckline.length===3&&neckline.every(Number.isFinite),'neck anchor');
     check(Number.isFinite(drape)&&drape>=0&&drape<=Math.PI,'bag deflection');
     if(!pack)check(!drape,'invisible bag affected the ponytail');
     peak=Math.max(peak,drape);samples++
    }
   }
  }
  check(peak>1,'ponytail did not clear the pack on prone transition');
  check(original===JSON.stringify(profile),'clothing updated save');
  for(const page of [...packed,...reference])page.g.dispose();
  return {samples,pairs,maximum,peak,compared,ok:true}
 }))
}
