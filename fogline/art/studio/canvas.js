// Software fallback for the live front and chase cameras. Clothing, head,
// hands and ponytail share reciprocal depth instead of sorting whole pieces.
// The contact shadow and course retain the original painter's layer order.
let studioBuffer;
function studioSurface(ctx,scene,cam,w,h,lens,walls){
 const W=ctx.canvas.width,H=ctx.canvas.height;
 if(!studioBuffer||studioBuffer.w!==W||studioBuffer.h!==H){
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d');
  studioBuffer={canvas,c,w:W,h:H,im:c.createImageData(W,H),depth:new Float32Array(W*H)}
 }
 const target=studioBuffer,{im,depth,c,canvas}=target,out=im.data;
 depth.fill(0);out.fill(0);
 let maxZ=0;
 const shade=unit([-.59,.72,.68]);
 const key=[cam.right,cam.up,mul(cam.forward,-1)];
 const lamp=add(add(mul(key[0],shade[0]),mul(key[1],shade[1])),mul(key[2],shade[2]));
 const view=q=>[...gymProject(q,w,h,lens,cam.roll),1/q[2]];
 function triangle(a,b,d,mask=false){
  const x0=a[0],y0=a[1],ux=b[0]-x0,uy=b[1]-y0,vx=d[0]-x0,vy=d[1]-y0;
  const det=ux*vy-uy*vx;
  if(Math.abs(det)<.00001)return;
  const left=Math.max(0,Math.ceil(Math.min(x0,b[0],d[0])-.5));
  const right=Math.min(W-1,Math.floor(Math.max(x0,b[0],d[0])-.5));
  const top=Math.max(0,Math.ceil(Math.min(y0,b[1],d[1])-.5));
  const bottom=Math.min(H-1,Math.floor(Math.max(y0,b[1],d[1])-.5));
  if(left>right||bottom<top)return;
  const du=vy/det,dv=-uy/det;
  for(let y=top;y<=bottom;y++){
   let u=((left+.5-x0)*vy-(y+.5-y0)*vx)/det,v=((y+.5-y0)*ux-(left+.5-x0)*uy)/det;
   for(let i=y*W+left,end=y*W+right;i<=end;i++,u+=du,v+=dv){
    const t=1-u-v;
    if(t<0||u<0||v<0)continue;
    const q=t*a[2]+u*b[2]+v*d[2];
    if(mask){
     if(q>depth[i]+.000012)out[4*i+3]=0;
    }else if(q>depth[i]){
     depth[i]=q;
     for(let k=0;k<3;k++)out[4*i+k]=t*a[k+3]+u*b[k+3]+v*d[k+3];
     out[4*i+3]=255
    }
   }
  }
 }
 const heads=[];
 let width=0;
 for(let j=0;j<scene.length;j++){
  const f=scene[j];
  if(f.silver){heads.push(f);continue}
  if(f.grid)width=shadeWeave(scene,j,f.grid);
  if(f.ring)shadeRing(scene,j,f.ring);
  if(f.nearMask||f.proxy||f.id==='contact-shadow')continue;
  const points=f.v;
  if(points.length<3)continue;
  let pts=points.map(p=>gymViewPoint(p,cam));
  const clip=pts.some(p=>p[2]<.09);
  if(clip)pts=gymClip(pts);
  if(pts.length<3)continue;
  const flat=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
  for(let k=0;k<pts.length;k++){
   const q=pts[k];maxZ=Math.max(maxZ,q[2]);
   const p=pts[k]=view(q);
   let x=flat[0],y=flat[1],z=flat[2];
   if(!clip&&(f.stitch||f.fillet)){
    const v=f.stitch?clothNormals:loftNormals,i=f.stitch?weaveIndex(f.stitch,width,k):softIndex(f.fillet,k);
    x=v[i];y=v[i+1];z=v[i+2]
   }
   const sign=x*cam.forward[0]+y*cam.forward[1]+z*cam.forward[2]>0?-1:1;
   const lit=sign*(x*lamp[0]+y*lamp[1]+z*lamp[2]);
   const gain=f.id.startsWith('anime-')?1:f.toon===12?.99:
    f.finish?.62+.40*ease(-.5,.71,lit)+.09*ease(-.12,.11,lit):.73+.4*Math.max(lit,0);
   const dye=(!clip&&f.dye?.[k])||f.c;
   for(let d=0;d<3;d++)p.push(dye[d]*gain)
  }
  for(let k=2;k<pts.length;k++)triangle(pts[0],pts[k-1],pts[k])
 }
 for(const f of heads){
  maxZ=Math.max(maxZ,gymViewPoint(f.v[0],cam)[2]+.55);
  silverCanvas(ctx,f,p=>{
   const q=gymViewPoint(p,cam);
   return q[2]>.09?view(q):[0,0,NaN]
  },target)
 }
 for(const wall of walls){
  if(wall.layer!==3||wall.range.every(p=>p[2]>=maxZ))continue;
  const pts=wall.pts;
  for(let i=0;i<pts.length;i++)pts[i][2]=1/wall.range[i][2];
  for(let i=2;i<pts.length;i++)triangle(pts[0],pts[i-1],pts[i],true)
 }
 c.putImageData(im,0,0);ctx.drawImage(canvas,0,0)
}
