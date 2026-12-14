// The same vertices, garment edges and joint blends as the Blender file.
// Patterns stay immutable. Each call produces its own posed points so
// inspection, first-person and the patient never borrow the last pose.
let studioWardrobe;
function studioPatterns(){
 if(studioWardrobe)return studioWardrobe;
 const bytes=silverBytes(silverCloth),raw=new DataView(bytes.buffer),sheets=new Map();
 const middle={coat:1.286,sling:1.292,harness:1.292,pack:1.214,waist:1.006,upper:1.288,
  elbow:1.136,lower:1.024,hand:.861,thigh:.75,shin:.36,shoe:.066};
 let offset=0;
 for(const [slot,side,id,finish,rows,width,kind,caps] of silverCuts){
  const key=slot+side;
  if(!sheets.has(key))sheets.set(key,{pts:[],faces:[]});
  const {pts,faces}=sheets.get(key),start=pts.length;
  const colors=[],grain=[];
  for(let i=0;i<rows*width;i++,offset+=10){
   const x=raw.getInt16(offset,true)*.0001,y=raw.getInt16(offset+2,true)*.0001,z=raw.getInt16(offset+4,true)*.0001;
   pts.push([x,y,z,bytes[offset+9]/255,id==='hose-thigh'&&i<width]);
   grain.push([x,y-middle[slot],z]);
   colors.push([bytes[offset+6],bytes[offset+7],bytes[offset+8]])
  }
  function record(ids,stitch,grid){
   const dye=ids.map(i=>colors[i]);
   const c=[0,1,2].map(j=>Math.round(dye.reduce((n,k)=>n+k[j],0)/ids.length));
   faces.push({indices:ids.map(i=>i+start),id,c,finish,grain:ids.map(i=>grain[i]),dye,stitch,grid})
  }
  if(kind!=='indexed'){
   const open=kind==='open',n=width-(open?1:0);
   for(let j=0;j<rows-1;j++)for(let i=0;i<n;i++){
    const a=j*width+i,b=j*width+(i+1)%width;
    record([a,b,b+width,a+width],j*n+i+1,!i&&!j?[rows-1,n,open]:null)
   }
  }
  for(const f of caps)record(f,0,null)
 }
 if(offset!==bytes.length)throw Error('Silver H · inconsistent panels');
 studioWardrobe=sheets;return sheets
}
function studioPart(out,slot,side,place,region=-1){
 const {pts,faces}=studioPatterns().get(slot+side);
 const v=pts.map(place);
 for(const f of faces){
  const a=f.indices;
  const q=a.length===4?[v[a[0]],v[a[1]],v[a[2]],v[a[3]]]:a.map(i=>v[i]);
  out.push({v:q,c:f.c,id:f.id,k:'',i:region,finish:f.finish,grain:f.grain,dye:f.dye,stitch:f.stitch,grid:f.grid,panel:!!f.grid})
 }
}
// Chest and pelvis have independent orientation. Bring the hem into the
// same frame as the host's belt. Offsets are in metres in this section.
function studioTorso(out,rig,front,back,pack,carrier,sample=false){
 const fit=([x,h,z])=>{
  const t=ease(1.155,1.325,h);
  return rig.f([x,h-1.356+.059*t,z-.017*t+.011*ease(1.374,1.47,h)])
 };
 studioPart(out,'coat',0,fit,1);
 if(!sample)studioPart(out,'waist',0,studioPelvis(rig),2);
 const plate=front>0||carrier;
 if(plate){
  relayPlace(out,'carrier/'+[front,back,carrier],a=>relayCarrier(a,front,back,carrier),p=>rig.f(relayMm(p)))
 }else{
  // Keep the strap above the scapular seam when the load is removed.
  studioPart(out,'sling',0,([x,h,z])=>fit([x,h-.008*ease(1.397,1.466,h),z+(.002-back*.00075)*ease(.017,.112,-z)]))
 }
 if(pack>=0||carrier){
  studioPart(out,'harness',0,([x,h,z])=>{
   const lift=plate?(front*.001+.063)*ease(.019,.08,z)*(1.-.83*ease(1.388,1.451,h)):0;
   return fit([x,h-.005*ease(1.406,1.456,h),z+lift+(.012-.00071*back)*ease(.02,.11,-z)])
  })
 }
 if(pack>=0){
  const extra=Math.min(pack,3);
  studioPart(out,'pack',0,([x,h,z])=>{
   const t=ease(.058,.153,-z);
   return rig.f([x*(1+t*.059*extra),h-1.312+(h-1.22)*.069*extra*t,
    z-(-.011+.00077*back-.009*ease(1.31,1.124,h))*ease(.018,.094,-z)+Math.min(0,z+.108)*.055*extra])
  })
 }
}
function relayDress(out,rig){
 let front=0,back=0;
 for(let j=1;j<=3;j++){
  if(equipped('front'+j))front+=Math.round((16+A['front'+j].max*.3)*.8);
  if(equipped('back'+j))back+=Math.round((16+A['back'+j].max*.3)*.85)
 }
 studioTorso(out,rig,front,back,depot.wear.pack,depot.wear.rig>=0);
 if(equipped('abdfront'))studioCover(out,rig,front)
}
// Map a neutral bone segment, preserving the two transverse distances.
// The endpoints stay exactly on the existing shoulder, elbow, wrist,
// hip, ankle and knee transforms, including the hand's independent frame.
function studioBone(a,b,start,end,ref){
 const axis=sub(b,a),m=dot(axis,axis),[u,v]=relayAxis(a,b,[1,0,0]);
 const [across,front]=relayAxis(start,end,ref);
 const delta=sub(end,start);
 const linear=(j,k)=>across[j]*u[k]+front[j]*v[k]+delta[j]*axis[k]/m;
 const x0=linear(0,0),x1=linear(0,1),x2=linear(0,2);
 const y0=linear(1,0),y1=linear(1,1),y2=linear(1,2);
 const z0=linear(2,0),z1=linear(2,1),z2=linear(2,2);
 return p=>{
  const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2];
  return [start[0]+x*x0+y*x1+z*x2,start[1]+x*y0+y*y1+z*y2,start[2]+x*z0+y*z1+z*z2]
 }
}
function studioLower(s,el,hand,right){
 return studioBone([s*.189,1.1362,-.023],[s*.216,.9082,.002],el,hand,right)
}
function studioArm(out,joint,rig,i,sample=false){
 const {sg:s,sh,el,hand}=joint;
 const right=unit(sub(rig.f([1,0,0]),rig.f([0,0,0])));
 const upper=studioBone([.12*s,1.392,-.017],[.189*s,1.1362,-.023],sh,el,right);
 const lower=studioLower(s,el,hand,right);
 const first=unit(sub(el,sh)),last=unit(sub(hand,el));
 const compression=1-Math.sqrt(Math.max(.001,.5+.5*dot(first,last)));
 // A rolled cuff must turn around its hinge without folding down to a line.
 const sleeve=p=>{
  const k=p[3];
  if(k===1)return lower(p);
  if(!k)return upper(p);
  const u=upper(p),v=lower(p),q=mix(u,v,k);
  const dx=q[0]-el[0],dy=q[1]-el[1],dz=q[2]-el[2];
  const reach=Math.hypot(dx,dy,dz);
  const r=Math.hypot(p[0]-.189*s,p[1]-1.1362,p[2]+.023);
  const amount=4*k*(1-k),gain=1+amount*(Math.min(2.1,r/Math.max(.001,reach))-1);
  const setback=amount*compression*.036;
  return [el[0]+gain*dx-setback*first[0],el[1]+gain*dy-setback*first[1],el[2]+gain*dz-setback*first[2]]
 };
 studioPart(out,'upper',s,sleeve,i);
 studioPart(out,'elbow',s,sleeve,i);
 if(!sample)studioPart(out,'lower',s,sleeve,i)
}
function studioHand(out,rig,joint,i){
 const {sg:s,hand,tip}=joint;
 const axis=unit(sub(rig.f([1,0,0]),rig.f([0,0,0])));
 const end=add(hand,mul(unit(sub(tip,hand)),.133));
 const palm=studioBone([s*.216,.9082,.002],[s*.2295,.776,.016],hand,end,axis);
 studioPart(out,'hand',s,palm,i)
}
// Blend the upper trouser rows into the pelvis as an arc, with both thighs
// contributing at the inseam. Keep its radius at full hip flexion.
function studioPelvis(rig){
 const pair=rig.legs.map(({sg:s,h,knee,angle})=>{
  const at=studioBone([s*.079,1.006,0],[s*.102,.536,0],h,knee,[Math.cos(angle),0,-Math.sin(angle)]);
  return (p,a,t)=>{
   const b=at(p);
   const x=a[0]-h[0],y=a[1]-h[1],z=a[2]-h[2];
   const u=b[0]-h[0],v=b[1]-h[1],w=b[2]-h[2];
   const dx=x+(u-x)*t,dy=y+(v-y)*t,dz=z+(w-z)*t;
   const r=(1-t)*(x*x+y*y+z*z)+t*(u*u+v*v+w*w);
   const g=Math.min(1.64,Math.sqrt(r/Math.max(1e-10,dx*dx+dy*dy+dz*dz)));
   return [h[0]+dx*g,h[1]+dy*g,h[2]+dz*g]
  }
 });
 return p=>{
  const [x,h,z]=p;
  const a=rig.hips([x,h-1.006,z]);
  if(h>=1.07)return a;
  const t=ease(1.07,.817,h);
  const u=ease(-.049,.049,x);
  if(u===1)return pair[0](p,a,t);
  if(u===0)return pair[1](p,a,t);
  const point=mix(pair[1](p,a,t),pair[0](p,a,t),u);
  if(h<.884&&!p[4])return mix(point,(x>0?pair[0]:pair[1])(p,a,t),ease(.884,.817,h));
  return point
 }
}
function relayWalk(out,leg,guard,i,j){
 const {sg:s,h,knee:k,ankle:a,tilt,angle}=leg;
 const ax=[Math.cos(angle),0,-Math.sin(angle)];
 const H=[s*.079,1.006,0],K=[s*.102,.536,0],A0=[s*.124,.066,0];
 const upper=studioBone(H,K,h,k,ax),lower=studioBone(K,A0,k,a,ax);
 const [u,v]=relayAxis(h,k,ax),[x,z]=relayAxis(k,a,ax);
 const bend=unit(add(v,z)),across=unit(add(u,x));
 const compression=1-Math.sqrt(Math.max(.001,(dot(v,z)+1)*.5));
 const seat=studioPelvis(leg);
 const fold=p=>{
  const w=p[3],y=p[1];
  if(y>.817||p[4])return seat(p);
  if(!w)return upper(p);
  if(w===1)return lower(p);
  const t=mix(upper(p),lower(p),w);
  const inflate=compression*4*w*(1-w);
  const d=Math.max(0,p[2]);
  const q=(p[0]-s*.102)*inflate*.36;
  return add(t,add(mul(across,q),mul(bend,d*inflate*1.17)))
 };
 studioPart(out,'thigh',s,fold,i);
 if(S.p[j].lost)return;
 studioPart(out,'shin',s,fold,j);
 const ct=Math.cos(tilt),st=Math.sin(tilt),ca=Math.cos(angle),sa=Math.sin(angle);
 studioPart(out,'shoe',s,p=>{
  const dx=p[0]-s*.124,dy=p[1]-.066,dz=p[2],d=dz*ct-dy*st;
  const foot=[a[0]+dx*ca+d*sa,a[1]+dy*ct+dz*st,a[2]+d*ca-dx*sa];
  const pt=dy<.025?foot:mix(foot,lower(p),.92*ease(.025,.113,dy));
  pt[1]=Math.max(.001,pt[1]);return pt
 },j)
}
// A compact fabric-covered crown. The lower edge rises over the ear cups
// and the rear tie, so neither is hidden behind the old box-shaped trims.
function studioCap(out,frame,tier){
 relayPlace(out,'studio-cap/'+tier,m=>{
  const {sheet,seam}=relayPattern(m);
  const shell=[[71,68,82],[73,74,87],[68,69,83],[65,70,81],[66,77,87],[61,68,79]][Math.max(0,Math.min(5,tier-1))]||relayTone.pack;
  const pt=(a,t,q=0)=>{
   const x=Math.sin(a),z=Math.cos(a);
   const ear=ease(.665,.976,Math.abs(x)),rear=ease(.71,1,-z);
   const front=ease(.27,.97,z);
   const edge=-17+74*ear+48*rear+48*front;
   const h=156-(4*z+x*x*1.6)*Math.cos(t*1.57);
   const r=Math.cos(t*1.57067);
   const y=edge+(h-edge)*Math.sin(t*1.551);
   const w=108+1.63*Math.sin(3.141593*t)+q;
   return [x*w*r,y+q*Math.sin(t*1.55),-12+z*(124+q)*r+front*1.7*r]
  };
  const ring=(t,q)=>Array.from({length:52},(_,i)=>pt(i*tau/52,t,q));
  const height=[0,.017,.034,.069,.12,.18,.26,.35,.445,.54,.62,.7,.78,.85,.91,.955,.981,1];
  sheet('helmet-visible-shell',shell,11,height.map(t=>ring(t,0)),false,(_,j)=>.83+.17*ease(0,4,j));
  const edge=[[-.001,-9],[-.014,-6],[-.014,1],[0,3.1],[.018,3.1],[.027,1.7],[.028,-1]];
  sheet('helmet-visible-binding',[31,28,42],13,edge.map(([t,q])=>ring(t,q)),false);
  const flap=(a,f)=>{
   const p=pt(a,.019);
   const lip=(1-.59*(a/.94)**2)*f;
   return [p[0]*(1+.087*lip),p[1]-.74-5.6*lip,p[2]+18*lip]
  };
  const brim=[-.1,.04,.68,.98,1].map(t=>Array.from({length:33},(_,i)=>flap((i-16)*.057,t)));
  sheet('helmet-visible-lip',[48,43,57],13,brim);
  const marks=(angles,t0,t1,q,id,c,finish)=>{
   const steps=t1-t0>.5?19:6;
   const grid=Array.from({length:steps+1},(_,j)=>angles.map(a=>pt(a,t0+(t1-t0)*j/steps,q)));
   sheet('helmet-visible-'+id,c,finish,grid)
  };
  for(const sign of [-1,1]){
   const sequence=(a,b,n)=>Array.from({length:n+1},(_,i)=>sign*(a+(b-a)*i/n));
   marks(sequence(.76,.786,2),.024,.918,1.06,'seam',[40,37,49],12);
   marks(sequence(2.35,2.37,2),.022,.918,1.06,'seam',[44,41,53],12);
   marks(sequence(1.08,1.94,12),.098,.384,1.21,'patch',[51,48,61],12);
   marks(sequence(1.20,1.24,2),.124,.36,2.36,'trace',[226,103,44],12);
   marks(sequence(1.29,1.329,2),.124,.36,2.36,'trace',[241,123,57],12)
  }
  marks([-.119,-.064,0,.064,.119],.086,.198,1.32,'patch',[39,36,47],12);
  marks([-.068,-.03,0,.03,.068],.113,.139,2.2,'trace',[229,112,56],12)
 },p=>frame(relayMm(p)))
}

