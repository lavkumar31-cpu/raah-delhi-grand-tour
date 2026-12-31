// WGS84 ellipsoid. Axes x east, y up from DEM and -z north.
let G=null;
const Geo=(()=>{
const data=PACK_DATA, ids=[6,9,3,8,0,7,10,11,2,5,1,4],rad=Math.PI/180,
 wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),cl=(x,l,h)=>Math.max(l,Math.min(h,x));
const unpack=async v=>JSON.parse(await new Response(new Blob([Uint8Array.from(atob(v),c=>c.charCodeAt())]).stream().pipeThrough(new DecompressionStream('deflate'))).text());
function xyz(lat,lon){
 const a=lat*rad/1e6,b=lon*rad/1e6,n=6378137/Math.sqrt(1-.00669437999014*sin(a)**2);
 return [n*cos(a)*cos(b),n*cos(a)*sin(b),n*.99330562000986*sin(a)]
}
function upper(a,d,fn=x=>typeof x==='number'?x:x.d){
 let l=0,h=a.length;
 while(l<h){let m=(l+h)>>>1;if(fn(a[m])<=d)l=m+1;else h=m}
 return l
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// Use the routing sphere for roadbook distances only. The ECEF vertices
// used by the meshes, contact tests, map and turn calculation do not change.
function atlasSpan(p,lat,lon){
 const f=rad/1e6,s=sin((lat-p.lat)*f*.5),t=sin((lon-p.lon)*f*.5);
 return 12756274*Math.asin(Math.sqrt(s*s+t*t*cos(p.lat*f)*cos(lat*f)))
}
async function load(id,quick=false){
 id=String(id);
 let e=data.catalog[id], [spec,signs,tags,dense={},arms={}]=await unpack(e.data),a=[],length=0;
 for(let n=0;n<e.blocks.length;n+=16){
  for(let rows of await Promise.all(e.blocks.slice(n,n+16).map(k=>unpack(data.blocks[k]))))for(let row of rows){
   let [lat,lon,h]=row,u=xyz(lat,lon);
   if(a.length)length+=e.stats.metric==='sphere6378137'?atlasSpan(a.at(-1),lat,lon):dist(u,a.at(-1).u);
   let f=spec[tags[a.length]];
   a.push({lat,lon,u,h:h/10,d:length,f,w:f[1]/2,row})
  }
 }
 const signals=[],fuel=[],marks=signs.map(([i,name])=>({d:a[i].d,name,i})),turns=[];
 for(let e of marks){
  let list=e.name==='signal'?signals:e.name==='fuel'?fuel:null;
  if(list&&(!list.length||e.d-list.at(-1)>(list===fuel?1000:19)))list.push(e.d)
 }
 let origin=-1,E,N,U,alt,epoch=0,debug=false;
 function project(u){
  let x=u[0]-U[0],y=u[1]-U[1],z=u[2]-U[2];
  return [E[0]*x+E[1]*y,-(N[0]*x+N[1]*y+N[2]*z)]
 }
 function locate(d){return cl(upper(a,d)-1,0,a.length-2)}
 function center(d){
  let next=Math.floor(d/1000);if(next===origin)return false;
  origin=next;epoch++;
  let p=a[locate(d)],x=p.lat*rad/1e6,y=p.lon*rad/1e6;
  E=[-sin(y),cos(y),0];N=[-sin(x)*cos(y),-sin(x)*sin(y),cos(x)];U=p.u;alt=p.h;
  return true
 }
 center(0);
 function local(i){
  const p=a[i];if(p.epoch===epoch)return p;
  [p.x,p.z]=project(p.u);p.y=p.h-alt;p.epoch=epoch;return p
 }
 function heading(i,j){
  let p=a[i],q=a[j],x=p.lat*rad/1e6;
  return Math.atan2((q.lon-p.lon)*cos(x),(q.lat-p.lat)*.9966)
 }
 for(let i=0;i<a.length;i++){
  let p=a[i],l=a[i-1],r=a[i+1],t=l?heading(i-1,i):heading(i,i+1),u=r?heading(i,i+1):t;
  p.bend=wrap(u-t);p.yaw=t+p.bend*.5;
  p.grade=Math.atan2((r||p).h-(l||p).h,(r||p).d-(l||p).d);
  const w=p.w;
  if(l&&r)p.w=(w*2+l.f[1]/2+r.f[1]/2)*.25;
  if(Math.abs(p.bend)>.064){
   let last=turns.at(-1);
   if(last&&last.delta*p.bend>0&&p.d-last.end<28&&p.d-last.d<110){last.delta+=p.bend;last.end=p.d}
   else turns.push({d:p.d,end:p.d,delta:p.bend})
  }
 }
 const warnings=turns.filter(v=>Math.abs(v.delta)>.27);
 function at(d){
  let i=locate(d),p=local(i),q=local(i+1),f=cl((d-p.d)/(q.d-p.d),0,1);
  let angle=p.yaw+wrap(q.yaw-p.yaw)*f;
  let y=lerp(p.y,q.y,f),grade=lerp(p.grade,q.grade,f),profile=dense[i];
  if(profile){
   let n=profile.length+1,k=Math.min(n-1,Math.floor(f*n)),h0=k===0?p.h:profile[k-1]/10,h1=k===n-1?q.h:profile[k]/10;
   y=lerp(h0,h1,f*n-k)-alt;grade=Math.atan2(h1-h0,(q.d-p.d)/n)
  }
  return {i,d,x:lerp(p.x,q.x,f),y,z:lerp(p.z,q.z,f),h:y+alt,angle,grade,w:lerp(p.w,q.w,f),ratio:1,bank:0,roll:.012,f:p.f,frac:f}
 }
 function near(d){
  const i=upper(warnings,d-2);return warnings[i]
 }
 function curvature(d){
  let x=at(d-4),y=at(d+4);return wrap(y.angle-x.angle)/8
 }
 let lengths=0;
 for(let i=0;i<a.length-1;i++){
  let p=a[i],q=a[i+1],turn=near(p.d),j=upper(marks,p.d-45);
  p.rate=quick&&!p.f[10]&&p.d>250&&length-q.d>250&&!p.f[4]&&!p.f[5]&&!p.f[6]&&p.h<1800&&Math.abs(p.grade)<.055&&(!turn||turn.d>q.d+150)&&(!marks[j]||marks[j].d>q.d+130)&&Math.abs(p.bend)<.038&&Math.abs(q.bend)<.038&&!p.row[7]&&q.d-p.d>=45?Math.min(6,(q.d-p.d)/22+1):1;
  p.short=lengths;lengths+=(q.d-p.d)/p.rate
 }
 a.at(-1).short=lengths;
 function remaining(d){let p=a[locate(d)];return lengths-p.short-(d-p.d)/p.rate}
 function stations(start,end){
  let out=[...fuel.slice(upper(fuel,start-.001),upper(fuel,end-.001))].map(d=>({d,k:0}));
  for(let d=Math.ceil(Math.max(90000,start)/90000)*90000;d<end;d+=90000)out.push({d,k:1});
  return out
 }
 function next(d,k,margin){
  return k?Math.max(1,Math.ceil((d-margin)/90000))*90000:fuel[upper(fuel,d-margin-.001)]??Infinity
 }
 function step(p,dt){
  let r=at(p.d),c=curvature(p.d),s=p.v;
  if(p.cruise){let t=near(p.d),limit=Math.min(r.f[3]/3.6,Math.sqrt(6/Math.max(.0001,Math.abs(c))));
   if(t)limit=Math.min(limit,Math.sqrt(Math.max(10,(t.d-p.d-3)*8)+40/Math.max(.6,Math.abs(t.delta))));
   p.v=Math.max(0,Math.min(p.v,Math.max(limit,s-dt*8)))}
  if(!p.braking&&p.v>.01)p.v=Math.max(0,p.v-9.81*sin(r.grade)*dt);
  let travel=p.v*dt*cos(r.grade),q=a[r.i],rate=q.rate;
  return rate>1?Math.min(travel*rate,a[r.i+1].d-p.d):travel
 }
 function lane(q,t){
  let r=at(t),n=r.f[0],w=2*r.w;
  if(n===1)return r.f[2]?0:-q.dir*w*.2;
  let lanes=r.f[2]?n:Math.floor(n/2),index=Math.floor(Math.abs(q.center||0)*4)%lanes;
  return -q.dir*(r.w-w/n*(.5+index))
 }
 function grip(d){
  let r=at(d),k=r.f[7];return (/mud|sand/.test(k)?.5:/gravel|unpaved|ground|dirt|earth|compacted/.test(k)?.69:/snow|ice/.test(k)||r.h>4150?.56:1)*(1-.25*VISTA.wet.value)
 }
 const towns=marks.filter(m=>!['signal','toll','fuel'].includes(m.name));
 function locality(d){
  if(!e.views)return '';
  const k=upper(towns,d+1),here=towns[k-1],next=towns[k],r=a[locate(d)];
  if(r.f[5])return here?.name==='Atal Tunnel south'?'Atal Tunnel':here?.name==='Aut Tunnel'?'Aut Tunnel':(r.f[9]||'')+' tunnel';
  if(here&&d-here.d<350)return here.name;
  if(next&&next.d-d<650)return '→ '+next.name;
  let view=e.views.find(([_,l,h])=>l*1000<=d&&h*1000>=d);
  if(view&&['Gata Loops','Tanglang La','Baralacha La'].includes(view[0]))return view[0];
  return next?(r.f[9]?r.f[9]+' · ':'')+next.name:towns.at(-1).name
 }
 return {views:e.views,towns,locality,id,quick,a,at,dense,arms,axes:()=>({U,E,N,alt}),center,locate,project,near,turns,warnings,length,marks,signals,fuel,next,stations,lane,curvature,step,remaining,grip,lengths,debug,stats:e.stats,zoom:1}
}
