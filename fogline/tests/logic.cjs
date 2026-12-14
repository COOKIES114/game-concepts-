// CPU-only integration harness for isolated local tests. No browser or OS input.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const THREE=require('../vendor/three.min.js');
const html=fs.readFileSync(process.env.GAME_PATH||path.join(__dirname,'../index.html'),'utf8');
let memory={},testHooks;
function start(){
 let listeners={},ids={},logs=[],raf=[];
 const style=new Proxy({setProperty(k,v){this[k]=v}},{get:(o,k)=>o[k]||''});
 const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 const no=()=>{},ctx=new Proxy({createImageData:pixels,getImageData:(_x,_y,w,h)=>pixels(w,h),createLinearGradient:()=>({addColorStop:no}),createRadialGradient:()=>({addColorStop:no}),measureText:()=>({width:60})},{get:(o,k)=>o[k]||no});
 function hook(events){return {addEventListener(c,f){(events[c]||=[]).push(f)},dispatchEvent(e){e.preventDefault=no;for(let f of events[e.type]||[])f(e)}}}
 function make(id){
 let ev={},e={id,style:{...style},width:400,height:465,hidden:false,value:'',textContent:'',dataset:{},firstElementChild:{},lastElementChild:{},innerHTML:'',checked:false,outerHTML:'<svg></svg>',getContext:()=>ctx,classList:{toggle:no,add:no,remove:no,contains:no},appendChild:no,append:no,querySelectorAll:()=>[],setAttribute:no,removeAttribute:no,querySelector:s=>get(id+':'+s),closest:()=>null,focus:no,click(){this.onclick?.({target:this})},...hook(ev)};
 return e
 }
 function get(id){return ids[id]??(ids[id]=make(id))}
 for(const m of html.matchAll(/<([a-z]+)[^>]*?id="([^"]+)"[^>]*?>/g)){let el=get(m[2]);el.value=m[0].match(/value="([^"]+)"/)?.[1]||''}
 const doc={...hook({}),getElementById:get,createElement:id=>make(id),querySelectorAll:()=>[],querySelector:s=>get(s),pointerLockElement:null};
 let fakeRender=class { constructor(){this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>1}} setPixelRatio(){} setSize(){} render(){} clear(){} clearDepth(){}};
 class MockDoc {parseFromString(original){for(const m of original.matchAll(/<([a-z]+)[^>]*?id="([^"]+)"[^>]*?>/g)){let e=get(m[2]);e.value=m[0].match(/value="([^"]+)"/)?.[1]||''}return doc}}
 let env={Path2D:class{},THREE:{...THREE,WebGLRenderer:fakeRender},document:doc,DOMParser:MockDoc,localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v},innerWidth:1440,innerHeight:900,devicePixelRatio:1,requestAnimationFrame:f=>raf.push(f),clearTimeout:no,setTimeout:no,matchMedia:()=>({matches:false}),console,TextDecoder,atob,structuredClone,performance,...hook(listeners)};
 env.window=env;vm.createContext(env);
 let code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
 vm.runInContext(code,env,{filename:'engine'});
 testHooks=env
}
function evalInPage(f,x){
 let val=vm.runInContext('('+f+')('+(JSON.stringify(x)||'')+')',testHooks);
 return val===undefined?undefined:JSON.parse(JSON.stringify(val))
}
start();
const p={reload:async()=>{start()}}, ev=async(...a)=>evalInPage(...a);
console.log('offline bootstrap',evalInPage(()=>[state,profile.cash,Lab.S.hp]));
(async()=>{if(process.argv[2])await require('./'+process.argv[2]+'.cjs')({p,ev,wait:async()=>{}})})().catch(e=>{console.error(e);process.exitCode=1})
