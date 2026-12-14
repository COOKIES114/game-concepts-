// Compare live material and clothing rows in every stance with the same
// inventory. No user saves, WebGL capture, camera rotations or world input.
module.exports=async({ev})=>{
 console.log(await ev(()=>{
  const check=(test,why)=>{if(!test)throw Error(why)};
  const source=JSON.stringify(profile),kit=plan();
  const {verts,count,skins}=Ridge.silverData();
  const parts=new Set(),shade=new Set(),eyelid=new Set();
  for(let i=0;i<count;i++){
   const j=14*i,m=verts[j+12];
   parts.add(m);
   if(m===1||m===8)shade.add(verts[j+13]);
   if(m===2||m===3)eyelid.add(verts[j+9])
  }
  check(skins.length===1&&skins[0].width===1024,'shared face paint');
  check(shade.size>100&&eyelid.size>80,'missing visibility or blink curves');
  for(const m of [1,2,3,4,5,8,10,13,14,30,31,32,33])check(parts.has(m),'face layer '+m);
  const v={x:0,z:0,pitch:0,yaw:0,air:0,vy:0,sprinting:false};
  const detail={};
  for(const type of ['light','issued','guards','skirt','quiet']){
   const light=['light','skirt','quiet'].includes(type),guards=type==='guards';
   Ridge.dress({skirtOn:type==='skirt',commsOn:type!=='quiet'});
   Lab.init(light?{}:guards?{...kit.armor,foot:30}:kit.armor,profile.level.pack,1);
   // The archived raid adapter has boots but no leg-guard item. Exercise
   // the training-only flag explicitly on this isolated shared pose.
   if(guards)Lab.A.leg={on:true,hp:45,max:50,tier:2};
   if(light)Ridge.unladen();
   for(const stance of ['stand','run','crouch','prone']){
    Lab.K.stance=stance==='run'?'stand':stance;
    v.sprinting=stance==='run';
    for(let j=0;j<75;j++)Ridge.advance(1/60,v,0,v.sprinting?-.085:0,v.sprinting?['KeyW','ControlLeft']:[]);
    const {faces}=Ridge.frame(null);
    const id=new Set(faces.map(f=>f.id));
    const head=faces.find(f=>f.silver).silver;
    check(head.comms===(type!=='quiet'),'headset visibility '+type);
    check(Number.isFinite(head.shut)&&head.shut>=0&&head.shut<=1,'blink fraction');
    check(faces.some(f=>f.id.startsWith('skirt'))===(type==='skirt'),'optional overlay');
    check(id.has('ruck-lock')===!light&&id.has('mantle-radio'),'worn pack and sling');
    check(id.has('boot-cap')===guards&&id.has('shin-guard')===guards,'worn guards '+type+' '+stance);
    if(guards)for(const k of ['foot','leg'])check(faces.some(f=>f.k===k&&f.proxy),'equipment anchor '+k);
    check(id.has('boot-lace')&&id.has('stand-rib')&&id.has('sleeve-mantle'),'uniform pattern');
    let groups=0;
    const ends={};
    for(const [i,f] of faces.entries()){
     if(!f.grain)continue;
     check(f.grain.length===f.v.length&&(!f.dye||f.dye.length===f.v.length),'vertex correspondence '+f.id);
     for(const table of [f.v,f.grain,f.dye??[f.c]])for(const pt of table)
      check(pt.length===3&&pt.every(Number.isFinite),'invalid vertex '+f.id);
     for(const q of f.grain)check(q.every(x=>Math.abs(x)<.62),'local material range '+type+' '+f.id+' '+q);
     if(f.grid){
      const [n,w,open]=f.grid;
      check((n+1)*(w+Number(open))<=38*32,'cloth scratch size '+f.id);
      if(f.id==='hose-thigh'){
       ends[f.i+2]=Array.from({length:w},(_,j)=>faces[i+(n-1)*w+j].v[3])
      }
      if(f.id==='hose-calf'){
       for(let j=0;j<w;j++){
        const a=ends[f.i][j],b=faces[i+j].v[0];
        check(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<.00002,'open knee row '+stance+' '+type)
       }
       groups++
      }
     }
    }
    check(groups===2,'both trouser legs');
    const face=writeSkin(faces,actorPack,bodyPages);
    check(face.silver===head,'shared portrait transform');
    for(const {g,grain,p} of bodyPages){
     const n=g.drawRange.count*3;
     check(n<=p.length&&p.subarray(0,n).every(Number.isFinite)&&grain.length===p.length,'vertex page');
    }
    detail[type]=(detail[type]||0)+1
   }
  }
  for(const sg of [-1,1])for(const small of [true,false]){
   const sleeve=Ridge.forearm(sg,small);
   check(sleeve.some(f=>f.id==='fore-arm')&&sleeve.some(f=>f.id==='glove-cuff'),'first-person cuff');
   check(sleeve.gripPoint.every(Number.isFinite),'hand anchor')
  }
  check(JSON.stringify(profile)===source,'cosmetics changed save');
  return {detail,visibilities:shade.size,eyelidOffsets:eyelid.size,ok:true}
 }))
}
