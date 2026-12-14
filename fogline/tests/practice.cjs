module.exports=async({ev})=>{
 console.log(await ev(()=>{
 const assert=(q,t)=>{if(!q)throw Error(t)},tick=t=>{for(let i=0;i<t*60;i++)simulation(1/60)};
 const clean=JSON.stringify(profile),disk=localStorage.getItem(SAVE);
 processButton('practice');let r=raid;assert(r.practice&&!profile.pending,'practice');r.bots.forEach(b=>b.stun=60);
 r.bag.echo=1;r.bag.medal=1;openOverlay('bag');
 processButton('seal:medal');processButton('field:echo');tick(.6);assert(r.slot==='echo'&&r.field==='echo','field slot');let start=r.mag.echo;
 fire(true);tick(.5);assert(r.mag.echo===start-1,'shot');openOverlay('bag');processButton('drop:echo');
 assert(r.slot==='side'&&lootPanel.bag.echo===1,'unequip');processButton('take:echo');processButton('field:echo');tick(.5);
 assert(r.mag.echo===start-1,'no refill');
 control('Digit1');tick(.5);assert(r.slot==='pulse','return');control('Digit3');tick(.5);assert(r.slot==='echo','switch');
 Object.assign(raid.p,{x:-63,z:-65});tick(7.33);assert(r.win&&state==='result','north');
 toBase();assert(clean===JSON.stringify(profile)&&disk===localStorage.getItem(SAVE),'practice win preserved');
 processButton('practice');settle(false,'模拟');toBase();assert(clean===JSON.stringify(profile)&&disk===localStorage.getItem(SAVE),'practice death preserved');
 processButton('practice');openOverlay('pause');processButton('base');assert(clean===JSON.stringify(profile)&&disk===localStorage.getItem(SAVE),'practice quit preserved');
 return 'PASS practice win, death and quit; north extraction; no extra ammo'
 }))
}
