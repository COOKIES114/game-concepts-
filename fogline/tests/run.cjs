const {chromium}=require('playwright'),url=require('node:url'),path=require('node:path'),fs=require('node:fs');
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
try{
let p=await b.newPage({viewport:{width:1536,height:864},deviceScaleFactor:1});
await p.addInitScript(()=>{Object.defineProperty(Element.prototype,'requestPointerLock',{value:undefined,writable:false}); Object.defineProperty(Element.prototype,'requestFullscreen',{value:undefined,writable:false})});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
p.on('console',msg=>{if(msg.type()==='error'&&msg.text().includes('Shader Error'))errors.push(msg.text().slice(0,240));if(msg.type()!=='warning'||!msg.text().includes('deprecated'))console.log(msg.type(),msg.text().slice(0,600))});p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,800)));
const ev=(f,x)=>p.evaluate(f,x),wait=t=>p.waitForTimeout(t),click=selector=>p.evaluate(selector=>{let b=document.querySelector(selector);if(!b)throw new Error('missing button '+selector);b.click()},selector),key=async k=>{await dispatch(k,true);await dispatch(k,false)},dispatch=(k,d)=>p.evaluate(([k,d])=>{let code=k.length===1?/\d/.test(k)?'Digit'+k:'Key'+k.toUpperCase():k==='Control'?'ControlLeft':k;window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{key:k,code,bubbles:true,cancelable:true}))},[k,d]),go=async()=>{let t=Date.now();await p.goto(url.pathToFileURL(path.resolve(process.env.GAME_PATH||path.join(__dirname,process.argv[2]==='bridge'?'../../index.html':'../index.html'))).href,{timeout:30000});console.log('load',Date.now()-t)};
await go();await wait(430);
await require('./'+process.argv[2]+'.cjs')({p,b,go,ev,wait,click,key,dispatch,fs});
if(errors.length)throw Error(errors.join('\n'));
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
