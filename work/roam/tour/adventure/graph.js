// One metre samples. Station is the saved odometer. Local X is measured across the selected edge.
// The same cross sections drive collision, tyres, AI, minimap and the rendered strips.
const loops=new Map(),stop5=5*SCALE;
const cap=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const span=(n,a,b)=>smooth((n-a)/(b-a)),wrap=n=>Math.atan2(sin(n),cos(n));
const label=k=>k===2?'Hidden bypass':k===1?'Dirt trail':k===-1?'Village':'Highway';
const active=(d)=>d>=384&&d<768?384:extended?sector(d):0;
const endOf=start=>start+(start===384?384:1152);
function loop(start){
 const key=start+':'+route.i;
 if(loops.has(key))return loops.get(key);
 let end=endOf(start),L=end-start,A=start===384,rows=new Map(),knots=A?
 [[0,0,0],[24,0,0],[48,0,.75],[69,0,.26],[88,0,0],[126,0,0],[149,-2,1.5],[171,1.6,3.1],[196,7,1.65],[214,7,0],[243,4,-.64],[262,2,-.15],[293,-6,1.8],[319,-12,3],[352,-5,1],[384,0,0]]:mountain(start);
 let fork=A?[12,76]:[42,232],gate=start+fork[0],join=start+fork[1];
 let paths=A?null:bigPath(start,knots);
 function interp(t,j){
  let i=0;while(i+2<knots.length&&knots[i+1][0]<t)i++;
  let b=knots[i],c=knots[i+1],a=knots[i-1]||b,e=knots[i+2]||c;
  let len=c[0]-b[0],f=cap((t-b[0])/len),m=(c[j]-a[j])*len/(c[0]-a[0]),n=(e[j]-b[j])*len/(e[0]-b[0]);
  return b[j]+m*f+(3*(c[j]-b[j])-2*m-n)*f*f+(2*(b[j]-c[j])+m+n)*f*f*f
 }
 let x0=oldRoad(A?486:start),y0=oldHeight(A?486:start),x1=oldRoad(end),y1=oldHeight(end);
 for(let k of [0,-1,1]){
  let arr=[];rows.set(k,arr);
  for(let t=0;t<=L;t++){
   let d=start+t,w=oldWidth(d),u=(d-gate)/(join-gate),open=u>=0&&u<=1;
   let f=open?sin(u*PI)**2:0,tail=span(t,L-54,L),lead=span(t,0,A?12:31);
   let base=paths?paths[t]:[x0+interp(t,1),y0+interp(t,2),-d];
   let x=lerp(oldRoad(d),base[0],lead*(1-tail)),y=lerp(oldHeight(d),base[1],lead*(1-tail)),z=lerp(-d,base[2],lead*(1-tail));
   let W=lerp(w,A?6.36:6.12,lead*(1-tail));
   if(open){
    // Three contiguous lanes at the nodes, then three independent strips.
    let radius=A?13:42;
    if(!k){
     W=2.38+f*1.59;
     if(!A){x+=f*8*sin(u*PI*2);y+=f*1.6}
    }else{
     let h=(W-2.38)/2;
     x+=k*(2.38+h+radius*f);
     if(!A)x+=f*(k<0?8*sin(u*PI*2):4);
     y+=f*(k<0?1.1:-1.07);W=h+f*(k<0?1.7:1.28);
    }
   }
   arr.push({x,y,z,w:W,bank:0,roll:0,angle:0,grade:0,ratio:1})
  }
  for(let i=0;i<=L;i++){
   let a=arr[Math.max(0,i-1)],b=arr[Math.min(L,i+1)],r=arr[i];
   if(k&&[gate,join].includes(start+i)){r.angle=0;continue}
   r.angle=Math.atan2(b.x-a.x,a.z-b.z);
   let dist=Math.hypot(b.x-a.x,a.z-b.z);
   r.grade=Math.atan2(b.y-a.y,dist);
   r.ratio=Math.hypot(dist,b.y-a.y)/(i===0||i===L?1:2)
  }
  for(let i=1;i<L;i++){
   let d=i+start,a=arr[Math.max(0,i-5)],b=arr[Math.min(L,i+5)],r=arr[i];
   let ramp=Math.min(span(i,0,12),span(L-i,0,12),span(Math.abs(d-gate),0,9),span(Math.abs(d-join),0,9));
   if(A&&i>=77&&i<125)ramp=0;
   r.bank=cap(wrap(b.angle-a.angle)*.22,-.071,.071)*ramp;r.roll=.014*ramp;
  }
 }
 let obj={rows,start,end,gate,join,A};
 if(loops.size>15)loops.delete(loops.keys().next().value);
 loops.set(key,obj);return obj
}
function branch(d,k){
 let start=active(d);if(!start)return 0;
 let a=loop(start);if(k===2)return !a.A&&d-start>=410&&d-start<977?2:0;return d>=a.gate&&d<a.join?k||0:0
}
function at(d,k=0,edge=null){
 let start=edge?.start||active(d);
 if(!start)return {x:oldRoad(d),y:oldHeight(d),z:-d,w:oldWidth(d),angle:oldSlope(d),grade:oldPitch(d),ratio:1,bank:0,roll:0};
 let e=edge||loop(start),q=cap(d-start,0,e.end-start),i=Math.floor(q),f=q-i;
 let a=!e.A&&k===2&&q>=410&&q<=977?shortcut(e):e.rows.get((d>=e.gate&&d<=e.join&&k!==2)?k||0:0),l=a[i];if(!f)return l;if(d<e.gate&&i+1===e.gate-start)return {...l,z:-d};
 let r=a[i+1];return {x:lerp(l.x,r.x,f),y:lerp(l.y,r.y,f),z:lerp(l.z,r.z,f),w:lerp(l.w,r.w,f),angle:l.angle+wrap(r.angle-l.angle)*f,grade:lerp(l.grade,r.grade,f),ratio:lerp(l.ratio,r.ratio,f),bank:lerp(l.bank,r.bank,f),roll:lerp(l.roll,r.roll,f)}
}
function pos(r,x=0,h=0){
 return [r.x+cos(r.angle)*x,r.y+r.bank*x-r.roll*Math.abs(x)+h,r.z+sin(r.angle)*x]
}
function world(d,x=0,k=0,h=0){return V(...pos(at(d,k),x,h))}
function place(m,d,x,h,k){
 let r=at(d,k);m.position.set(...pos(r,x,.022+h));m.rotation.set(r.grade,-r.angle,r.bank,'YXZ')
}
function road(d){return active(d)?at(d).x:oldRoad(d)}
function height(d){return active(d)?at(d).y:oldHeight(d)}
function width(d){return active(d)?at(d).w:oldWidth(d)}
function slope(d){return active(d)?at(d).angle:oldSlope(d)}
function pitch(d){return active(d)?at(d).grade:oldPitch(d)}
function junction(d){
 let s=active(d);if(!s&&d<384)s=384;
 if(!s&&extended)s=active(d+94);
 return s?loop(s):null
}
function choose(p,k){
 let b=junction(p.d);if(!b||p.d>b.gate||p.d<b.gate-100)return;
 p.plan=k;p.branchAt=b.gate;
 flash(p,label(k)+' selected')
}
function cross(p,old){
 let e=junction(old);if(!e)return;
 if(!e.A&&old<e.start+410&&p.d>=e.start+410){
  if(p.secret||Math.abs(p.x)>4.88){p.path=p.lastPath=2;p.x=cap(p.x,-4.5,4.5);flash(p,'Hidden bypass · GPS updated')}
  p.secret=false
 }
 if(!e.A&&p.path===2&&p.d>=e.start+977){p.path=0;flash(p,'Back on the ridge road')}
 if(old<e.gate&&p.d>=e.gate){
  let k=p.x>2.38?1:p.x< -2.38?-1:0;
  let want=p.branchAt===e.gate?p.plan:null;
  p.path=k;p.lastPath=k;p.x+=e.rows.get(0)[e.gate-e.start].x-e.rows.get(k)[e.gate-e.start].x;
  p.x=cap(p.x,-at(p.d,k).w+.22,at(p.d,k).w-.22);p.plan=null;
  flash(p,(want!=null&&want!==k?'GPS rerouted · ':'')+label(k));p.branchAt=null;
 }
 if(old<e.join&&p.d>=e.join){
  let x=e.rows.get(p.path||0)[e.join-e.start].x-e.rows.get(0)[e.join-e.start].x;
  p.x+=x;p.path=0;flash(p,'Merge · '+route.to);p.cool=Math.max(p.cool,.43);
 }
}
function approach(p,steer,dt){
 if(p.plan==null||!p.branchAt)return;
 let remaining=p.branchAt-p.d;
 if(remaining<0||remaining>52||steer||p.v<.1)return;
 let x=p.plan*4.23;
 p.lat=lerp(p.lat,cap((x-p.x)*p.v/Math.max(remaining*.62,3),-7,7),1-Math.exp(-dt*14))
}
function curvature(p){
 let a=at(p.d-1,p.path),b=at(p.d+4,p.path);
 return wrap(b.angle-a.angle)/Math.max(4,Math.hypot(a.x-b.x,a.z-b.z))
}
function camera(p){
 if(!active(p.d)||p.serv)return;
 if(p.foot){let r=at(-p.foot.z,p.path),v=V(...pos(r,p.foot.x-road(-p.foot.z),.91));cam.position.copy(v).add(V(-2.45,1.35,3.5));cam.lookAt(v);return}
 const fp=firstPerson&&nLocal===1,back=fp?-.24:4.76+p.v*.015,d=p.d,pt=at(d,p.path),lead=fp?7:6.5;
 const a=world(d,p.x,p.path,fp?1.83:2.31),dir=V(sin(pt.angle),Math.tan(pt.grade),-cos(pt.angle));
 cam.position.copy(a).addScaledVector(dir,-back);
 let limit=junction(d),k=p.path||0;
 if(limit&&d<limit.gate)k=p.plan||0;
 let t=world(d+lead/Math.max(.7,pt.ratio),p.x*.77,k,fp?1.44:1.03);
 if(limit&&Math.min(Math.abs(d-limit.gate),Math.abs(d-limit.join))<9)t=a.clone().addScaledVector(dir,lead).add(V(0,fp?-.37:-1.17,0));
 cam.lookAt(t);cam.rotateZ(p.lean*(fp?.19:.062)+pt.bank*.61)
}
function light(d,p,racing){
 if(!racing||!active(d))return;
 let pt=at(d,p.path),a=pt.angle,spot=world(d,p.x,p.path);
 lighting.lamp.value.copy(spot);lighting.forward.value.set(sin(a),0,-cos(a));
 bikeLamp.position.copy(spot).addScaledVector(lighting.forward.value,1.3);bikeLamp.position.y+=1.6;
 let x=loop(active(d)),u=d-x.start;
 if(u>205&&u<267){
  let amount=span(u,205,218)*span(267-u,0,11);
  lighting.night.value=Math.max(lighting.night.value,.95*amount);bikeLamp.intensity+=13*amount;
  ambient.intensity*=1-.62*amount;sunlight.intensity*=1-.88*amount
 }
}
function lamps(d,p,racing){
 if(!racing||!active(d))return;
 let q=world(d,p.x,p.path),diff=q.clone().sub(V(road(d)+p.x,height(d),-d));
 sunlight.target.position.add(diff);sunlight.position.add(diff);sunlight.target.updateMatrixWorld()
}
