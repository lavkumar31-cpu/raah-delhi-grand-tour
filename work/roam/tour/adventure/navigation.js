function zoneName(p){
 let start=active(p.d);if(!start)return '';
 let t=p.d-start;
 return p.path?label(p.path):t>=138&&t<195?'River bridge':t>=213&&t<261?'Tunnel':t>=300&&!loop(start).A?route.hill:''
}
function gps(p,i){
 if(!paused&&p.gpsTime!==undefined&&runTime>=p.gpsTime&&runTime-p.gpsTime<.063)return;
 p.gpsTime=runTime;
 let el=$('mini'+i),c=el.getContext('2d'),a=at(p.d,p.path),angle=a.angle+p.lat*.026;
 let s=sin(angle),h=cos(angle),factor=active(p.d)?.94:1.09;
 const screen=r=>{
  let x=r.x-a.x,z=r.z-a.z;
  return [123+(h*x+s*z)*factor,215+(h*z-s*x)*factor]
 };
 const line=(points,col,w)=>{
  c.beginPath();for(let pt of points)c.lineTo(...pt);
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 };
 c.clearRect(0,0,246,278);
 c.lineCap=c.lineJoin='round';
 let hi=Math.min(route.len,p.d+237),lo=p.d-65,edge=[];
 for(let d=Math.floor(lo);d<=hi;d+=3)edge.push(screen(at(d)));
 line(edge,'#70909c',17);line(edge,'#142a31',10);
 for(let d=Math.floor(lo);d<=hi;d+=3){
  let e=junction(d);if(!e||d>e.join||d<e.gate-4)continue;
  for(let k of [-1,1]){
   let pts=[];for(let j=e.gate;j<=e.join;j++)pts.push(screen(at(j,k)));
   line(pts,k<0?'#96b5ba':'#b3895a',10)
  }d=e.join
 }
 let n=next(p),target=n?.d??route.len,routeLine=[];
 for(let d=p.d;d<hi;d+=1.75)routeLine.push(screen(at(d,branch(d,p.path||p.plan||n?.j?.path||0))));
 line(routeLine,'#ffd279',5);
 function dot(d,k,col,size,x=0){
  if(d>hi||d<lo)return;
  let r=world(d,x,k);
  c.beginPath();c.arc(...screen(r),size,0,2*PI);c.fillStyle=col;c.fill()
 }
 for(let q of traffic){let d=lane(q,p.d);if(trafficActive(q,d))dot(d,0,'#f58c69',3.5,q.x)}
 let signal=signalAhead(p.d);
 if(signal!=null)dot(signal,0,['#ff5342','#ffac34','#44ffa1'][lightAt(signal).lamp],7);
 for(let k of [0,1])dot(ahead(p.d,k),0,k?'#f99d42':'#45f8c2',7,-6);
 for(let q of [...state,...Object.values(remote)])if(q!==p)dot(q.d,q.path||0,colors[q.i],6,q.x);
 for(let r of rewardPlan(route))dot(r.d,0,'#ffe067',8);
 dot(target,branch(target,n?.j?.path||p.path), '#ffe981',10);
 dot(p.d,p.path,'#fff',9,p.x);
 let e=junction(p.d),fork=e&&p.d<e.gate&&p.d>=e.gate-92;
 let turn=0,dist=0;
 for(let f=5;f<116;f+=3){let q=at(p.d+f,branch(p.d+f,p.path||p.plan||0));turn=wrap(q.angle-a.angle);if(Math.abs(turn)>.34){dist=f;break}}
 let hint=fork?'FORK '+Math.ceil(km(e.gate-p.d)*1000)+' m':dist?(turn>0?'↗ RIGHT ':'↖ LEFT ')+Math.ceil(km(dist)*1000)+' m':'↑  '+label(p.path);
 c.fillStyle='#0c2028';c.fillRect(0,0,246,38);c.fillStyle='#ffdd95';c.font='bold 21px Arial';c.fillText(hint,12,27,220);
 if(nLocal>1&&extended&&frame%6===0){let u=groupGoal(p);if(u&&u.d-p.d<115)$('tip'+i).textContent=u.name+' · '+Math.max(0,Math.round(km(u.d-p.d)*1000))+' m'}
 if(i===0&&nLocal===1){
  let ui=$('navAdvice');if(!ui){ui=document.createElement('div');ui.id='navAdvice';$('vp0').appendChild(ui)}
  let html=badge(p);
  if(!html&&p.ribbon&&runTime<p.ribbonEnd)html='<span class="advEarn">'+p.ribbon+'</span>';
  if(fork&&!p.serv)html+='<div class="advTabs">'+[-1,0,1].map(k=>'<button class="'+(p.plan===k?'picked':'')+'" onclick="Trail.choose(state[0],'+k+')">'+(k<0?'↖ Village':k?'Dirt ↗':'↑ Highway')+'</button>').join('')+'</div>';
  else if(extended&&!p.serv)html+=eventUI(p);
  if(html!==ui.innerHTML)ui.innerHTML=html;ui.hidden=p.serv!=null||!html||viewMap;
 }
}
function trailStep(p,dt){
 let old=p.d,hits=p.hit;
 stepRide(p,dt);
 if(!p.done&&!p.serv&&!p.foot)cross(p,old);
 if(extended)effects(p,dt,old,hits);
 tickJob(p)
}
function drive(p,dt){
 let f=at(p.d,p.path),v=p.v;
 let factor=active(p.d)?Math.max(1,f.ratio):1/Math.max(.44,Math.cos(f.angle*.55));
 if(active(p.d)){
  let bend=Math.abs(curvature(p)),limit=Math.sqrt(12/Math.max(.001,bend));
  if(p.cruise&&p.v>limit)p.v=Math.max(limit,p.v-22*dt);
  if(p.cruise&&!inputs(p)[2]&&!inputs(p)[3]&&p.plan==null&&junction(p.d)?.gate-p.d<1)p.x=lerp(p.x,-.94,1-Math.exp(-dt*1.8));
  if(!p.braking&&p.v>.03)p.v=Math.max(0,p.v-Math.sin(f.grade)*9.81*dt);
 }
 return Math.min(ADVANCE_CAP,p.v/factor)*dt
}
function boundary(p){
 let f=at(p.d,p.path);
 if(!active(p.d))return f.w+.295;
 let b=junction(p.d);
 if(p.d===b.join)return b.A?6.06:5.85;
 return Math.max(1.47,f.w-.34)
}
function laneX(q,t){
 let x=q.center+.139*sin(t*.077+q.d)+.076*cos(t*.117);
 if(!active(t))return x;
 let e=loop(active(t)),r=span(t,e.gate-20,e.gate)*span(e.join+20-t,0,20);
 return lerp(x,q.dir*-1.14,r)
}
