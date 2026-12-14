// The three painted layers are packed from the editable Blender images.
// Pixels use the same lower-left convention as both of the game shaders.
function silverBytes(data){
 const s=atob(data),b=new Uint8Array(s.length);
 for(let j=0;j<s.length;j++)b[j]=s.charCodeAt(j);
 return b
}
function silverPaint(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d'),im=c.createImageData(1024,1024);
 const b=silverBytes(silverInks),stream=new DataView(b.buffer);let where=0;
 for(const [w,base] of [[1024,0],[256,768]]){
  const n=stream.getUint32(where,true);where+=4;
  for(let j=0;j<n;j++){
   let off=stream.getUint32(where,true),left=stream.getUint16(where+4,true);where+=6;
   while(left){
    const q=Math.min(left,w-off%w);
    const at=(base+Math.floor(off/w))*1024+off%w;
    im.data.set(b.subarray(where,where+4*q),at*4);
    where+=4*q;off+=q;left-=q
   }
  }
 }
 for(let y=768;y<1024;y++)for(let x=320;x<960;x++){
  const k=(y*1024+x)*4;
  im.data[k]=im.data[k+1]=im.data[k+2]=b[where++];im.data[k+3]=255
 }
 if(where!==b.length)throw Error('Silver H · missing atlas rows');
 c.putImageData(im,0,0);return canvas
}
let silverAsset;
function silverData(){
 if(silverAsset)return silverAsset;
 const bytes=silverBytes(silverPacked);
 const [count,n]=new Uint32Array(bytes.buffer,0,2);
 const verts=bytes.subarray(8,8+14*count),indices=new Uint16Array(bytes.buffer,8+14*count,n);
 const details=bytes.subarray(8+14*count+n*2);
 if(details.length!==count*4)throw Error('Silver H · missing expression data');
 return silverAsset={verts,indices,count,details,skins:[silverPaint()],pixels:null}
}