// Align the loose lengths to the rounded top of the worn bag. Project the
// changing chest frame back into head space, including twist during a stride.
// The same angle is used in both games and in the software renderer.
function studioDrape(rig,v,cap,packHeight){
 if(!packHeight)return 0;
 let depth=0;
 for(let j=1;j<=3;j++)if(equipped('back'+j))depth+=.00077*Math.round((16+A['back'+j].max*.3)*.85);
 const extra=Math.min(3,packHeight-1);
 const corner=rig.f([0,.037+.010*extra,-.218-depth-.006*extra]);
 const d=sub(corner,v[0]),top=sub(v[2],v[0]),front=sub(v[3],v[0]);
 const down=(cap?-.028:.102)-.1*dot(d,top)/dot(top,top);
 const out=(cap?-.101:-.118)-.1*dot(d,front)/dot(front,front);
 // The crown at the band is already arched. Relax it for a high tie or
 // a sideways glance where the wave of the tail naturally clears the bag.
 const gap=Math.hypot(down,out);
 const gain=ease(.456,.305,gap);
 const aim=Math.atan2(Math.max(.01,out),down);
 return C((aim-.139+.052*gain)*gain,0,1.94)
}
function studioTail(y,z,cap,bend,packHeight){
 const py=cap?-.028:.102,pz=cap?-.101:-.118;
 const a=y-py,b=z-pz;
 const curve=bend*ease(.036,.248,-a-.78*b);
 const s=Math.sin(curve),c=Math.cos(curve);
 const run=Math.max(-.055,-a),width=-b;
 const t=ease(.008,.114,width+.38*run);
 const crown=(cap?.051:.114)+.61*(width-.081)+(cap?.035:-.012)*ease(-.016,.176,run)-(cap?.032:.046)*ease(.147,.29,run)+.010*(packHeight-1);
 const along=.059+.898*run+.313*width;
 const k=ease(.82,cap?1.698:1.292,bend);
 return [lerp(py+a*c-b*s,lerp(y,crown,t),k),lerp(pz+a*s+b*c,lerp(z,pz-along,t),k)]
}

