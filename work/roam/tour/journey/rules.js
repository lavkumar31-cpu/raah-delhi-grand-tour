// Measurements are in world metres until converted by km(). The traffic clock
// is also the trip clock so a save / room does not start a fresh signal cycle.
save.builds??={};
const paints=[['Factory',null],['Saffron',0xff5808],['Glacier',0xcde5f1],['Forest',0x176052],['Rally red',0xc51b28],['Cobalt',0x1248ca],['Graphite',0x262c37],['Sand',0xd9a457]];
const equipment=[
 [1,'LED fog lamps','Wider light at night',100],
 [2,'Expedition rack','Rear pack and 3 L reserve',200],
 [4,'All-terrain tyres','+8 trail grip',150],
 [8,'Crash bars','Less speed lost on impact',150]
];
let draft=null;
function loadout(id){return save.builds[id]||{paint:0,fit:0,owned:0}}
function kitCode(id){let b=draft?.id===id?draft:loadout(id);return b.paint*16+b.fit}
function paintOf(id,kit){return paints[kit>>4]?.[1]??list[id].paint}
function gripOf(id,kit){return Math.min(100,list[id].grip+((kit&4)?8:0))}
function viaBridge(d){
 if(d>=615&&d<948)return 615;
 if(d<1900||d>route.len*.635)return null;
 let start=2025+Math.floor((d-2025)/4590)*4590;
 if(start<2025||d>=start+333||start+333>route.len*.635)return null;
 let st=segment(start);
 if((st!==2&&st!==6)||segment(start+335)!==st||pitDist(start+166)<277)return null;
 return start
}
function urban(d){return d>=0&&d<route.len&&(segment(d)===0||segment(d)===1)}
function signalSite(d){
 if(d<405)return d<224?150:294;
 let j=Math.floor((d+186)/372)*372;
 if(!urban(j-40)||!urban(j+35)||pitDist(j)<120||j>route.len-75)return null;
 return j
}
function signalAhead(d){
 let at=signalSite(d+36);
 if(at!=null&&at>d&&at-d<91)return at;
 return null
}
function signalPhase(at,t){return ((t+(at===150?16:at===294?5:at%17))%20+20)%20}
function lightAt(at,t=runTime){
 // Seven seconds of red, ten seconds of green and three seconds of amber.
 let k=signalPhase(at,t);
 return k<7?{lamp:0,label:'RED',left:Math.ceil(7-k)}:k<17?{lamp:2,label:'GREEN',left:Math.ceil(17-k)}:{lamp:1,label:'AMBER',left:Math.ceil(20-k)}
}
function ticket(p,cost,why){
 p.fines+=cost;p.expense+=cost;p.tickets++;
 p.notice=why+' • Challan −'+cost;p.noticeUntil=runTime+3.2;
 if(p===state[0])sound(116,.21,.09)
}
function policeCheck(p,prev,dt){
 if(!urban(prev)){p.fast=0;p.speedBooked=false;return}
 if(p.v*3.6>50.01){
 p.fast+=dt;
 if(!p.speedBooked&&p.fast>=.65){p.speedBooked=true;ticket(p,100,'Over 50 km/h')}
 }else p.fast=0;
 let at=signalAhead(prev);
 if(at!==null&&prev<at&&p.d>=at&&lightAt(at).lamp===0&&p.lastFine!==at){p.lastFine=at;ticket(p,200,'Red light')}
}
function rewardPlan(r){
 if(r.checks)return r.checks;
 let checks=[];
 if(r.km<400)checks.push({km:Math.round(r.km/2),value:100});
 else for(let k=400;k<r.km;k+=400)checks.push({km:k,value:200});
 return r.checks=checks.map((q,i)=>({...q,n:i+1,d:q.km*SCALE}))
}
function payStop(p){
 if(snowPreview)return;
 let check=rewardPlan(route)[p.stops];
 if(!check||p.d<check.d)return;
 p.stops++;p.paid+=check.value;
 if(p===state[0]){
 save.cash+=check.value;balance();sound(941,.18);
 if(nLocal===1&&!net)storeTrip(true);else persist()
 }
 p.receipt='Stop '+check.n+' • '+check.km+' km   +'+check.value+' coins';p.receiptUntil=runTime+3.6
}
function restoreJourney(p,t){
 p.stops=t.stops??rewardPlan(route).filter(q=>q.d<=p.d).length;
 p.paid=t.paid||0;p.kit=kitCode(p.bike);
 p.tank=capacity(list[p.bike])+((p.kit&2)?3:0);p.litres=Math.min(p.litres,p.tank)
}
function dismountState(p){
 if(p.foot)return p.foot;
 let s=p.serv;if(!s||!s.type)return null;
 let walk=s.stage==='walkIn',leave=s.stage==='walkOut';
 if(!walk&&!leave&&s.stage!=='table'&&s.stage!=='working')return null;
 let t=walk?smooth(s.t/s.duration):leave?1-smooth(s.t/s.duration):1;
 let gx=road(s.center)-width(s.center)-4.2,gz=-s.center+1.49;
 let x=road(p.d)+p.x,z=-p.d;
 return {x:lerp(x-.56,gx,t),z:lerp(z,gz,t),h:height(p.d)+.056,yaw:lerp(.67,0,t),moving:walk||leave,eating:s.stage==='working',progress:t}
}
const footKey=['KeyG','KeyP','KeyH','Numpad9'];
function onFoot(i){
 let p=state[i];if(!p||p.done||!isOn()||viewMap||runTime<0||!$('dialog').hidden)return;
 if(p.serv){
 let s=p.serv;
 if(s.type===1&&s.stage==='menu')walkIn(p,false);
 else if(s.stage==='table'||s.stage==='menu')leavePit(i);
 return
 }
 if(p.foot){p.foot=null;p.cool=1;flash(p,'Back on bike');return}
 if(p.v>1){flash(p,'Brake to a stop first');return}
 p.foot={x:road(p.d)+p.x-.61,h:height(p.d),z:-p.d,yaw:-1.3,moving:false};
 p.v=p.lat=p.lean=0;p.firing=p.braking=p.cruise=false;
 firstPerson=false;flash(p,'Walk • '+(nLocal>1?['WASD','Arrows','IJKL','8456'][i]:'WASD or arrows'))
}
function walkStep(p,dt){
 let [f,b,l,r]=inputs(p),q=p.foot,x=Number(r)-Number(l),z=Number(b)-Number(f),speed=2.08*dt/Math.max(1,Math.hypot(x,z));
 p.time+=dt;q.moving=!!(x||z);if(!q.moving)return;
 let t=clamp(-q.z-z*speed,Math.max(0,p.d-4.5),p.d+4.5);
 let u=clamp(q.x+x*speed,Math.max(road(t)-width(t)-.26,road(p.d)+p.x-4),Math.min(road(t)+width(t)+.26,road(p.d)+p.x+4));
 if(Math.abs(u-road(p.d)-p.x)<.43&&Math.abs(t-p.d)<1.07)return;
 q.yaw=Math.atan2(-x,-z);q.x=u;q.z=-t;q.h=height(t)
}
function walkIn(p,chai){
 let s=p.serv;s.stage='walkIn';s.t=0;s.duration=1.86;s.quick=chai
}
