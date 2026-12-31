// Each extra pass starts/ends at 96 m streaming boundaries. Leave services and the winter
// trail tiles intact. The southern coast and Gangetic plain get broad bends below the ridge.
function sector(d){
 if(d<1248||snowPreview)return 0;
 let i=Math.floor((d-1248)/2208),s=1248+2208*i,e=s+1152;
 if(d>=e||e+276>=route.len||alpine(e+163))return 0;
 if(i>0&&[0,1].some(j=>ahead(s,j,180)<e+185))return 0;
 return s
}
const district=['Indus Road','Konkan Road','Amber Ridge','Rohtang Road','Tea Estate','Thar Trail','Pir Panjal','Garhwal Road','Nubra Road','Beas Road','Ganga Road','Pink City Road'];
function mountain(start){
 let deep=[0,3,4,6,7,8,9].includes(route.i),seed=rand(start*.42+route.i),sgn=seed>.47?1:-1;
 let dx=oldRoad(start+1152)-oldRoad(start),dy=oldHeight(start+1152)-oldHeight(start);
 const h=deep?1:.56,s=sgn*(.96+seed*.16),r=seed*28;
 // Through points [distance north, transverse displacement, altitude]. Catmull-Rom
 // with centripetal knots prevents cusps at the two north/south reversals.
 let switchbacks=[[402,0,0],[463,0,4],[513,23,8],[546,64,12],[560,124,16],[590,155,19],[632,156,22],[660,133,24],[661,99,26],[636,76,28],[591,75,30],[567,55,32],[574,16,34],[609,0,36],[692,-4,39],[756,-40-r,38],[825,-69-r,34],[892,-61,27],[951,-17,19],[988,12,13],[1047,dx/s,6],[1105,dx/s,dy/h]];
 // Widen the mouth of the bend so the returning carriageway clears the first traverse.
 switchbacks.splice(2,3,[504,45,8],[505,121,12],[541,160,16]);
 let plains=[[402,0,0],[461,0,5],[502,23+r,7],[536,71+r,11],[581,103+r,14],[632,96+r,17],[693,32,14],[745,-18,9],[806,-55-r,6],[881,-12,7],[944,47,11],[993,46,9],[1058,dx/s,5],[1105,dx/s,dy/h]];
 let full=deep||start===1248||seed>.77;
 return (full?switchbacks:plains).map(([n,x,y])=>V(x*s,y*h,-n))
}
function bigPath(start,knots){
 let a=oldRoad(start),b=oldHeight(start),x=oldRoad(start+1152),y=oldHeight(start+1152),out=[];
 const curve=new T.CatmullRomCurve3(knots,false,'centripetal');curve.arcLengthDivisions=1500;
 for(let u=0;u<=1152;u++){
  if(u<=402){
   let ht=2.8*sin(PI*cap(u/279))**2;
   // Clockwise carriageway around the central island.
   let island=u>282&&u<374?sin((u-282)*PI/92)**2:0;
   out.push([a-22*island,b+ht,-start-u])
  }else if(u<=1105){
   let f=(u-402)/703,t=curve.getPointAt(f);
   out.push([a+t.x,b+t.y,t.z-start])
  }else out.push([x,y,-start-u])
 }
 return out
}
function detail(e,t,d,o,land,lit,sign){
 if(e.A)return;
 const b=o.b,a=at(d),x=oldRoad(e.start),y=oldHeight(e.start);
 if(t===16)sign(d,-7.45,2.98,district[route.i].toUpperCase(),6.56);
 if(t===36&&rand(e.start+14)>.33)sign(d,7.4,2.4,'· · ·  LOCAL TRACK',4,'#635342');
 if(t===265)sign(d,-7.75,2.43,'↻   ROUNDABOUT',4.3);
 if(t>=282&&t<374){
  const n=at(d+1);
  let mirror=p=>({...p,x:2*x-p.x,angle:-p.angle,bank:-p.bank}),p=mirror(a),q=mirror(n);
  const strip=(l,r,h,c)=>land.quad(pos(p,l,h),pos(p,r,h),pos(q,r,h),pos(q,l,h),c);
  strip(-5.96,5.96,-.02,0x57554e);
  if(t%7<4)strip(-.12,.12,.025,0xeadead);
  land.quad(pos(a,0,-.29),pos(p,0,-.29),pos(q,0,-.29),pos(n,0,-.29),route.ground);
  if(t===328){
   let last;
   for(let i=0;i<=48;i++){
    let j=2*PI*i/48,u=[x+13*cos(j),y+.201,-d+13*sin(j)],v=[u[0],y-.4,u[2]];
    if(last){b.quad(last[0],u,v,last[1],i%2?0xffcc43:0x272f33);b.tri([x,y+.4,-d],u,last[0],0x73904f)}
    last=[u,v]
   }
   for(let i=0;i<12;i++)o.plant.push(['shrub',x+9*cos(i*.524),y+.27,-d+9*sin(i*.524),2]);
   b.bar([x,y,-d],[x,y+10,-d],.17,metal);
   for(let i=0;i<3;i++)b.quad([x,y+10-i*.84,-d],[x+4.32,y+9.88-i*.84,-d],[x+4.32,y+9.04-i*.84,-d],[x,y+9.16-i*.84,-d],[0xf48230,0xffffff,0x1e8846][i]);
   // East-west roads end at the rotary, keeping the island free of tarmac.
   for(let s of [-1,1])land.quad([x+s*23,y-.06,-d+5],[x+s*105,y-1.3,-d+5],[x+s*105,y-1.3,-d-5],[x+s*23,y-.06,-d-5],0x62615b)
  }
 }
 if(t===395){
  for(let s of [-1,1]){
   b.bar([x+s*10,y-.62,-d],[x+s*10,y+7,-d],1.68,0xb0aca0);
   b.box(x,y+7.27,-d+4*s,81,.74,.34,0xb7b4af);
   b.box(x,y+8.12,-d+4*s,81,.76,.12,0x757a7c)
  }
  b.box(x,y+7.1,-d,81,.87,8.71,0x938e81);sign(d-6,-7.52,2.43,'UNDERPASS',4.1)
 }
 if(t===426)sign(d,-7.4,2.69,route.to.toUpperCase()+'   ↗',5.3);
 if(t>425&&t<940&&t%17===0){
  const q=at(d),r=at(d+12),w=wrap(r.angle-q.angle),side=w>.04?-1:1;
  if(Math.abs(w)>.121)sign(d,side*(q.w+1.05),1.76,w>0?'❯ ❯':'❮ ❮',2.6,'#b57517')
 }
 if(t===446&&[0,3,6,7,8,9].includes(route.i))bunting(b,a.x,a.y,a.z,a.w+2.16);
 if(route.i===4&&t>420&&t%3===0)for(let i=0;i<3;i++)o.plant.push(['shrub',...pos(a,-a.w-2-i*1.58,.23+.88*i),1.3]);
 if(t>432&&t%18===0&&[1,10].includes(route.i)){
  let p=pos(a,a.w+4,-.43);VISTA.trees(o,...p,7.8,route.i===1)
 }
 if(t>402&&t%9===0&&[2,5,11].includes(route.i))o.rock(...pos(a,-a.w-3.96,2.1),4+3*rand(t));
 if(t===904)sign(d,-7.38,2.16,route.market.toUpperCase(),4.9,'#6f4739')
}
function rotary(m,d,x,reverse){
 const s=active(d);if(!reverse||!s||s===384||d-s<=282||d-s>=374)return;
 let a=at(d);a={...a,x:2*oldRoad(s)-a.x,angle:-a.angle,bank:-a.bank};
 m.position.set(...pos(a,x,.035));m.rotation.set(a.grade,-a.angle,a.bank,'YXZ')
}

