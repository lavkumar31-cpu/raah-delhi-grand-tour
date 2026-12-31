// 135 world m = one displayed road km. Simulation never advances more than 50 world m/s.
const SCALE=135,DAY=1200,ADVANCE_CAP=SCALE/2.7,km=d=>d/SCALE,kmfmt=k=>k.toLocaleString('en-IN',{maximumFractionDigits:1}),minTime=k=>Math.ceil(k*2.7/60);
const newTrips=[
 ['Leh','Ladakh','High passes',0,'Keylong','Ladakh Range','Leh valley'],
 ['Manali','Himachal Pradesh','Beas valley',3,'Kullu','Pine forest','Mall Road'],
 ['Patna','Bihar','Ganga plains',4,'Varanasi','Gangetic plains','Ganga riverfront'],
 ['Jaipur','Rajasthan','Pink city',2,'Shahpura','Aravalli Hills','Pink city gates']
];
for(let [to,state,land,theme,market,hill,end] of newTrips)routes.push({...routes[theme],to,state,land,theme,market,hill,end,i:routes.length});
const distances=[1250.6,1754.1,251.7,551.1,2367.5,895,831.7,530,1005,504.4,875.9,263.7];
Object.assign(routes[10],{ground:0x9eab57,rock:0x777d64,water:0x498899,sky:0x68acdc});
const via=['Manali / Leh','Mumbai / Margao','Neemrana','Kullu / Manali','Bengaluru','Bikaner / Jaisalmer','Jammu / Srinagar','Rishikesh','Manali / Keylong','Chandigarh / Kullu','Lucknow / Varanasi','Gurugram / Behror'];
const highways=['Northern','Western','Aravalli','Himalayan','Southbound','Desert','Northern','Ganga','Himalayan','Northern','Eastern','Aravalli'];
routes.forEach((r,i)=>{r.from='Delhi';r.km=distances[i];r.len=r.km*SCALE;r.theme??=i;r.via=via[i];r.exp=highways[i]+' Expressway';r.rid=i});
if(!save.tour){save.shortRecords=save.records;save.records={};save.tour=1;save.depart=16.75;save.trips={};persist()}
save.trips??={};save.depart??=16.75;
let route=routes[save.route]||routes[0],mode='home',bikeId=save.pick;
const theme=()=>route.theme;
const sandy=()=>[0,2,5].includes(theme()),snow=()=>[0,3,6,7].includes(theme()),coast=()=>[0,1,7].includes(theme())||route.i==10;
const roads=[[1,1,0,1,1],[.77,.62,1.63,.87,.57],[1.18,.67,2.1,.86,.63],[1.32,1.02,3.7,1.14,1.21],[.97,.96,2.5,1.07,.88],[.67,.61,4.2,.82,.58],[.88,.84,5.2,1.16,.99],[1.23,.92,1.1,1.22,1.07]];
function section(k){
 if(k<2.55)return 0;
 if(k<11)return 6;
 let r=route.km-k,u=k/route.km,span=(k+route.i*3)%68;
 if(r<7.6)return 5;
 if(r<14)return 1;
 if(r<24)return 3;
 if(u<.4){if(span>61&&span<64)return 1;return span<39?6:2}
 if(span>=64)return 1;
 if(span<9)return 2;
 if(span>54)return 4;
 if(u<.64&&span<26)return 6;
 return 3
}
function segment(d){return section(km(d))}
function zone(i,p){let k=km(p?.d||0);return ['Delhi City',k>route.km-15?route.market+' Market':'Wayside market','National highway',route.hill,'Gravel trail',route.end,route.exp][i]}
const intervals=[72,90],firstStop=[3.6,8.2];
function ahead(d,type,margin=0){
 let a=intervals[type]*SCALE,z=firstStop[type]*SCALE;
 return z+Math.max(0,Math.ceil((d-z-margin)/a))*a
}
function pitDist(d){
 let x=Infinity;
 for(let i of [0,1]){let center=ahead(d,i,112);if(center<route.len-170)x=Math.min(x,Math.abs(d-center))}
 return x
}
function blendRoad(d){
 let x=(d-540)/SCALE;
 return clamp((x-2)/5)
}
function hillAmp(d){
 let k=km(d),p=k/route.km,f=(k+route.i*3)%68;
 return (route.i===10?.16:1)*clamp((p-.35)*7)*(.25+.75*clamp(Math.min((f-9)/3,(64-f)/4)))*clamp((route.km-k-2)/8)
}
function smooth(x){let t=clamp(x);return t*t*(3-2*t)}
function course(d){
 let u=blendRoad(d),[town,amp,phase,rate]=roads[theme()],f=d*rate,k=km(d);
 let bends=hillAmp(d);
 return 3.5*sin(.018*d)+6*sin(.008*d+phase*u)+bends*amp*(17*sin(f*.021+route.i)+4*sin(f*.042)+15*sin(f*.009))+u*5*sin(.0043*d)
}
function gradeAt(d){
 let f=roads[theme()],u=blendRoad(d);
 return 1.5*sin(.015*d+f[2]*u)+.55*sin(.026*d)+hillAmp(d)*5.6*f[4]*(sin(.021*d+f[2])+.62*sin(.01*d))
}
function flatStop(d,fn){
 for(let i=0;i<2;i++){
 let c=ahead(d,i,100),s=Math.abs(c-d);
 if(s<100&&c<route.len-170)return lerp(fn(c),fn(d),smooth((s-28)/72))
 }
 return fn(d)
}
function road(d){return lerp(-10.5,flatStop(d,course),smooth((d-14)/47))}
let snowPreview=false;
function snowStart(){return Math.ceil(route.len*.645/96)*96}
function alpine(d){return snow()&&d>=snowStart()}
function lakeWeight(d){
 if(!alpine(d))return 0;
 let span=(km(d)+route.i*3)%68;
 return smooth(Math.max(Math.min(span-30,44-span),km(d)-route.km+8)/1.8)*smooth((d-snowStart())/200)
}
function height(d){
 let y=flatStop(d,gradeAt);
 let bridge=viaBridge(d);
 if(bridge!==null)y+=6.5*sin(PI*(d-bridge)/333)**2;
 return lerp(y,2.15+y*.115,lakeWeight(d))*smooth((d-18)/36)
}
function pitch(d){return Math.atan((height(d+1)-height(d-1))/2)}
function slope(d){return Math.atan((road(d+1)-road(d-1))/2)}
function width(d){
 if(d<39)return lerp(4.09,5.6,smooth((d-12)/27));
 let w=[5.6,4.5,6.5,4.65,3.9,5.4,8.15];
 let a=w[segment(d-25)],b=w[segment(d+25)];
 if(a===b)return a;
 let lo=d-25,hi=d+25;
 for(let i=0;i<9;i++){let mid=(lo+hi)/2;if(w[segment(mid)]===a)lo=mid;else hi=mid}
 return lerp(a,b,smooth((d-hi+25)/50))
}
function rand(i){let s=sin(i*12.9898+route.i*91.04+1.243)*43758.5453;return s-Math.floor(s)}
function capacity(b){return 13+Math.round(b.grip*.05)+(b.price>4000?5:0)+(b.make=='BMW'?2:0)}
function economy(b){return 34-(b.top-120)*.11-(b.price>3500?2:0)}
function remaining(p){return Math.floor(p.litres*economy(list[p.bike])*.84)}
const fmtTime=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h*60)%60).padStart(2,'0');
const phaseName=h=>h<5.5?'Night':h<7.1?'Sunrise':h<17.2?'Daylight':h<19.3?'Sunset':'Night';
function hour(){return ((snowPreview?17.47:(net?.depart??save.depart))+(mode=='ride'||mode=='result'?Math.max(0,runTime)/DAY*24:0))%24}
