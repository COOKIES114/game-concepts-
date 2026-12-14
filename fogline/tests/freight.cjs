// Like the other isolated checks this moves the avatar and advances game time.
// Inspect the rendered transforms and colors, including after district reuse.
const assert=require('node:assert/strict');
module.exports=async({ev})=>{
 const report=await ev(()=>{
  const ok=(value,why)=>{if(!value)throw Error(districtId+' freight '+why)};
  const tick=t=>{for(let j=0;j<Math.round(60*t)&&state==='play';j++)simulation(1/60)};
  const counts=[];
  for(const id of ['ridge','bay','polar']){
   processButton('district:'+id);
   deploy(false,true);
   const r=raid,o=r.loot[0],deck=siteArt.cases;
   for(const b of r.bots)b.stun=50;
   Object.assign(r.p,{x:o.x,z:o.z+1.7,ex:o.x,ez:o.z+1.7,yaw:0,vx:0,vz:0});
   tick(.05);
   ok(nearest()===o,'initial focus');
   ok(deck.lids.count===boxes.length*11&&deck.lamps.count===boxes.length*2,'batch size');
   function read(draw){
    if(draw)paintCases(raid);
    const m=new T.Matrix4(),c=new T.Color();
    deck.lids.getMatrixAt(0,m);deck.lamps.getColorAt(0,c);
    return [m.elements[5],c.getHex()]
   }
   ok(localHint(r).includes('黄灯箱'),'arrival tip');
   const closed=read(true);
   ok(closed[0]>.11&&closed[1]===0xffca65,'unopened');
   const version=deck.lids.instanceMatrix.version;
   paintCases(r);ok(version===deck.lids.instanceMatrix.version,'idle uploaded matrices');
   interact();tick(.71);
   const half=read(true);
   ok(half[0]<closed[0]&&half[0]>.025&&half[1]===closed[1]&&!o.opened,'search animation');
   interact();tick(.2);
   ok(!r.use&&!o.opened&&read(true)[0]===closed[0],'interrupted');
   interact();tick(1.25);
   const open=read(true);
   ok(o.opened&&overlay==='bag'&&lootPanel===o&&open[0]<half[0]&&open[1]===0x85ffe4,'opened');
   const count=tally(o.bag);
   processButton('take:medal');
   ok(tally(o.bag)===count-1&&count>=4&&read(true)[1]===open[1],'partial pickup');
   ok(localHint(r).includes('还剩 '+(count-1)+' 件'),'remaining hint');
   processButton('takeAll');
   ok(!tally(o.bag)&&read(true)[1]===0x445353,'emptied');
   counts.push(boxes.length);resumeGame();tick(.1);
   ok(!localHint(r).includes('黄灯箱')&&nearest()!==o,'cleared hint');toBase();
   ok(read(false)[0]===closed[0]&&read(false)[1]===closed[1],'cleanup');
   deploy(false,true);
   ok(!raid.loot[0].opened&&read(true)[1]===closed[1]&&tally(raid.loot[0].bag)>=4,'next run');
   toBase()
  }
  return counts
 });
 assert.deepEqual(report,[35,39,42]);
 console.log('PASS chest batches, search, cancel, empty and restore',report)
}
