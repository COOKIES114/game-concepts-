// Exhibition and field models use the same solid sculpture as the workbench.
// Only the presentation transform differs. The wardrobe caches the triangles,
// and all three field views share both vertex buffers and the finish shader.
const works=new Map();
const fieldMaterial=new T.ShaderMaterial({
 side:T.DoubleSide,
 vertexShader:`attribute vec4 foil;attribute vec3 grain;varying vec4 paint;varying vec3 axis,local,view;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  paint=foil;local=grain;axis=normalMatrix*normal;view=-p.xyz;
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec4 paint;varying vec3 axis,local,view;
 ${Ridge.frostGL}
 void main(){
  vec3 v=normalize(view),n=normalize(axis);
  float code=floor(paint.a+.5);
  vec3 key=normalize(vec3(-.62,.84,.54));
  float fade=1.-smoothstep(1.35,4.2,length(view));
  vec3 rgb=fieldFinish(paint.rgb,local,n,v,key,1.,code,fade);
  float lower=smoothstep(-.123,.035,local.y);
  rgb*=mix(vec3(.76,.76,.82),vec3(1.04,1.05,1.06),lower);
  gl_FragColor=vec4(rgb,1.);
 }`
});
function artSurface(panels){
 const pos=[],grain=[],normal=[],paint=[],seams=new Map();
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
   for(const ix of [0,i,i+1]){
    const p=f.v[ix],dye=f.dye?.[ix]||f.c;
    if(f.finish<6){
     if(!seams.has(p))seams.set(p,[]);
     seams.get(p).push(pos.length)
    }
    grain.push(...f.local[ix]);pos.push(p[0],p[1],-p[2]);normal.push(d.x,d.y,-d.z);
    paint.push(dye[0]/255,dye[1]/255,dye[2]/255,f.finish)
   }
  }
 }
 // Share highlights on gently curved facets without blurring ridges or
 // stamped edges. This runs once per sculpt, never during a pose update.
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
 g.setAttribute('grain',new T.Float32BufferAttribute(grain,3));
 g.setAttribute('foil',new T.Float32BufferAttribute(paint,4));
 g.computeBoundingSphere();g.computeBoundingBox();
 return g
}
function makeRelic(kind){
 if(works.has(kind))return works.get(kind);
 const index={pulse:0,drift:1,side:2,echo:3}[kind];
 const {form,rear,trim,panel}=Ridge.design.fieldSculpture(index,true);
 // Register the hand centre to the existing field-pose convention.
 const origin=Ridge.design.artwork[index===3?1:index].grip;
 const points=new Map();
 function point(p){
  if(!points.has(p))points.set(p,[p[0]/.654,(p[1]-origin[1])/.654-.103,(p[2]-origin[2])/.654+.097]);
  return points.get(p)
 }
 const bake=faces=>artSurface(faces.map(f=>({v:f.v.map(point),c:f.c,dye:f.dye,local:f.local,finish:f.surface})));
 const shell=bake([...form,...rear,...trim]),cell=bake(panel);
 const value={shell,cell,end:-shell.boundingBox.min.z-.156};
 works.set(kind,value);return value
}
function rigRelic(kind){
 const model=makeRelic(kind);
 const body=new T.Mesh(model.shell,fieldMaterial);
 const accent=new T.Mesh(model.cell,fieldMaterial);
 body.name='atelier-'+kind;accent.name='atelier-crystal';
 fittings.add(body);clip.add(accent);
 return model.end
}
