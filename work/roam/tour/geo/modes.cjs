const {launch}=require('../../test.cjs'),fs=require('fs'),path=require('path'),url=require('url'),assert=require('node:assert/strict');
process.chdir(__dirname);
(async()=>{const b=await launch(),errors=[];
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(40000);
 p.on('pageerror',e=>{if(!errors.length)console.log(e.stack.slice(0,525));errors.push(e.message)});
 p.on('console',msg=>{if(msg.type()==='error'){console.log(msg.text().slice(0,260));errors.push(msg.text().slice(0,95))}});
 await p.goto(process.argv[2]||url.pathToFileURL(path.resolve('Test.html')).href);await p.waitForFunction(()=>typeof frame!=='undefined'&&frame>1);
 const snap=tag=>p.screenshot({path:tag+'.jpg',quality:87});
 await snap('phonehome');
 await p.tap('#geoLaunch');await p.selectOption('#gpsWhere','3');await p.tap('#rapid');await snap('phonepick');await p.tap('#geoRide');await p.waitForFunction(()=>mode==='ride'&&!!G);await p.evaluate(()=>{save.sound=false;runTime=1;paused=true;updateHud()});await snap('cp');
 console.log(await p.evaluate(()=>[G.id,G.length,G.lengths,G.fuel.length,route.to,G.quick]));
 await p.evaluate(()=>openMap());await snap('phonemap');await p.tap('#switchWay');await p.waitForFunction(()=>!viewMap||document.body.innerText.includes('No nearby'));
 let alt=await p.evaluate(()=>{let p=state[0];
 if(G.plan){p.d=G.plan.station-.025;p.v=11;step(p,1/60)}
 if(viewMap)closeMap();return [G.id,p.d]});console.log('Switch',alt);
 console.log('Interactive checks',await p.evaluate(()=>{
 let p=state[0],results={};
 function move(d){Object.assign(p,{d,x:0,time:41,v:0,zone:segment(d),serv:null,foot:null});updateChunks([d]);updateHud();renderWorld(p,innerWidth,innerHeight,0,0,0,30)}
 move(G.fuel[0]-20);paused=false;p.litres=1;stopAct(0);results.pump=!!p.serv;for(let i=0;i<800;i++){if(p.serv?.stage==='menu'&&p.litres<2)stopAct(0);step(p,1/60)}results.fuel=p.litres;paused=true;
 move(2100);p.x=100;p.v=22;p.cool=0;let hit=p.hit;step(p,1/60);results.hit=p.hit>hit;
 let k=G.a.find(q=>q.rate>1);move(k.d);p.v=10;step(p,1/60);results.fast=p.d-k.d;
 let clock=[],tb=performance.now();for(let i=0;i<25;i++){let start=performance.now();step(p,1/60);clock.push(performance.now()-start)}
 results.p95stepMs=clock.sort((a,b)=>a-b)[23];results.calls=gfx.info.render.calls;
 move(G.length-.2);p.v=20;step(p,.03);results.completed=p.done;
 home();start(1);paused=true;results.classic=[route.km,SCALE,!!G,list.length,routes.length];home();return results
 }));
 assert(alt[0].includes('alt'));assert(!errors.length);
 console.log('PASS')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
