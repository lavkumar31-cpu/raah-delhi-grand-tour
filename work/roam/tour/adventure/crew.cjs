const {launch}=require('../../test.cjs'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../../../raah-online');
const live=process.argv[2],url=live||'https://raah.local';
(async()=>{
 let b=await launch(), errors=[];
 try{
 const worker=(await import(pathToFileURL(path.join(root,'worker.mjs')))).default;
 const db=(await import(pathToFileURL(path.join(root,'test.mjs')))).localDB();
 async function rider(width,height){
  let p=await b.newPage({viewport:{width,height}});
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message.slice(0,180))});
  p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url().slice(0,90))});
  if(!live)await p.route(url+'/**',async(route)=>{
    const req=route.request(),at=new URL(req.url()).pathname;
    if(at==='/room'){
      let r=await worker.fetch(new Request(req.url(),{method:req.method(),headers:req.headers(),body:req.postData()}),{DB:db});
      return route.fulfill({status:r.status,contentType:'application/json',body:await r.text()});
    }
    const file=path.join(root,'dist/client',at==='/'?'index.html':at);
    return fs.existsSync(file)?route.fulfill({path:file}):route.fulfill({status:404})
  });return p;
 }
 const p=await rider(1100,760);
 await p.goto(url+'/',{timeout:75000,waitUntil:'domcontentloaded'});
 console.log('Page',await p.title());
 await p.locator('#homeActions button').last().click();
 await p.getByText('Create or join a room',{exact:true}).click();
 await p.locator('#riderName').fill('Delhi');
 await p.getByText('Create room',{exact:true}).click();
 await p.waitForSelector('#rideLink');
 const link=await p.locator('#rideLink').inputValue();
 assert(link.startsWith(url+'/?join='));
 const g=await rider(392,840);await g.goto(link,{timeout:75000,waitUntil:'domcontentloaded'});
 await g.locator('#riderName').fill('Manali');
 await g.getByText('Join room',{exact:true}).click();
 await p.waitForSelector('#launch:enabled');
 console.log('Joined',await p.locator('#crewCount').textContent(),await g.locator('#members').textContent());
 for(let [index,t] of [p,g].entries()){
  assert(await t.locator('.sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await t.screenshot({path:path.join(__dirname,'lobby'+index+'.jpg'),quality:78})
 }
 await p.locator('#launch').click();
 for(let t of [p,g])await t.waitForFunction(()=>mode==='ride'&&net.active&&Object.keys(remote).length===1&&runTime>0);
 await p.evaluate(()=>{state[0].d=38});
 await g.waitForFunction(()=>Object.values(remote)[0].d>30);
 console.log('Riding',await g.evaluate(()=>[mode,route.i,net.seat,Math.round(Object.values(remote)[0].d),Object.values(remote)[0].m.visible]));

 const seats=[p,g];
 const resetAt=async(d,k=0)=>Promise.all(seats.map((pg,i)=>pg.evaluate(([d,i,k])=>{let a=state[0];Object.assign(a,{v:0,lat:0,lean:0,d,x:0,path:i===0?k:0,cruise:false});return [a.i,a.d]},[d,i,k])));
 await resetAt(420,1);
 await g.waitForFunction(()=>Object.values(remote)[0].path===1);
 console.log('Branch synchronized');
 await resetAt(652);
 await Promise.all(seats.map(v=>v.waitForFunction(()=>state[0].aid===0&&Object.values(remote)[0].aid===0,null,{timeout:47000})));
 await resetAt(758);
 await Promise.all(seats.map(v=>v.waitForFunction(()=>state[0].tokens===1&&save.career.xp>=240,null,{timeout:47000})));
 console.log('PASS online rescue, shared flags and both payouts');
 
 await g.evaluate(()=>home());await p.waitForFunction(()=>net.players.length===1);
 await p.evaluate(()=>home());assert.deepEqual(errors,[]);
 console.log('PASS desktop host, phone viewport, link, join, start, remote bikes, position, leave');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,570));process.exitCode=1})
