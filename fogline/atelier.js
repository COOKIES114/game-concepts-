// Northern sky collection. All four props are original silhouette sculptures.
// Distances below are art-space coordinates on the existing camera rig. The
// animation and the numerical game tables never consult the display mesh.
const works=new Map();
const lacquerPhase={value:0};
const lacquerMaterial=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{time:lacquerPhase},
 vertexShader:`attribute vec4 foil;varying vec4 paint;varying vec3 axis,local,view;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  paint=foil;local=position;axis=normalMatrix*normal;view=-p.xyz;
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec4 paint;varying vec3 axis,local,view;
 uniform float time;
 ${Ridge.frostGL}
 void main(){
  vec3 v=normalize(view),n=normalize(axis);
  if(dot(n,v)<0.)n=-n;
  float code=floor(paint.a+.5);
  vec3 light=normalize(vec3(-.48,.78,.69));
  vec3 rgb=frostLight(paint.rgb,n,v,light,1.,code);
  float glancing=abs(dot(v,n));
  float edge=smoothstep(.76,.98,1.-glancing);
  float signal=fract(-local.z*.81+local.y*.27-time*.24);
  float glint=1.-smoothstep(.0,.085,abs(signal-.53));
  if(code==7.)rgb+=paint.rgb*(.07*sin(time*2.4)+.3*glint);
  if(code==6.)rgb+=vec3(.11,.19,.23)*glint;
  if(code==3.||code==4.||code==5.){
   vec3 r=reflect(-v,n);
   float sweep=r.y-.37*r.x+.31*local.z+.17*local.x;
   float band=1.-smoothstep(.002,.076,abs(sweep-.37));
   rgb+=vec3(.102,.13,.176)*band;
   rgb+=.038*smoothstep(-.19,.25,r.y)*vec3(.72,.83,1.);
  }
  if(code!=7.){
   float height=smoothstep(-.12,.075,local.y);
   vec3 sky=mix(vec3(.55,.52,.76),vec3(1.01,1.,1.),height);
   float crown=smoothstep(.031,.057,abs(local.x));
   float shade=.11*(1.-crown)*(1.-smoothstep(.03,.17,abs(local.z+.193)));
   rgb*=sky*(1.-shade);
   float roll=dot(reflect(-v,n),vec3(.45,.73,.12))-.09*local.z;
   float soft=1.-smoothstep(.08,.43,abs(roll-.34));
   float key=1.-smoothstep(.0,.041,abs(roll-.265));
   rgb+=vec3(.09,.109,.145)*soft*soft+vec3(.105,.099,.073)*key;
   rgb+=vec3(.135,.181,.197)*smoothstep(.55,.93,n.y)*pow(1.-clamp(glancing,0.,1.),2.);
   rgb=mix(rgb,rgb*vec3(.49,.48,.66),smoothstep(.80,.94,1.-glancing));
   rgb-=.69*max(rgb-vec3(.91),vec3(0.));
  }
  gl_FragColor=vec4(mix(rgb,vec3(.062,.057,.106),edge*.33),1.);
 }`
});
function artSurface(panels){
 const pos=[],normal=[],paint=[],seams=new Map();
 const d=V(),e=V();
 for(const f of panels){
  const [a,...path]=f.v;
  for(let i=1;i<path.length;i++){
   const b=path[i-1],c=path[i];
   d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   e.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
   d.cross(e);
   if(d.lengthSq()<1.e-20)continue;
   d.normalize();
   for(const p of [a,b,c]){
    if(f.finish<6){
     if(!seams.has(p))seams.set(p,[]);
     seams.get(p).push(pos.length)
    }
    pos.push(p[0],p[1],-p[2]);normal.push(d.x,d.y,-d.z);
    paint.push(f.c[0]/255,f.c[1]/255,f.c[2]/255,f.finish)
   }
  }
 }
 // Share highlights on gently curved facets without blurring ridges or
 // gemstone cuts. This runs once per sculpt, never during a pose update.
 const source=normal.slice();
 for(const row of seams.values())for(const i of row){
  let x=0,y=0,z=0;
  for(const j of row){
   const c=source[i]*source[j]+source[i+1]*source[j+1]+source[i+2]*source[j+2];
   if(c<.82)continue;
   x+=source[j];y+=source[j+1];z+=source[j+2]
  }
  const w=1/Math.sqrt(x*x+y*y+z*z);
  normal[i]=x*w;normal[i+1]=y*w;normal[i+2]=z*w
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 g.setAttribute('foil',new T.Float32BufferAttribute(paint,4));
 g.computeBoundingSphere();g.computeBoundingBox();
 return g
}
function makeRelic(kind){
 if(works.has(kind))return works.get(kind);
 const {facet,enamel,jewel,piping,compass,plumage}=Ridge.design;
 const {carbon,midnight,ink,blue,ice,moon,silver,teal,light,gold,plum,lilac,peach}=plumage;
 const short=kind==='side',long=kind==='echo',twin=kind==='drift';
 const [body,edge,trim,accent,shine]={
  pulse:[moon,[60,71,111],gold,teal,light],
  echo:[[44,41,77],lilac,[240,189,113],[171,83,213],[249,194,255]],
  drift:[[36,129,139],[163,212,217],[170,218,233],[70,219,196],[157,255,216]],
  side:[[154,49,71],[238,221,201],[230,161,91],[237,87,50],[255,189,134]]
 }[kind];
 const hull=[],crystal=[],id='relic';
 let out=hull;
 const end=short?.28:long?.81:.62;
 const mark=short?.111:long?.309:twin?.251:.264;
 const color=(c,k)=>c.map(x=>Math.min(255,x*k));
 // A loft of clipped octagons gives the silhouette a sloping spine and
 // chamfered shoulders. The second bevel catches a much thinner highlight.
 const hullLoft=(stations,c,mat=2)=>{
  let prev;
  for(const [z,w,h,y=0,x=0,corner=.39] of stations){
   const row=[[1,1-corner],[1-corner,1],[-1+corner,1],[-1,1-corner],[-1,-1+corner],[-1+corner,-1],[1-corner,-1],[1,-1+corner]]
    .map(([u,v])=>[x+w*u,y+h*v,z]);
   if(!prev)facet(out,row,color(c,.87),id,mat);
   else for(let i=0;i<8;i++){
    const j=(i+1)%8;
    facet(out,[prev[i],prev[j],row[j],row[i]],color(c,[1.03,1.065,1.03,1,.84,.73,.84,1][i]),id,mat)
   }
   prev=row
  }
  facet(out,prev,c,id,mat)
 };
 const panel=(f,points,d,h,c,k=5,lip=.008)=>enamel(out,f,points,d,h,lip,c,id,k);
 const strand=(f,path,w,c=trim,k=4)=>piping(out,f,path,w,c,id,k);
 const brooch=(f,x,y,z,w,h,c,d=.005,k=6)=>jewel(out,f,x,y,z,w,h,d,c,id,k);
 const orbit=(f,x,y,z,r,width,c,k=4,start=0,sweep=2*Math.PI,n=24)=>compass(out,f,x,y,z,r,width,c,id,k,n,sweep,start);
 const tail=(x,y,z)=>[x,y,-z],nose=(x,y,z)=>[x,y,z],roof=(x,z,y)=>[x,y,z];
 const plate=(w,h,r,x=0,y=0)=>[[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r],[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r]].map(([a,b])=>[x+a,y+b]);
 hullLoft([[.003,.071,.051],[.025,.074,.064],[.068,.075,.071,.004],[.148,.072,.066,.006],
  [mark,.066,.061,.003],[end-.035,.051,.045,.009],[end+.042,.046,.046,.007]],carbon,2);
 hullLoft([[.002,.061,.046],[.013,.072,.055],[.045,.073,.057],[.055,.071,.055]],midnight,2);
 hullLoft([[.051,.073,.056],[.057,.076,.059],[.066,.076,.059],[.07,.073,.057]],trim,4);
 // Set the live status tablet into a black glass recess. The scene still
 // owns its readout, so first and third person never show different counts.
 panel(tail,plate(.074,.05,.017),-.004,.007,edge,5);
 panel(tail,plate(.069,.039,.011,0,-.002),.003,.004,ink,2);
 panel(tail,plate(.064,.031,.007,0,-.002),.007,.003,midnight,6);
 for(const s of [-1,1]){
  const p=(x,y,z)=>tail(s*x,y,z);
  panel(p,[[.063,.027],[.075,.044],[.089,.033],[.085,-.029],[.066,-.048],[.063,-.041]],-.009,.015,body,5,.004);
  strand(p,[[.067,.019,.007],[.078,.033,.007],[.081,.031,.007],[.078,-.016,.007]],.0029,trim);
  strand(p,[[.069,-.024,.009],[.068,-.038,.009]],.003,shine,7);
  brooch(p,.057,.038,.008,.005,.006,trim,.002,4)
 }
 panel(tail,[[0,.076],[-.043,.051],[-.025,.038],[.025,.038],[.043,.051]],-.024,.026,midnight,2);
 brooch(tail,0,.054,.004,.014,.018,trim,.002,4);
 brooch(tail,0,.054,.007,.009,.012,accent,.003);
 brooch(tail,0,.054,.011,.002,.007,shine,.001,7);
 // A cut-out arc floats inside a crescent of inlaid alloy.
 const cy=.171;
 const halo=(side,offset,rad,inner,depth,colour,mat,start=0,arc=Math.PI)=>{
  const n=long?27:twin?15:24;
  let prev;
  for(let i=0;i<=n;i++){
   const a=start+i/n*arc,u=Math.sin(a)*side,v=Math.cos(a);
   const row=[[rad-.004,-depth],[rad,-depth+.004],[rad,depth-.005],[rad-.005,depth],[inner+.004,depth],[inner,depth-.004],[inner,-depth+.002],[inner+.003,-depth]].map(([r,h])=>[u*r,cy+v*r*.89,offset+h]);
   if(prev)for(let j=0;j<8;j++){
    const k=(j+1)%8;
    facet(out,[prev[j],row[j],row[k],prev[k]],j===5?ink:j===0?trim:colour,id,j===0?4:mat)
   }
   if(i===0||i===n)facet(out,row,colour,id,mat);
   prev=row
  }
 };
 for(const s of [-1,1]){
  if(long){
   halo(s,.209,.088,.071,.027,carbon,2);
   halo(s,.23,.093,.086,.023,body,5,.44,2.14);
   halo(s,.163,.09,.085,.009,trim,4,.19,1.84)
  }else if(twin){
   halo(s,.199,.084,.071,.013,midnight,2,.31,Math.PI-.31);
   halo(s,.22,.094,.087,.029,body,5,.48,2.18)
  }else if(short)halo(s,.198,.084,.073,.015,body,5,1.14,Math.PI-1.14);
  else{
   halo(s,.198,.089,.069,.018,midnight,2);
   halo(s,.207,.095,.089,.024,edge,5,.61,1.95)
  }
  if(!short)orbit((x,y,d)=>[x,cy+.89*y,(twin?.183:.179)-d],0,0,0,twin?.08:.084,.0027,trim,4,s===1?-.85:Math.PI-.85,1.7,16);
  orbit((x,y,d)=>[x,cy+.89*y,(twin?.183:.179)-d],0,0,0,.074,.0028,shine,7,s===1?-.39:Math.PI-.39,.78,9);
  const f=(x,y,z)=>[s*x,y,.167-z];
  panel(f,[[.023,.072],[.058,.069],[.09,.116],[.085,.164],[.068,.151],[.066,.127]],-.045,.035,edge,5);
  panel(f,[[.034,.077],[.076,.11],[.084,.149],[.065,.124]],-.012,.009,body,5,.004);
  strand(f,[[.036,.082,.001],[.068,.112,.001],[.071,.128,.001]],.003,trim);
  brooch(f,.064,.102,.004,.006,.009,shine,.002,7)
 }
 hullLoft([[.105,.031,.016,.075],[.131,.047,.021,.077],[.215,.058,.023,.076],[.244,.04,.018,.072]],midnight,3);
 for(const s of [-1,1])strand(roof,[[s*.031,.032,.064],[s*.043,.078,.076],[s*.043,.129,.075]],.003,trim);
 // Across the flanks the wing changes silhouette with the item. The small
 // piece looks like folded lacquer, the long piece splits into two quills.
 for(const s of [-1,1]){
  const side=(z,y,d)=>[s*d,y,z];
  const badge=short?.132:.169;
  panel(side,[[.005,-.034],[.009,.038],[.046,.065],[badge,.063],[badge+.04,.009],[badge-.025,-.057],[.041,-.056]],.062,.018,edge,5);
  panel(side,[[.026,.031],[.052,.053],[badge-.02,.052],[badge,.032],[badge-.038,.011],[.052,.013]],.08,.009,body);
  strand(side,[[.024,.015,.090],[.049,.004,.090],[badge-.041,.004,.090]],.0037,trim);
  for(let i=0;i<3;i++){
   const z=.049+.021*i;
   panel(side,[[z,-.013],[z+.012,-.013],[z+.003,-.037],[z-.01,-.037]],.081,.004,i===0?accent:midnight,i?2:6,.002)
  }
  const md=short?.151:mark;
  panel(side,[[md-.082,-.039],[md-.046,.052],[md+.028,.074],[md+.092,.021],[md+.06,-.054],[md-.03,-.063]],.058,.027,midnight,2);
  if(short){
   panel(side,[[.136,.044],[.174,.078],[.296,.08],[.341,.039],[.277,.02],[.199,.02]],.052,.027,body);
   panel(side,[[.175,-.038],[.255,-.071],[.324,-.016],[.224,-.005]],.051,.025,edge);
   strand(side,[[.165,.059,.082],[.286,.07,.082],[.32,.043,.082]],.004);
   brooch(side,.26,.039,.081,.032,.011,trim,.006,4)
  }else if(long){
   panel(side,[[.317,.056],[.419,.10],[.648,.10],[.807,.034],[.472,.028]],.038,.026,body);
   panel(side,[[.335,.042],[.427,.083],[.649,.087],[.741,.05],[.531,.055]],.064,.008,edge);
   panel(side,[[.359,-.047],[.393,-.086],[.572,-.061],[.747,.021],[.53,-.001]],.046,.021,body);
   panel(side,[[.66,.029],[.736,.068],[.852,.043],[.912,.075],[.841,-.004],[.755,-.011]],.037,.024,moon);
   strand(side,[[.429,.085,.075],[.647,.085,.075],[.759,.048,.075]],.004);
   strand(side,[[.381,-.045,.072],[.57,-.033,.072],[.74,.018,.072]],.005,shine,7);
   for(let i=0;i<3;i++){
    const z=.454+.055*i;
    brooch(side,z,.067,.077,.017,.011,trim,.004,4)
   }
  }else if(twin){
   panel(side,[[.256,.047],[.348,.089],[.594,.046],[.394,.027]],.057,.024,body);
   panel(side,[[.317,-.061],[.351,-.085],[.577,-.03],[.46,-.015]],.044,.032,edge);
   for(let j=0;j<3;j++){
    const h=.075-j*.043,k=.408+j*.072;
    panel(side,[[k-.057,h],[k+.033,h+.014],[k+.13,h-.006],[k+.057,h-.022],[k-.017,h-.018]],.076,.013,j===1?body:ice);
    strand(side,[[k-.028,h-.008,.091],[k+.045,h-.008,.091],[k+.09,h-.003,.091]],.0032,j===1?shine:blue,j===1?7:3)
   }
  }else{
   panel(side,[[.222,.023],[.328,.082],[.48,.095],[.696,.045],[.46,.029],[.315,.003]],.057,.022,body);
   panel(side,[[.321,.044],[.433,.081],[.633,.048],[.44,.052]],.079,.007,trim,4,.004);
   panel(side,[[.29,-.034],[.38,-.067],[.489,-.05],[.602,-.003],[.442,-.008]],.055,.021,edge);
   panel(side,[[.405,-.011],[.574,.034],[.663,.013],[.593,-.012],[.453,-.034]],.051,.016,moon);
   strand(side,[[.301,-.008,.082],[.443,.015,.082],[.616,.016,.082]],.006,shine,7);
   strand(side,[[.324,-.04,.082],[.386,-.055,.082],[.473,-.042,.082]],.004,trim);
   for(let i=0;i<3;i++){
    const z=.369+.043*i;
    panel(side,[[z,.043],[z+.013,.046],[z+.038,.024],[z+.02,.023]],.082,.006,blue,2,.002)
   }
  }
  // Recessed compass medallion and inlaid four point stone.
  const radius=short?.04:.061;
  const cy=.009;
  const cloud=Array.from({length:20},(_,j)=>[md+radius*Math.cos(j*Math.PI*.1),cy+radius*Math.sin(j*Math.PI*.1)]);
  panel(side,cloud,.084,.01,carbon,2,.006);
  if(long){
   // Eclipse, with a fine graduated rim and a narrow floating lozenge.
   orbit(side,md,cy,.096,radius*.94,.0047,trim);
   orbit(side,md,cy,.097,radius*.73,.012,body,5);
   orbit(side,md,cy,.098,radius*.71,.002,shine,7,1.73,3.96,31);
   for(let j=0;j<20;j++){
    const a=j*Math.PI/10;
    orbit(side,md,cy,.098,radius*.89,j%5?.004:.012,j%5?edge:trim,4,a,.044,1)
   }
   brooch(side,md,cy,.099,.023,.078,trim,.005,4);
   brooch(side,md,cy,.104,.018,.059,midnight,.004,2);
   brooch(side,md,cy,.109,.013,.043,accent,.009);
   brooch(side,md,cy,.119,.006,.024,shine,.002,7);
   for(const i of [-1,1])brooch(side,md+i*.028,cy,.101,.007,.009,trim,.002,4)
  }else if(twin){
   // Two polished leaves cross the orbit at an angle.
   for(const dir of [-1,1]){
    const leaf=(x,y,z)=>side(md+dir*x,cy+dir*y,z);
    orbit(leaf,0,0,.096,radius*.94,.0054,edge,3,-.18,2.72);
    orbit(leaf,0,0,.098,radius*.82,.002,shine,7,-.2,2.32);
    panel(leaf,[[.007,-.005],[.014,.019],[.025,.025],[.066,.028],[.038,.003]],.098,.009,trim,3,.002);
    panel(leaf,[[.015,.004],[.019,.015],[.046,.019],[.034,.011]],.107,.004,body,5,.001);
    brooch(leaf,-.03,.025,.101,.009,.012,accent,.004)
   }
   brooch(side,md,cy,.103,.024,.045,body,.008,5);
   brooch(side,md,cy,.112,.016,.034,accent,.01);
   brooch(side,md,cy,.123,.006,.017,shine,.002,7)
  }else if(short){
   // Eight-sided signet and a small fire-coloured rosette.
   orbit(side,md,cy,.096,.037,.0054,trim,4,.393,2*Math.PI,8);
   orbit(side,md,cy,.097,.028,.0019,edge,3,.393,2*Math.PI,8);
   for(let i=0;i<5;i++){
    const a=(.5+.4*i)*Math.PI,u=Math.cos(a),v=Math.sin(a);
    const petal=(x,y,z)=>side(md+x*v+y*u,cy+y*v-x*u,z);
    brooch(petal,0,.018,.1,.009,.018,trim,.006,4);
    brooch(petal,0,.017,.107,.005,.009,accent,.003)
   }
   brooch(side,md,cy,.112,.014,.016,body,.006);
   brooch(side,md,cy,.119,.008,.011,shine,.002,7)
  }else{
   orbit(side,md,cy,.095,radius*.92,.006,trim);
   orbit(side,md,cy,.096,radius*.71,.003,edge,3);
   for(const a of [.25,3.4])orbit(side,md,cy,.097,radius*.62,.0027,shine,7,a,2.36,15);
   for(let j=0;j<8;j++)orbit(side,md,cy,.099,radius*.81,.007,trim,4,j*Math.PI*.25-.035,.07,2);
   brooch(side,md,cy,.098,radius*.96,radius*.35,trim,.007,4);
   brooch(side,md,cy,.099,radius*.41,radius*.86,trim,.008,4);
   brooch(side,md,cy,.108,radius*.34,radius*.56,accent,.015);
   brooch(side,md,cy,.123,radius*.111,radius*.27,shine,.002,7)
  }
  for(const j of [-1,1]){
   const p=md+radius*j*.71;
   brooch(side,p,cy+radius*.667,.089,.005,.005,trim,.004,4)
  }
 }
 const aft=end-.049;
 hullLoft([[aft,.054,.05,.008],[end+.025,.056,.056,.008],[end+.052,.05,.056,.008],[end+.069,.044,.044,.008]],edge,5);
 hullLoft([[end+.052,.052,.057,.008],[end+.061,.053,.057,.008],[end+.066,.046,.05,.008]],trim,4);
 hullLoft([[end+.067,.042,.043,.008],[end+.084,.041,.043,.008],[end+.096,.037,.037,.008]],midnight,2);
 panel(nose,plate(.032,.032,.017,0,.008),end+.096,.003,ink,2,.002);
 orbit(nose,0,.008,end+.101,.031,.004,accent,6);
 orbit(nose,0,.008,end+.102,.025,.0017,shine,7);
 brooch(nose,0,.008,end+.102,.016,.021,accent,.002);
 brooch(nose,0,.008,end+.105,.007,.013,shine,.001,7);
 hullLoft([[.064,.034,.046,-.079],[.078,.038,.059,-.095],[.121,.036,.071,-.092],[.149,.033,.05,-.076]],midnight,2);
 hullLoft([[.221,.032,.033,-.055],[short?.253:.33,.04,.038,-.05]],carbon,2);
 // A folded quill has a dark underside, a bevel along either edge and
 // a central ridge that interrupts the reflection. Sides are real surfaces.
 const plume=(fn,chain,c,edgeColor=trim,tip=shine,mat=5)=>{
  let prev;
  for(let k=0;k<chain.length;k++){
   const [x,y,d,w,th=.01]=chain[k];
   const A=chain[Math.max(0,k-1)],B=chain[Math.min(chain.length-1,k+1)];
   const dx=B[0]-A[0],dy=B[1]-A[1],g=w/Math.max(.00001,Math.hypot(dx,dy));
   const at=(v,h)=>fn(x-dy*g*v,y+dx*g*v,d+h*th);
   const row=[at(-.90,-.6),at(-1,0),at(-.78,.46),at(.22,1),at(.75,.58),at(1,0),at(.85,-.6)];
   if(prev)for(let j=0;j<row.length;j++){
    const i=(j+1)%row.length;
    const lit=j===1&&k>1&&k<chain.length-1;
    const dye=[carbon,lit?tip:edgeColor,color(c,.78),c,edgeColor,carbon,midnight][j];
    facet(out,[prev[j],row[j],row[i],prev[i]],dye,id,
      j===1||j===4?lit?7:4:j===2||j===3?mat:2)
   }
   if(!k||k===chain.length-1)facet(out,row,c,id,mat);
   prev=row
  }
 };
 // The sculpted arcs and curved pen strokes belong to the same material
 // swatches as the costume. Their width actually falls off to the end.
 const curl=(fn,a,b,c,wf,colour,k=4,n=12)=>{
  let previous;
  for(let j=0;j<=n;j++){
   const t=j/n,u=1-t;
   const v=a.map((p,axis)=>p*u*u+2*b[axis]*u*t+t*t*c[axis]);
   const dx=(b[0]-a[0])*u+(c[0]-b[0])*t;
   const dy=(b[1]-a[1])*u+(c[1]-b[1])*t;
   const ratio=wf*(.15+.85*Math.sin(t*2.83+.24))/Math.max(.00001,Math.hypot(dx,dy));
   const pair=[-1,1].map(m=>fn(v[0]+m*dy*ratio,v[1]-m*dx*ratio,v[2]));
   if(previous)facet(out,[...previous,pair[1],pair[0]],colour,id,k);
   previous=pair
  }
 };
 // Set the trailing feathers below the tablet and clear of the character's
 // cheek. Small and long variants use different rhythm and open space.
 for(const s of [-1,1]){
  const side=(z,y,d)=>[s*d,y,z];
  const back=long?-.36:twin?-.16:short?-.094:-.29;
  if(short){
   plume(side,[[.104,-.01,.061,.022],[.048,-.024,.069,.024],[-.032,-.066,.052,.019],[-.093,-.046,.044,.001]],body);
   plume(side,[[.024,-.03,.06,.009],[-.013,-.1,.054,.013],[-.082,-.129,.029,.0008]],edge);
   plume(side,[[.157,.049,.084,.006],[.255,.073,.076,.015],[.37,.074,.049,.011],[.45,.047,.01,.0009]],body);
   curl(side,[.192,.032,.086],[.276,.012,.088],[.37,.041,.062],.0023,trim);
   for(let n=0;n<4;n++){
    const x=.205+n*.026;
    brooch(side,x,.012+Math.cos(n*.79)*.006,.085,.008,.004,n%2?accent:shine,.002,7)
   }
  }else{
   const z=back,depth=long?.056:.045;
   const a=twin?.027:long?.047:.034;
   // Two open loops follow opposing paths. The swept rear is pierced,
   // leaving a band of background between the two curved fins.
   plume(side,[[.071,-.013,.067,.024],[.016,-.03,.075,.025],
     [z*.21,-.046,.062,.018],[z*.52,-.052,.045,.014],
     [z*.86,-a-.007,depth,.024],[z,-a-.038,depth,.002]],body);
   plume(side,[[.065,-.046,.059,.014],[.023,-.061,.057,.013],
     [z*.30,-.102,.044,.011],[z*.5,-.107,.038,.007],
     [z*.8,-.075,depth,.016],[z*.96,-a-.027,depth,.0008]],edge);
   const cap=(x,y,d)=>[x,y,z*.83-d];
   if(!twin){
    if(s>0)hullLoft([[z*.945,.048,.01,-.074],[z*.85,.053,.03,-.071],[z*.807,.042,.026,-.073]],midnight,2);
    if(s>0)panel(cap,plate(.038,.02,.012,0,-.07),.014,.018,carbon,2);
    if(long){
     plume(side,[[z*.52,-.05,.044,.004],[z*.79,-.036,.062,.01],[z*.97,-.017,.055,.011],[z*1.11,-.028,.029,.0007]],edge);
     curl(side,[-.019,-.07,.044],[-.11,-.079,.05],[z*.87,-.062,.051],.0027,trim)
    }else{
     plume(side,[[.056,-.029,.073,.009],[z*.22,-.054,.077,.012],[z*.58,-.042,.062,.007],[z*.71,-.016,.039,.0007]],edge);
     brooch(side,z*.86,-.056,.067,.016,.013,trim,.003,4);
     brooch(side,z*.86,-.056,.071,.01,.008,accent,.004)
    }
   }else{
    plume(side,[[.146,-.03,.068,.012],[.015,-.058,.086,.016],[-.048,-.118,.069,.021],[-.085,-.16,.025,.0009]],edge);
    if(s>0)hullLoft([[-.137,.03,.009,-.06],[-.121,.044,.027,-.06],[-.11,.032,.017,-.06]],carbon,3)
   }
   const n=long?5:3;
   for(let j=0;j<n;j++){
    const t=j/n;
    const x=.044-.066*t;
    curl(side,[x,-.039-t*.008,.084],[x-.01,-.044-t*.01,.081],[x-.025,-.064-t*.012,.065],.0029,j===1?shine:trim,j===1?7:4,5)
   }
  }
  // A vein of lighter enamel and narrow pins over the thick shoulder.
  const x=short?.122:.153;
  curl(side,[.032,.033,.091],[.056,.063,.091],[x,.036,.091],.0027,trim,4);
  curl(side,[.051,.021,.091],[.1,.026,.091],[x,.036,.091],.0016,ink,2);
  for(let j=0;j<2;j++){
   const y=.022- .059*j;
   orbit(side,.025,y,.083,.0058,.0018,midnight,2,0,Math.PI*2,10);
   brooch(side,.025,y,.085,.0036,.004,trim,.001,4)
  }
  if(long){
   // A long lilac bird broken by a crescent of empty space.
   plume(side,[[.316,.02,.082,.009],[.453,.014,.078,.019],[.647,.033,.074,.018],[.882,.084,.072,.02],[1.075,.057,.013,.001]],edge);
   plume(side,[[.33,-.019,.069,.012],[.493,-.062,.089,.022],[.647,-.071,.084,.024],[.869,-.037,.07,.011],[.986,.023,.031,.0007]],body);
   plume(side,[[.477,-.059,.087,.004],[.648,-.096,.069,.007],[.747,-.094,.069,.009],[.869,-.054,.054,.0008]],edge);
   curl(side,[.432,-.043,.092],[.626,-.082,.094],[.831,-.04,.088],.0021,shine,7,23);
   for(let j=0;j<=4;j++){
    const v=.66+j*.04;
    brooch(side,v,-.025+.007*j,.09,.015,.006,j===3?shine:trim,.002,j===3?7:4)
   }
  }else if(twin){
   // Curved paired wings break out of the volume of the centre.
   for(const sign of [-1,1]){
    const a=sign;
    plume(side,[[.29,a*.017,.076,.008],[.392,a*.06,.099,.017],[.566,a*.111,.087,.021],[.666,a*.094,.055,.017],[.738,a*.034,.032,.001]],body);
    plume(side,[[.319,a*.03,.083,.012],[.439,a*.067,.108,.021],[.588,a*.08,.074,.011],[.703,a*.046,.026,.002]],edge);
    curl(side,[.319,a*.039,.086],[.453,a*.075,.12],[.575,a*.079,.084],.0017,shine,7)
   }
   for(let n=0;n<3;n++){
    const x=.619+.021*n;
    orbit(side,x,.005,.068,.027-.004*n,.0021,trim,3,-1.2,2.5,9)
   }
  }else if(!short){
   plume(side,[[.242,.012,.065,.017],[.348,.062,.093,.019],[.523,.087,.079,.027],[.696,.066,.064,.017],[.824,.008,.02,.0005]],body);
   plume(side,[[.276,-.02,.088,.013],[.344,-.046,.09,.019],[.412,-.082,.084,.022],[.523,-.091,.061,.011],[.644,-.045,.028,.001]],edge);
   plume(side,[[.409,-.067,.074,.005],[.542,-.052,.069,.015],[.67,-.007,.067,.01],[.757,.002,.033,.0005]],body);
   curl(side,[.306,.015,.096],[.468,.092,.1],[.713,.048,.074],.0029,trim);
   curl(side,[.43,-.014,.092],[.562,-.033,.082],[.709,.028,.067],.0019,shine,7)
  }
  // Thumb-sized carved link between the two darker forms below the crest.
  plume(side,[[.072,-.121,.032,.013],[.086,-.165,.038,.01],[.137,-.18,.033,.007],[.19,-.159,.039,.006],[.208,-.079,.043,.008]],midnight,trim,accent,2);
  panel(side,[[.065,-.062],[.116,-.056],[.135,-.127],[.104,-.155],[.078,-.14]],.03,.009,carbon,2,.003);
  curl(side,[.077,-.076,.04],[.082,-.094,.04],[.091,-.132,.04],.0022,trim);
  for(let j=0;j<4;j++){
   const y=-.083-j*.014;
   strand(side,[[.089,y,.041],[.111+j*.003,y+.005,.041]],.004,midnight,2)
  }
 }
 // The carried crystal is its own child of the existing animation node.
 out=crystal;
 for(const s of [-1,1]){
  const field=(z,y,d)=>[d*s,y,z];
  panel(field,[[.188,-.033],[.277,-.034],[.316,-.176],[.294,-.216],[.205,-.198],[.184,-.116]],0,.044,midnight,2,.007);
  panel(field,[[.196,-.088],[.284,-.076],[.306,-.16],[.254,-.171],[.211,-.139]],.041,.008,edge,5,.006);
  panel(field,[[.203,-.165],[.313,-.189],[.302,-.21],[.205,-.195]],.042,.008,body);
  strand(field,[[.207,-.157,.05],[.306,-.18,.05]],.004);
  strand(field,[[.224,-.102,.051],[.235,-.136,.051],[.277,-.149,.051]],.004,shine,7)
 }
 hullLoft([[.19,.038,.045,-.127],[.208,.04,.071,-.127],[.293,.039,.082,-.128],[.31,.034,.03,-.157]],carbon,2);
 // The four stones have distinct cuts and sizes.
 for(const s of [-1,1]){
  const fn=(z,y,d)=>[s*d,y,z];
  const origin=[.263,-.139,.056];
  const a=(x,y,z)=>fn(origin[0]+x,origin[1]+y,origin[2]+z);
  brooch(a,0,0,0,.028,.034,midnight,.004,2);
  brooch(a,0,0,.004,.021,.029,trim,.003,4);
  brooch(a,0,0,.008,.013,.021,accent,.005);
  brooch(a,0,0,.014,.0033,.013,shine,.002,7);
  for(let j=0;j<5;j++){
   const z=.213+.02*j;
   strand(fn,[[z,-.178-j*.004,.055],[z+.006,-.183-j*.004,.055]],.0025,ink,2)
  }
 }
 if(short||twin||long){
  // Resize each unique vertex once, including faces sharing a cut edge.
  const edited=new Set();
  for(const f of crystal)for(const p of f.v)if(!edited.has(p)){
   edited.add(p);
   if(short){p[2]=.104+(p[2]-.23)*.86;p[1]=p[1]*.97;p[0]*=1.014}
   else if(twin){p[2]+=.015;p[1]*=.78}
   else{p[2]+=.025+.17*p[1];p[1]*=1.22;p[0]*=.92}
  }
 }
 const value={shell:artSurface(hull),cell:artSurface(crystal),end};
 works.set(kind,value);return value
}
function rigRelic(kind){
 const model=makeRelic(kind);
 const body=new T.Mesh(model.shell,lacquerMaterial);
 const accent=new T.Mesh(model.cell,lacquerMaterial);
 body.name='atelier-'+kind;accent.name='atelier-crystal';
 fittings.add(body);clip.add(accent);
 mesh(fittings,planeGeo,displayMat,0,.003,.014,.114,.043,1);
 return model.end
}
