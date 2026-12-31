const {launch}=require('../../test.cjs'),fs=require('fs'),path=require('path'),url=require('url'),assert=require('node:assert/strict');
process.chdir(__dirname);
(async()=>{let b=await launch(),errors=[];
try{
 let page=await b.newPage({viewport:{width:824,height:474},hasTouch:true,isMobile:true});
 page.on('pageerror',e=>{if(!errors.length)console.log(e.stack.slice(0,350));errors.push(e.message)});
 await page.goto(url.pathToFileURL(path.resolve('Test.html')).href);
 await page.waitForFunction(()=>typeof frame!=='undefined'&&frame>0);
 for(let key of process.argv.slice(2).filter(x=>x!=='--full-road')){
 let result=await page.evaluate(async ([key,full])=>{
  save.sound=false;await Geo.begin(key,false);paused=true;runTime=12;
  let a=G.a,c=0,checks=0,miss=0,bad=0,gap=0,lat=0,hp=0,l=0,r=0,peak=0,lanes=0,maxMs=0,sets=0,maxChunks=0,reverse=0,turnError=0,clip=0;
  const ray=new T.Raycaster(),down=V(0,-1,0),player=state[0];
  const count=Math.ceil(G.length/500),ids=new Set();
  if(key==='pilot'||full)for(let i=0;i<count;i++)ids.add(i);
  else for(let i=0;i<=7;i++)ids.add(Math.floor((count-1)*i/7));
  for(let w of G.warnings)if(Math.abs(w.delta)>2)hp++;
  for(let x of a){if(x.bend>.04)r++;else if(x.bend<-.04)l++}
  for(let id of ids)for(let part=0;part<5;part++){
   const s=performance.now();let d=id*500+100*part+.000001;if(d>=G.length)break;updateChunks([d]);scene.updateMatrixWorld(true);
   maxMs=Math.max(maxMs,performance.now()-s);maxChunks=Math.max(maxChunks,chunks.size);
   const m=chunks.get(id).children.find(g=>g.userData.slice===id*5+part),rows=m.userData.road.map(p=>{let v=V(p.x,p.y,p.z).applyMatrix4(m.matrixWorld);return {...p,x:v.x,y:v.y,z:v.z}}),surf=m.getObjectByName('Riding surface');
   if(!surf)continue;
   let geom=surf.geometry.getAttribute('position');
   for(let j=1;j<rows.length;j++){
    let x=rows[j-1],y=rows[j];
    if(x.f[7]!=='asphalt'&&/gravel|dirt|unpaved|earth|mud/.test(x.f[7]))continue;
    let p=a[x.i],q=a[x.i+1],b=G.project(p.u),e=G.project(q.u);
    let err=Math.hypot(x.x-(b[0]+(e[0]-b[0])*x.frac),x.z-(b[1]+(e[1]-b[1])*x.frac));
    lat=Math.max(lat,err);
    let dx=y.x-x.x,dz=y.z-x.z;
    if(dx*(e[0]-b[0])+dz*(e[1]-b[1])<-.000001)reverse++;
    c++;
    if(j%9!==1)continue;
    let u=G.at((x.d+y.d)/2);
    for(let scale of [-.47,0,.47]){
     let pos=Trail.world(u.d,scale*u.w);ray.set(pos.clone().add(V(0,1,0)),down);ray.far=2.5;
     let hits=ray.intersectObject(surf,false);checks++;if(!hits.length)miss++;
     else peak=Math.max(peak,Math.min(...hits.map(v=>Math.abs(v.distance-1))))
    }
    for(let q of traffic.slice(0,5)){let k=Trail.laneX(q,u.d);if(Math.abs(k)>u.w||(!u.f[2]&&k*q.dir>0))bad++;lanes++}
   }
   if(!rows.some(q=>/gravel|dirt|unpaved|earth|mud/.test(q.f[7]))){
    for(let j=0;j<rows.length-1;j++){
     let x=rows[j],i=j*12,v=V(geom.getX(i),geom.getY(i),geom.getZ(i)).applyMatrix4(m.matrixWorld);gap=Math.max(gap,Math.hypot(v.x-x.x,v.z-x.z));sets++
    }
   }
  }
  let timings=[];for(let i=0;i<6;i++){let t=performance.now();step(player,1/60);timings.push(performance.now()-t)}
  const stats={key,km:G.length/1000,vertices:a.length,nearLeft:l,nearRight:r,hairpins:hp,chunksTested:ids.size,maxChunks,sections:c,gpuSamples:sets,maxENU:lat,maxGPU:gap,reverse,collisionSamples:checks,rayMisses:miss,maxHeightDiff:peak,laneSamples:lanes,bad,maxStreamMs:maxMs,jsHeapMB:performance.memory?.usedJSHeapSize/1e6};
  home();return stats
 },[key,process.argv.includes('--full-road')]);
 console.log('Road checks',result);assert(result.maxGPU<1&&result.maxENU<1&&!result.bad&&!result.rayMisses&&!result.reverse);console.log(JSON.stringify(result));fs.writeFileSync('data/bench-'+key+'.json',JSON.stringify(result,null,2))
 }
 assert(!errors.length)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
