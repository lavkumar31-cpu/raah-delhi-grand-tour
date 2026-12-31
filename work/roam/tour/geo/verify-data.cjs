const fs=require("node:fs"),assert=require('node:assert/strict');
process.chdir(__dirname);
const pack=JSON.parse(fs.readFileSync('data/pack.json'));
const {sin,cos}=Math,lerp=(a,b,f)=>a+(b-a)*f;
const loader=new Function('PACK_DATA','sin','cos','lerp',fs.readFileSync('path.js','utf8')+'\nreturn {load};})(); return Geo.load;')(pack,sin,cos,lerp);
function decode(str){let out=[],last=[0,0],j=0;
 while(j<str.length){for(let i=0;i<2;i++){let ch,x=0,n=0;do{ch=str.charCodeAt(j++)-63;x|=(ch&31)<<n;n+=5}while(ch>=32);last[i]+=x&1?~(x>>1):x>>1}
 if(!out.length||out.at(-1).some((v,i)=>v!==last[i]))out.push([...last])}return out}
async function verify(){
 const stats={};
 for(let k of Object.keys(pack.catalog)){
 const g=await loader(k,true),data=JSON.parse(fs.readFileSync('data/'+k+'.json'));
 const pts=data.legs.flatMap(decode).filter((p,i,a)=>i===0||a[i-1][0]!==p[0]||a[i-1][1]!==p[1]);
 assert.equal(g.a.length,pts.length);
 let max=0,turns=0,miss=0,skipped=0,vertex=0,err=0,maxSlope=0,pass=0;
 for(let j=0;j<pts.length;j++){
  let p=g.a[j],l=g.a[j-1],r=g.a[j+1];assert(p.lat===pts[j][0]&&p.lon===pts[j][1]);
  if(!r)continue;
  let span=r.d-p.d;assert(span>0);
  if(span>170)assert(data.wayIDs[j],'unmatched long section');
  if(l&&Math.abs(p.bend)>.04){
   turns++;let a=pts[j-1],b=pts[j],c=pts[j+1],cross=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
   if(cross&&Math.sign(cross)!==Math.sign(p.bend))miss++;
  }
  if(p.rate>1)skipped++;
  if(p.f[4]||p.f[5])pass++;
  let cnt=Math.max(2,Math.ceil(span/3));
  for(let s=0;s<cnt;s++){
   let f=s/cnt,d=p.d+span*f;g.center(d);let projected=g.project(p.u.map((v,i)=>v+(r.u[i]-v)*f));let pos=g.at(d);
   assert(Number.isFinite(pos.h));let dif=Math.hypot(Math.fround(pos.x)-projected[0],Math.fround(pos.z)-projected[1]);max=Math.max(max,dif);vertex++;
   maxSlope=Math.max(maxSlope,Math.abs(Math.tan(pos.grade)))
  }
 }
 assert(max<1);assert(miss===0);
 stats[k]={points:pts.length,turns,samples:vertex,turnSignErrors:miss,maxFloatErrorM:max,maxGrade:maxSlope,fastSpans:skipped,realKm:g.length/1000,quickEquivalentKm:g.lengths/1000,structureSpans:pass};
 console.log(k,pts.length,turns,miss,max.toFixed(6));
 }
 fs.writeFileSync('data/accuracy.json',JSON.stringify(stats,null,2))
}
verify().catch(e=>{console.error(e);process.exitCode=1})
