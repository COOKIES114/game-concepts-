const assert=require('node:assert/strict');
module.exports=async({ev})=>{
let out=await ev(()=>{
 deploy(true);let called=[],v=raid.p;
 let change=o=>{document.pointerLockElement=o;document.dispatchEvent({type:'pointerlockchange'})};
 canvas.requestPointerLock=opt=>{called.push(opt);change(canvas)};document.exitPointerLock=()=>change(null);
 let base=v.yaw,p=v.pitch,move=(x,y)=>document.dispatchEvent({type:'mousemove',movementX:x,movementY:y});
 control('KeyL');move(958,-523);let jump=turn(v.yaw-base);lockStarted-=200;
 move(2,1);move(620,-220);move(-960,540);move(4,-1);move(-122,0);move(-1,0);move(0,-1);
 let filtered=[turn(v.yaw-base),v.pitch-p];let still=v.yaw;for(let j=0;j<24;j++)drive(1/60);
 let drift=turn(v.yaw-still);v.yaw=0;
 for(let j=0;j<200;j++)move(4,0);
 let slow=v.yaw;v.yaw=0;for(let j=0;j<16;j++)move(50,0);
 let rapid=v.yaw;
 let before=v.yaw;control('KeyL');move(-433,200);let after=turn(v.yaw-before);
 control('KeyL');openOverlay('bag');let paused=[state,locked,cursorWanted,document.pointerLockElement===null];closePanel();
 let afterMenu=locked;
 canvas.dispatchEvent({type:'mousedown',button:0,clientX:100,clientY:200});let start=v.yaw;
 document.dispatchEvent({type:'mousemove',buttons:1,clientX:140,clientY:202,movementX:1400,movementY:1200});
 document.dispatchEvent({type:'mousemove',buttons:0,clientX:194,clientY:302,movementX:600,movementY:500});
 let drag=turn(v.yaw-start);
 return {called,jump,filtered,drift,slow,rapid,after,paused,afterMenu,drag}
});
console.log(out);const eq=(x,y)=>assert(Math.abs(x-y)<.0000001,x+' != '+y);
assert.deepEqual(out.called,[{unadjustedMovement:true},{unadjustedMovement:true}]);eq(out.jump,0);eq(out.filtered[0],5*.00084);eq(out.filtered[1],.00084);eq(out.drift,0);eq(out.after,0);eq(out.slow,.672);eq(out.rapid,.672);assert.deepEqual(out.paused,['pause',false,false,true]);assert(!out.afterMenu);eq(out.drag,.0812);console.log('PASS: synthetic mouse integration only')
}
