const {launch}=require('../../test.cjs'),fs=require('fs'),path=require('path'),url=require('url'),assert=require('node:assert/strict');
process.chdir(__dirname);
(async()=>{const b=await launch(),errors=[];
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(40000);
 p.on('pageerror',e=>{if(!errors.length)console.log(e.stack.slice(0,525));errors.push(e.message)});
 p.on('console',msg=>{if(msg.type()==='error'){console.log(msg.text().slice(0,260));errors.push(msg.text().slice(0,95))}});
 await p.goto(process.argv[2]||url.pathToFileURL(path.resolve('Test.html')).href);await p.waitForFunction(()=>typeof frame!=='undefined'&&frame>1);
 const snap=tag=>p.screenshot({path:'leh-'+tag+'.jpg',quality:93});
 await p.evaluate(()=>{save.sound=false;save.route=8;home()});await snap('home');
 await p.tap('#geoLaunch');await p.selectOption('#gpsWhere','8');await snap('select');
 await p.tap('#geoRide');await p.waitForFunction(()=>mode==='ride'&&!!G);
 const info=await p.evaluate(()=>{
  paused=true;runTime=12;let rider=state[0];updateHud();
  const places=Object.fromEntries(G.towns.map(v=>[v.name,+(v.d/1000).toFixed(3)]));
  const views=G.views.map(([name,s,e])=>{
   let warnings=G.warnings.filter(t=>t.d>=s*1000&&t.d<e*1000);
   return [name,warnings.filter(t=>t.delta>2).length,warnings.filter(t=>t.delta<-2).length]});
  return {key:G.id,km:G.length/1000,places,views,slot:G.slot,first:G.a[0].lat,last:G.a.at(-1).lon}
 });
 console.log(JSON.stringify(info));assert.equal(info.slot,'gps:8_04:0');assert.equal(Math.round(info.km),946);
 assert.equal(info.places['Inner Circle'],0);assert.equal(info.places['Old Fort Road'],946.018);
 assert(info.views[6][1]>=8&&info.views[6][2]>=8);
 await p.evaluate(()=>openMap());await snap('map');
 for(let i=1;i<=9;i++){await p.selectOption('#atlasView',String(i));await snap(i)}
 await p.tap('#focusRoad');await p.tap('#focusRoad');
 await p.evaluate(()=>closeMap());
 const services=await p.evaluate(()=>{
  const k=723000,near=G.fuel.find(v=>v>=k),towns=G.towns;
  if(G.next(k,0,0)!==near||!near||Math.abs(near-914000)>4000)throw Error('Karu fuel lookup');
  let actual=G.stations(near-30,near+30);
  if(actual.filter(z=>!z.k).length!==1)throw Error('Petrol station geometry');
  if(G.stations(k-10,k+10).length||nearestStop({...state[0],d:k}).gap<0)throw Error('Stale stop');
  for(let at of G.signals)if(G.signals[Geo.upper(G.signals,at-.5)]!==at)throw Error('Signal lookup');
  return [near,G.signals.length]
 });
 console.log('Karu, signals',services);
 const audit=await p.evaluate(()=>{
  let p=state[0];const sample=[];
  for(let km of [0,.9,3,20,251,342,451.3,545,664,719,723,837,927,944,945.95]){
   const d=km*1000;Object.assign(p,{d,x:0,v:10,time:185,zone:segment(d),serv:null,foot:null,cruise:false});
   updateChunks([d]);let start=G.at(d);
   for(let s=0;s<24;s++)step(p,1/60);
   updateHud();sample.push([km,p.d>d,start.f[5],$('zn0').textContent])
  }
  return sample
 });
 console.log(audit);assert(audit.every(s=>s[1]));assert.equal(audit.find(v=>v[0]===545)[2],1);
 const saved=await p.evaluate(()=>{let p=state[0];p.d=723000;p.x=0;p.v=0;p.time=190;p.until=-1;updateChunks([p.d]);updateHud();renderWorld(p,innerWidth,innerHeight,0,0,0,30);storeTrip(true);return save.trips[G.slot].d});
 await snap('ride');
 await p.reload();await p.waitForFunction(()=>typeof frame!=='undefined'&&frame>1);
 await p.evaluate(()=>startSolo());await p.tap('#geoResume');await p.waitForFunction(()=>!!G&&mode==='ride');
 assert.equal(await p.evaluate(()=>{paused=true;return state[0].d}),saved);
 const old=await p.evaluate(async()=>{home();await Geo.begin('8_legacy');paused=true;let p=state[0];p.d=410000;p.time=235;storeTrip(true);home();startSolo();return !!$('oldLeh')});
 assert(old);await p.tap('#oldLeh');await p.waitForFunction(()=>!!G&&mode==='ride');assert.deepEqual(await p.evaluate(()=>[G.id,state[0].d,save.trips['gps:8_04:0'].d]),['8_legacy',410000,723000]);
 await p.evaluate(()=>{home();startSolo()});await p.tap('#oldTour');
 assert(await p.evaluate(()=>mode==='ride'&&!G));
 await p.evaluate(async()=>{home();await Geo.begin('8',true);paused=true;runTime=2;const p=state[0];p.d=G.length-.1;p.v=20;step(p,.03)});
 assert(await p.evaluate(()=>state[0].done));assert(!errors.length);
 console.log('PASS Route 04, roadbook, quick finish, save and classic')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