// A bound canvas cover over the existing lower insert. The region surfaces
// stay in the host mesh. The cover is visual and follows the same outfit.
function studioCover(mesh,rig,front){
 relayPlace(mesh,'flap/'+front,m=>{
  const t=relayTone,{sheet,seam,flat,tape}=relayPattern(m);
  const base=front?145+front:148;
  const map=(x,y,d)=>[x,-228+y,d+124+(.0039*y*y+.39*y)*ease(-49,57,y)-.0016*x*x];
  const edge=[[-98,33],[-94,46],[-79,54],[-56,57],[-20,57],[0,57],[20,57],[56,57],
   [79,54],[94,46],[98,33],[98,7],[97,-25],[93,-40],[82,-48],[61,-50],[21,-50],[0,-50],
   [-21,-50],[-61,-50],[-82,-48],[-93,-40],[-97,-25],[-98,7]];
  const rim=(r,d)=>edge.map(([x,y])=>map(r*x,r*y,d+1.5*r*Math.sin(.078*x*r+.023*y*r)));
  const lip=[[-19,.89],[-8,.978],[.5,1],[8,1.018],[11,1.012],[15,1],[18,.974],[20,.918],[21,.865]];
  sheet('pouch-apron',t.gusset,11,lip.map(([d,r])=>rim(r,d)),false,(_,j)=>.7+.32*ease(0,5,j));
  sheet('pouch-stay',t.web,12,[rim(1.014,12),rim(1.012,14.5),rim(.988,17.8)],false);
  const bands=[[-48,68],[-46,79],[-40,87],[-33,91],[-22,92],[-9,93],[5,93],[18,93],[29,92],[38,90],[45,85],[50,76],[53,58]];
  const panel=bands.map(([y,w])=>Array.from({length:17},(_,i)=>{
   const u=i/8-1,x=u*w,d=21.8+2.5*(1-u*u)+1.4*Math.sin(.045*x+.091*y)*(1-u*u);
   return map(x,y,d)
  }));
  sheet('pouch-apron-face',t.pack,11,panel,true,([x,y])=>1.-.15*relayFold(Math.abs(x)-91,12)-.13*relayFold(y+219,12));
  const fixed=(u,v,z)=>map(u,v,z+.86*Math.sin(u*.062));
  for(let s of [-1,1]){
   const tab=[[s*67,-167,base-10],[s*67,-161,base-1],[s*67,-173,base-2],[s*67,-183,160],[s*67,-198,150]];
   tape('pouch-suspender',t.web,tab,22,4,[0,.2,1]);
  }
  const track=[[-85,5],[-82,14],[-76,18],[-69,19],[-45,20],[0,20],[45,20],[69,19],[76,18],[82,14],[85,5]];
  seam(fixed,track,3.75,25,t.band,'pouch-zip');
  seam(fixed,track,1.38,28,t.alloy,'pouch-zip-edge',2);
  flat(fixed,64,17,13,8,30,3,t.steel,'pouch-tab',2);
  const pull=(x,y,z)=>fixed(62+x+.12*y,y-1,z+Math.max(0,y*.25));
  flat(pull,0,0,10,34,31,3,t.rust,'pouch-pull',12);
  flat(pull,0,-8,11,18,34,2,t.web,'pouch-pull',12);
  // Folded bottom seam and short side bindings hold the external pocket.
  seam(fixed,[[-78,-17],[-76,-30],[-69,-34],[-42,-36],[0,-37],[42,-36],[69,-34],[76,-30],[78,-17]],1.71,23,t.gusset,'pouch-seam')
 },p=>rig.f(relayMm(p)))
}
