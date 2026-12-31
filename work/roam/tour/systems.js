const serviceKey=['KeyE','Enter','KeyO','Numpad7'],serviceNames=['E','Enter','O','Num 7'];
let lastStored=0;
function rider(i,id){
 let b=list[id],kit=kitCode(id),tank=capacity(b)+((kit&2)?3:0);
 return {kit,stops:0,paid:0,fines:0,tickets:0,fast:0,speedBooked:false,lastFine:-1,d:0,x:(net||nLocal>1?[-2.55,-.94,.914,2.551][i]:-1.48),v:0,lat:0,lean:0,score:0,zone:0,cool:0,id,bike:id,i,done:false,time:0,bonus:0,hit:0,boost:1,won:0,litres:tank,tank,energy:100,meals:0,filled:0,expense:0,serv:null,cruise:false,lastStop:-1}
}
function storeTrip(force=false){
 if(snowPreview)return;
 if(net||nLocal!==1||mode!=='ride'||!state[0]||state[0].done||state[0].d<8)return;
 let p=state[0];if(!force&&p.time-lastStored<8)return;
 lastStored=p.time;
 let {bike,d,x,litres,energy,meals,filled,expense,time,score,bonus,boost,hit,stops,paid,lastStop,fines,tickets,speedBooked,lastFine}=p;
 save.trips[route.i]={bike,d,x:clamp(x,-4.1,4.1),litres,energy,meals,filled,expense,time,score,bonus,boost,hit,stops,paid,lastStop,fines,tickets,speedBooked,lastFine,depart:save.depart};persist()
}
function startSolo(){
 let t=save.trips[route.i];if(!t)return start(1);
 modal(heading('Resume trip?')+'<div class="eyebrow">Delhi → '+route.to+'</div><h3>'+kmfmt(km(t.d))+' km ridden</h3><p>'+list[t.bike].name+' • '+t.litres.toFixed(1)+' L • Energy '+Math.round(t.energy)+'%</p><button class="main" onclick="continueTrip()">Resume ride</button><button onclick="delete save.trips[route.i];persist();start(1)">New ride from Delhi</button>')
}
function continueTrip(){
 let t=save.trips[route.i];bikeId=t.bike;save.depart=t.depart;start(1);
 let p=state[0];Object.assign(p,t);restoreJourney(p,t);p.zone=segment(p.d);lastStored=t.time;runTime=t.time;updateChunks([p.d]);flash(p,'Welcome back • '+route.to)
}
function nearestStop(p){
 let next=null;
 for(let type=0;type<2;type++){
 let center=ahead(p.d,type,13);
 if(center===p.lastStop)center+=intervals[type]*SCALE;
 if(center<route.len-170&&(!next||center<next.center))next={center,type,gap:center-p.d}
 }
 return next
}
function stopAct(i=0,small=false){
 let p=state[i];if(!p||p.done||paused||mode!=='ride'||runTime<0||viewMap)return;
 let s=p.serv;
 if(s?.type===1&&s.stage==='menu'){walkIn(p,small);return}
 if(s&&(s.stage==='table'||s.stage==='menu')){
 let fuel=s.type===0;
 s.qty=fuel?(small?Math.min(5,p.tank-p.litres):p.tank-p.litres):Math.min(100-p.energy,small?35:100);
 s.cost=fuel?Math.ceil(s.qty*4):small?10:24;
 s.stage='working';s.duration=fuel?3.3:small?1.79:3.83;s.t=0;s.small=small;
 s.initial=fuel?p.litres:p.energy;
 p.expense+=s.cost;if(fuel)p.filled++;else p.meals++;
 sound(430);return
 }
 if(s)return;
 let a=nearestStop(p),rescue=p.litres<=.0001;
 if(!rescue&&(!a||a.gap>155))return;
 p.foot=null;
 p.cruise=false;p.firing=false;
 if(rescue){p.serv={stage:'rescue',t:0,duration:9,prevX:p.x};p.v=0;p.expense+=65;return}
 let dest=Math.max(p.d,a.center-3.2);
 p.serv={...a,stage:'approach',t:0,start:p.d,at:dest,initial:p.x,duration:Math.max(2.8,(dest-p.d)*1.6/49)};
 p.lat=0;p.braking=true;sound(375)
}
function leavePit(i){
 let p=state[i],s=p?.serv;if(!s)return;
 if(s.stage==='table'){s.stage='walkOut';s.t=0;s.duration=1.86;return}
 if(s.stage!=='menu')return;
 s.stage='leaving';s.t=0;s.initial=p.x;p.lastStop=s.center
}
function serviceStep(p,dt){
 let s=p.serv;s.t+=dt;p.time+=dt;p.lean=0;p.lat=0;p.braking=true;p.firing=false;
 let u=clamp(s.t/(s.duration||1));
 if(s.stage==='approach'){
 let d=lerp(s.start,s.at,smooth(u));p.v=clamp((d-p.d)/dt,0,50);
 p.litres=Math.max(0,p.litres-km(d-p.d)/economy(list[p.bike]));p.d=d;p.x=lerp(s.initial,-width(s.center)-2.3,smooth((u-.46)/.54));
 if(u>=1){p.v=0;s.stage='menu';s.t=0}
 }else if(s.stage==='walkIn'&&u===1){
 s.stage='table';s.t=0;if(s.quick)stopAct(state.indexOf(p),true)
 }else if(s.stage==='walkOut'&&u===1){
 s.stage='menu';leavePit(state.indexOf(p))
 }else if(s.stage==='working'){
 let val=s.initial+s.qty*u;
 if(s.type)p.energy=Math.min(100,val);else p.litres=Math.min(p.tank,val);
 if(u>=1){s.stage=s.type?'table':'menu';leavePit(state.indexOf(p));sound(714)}
 }else if(s.stage==='leaving'){
 p.x=lerp(s.initial,-2.06,smooth(s.t/1.6));
 if(s.t>=1.6){p.serv=null;p.braking=false;p.cool=2;storeTrip(true)}
 }else if(s.stage==='rescue'&&u===1){p.litres=Math.min(6,p.tank);p.serv=null;p.cool=2;flash(p,'Fuel delivered • 6 L')}
}
function toggleCruise(i){
 let p=state[i];if(!p||p.serv||p.foot||!isOn()||p.done)return;
 p.cruise=!p.cruise;flash(p,p.cruise?'Cruise on • Brake to cancel':'Cruise off')
}
addEventListener('keydown',e=>{
 if(e.repeat||!isOn()||viewMap||!$('dialog').hidden||e.target.tagName==='INPUT')return;
 let i=serviceKey.indexOf(e.code);if(i>=0){e.preventDefault();stopAct(i)}
 let f=footKey.indexOf(e.code);if(f>=0&&f<nLocal){e.preventDefault();onFoot(f)}
 if(e.code==='KeyR'&&nLocal===1)stopAct(0,true);
 if(e.code==='KeyX'&&nLocal===1)leavePit(0);
 if(e.code==='KeyF')toggleCruise(0)
});
addEventListener('pagehide',()=>storeTrip(true));
function setupActors(){
 for(let i=0;i<19;i++){
 let type=i%6==3?1:i%3==0?2:0,dir=i%2?-1:1,d=78+i*153+rand(i*7)*42;
 let m=vehicle(type,i);scene.add(m);m.visible=false;
 traffic.push({m,d,v:dir*(type==2?6+rand(i)*2:11+rand(i*2)*7),x:dir*(i%4<2?-1.82:-2.62),type,dir,at:d})
 }
}
function lane(q,d){
 let a=q.d+Math.max(0,runTime)*q.v;
 let t=a+Math.ceil((d-a-18)/2907)*2907;
 if(t<4||t>route.len)return t;
 // Delay each vehicle by the red phase at its own arrival, then catch up
 // gradually. Repeated views and clients use the same trip clock.
 if(t<451){t=signalTraffic(t,q,150);t=signalTraffic(t,q,294)}
 else if(urban(t-q.dir*60)){
 let line=signalSite(t-q.dir*60);if(line!==null)t=signalTraffic(t,q,line)
 }
 return t
}
function signalTraffic(t,q,line){
 let dir=q.dir,stop=line-dir*(q.type===1?5.22:3.35)+(dir<0?6:0);
 let u=(t-stop)*dir;
 if(u< -10||u>146)return t;
 let v=Math.abs(q.v),arrival=runTime-u/v;
 let k=signalPhase(line,arrival);
 if(k>=7)return t;
 if(u<0)return stop+dir*u*(1-smooth((u+10)/10)*.83);
 let travel=Math.max(0,u-(7-k)*v);
 return stop+dir*lerp(travel*smooth(travel/8),u,smooth((u-(7-k)*v)/(146-(7-k)*v)))
}
function trafficActive(q,t){
 return t>57&&t<route.len-42&&segment(t)!=4&&!(segment(t)==1&&q.type===1)&&pitDist(t)>21
}
function positionActors(p,now){
 for(let q of traffic){
 let at=q.at=lane(q,p.d);q.m.visible=at-p.d<187&&trafficActive(q,at);
 if(at<p.d-1.05&&Math.abs(q.x-p.x)<2.26)q.m.visible=false;
 if(q.m.visible){locate(q.m,at,q.x);if(q.dir<0){q.m.rotation.y+=PI;q.m.rotation.x*=-1}}
 }
}
function step(p,dt){
 if(p.done)return;
 if(p.serv){serviceStep(p,dt);payStop(p);return}
 if(p.foot){walkStep(p,dt);return}
 let data=list[p.bike],st=segment(p.d),[go,brake,left,right,boost]=inputs(p);
 if(brake||p.litres<=0)p.cruise=false;
 go=(go||p.cruise)&&p.litres>0;boost=boost&&p.energy>10;
 let steer=Number(right)-Number(left),max=data.top/3.6,off=Math.abs(p.x)>width(p.d)-.13,gravel=st==4,grip=gripOf(p.bike,p.kit)/100;
 if(st===0)max*=.81;if(st===1)max*=.69;if(gravel)max*=.55+.34*grip;if(off)max*=.39;
 if(p.energy<20)max*=.76+.012*p.energy;
 let use=boost&&p.boost>0&&go;
 if(use){max*=1.31;p.boost=Math.max(0,p.boost-dt*.23)}else if(!boost)p.boost=clamp(p.boost+dt*.045);
 p.firing=use;p.braking=brake;
 let v=p.v,acc=go?(10+data.handling*.049)*(1-.72*v/max):-(2.8+.07*v);
 if(brake)acc=-25;if(use)acc+=6;
 if(v>max)acc=Math.min(acc,-12-(v-max)*.8);
 p.v=clamp(v+dt*acc,0,100);
 if(p.cruise&&urban(p.d)){
 let signal=signalAhead(p.d),limit=49/3.6;
 if(signal!==null&&lightAt(signal).lamp!==2)limit=Math.min(limit,Math.sqrt(Math.max(0,(signal-p.d-2.35)*13)));
 for(let q of traffic)if(q.dir===1&&Math.abs(q.x-p.x)<1.27){
 let at=lane(q,p.d);
 if(at>p.d&&at<p.d+30&&trafficActive(q,at))limit=Math.min(limit,Math.sqrt(Math.max(0,(at-p.d-(q.type===1?5.7:4.1))*13)))
 }
 p.v=Math.min(p.v,limit);p.braking=limit<12
 }
 if(p.litres<=0)p.v=Math.max(0,p.v-dt*14);
 let bend=(slope(p.d+5)-slope(p.d-1))/6;
 let pull=-bend*v*v*.073;
 p.lat=lerp(p.lat,steer*Math.min(8.6,p.v*.78)*(.58+data.handling*.0055)*(gravel?.35+grip*.62:1)+pull,1-Math.exp(-dt*(gravel?4.1:7.4)));
 p.x+=p.lat*dt;let maxW=width(p.d)+.295;
 if(Math.abs(p.x)>maxW){p.x=Math.sign(p.x)*maxW;p.lat*=.15;p.v=Math.max(0,p.v-dt*18)}
 p.lean=lerp(p.lean,clamp(-.063*p.lat-.25*bend*p.v,-.65,.65),1-Math.exp(-dt*8));
 const advance=Math.min(ADVANCE_CAP,p.v*Math.cos(slope(p.d)*.55))*dt;
 let prevD=p.d;p.d+=advance;p.time+=dt;p.cool=Math.max(0,p.cool-dt);
 policeCheck(p,prevD,dt);
 p.energy=clamp(p.energy-km(advance)*(.367+(gravel?.094:0))-.001*dt,0,100);
 p.litres=Math.max(0,p.litres-km(advance)/economy(data)*(.92+.26*(v/48)**2+(use?.37:0)+(gravel?.22:0))-(p.v<.3?.0005*dt:0));
 for(let a of traffic){
 let t=lane(a,p.d);
 if(p.v>.13&&Math.abs(t-p.d)<(a.type==1?4.1:2.41)&&Math.abs(a.x-p.x)<(a.type==1?1.41:1.15)&&p.cool<=0&&trafficActive(a,t)){
 p.v*=(p.kit&8)?.65:.32;p.cool=1.48;p.hit++;p.x=clamp(a.x+(a.x>p.x?-1:1)*1.59,-maxW,maxW);
 flash(p,'Traffic!  Slow down');if(p===state[0])sound(83,.186,.13)
 }}
 payStop(p);
 if(st!=p.zone){p.zone=st;flash(p,zone(st,p))}
 if(p.d>=route.len){
 if(snowPreview){p.v=0;p.done=true;return}
 p.d=route.len;p.done=true;p.firing=false;p.v=0;p.won=Math.max(0,p.score+p.bonus+950+(p.hit===0?250:0)-p.expense);
 if(p===state[0]){
 if(!net&&nLocal===1)delete save.trips[route.i];
 save.cash+=p.won;save.records[route.i]=Math.min(save.records[route.i]||Infinity,p.time);persist();balance();sound(780,.38)
 }}
}
function motion(dt){
 runTime+=dt;if(runTime<0)return;
 for(let p of state)step(p,dt);
 if(snowPreview&&state[0].done){mode='result';modal(heading('Snow ride','home()')+'<p>Your saved trip is unchanged.</p><button class="main" onclick="previewWinter()">Ride again</button><button onclick="home()">Home</button>');return}
 storeTrip();
 if(state.every(p=>p.done)&&!net){showFinish();return}
 if(net&&state[0].done&&!net.finished){net.finished=true;showFinish()}
}