// A cut between two real nodes. Only the short tyre marks at its entrance are on the GPS
// until discovered. Centreline and surface share the normal one-metre sampler.
function shortcut(e){
 if(e.short)return e.short;
 const a=e.rows.get(0),u=a[410],v=a[977],side=Math.sign(a[522].x-u.x)||1;
 const path=new T.CatmullRomCurve3([
  V(u.x,u.y,u.z),V(u.x-side*29,u.y+1,u.z-44),V(u.x-side*80,u.y+6,u.z-116),
  V(u.x-side*124,u.y+11,u.z-214),V(u.x-side*131,v.y+4,v.z+162),
  V(v.x-side*54,v.y+1,v.z+55),V(v.x,v.y,v.z)
 ],false,'centripetal');path.arcLengthDivisions=960;
 const out=[];
 for(let t=410;t<=977;t++){
  const q=(t-410)/567,p=path.getPointAt(q),tangent=path.getTangentAt(q);
  const ramp=span(t,410,436)*span(977-t,0,25);
  let zoff=sin(q*PI)*.31*sin(q*38)*ramp;
  // Match the elevation of the through road at each junction. The spur is
  // deliberately on the downhill side of the ridge.
  let blend=Math.min(span(t,410,496),span(977-t,0,166));
  if(blend<1){
   let best=Infinity,join=a[t];
   for(let j=Math.max(402,t-94);j<=Math.min(1050,t+94);j++){
    let r=a[j],range=(p.x-r.x)**2+(p.z-r.z)**2;
    if(range<best){best=range;join=r}
   }
   let dist=(p.x-join.x)*cos(join.angle)+(p.z-join.z)*sin(join.angle);
   blend=Math.min(blend,span(Math.sqrt(best),13,36));
   let y=join.y+Math.tan(join.grade)*((p.x-join.x)*sin(join.angle)-(p.z-join.z)*cos(join.angle));
   p.y=lerp(y+join.bank*cap(dist,-5,5)+.041*span(Math.abs(dist),0,5),p.y,blend)
  }
  out[t]={x:p.x,y:p.y+zoff,z:p.z,angle:Math.atan2(tangent.x,-tangent.z),grade:Math.asin(tangent.y),w:lerp(4.92,3.23,ramp),ratio:path.getLength()/567,bank:.013*sin(q*13),roll:.017}
 }
 for(let t=411;t<977;t++)out[t].grade=Math.atan2(out[t+1].y-out[t-1].y,Math.hypot(out[t+1].x-out[t-1].x,out[t+1].z-out[t-1].z));
 e.short=out;return out
}
// Protect both roadbeds when lofting the shoulders of a switchback.
function protect(e,v,j){
 if(!e.grid){
  e.grid=new Map();
  for(let t=410;t<=977;t+=2){
   let p=shortcut(e)[t],key=Math.floor(p.x/16)+Math.floor(p.z/16)*65536;
   if(!e.grid.has(key))e.grid.set(key,[]);
   e.grid.get(key).push(p)
  }
 }
 let key=Math.floor(v[0]/16)+Math.floor(v[2]/16)*65536,range=j>=7?13:7;
 for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++){
  let rows=e.grid.get(key+i+k*65536);if(!rows)continue;
  for(let p of rows)if((v[0]-p.x)**2+(v[2]-p.z)**2<range*range)v[1]=Math.min(v[1],p.y-.73);
 }
 return v
}
function cutTile(e,d,t,o,land){
 if(e.A||t<410||t>=977)return;
 let a=shortcut(e)[t],b=shortcut(e)[t+1];
 let lift=.012+.017*span(t,410,436)*span(977-t,0,32);
 for(let s of [-1,1]){
  let x=s*a.w,z=s*b.w;
  land.quad(pos(a,0,lift),pos(a,x,lift),pos(b,z,lift),pos(b,0,lift),0xb3895c);
  let pa=pos(a,x*4,-4),pb=pos(b,z*4,-4);
  land.quad(pos(a,x,.009),pa,pb,pos(b,z,.009),route.ground);
  let va=pos(a,x*8,-9),vb=pos(b,z*8,-9);
  land.quad(pa,va,vb,pb,route.ground);
  land.quad(va,pos(a,x*18,-64-a.y),pos(b,z*18,-64-b.y),vb,route.ground);
  land.quad(pos(a,s*1.23,lift+.018),pos(a,s*1.53,lift+.018),pos(b,s*1.53,lift+.018),pos(b,s*1.23,lift+.018),0x805538);
  if(t%7===0&&t>446&&t<924){
   VISTA.trees(o,...pos(a,x+s,-.52),4.6+rand(t*s)*3,theme()===1);
   o.plant.push(['shrub',...pos(a,x+s,-.6),1.55]);
   if(t%21===0)o.rock(...pos(a,x+4*s,-1.7),3+rand(t)*2.2)
  }
 }
}
function weatherFX(p,racing){
 if(!racing||!alpine(p.d)){if(blizzard)blizzard.visible=false;return}
 const ev=eventAt(p),white=ev?.k===10&&ev.d-p.d<175;
 if(!blizzard){
  let g=new T.BufferGeometry(),arr=[];
  for(let i=0;i<1350;i++)arr.push(36*rnd(i)-18,23*rnd(i+939),-39*rnd(i+361));
  g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
  let m=new T.PointsMaterial({size:.062,color:0xf5ffff,opacity:.75,transparent:true,depthWrite:false});
  m.onBeforeCompile=s=>{s.uniforms.tm=lighting.time;
   s.vertexShader='uniform float tm;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.y=mod(position.y-tm*3.4,22.)-8.;
   transformed.x+=sin(tm+position.y)*1.34+transformed.y*.27;`)
  };
  blizzard=new T.Points(g,m);blizzard.frustumCulled=false;scene.add(blizzard)
 }
 blizzard.visible=true;blizzard.position.copy(cam.position);blizzard.geometry.setDrawRange(0,white?1350:392);
 if(white){scene.fog.far=68;scene.fog.near=3;scene.fog.color.lerp(color(0xc7def4),.44)}
}
let blizzard;
function pulse(d,p,racing){
 showEvent(p,racing);weatherFX(p,racing)
}
