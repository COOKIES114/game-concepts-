// Original costume and equipment, running the same generated pages as the
// browser. No screenshots or inventory writes. Use portrait for the UI.
module.exports=async({ev})=>{
 console.log(await ev(()=>{
  const ok=(q,label)=>{if(!q)throw Error(label)};
  const checkData=(a,label)=>ok(a.every(Number.isFinite),label+' finite');
  const count=Ridge.silverData().count;
  const {indices,verts}=Ridge.silverData();
  ok(verts.length===count*14&&indices.length%3===0,'packed head');
  const used=new Set();
  for(const i of indices){
   ok(i<count,'head range');used.add(verts[i*14+12])
  }
  for(const i of [11,13,18,21,22,23])ok(used.has(i),'missing sculpt surface '+i);
  const before=JSON.stringify(profile),kit=plan();
  Lab.init(kit.armor,profile.level.pack,1);
  const spans=new Set(),detail={};
  for(const id of ['pulse','echo','drift','side']){
   const art=makeRelic(id),{shell,cell}=art;
   ok(art===makeRelic(id),'stationary buffer '+id);
   for(const g of [shell,cell]){
    const {position,normal,foil,grain}=g.attributes;
    ok(grain.itemSize===3&&grain.count===position.count,'object-space pigment '+id);
    checkData(grain.array,id+' pigment');
    ok(foil.array.every((v,j)=>j%4===3||v>=0&&v<=1),'display gamut '+id);
    ok(position.count>100&&position.count%3===0,'triangulation '+id);
    ok(position.count===normal.count&&foil.count===position.count,'attribute lengths '+id);
    for(const a of [position,normal,foil])checkData(a.array,id);
    for(let i=0;i<normal.count;i++){
     ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<.001,'surface normal '+id);
     ok(foil.getW(i)>=1&&foil.getW(i)<=10,'swatch '+id)
    }
   }
   const idx={pulse:0,echo:3,drift:1,side:2}[id];
   const {form,trim,panel,rear}=Ridge.design.fieldSculpture(idx,true);
   const swatches=new Set();
   for(const part of [form,trim,panel,rear]){
    for(const f of part){
     swatches.add(f.surface);
     ok(f.v.length===f.local.length,'point correspondence '+id);
     if(f.dye)ok(f.v.length===f.dye.length&&f.dye.every(t=>t.length===3&&t.every(Number.isFinite)),'baked shade '+id)
    }
   }
   ok(swatches.has(2)&&swatches.has(3)&&swatches.has(4)===(id==='pulse'),'material collection '+id);
   const bounds=shell.boundingBox.clone().union(cell.boundingBox);
   spans.add(bounds.getSize(V()).z.toFixed(2));
   equipment(id);
   const short=id==='side';
   for(const [g,sign,anchor] of [[handR,-1,[0,-.103,-.097]],[handL,1,short?[-.024,-.136,-.092]:[0,.038,-.419]]]){
    const center=g.userData.socket.clone().add(V(...Ridge.forearm(sign,short).gripPoint));
    ok(center.distanceTo(V(...anchor))<.00001,'first-person hand registration '+id)
   }
   for(const instance of [fittings,fieldProp])ok(instance.getObjectByName('atelier-'+id)?.geometry===shell,'shared surface '+id);
   for(const instance of [clip,fieldCell])ok(instance.getObjectByName('atelier-crystal')?.geometry===cell,'shared crystal '+id);
   detail[id]=(shell.attributes.position.count+cell.attributes.position.count)/3
  }
  ok(spans.size===4,'distinct silhouettes');
  ok(JSON.stringify(profile)===before,'display must not transact');
  const actor={time:0,p:{x:0,z:0,pitch:0,yaw:0,air:0,vy:0,sprinting:false}};
  let checked=0;
  for(const lite of [true,false]){
   Lab.init(lite?{}:kit.armor,profile.level.pack,1);
   if(lite)Ridge.unladen();
   equipment('pulse');
   for(const [stance,speed] of [['stand',0],['stand',4.8],['crouch',0],['prone',.75]]){
    Lab.K.stance=stance;
    const axis=speed>4?['KeyW','ControlLeft']:speed?['KeyW']:[];
    for(let n=0;n<75;n++)Ridge.advance(1/60,actor.p,0,-speed/60,axis);
    const {faces,mount}=Ridge.frame(null);
    const ids=new Set(faces.map(f=>f.id));
    ok(ids.has('mantle-pin')&&ids.has('sleeve-mantle')&&ids.has('boot-vamp'),'clothing '+stance);
    ok(ids.has('ruck-lock')===!lite,'pack visibility');
    for(const part of ['collar-skin','sleeve-lining','mantle-tuck','mantle-tie','hose-thigh','boot-yoke']){
     ok(ids.has(part),'costume section '+part+' '+stance)
    }
    for(let line=0;line<faces.length;line++){
     const f=faces[line];
     if(f.ring)for(let j=0;j<Math.abs(f.ring);j++){
      ok(faces[line+j].v.length===4&&Math.abs(faces[line+j].fillet)===j+1,'arc '+f.id)
     }
     if(f.grid)for(let j=0;j<f.grid[0]*f.grid[1];j++){
      ok(faces[line+j].v.length===4&&faces[line+j].stitch===j+1,'weave '+f.id)
     }
     if(['mantle-tail','mantle-tie','mantle-tuck'].includes(f.id))for(const v of f.v)ok(v[1]>.001,'hem below floor')
    }
    writeSkin(faces,actorPack,bodyPages);
    for(const {g,p} of bodyPages){
     const n=g.drawRange.count;
     ok(n>=0&&3*n<=p.length&&n%3===0,'page extent');
     checkData(p.subarray(0,3*n),'joint positions')
    }
    poseProp(mount);
    if(lite)ok(!mount&&!fieldProp.visible,'unladen animation');
    else if(stance==='stand'){
     ok(fieldProp.visible,'held prop');
     const target=V(...mount.hand).addScaledVector(V(...mount.axis),mount.palm[2])
      .addScaledVector(V(...mount.upward),mount.palm[1]);
     fieldProp.updateMatrix();
     const centre=V(0,-.103,-.097).applyMatrix4(fieldProp.matrix);
     ok(centre.distanceTo(target)<.00001,'palm registration')
    }
    checked++
   }
  }
  return {head:indices.length/3,detail,checked,ok:true}
 }))
}
