// All moving lids and inventory indicators in a district share two draw calls.
// The collision footprint stays fixed, so an open lid never blocks traversal.
function chest(x,z,kind='box',n='物资箱'){
 const shell=({med:0xcabfa5,box:0x627153,tech:0x4b757e,vault:0xbc5931})[kind]||0x69756c;
 const frame=0x202f31,steel=0x85938b,inside=0x111e22;
 const o={x,z,kind,n,shell};boxes.push(o);
 collider(x,z,1.4,.89,.68,.04,'loot');
 box(x,.108,z,1.4,.145,.91,frame);
 box(x,.197,z,1.24,.046,.76,inside);
 for(const s of [-1,1]){
  box(x+s*.662,.435,z,.083,.52,.91,shell,iron);
  box(x,.435,z+s*.417,1.33,.52,.075,shell,iron);
  // Rim, handles, corner guards and an interior organizer.
  box(x,.675,z+s*.422,1.42,.046,.084,steel);
  box(x+s*.66,.675,z,.085,.046,.81,steel);
  box(x+s*.704,.49,z,.05,.18,.38,frame);
  box(x+s*.732,.52,z,.028,.042,.29,steel);
  box(x+s*.27,.328,z,.036,.26,.761,frame);
  box(x,.552,z+s*.465,.38,.076,.04,frame);
  for(const u of [-1,1]){
   box(x+u*.64,.398,z+s*.411,.14,.547,.134,frame);
   box(x+u*.484,.57,z+s*.463,.103,.216,.05,frame);
   box(x+u*.484,.586,z+s*.499,.092,.079,.03,yellow)
  }
  if(kind==='med'){
   box(x,.337,z+s*.457,.298,.086,.024,rust);
   box(x,.337,z+s*.457,.086,.271,.024,rust)
  }else{
   for(const u of [-1,0,1])box(x,.29+u*.052,z+s*.462,.37,.018,.029,frame)
  }
  rod([x+s*.38-.116,.693,z-.461],[x+s*.38+.116,.693,z-.461],.053,steel,plain,6)
 }
 shade(x,z,2.54,2.07)
}
function buildLids(){
 const geometry=new T.BoxGeometry();
 const lids=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),boxes.length*11);
 const lamps=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(),boxes.length*2);
 for(const batch of [lids,lamps]){
  batch.frustumCulled=false;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  world.add(batch)
 }
 siteArt.cases={lids,lamps,state:[]};paintCases(null)
}
function paintCases(r){
 const {lids,lamps,state}=siteArt.cases;
 let dirty=false;
 for(let i=0;i<boxes.length;i++){
  const {x,z,shell}=boxes[i],o=r?.loot[i],search=o&&r.use?.o===o;
  const amount=o?.opened?1:search?clamp((.72-r.use.left)/.64):0;
  const level=o?.opened?tally(o.bag)?1:2:0,key=amount+level*2;
  if(key===state[i])continue;
  state[i]=key;dirty=true;
  let j=i*11;
  const angle=-1.46*amount*amount*(3-2*amount);
  const sin=Math.sin(angle),cos=Math.cos(angle);
  function set(batch,index,c,u,v,t,w,h,d,a){
   const hinge=a!==undefined;
   trans.set(x+u,.697+(hinge?v*cos-t*sin:v),z+(hinge?-.455+t*cos+v*sin:t));
   matrix.compose(trans,quat.setFromEuler(euler.set(a||0,0,0)),scale3.set(w,h,d));
   batch.setMatrixAt(index,matrix);batch.setColorAt(index,col.set(c))
  }
  const lid=(...args)=>set(lids,j++,...args,angle);
  lid(0x233134,0,.06,.455,1.458,.119,.931);
  lid(shell,0,.136,.455,1.378,.045,.804);
  lid(0x131c24,0,-.009,.455,1.237,.033,.738);
  for(const s of [-1,1]){
   lid(0x33454b,s*.482,.151,.455,.091,.063,.936);
   lid(0xbab9ac,s*.482,.076,.925,.114,.16,.042);
   lid(0x4d6164,s*.246,-.026,.455,.035,.026,.73)
  }
  // A remaining bundle is visible down in each side well.
  for(const s of [-1,1])set(lids,j++,s>0?0x8baca8:0xc9a16a,s*.446,-.363,0,.249,level===2?.001:.222,level===2?.001:.42);
  const lamp=level===0?0xffca65:level===1?0x85ffe4:0x445353;
  set(lamps,2*i,lamp,0,.173,.454,.56,.037,.197,angle);
  set(lamps,2*i+1,lamp,0,-.145,.492,.237,.036,.015)
 }
 if(dirty)for(const batch of [lids,lamps]){batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true}
}
function truckDetails(x,z,c){
 const rubber=0x1b2529,trim=0x6b797a,metal=0x394644;
 for(let s of [-1,1]){
  // Cargo door hinges and locking bars, with side rails linking each corner.
  const side=x+1.567*s;
  box(x+s*.745,2.2,z-4.016,1.423,2.1,.077,0x546365,iron);
  box(x+s*.35,2.17,z-4.084,.064,1.945,.062,trim);
  box(x+s*.486,1.97,z-4.138,.341,.077,.051,rubber);
  box(side,1.19,z-1.19,.075,.083,5.667,metal);
  box(side,3.31,z-1.19,.075,.11,5.667,trim);
  for(let j=0;j<10;j++)box(side,2.426,z-3.91+j*.602,.064,1.691,.05,j%3===0?trim:0x697a7d);
  for(let j=0;j<3;j++){
   box(x+s*1.434,1.37+j*.8,z-4.08,.172,.138,.077,rubber);
   box(side+s*.032,1.244,z-3.35+j*2.11,.047,.064,.263,0xe8a649,unlit)
  }
  box(x+s*1.2,.887,z-4.049,.483,.123,.093,0xad3222);
  // Driver's door, folding mirrors and two steps.
  box(x+s*1.521,1.59,z+3.1,.052,.289,1.793,metal);
  box(x+s*1.56,1.622,z+2.43,.067,.061,.247,0xbccabd);
  box(x+s*1.561,1.09,z+3.67,.267,.075,.686,rubber);
  box(x+s*1.566,.804,z+3.67,.306,.073,.736,trim);
  rod([x+s*1.447,2.49,z+3.953],[x+s*1.942,2.39,z+3.87],.032,metal);
  rod([x+s*1.48,1.87,z+3.905],[x+s*1.93,2.04,z+3.88],.03,metal);
  box(x+s*1.885,2.2,z+3.863,.233,.522,.13,rubber);
  box(x+s*1.885,2.2,z+3.782,.19,.438,.037,0x647d85);
  box(x+s*1.12,1.54,z+4.159,.602,.373,.123,rubber);
  box(x+s*1.32,1.29,z+4.181,.189,.096,.112,0xff943d,unlit);
  box(x+s*1.14,.868,z+4.239,.385,.142,.097,rubber);
  box(x+s*1.16,2.707,z+4.173,.377,.201,.098,rubber);
  rod([x+s*.39,1.825,z+4.281],[x+s*.84,2.094,z+4.281],.021,rubber);
  rod([x+s*.36,2.011,z+4.282],[x+s*1.283,2.149,z+4.282],.024,rubber);
  box(x+s*1.287,2.87,z+3.015,.047,.158,2.114,metal);
  for(const v of [-2.86,-1.51,2.6]){
   rod([x+s*1.685,.6,z+v],[x+s*1.732,.6,z+v],.179,metal,plain,9);
   box(x+s*1.444,.929,z+v-.699,.491,.698,.059,rubber)
  }
 }
 box(x,2.939,z+2.976,2.928,.092,1.971,metal);
 box(x,2.98,z+3.796,1.9,.11,.127,rubber);
 for(let i=-2;i<=2;i++)box(x+i*.39,2.98,z+3.873,.245,.069,.048,0xffe7b0,unlit);
 box(x,.89,z+4.248,.65,.186,.036,0xc6bea1);
 box(x,1.611,z+4.291,.247,.16,.06,c)
}
