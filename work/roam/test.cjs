const {chromium}=require('playwright-core'),path=require('path'),url=require('url');
const local=url.pathToFileURL(path.resolve('../../outputs/RideIndia/Ride-India.html')).href;
const launch=()=>chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-background-timer-throttling','--disable-renderer-backgrounding','--no-first-run']});
module.exports={launch,local};
if(require.main===module)(async()=>{
 let b=await launch();
 try{
 let p=await b.newPage({viewport:{width:1280,height:760}});
 p.on('console',m=>console.log(m.type(),m.text().slice(0,260)));p.on('pageerror',e=>console.log('ERROR',e.stack));
 p.setDefaultTimeout(12000);
 const cv=async(name)=>{await p.waitForTimeout(630);await p.screenshot({path:name+'.jpg',quality:88,timeout:15000});console.log(name,await p.evaluate(()=>[mode,frame,performance.now().toFixed(0),gfx.info.render.calls,gfx.info.render.triangles]))};
 await p.goto(local);await cv('home');await p.evaluate(()=>openMap());await cv('map');await p.evaluate(()=>{closeMap();garage()});await cv('garage');
 await p.evaluate(()=>{start(1);runTime=.1});await cv('city');
 for(let [n,x] of [['market',.165],['pass',.56],['final',.946]]){await p.evaluate(x=>{state[0].d=route.len*x;state[0].zone=segment(state[0].d)},x);await cv(n)}
 await p.evaluate(()=>start(4));await cv('split');
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{home()});await cv('mobile');await p.evaluate(()=>openMap());await cv('mmap')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
