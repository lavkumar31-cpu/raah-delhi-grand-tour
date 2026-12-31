function moreJobs(){
 return [
 ['Daily dispatch','Daily challenge','The required exit changes each day. Take today’s marked fork. No tickets allowed.',[115,290,432,675],135,610,155,(day()%3)-1],
 ['Sunday circuit','Weekly challenge','Complete the pass with no traffic hits. Follow the marked fork on both sectors.',[172,426,650,1140,1422,1731,2182],285,1400,320,(Math.floor((day()+3)/7)%3)-1],
 ['Clinic express','Emergency medicine','Bring the cold box to the clinic beyond the tunnel. Stop at the delivery ring and hand it over before the ice melts.',[122,460,658],84,910,212,0,658,'Hand over medicine'],
 ['The high road','Mountain climb','Take the switchbacks to the summit. Avoid the bypass and crest the signed ridge without three impacts.',[481,859,1510,1688,1860,1950],260,1170,245],
 ['After hours','Night ride','Depart after dark. Reach the end of the ridge before dawn. Lights come on automatically.',[346,635,953,1575,2047],255,860,180],
 ['Spare tube','Roadside rescue','A rider is stranded after the tunnel. Brake by the marker and fit the spare tube.',[280,489,653],143,740,169,null,653,'Fit spare tube'],
 ['Monsoon run','Extreme weather','Cross the bridge in heavy rain. Ride both sectors without three impacts.',[396,540,651,1262,1580],202,1050,231],
 ['Lost pannier','Treasure hunt','Look for a brass case in the village. Brake beside it and collect it. Return via the bridge.',[168,439,560],126,820,182,-1,439,'Collect the case'],
 ['Local knowledge','Side mission','Find the unmarked dirt bypass just after the roundabout at 12 km. Stay on the track until you rejoin the main road.',[426,1024,1658,1848,2225],300,950,225],
 ['Border to border','Grand Tour','Ride the full distance to the selected destination. Earn the destination stamp. Collect all twelve for a one-time ₹12,000 bonus.',[675,1748,3340],40000,1800,395]
 ]
}
function stats(id){
 const [engine,tyres,suspension,brakes]=career.tune[id]||[0,0,0,0];
 return {engine,tyres,suspension,brakes,wear:career.wear[id]||0}
}
function unlockCost(j){
 if(j.id<5||j.id===5)return 0;
 if(j.id===14)return route.i*95;
 return [0,0,0,0,0,0,300,120,280,120,0,220,120,300][j.id]||0
}
function bonusJob(j){
 if(j.id===14)stamp();
 if(j.id===12)career.treasure=true
}
function stamp(){
 if(snowPreview)return;
 career.stamps[route.i]??=Date.now();let n=Object.keys(career.stamps).length;
 if(n===12&&!career.grand){career.grand=true;award(state[0],'Grand Tour · All twelve',12000,1250)}
 persist()
}
function workshop(){
 const id=save.pick,s=stats(id),t=career.tune[id]||[0,0,0,0];
 modal(heading('Performance','Trail.jobs()')+'<div class="advMeta"><b>'+list[id].name+'</b><span>₹'+fmt(save.cash)+' · '+Math.round(100-s.wear)+'% health</span></div><p class="muted">Upgrades apply to this bike. Use the garage for motorcycles, luggage and equipment.</p><div class="advJobs">'+['Engine','Tyres','Suspension','Brakes'].map((name,i)=>{
  let v=t[i],cost=partPrice(v);
  return '<button class="jobCard" onclick="Trail.buildPart('+i+')" '+(v>=3||cost>save.cash?'disabled':'')+'><small>LEVEL '+v+' / 3</small><b>'+name+'</b><span>'+['+6% acceleration','+7% loose grip','−18% vibration','+8% braking'][i]+' · '+(v===3?'MAX':'₹'+cost)+'</span></button>'
 }).join('')+'</div><button '+(s.wear<.01||priceRepair(id)>save.cash?'disabled':'')+' onclick="Trail.fixBike(-1)">Service bike · ₹'+priceRepair(id)+'</button><button onclick="closeDialog();garage()">Open garage</button>')
}
const priceRepair=id=>Math.ceil((career.wear[id]||0)*6),partPrice=v=>450+v*425;
function buildPart(i){
 const id=save.pick,t=career.tune[id]??=[0,0,0,0],cost=partPrice(t[i]);
 if(mode!=='home'||cost>save.cash||t[i]>=3)return;
 t[i]++;save.cash-=cost;persist();balance();workshop()
}
function fixBike(i){
 let p=i<0?null:state[i];if(p&&!(p.serv?.type===0&&p.serv.stage==='menu'))return;
 let id=p?p.bike:save.pick,cost=priceRepair(id);
 if(cost>save.cash)return;
 career.wear[id]=0;save.cash-=cost;persist();balance();
 if(!p)workshop();else{flash(p,'Bike serviced');storeTrip(true)}
}
function adjust(p,type){
 let s=stats(p.bike);
 return type===0?(1+s.engine*.06)*(1-s.wear*.0036):type===1?1+s.tyres*.07:type===2?1-s.suspension*.18:1+s.brakes*.08
}
function passport(){
 let n=Object.keys(career.stamps).length;
 let html=heading('Tour passport','Trail.jobs()')+'<div class="advMeta"><b>'+n+' / 12 stamps</b><span>'+career.xp+' XP · ₹'+fmt(save.cash)+'</span></div><small>Unlock career destinations with XP. Free rides remain open. All 12 stamps earn ₹12,000.</small><div class="advJobs">';
 routes.forEach((r,i)=>{
  let open=career.xp>=i*95||career.stamps[i];
  html+='<button class="jobCard" onclick="Trail.stageCard('+i+')" '+(open?'':'disabled')+'><small>'+(career.stamps[i]?'✓ STAMPED':open?'CAREER OPEN':i*95+' XP')+'</small><b>'+r.to+'</b><span>'+kmfmt(r.km)+' km · '+r.state+'</span></button>'
 });
 html+='</div>'+crewSummary();
 if(career.photo)html+='<img style="max-width:100%;border-radius:10px" alt="My bridge photo" src="'+career.photo+'">';
 modal(html)
}
function stageCard(id){
 if(career.xp<id*95&&!career.stamps[id])return;
 save.route=id;persist();home();brief(14)
}
function special(p,j,m){
 let fail='';
 if(j.id===5&&p.tickets)fail='Traffic ticket issued.';
 if(j.id===6&&(p.hit>0||p.d>1482&&p.lastPath!==j.path))fail=p.hit?'Traffic or barrier impact.':'Missed the weekly route.';
 if((j.id===8||j.id===11)&&p.hit>=3)fail='Three impacts on the route.';
 if(j.id===8&&p.path===2)fail='The challenge requires the ridge road.';
 if(j.id===9&&hour()>5.9&&hour()<18.5)fail='Daybreak reached.';
 if(j.id===13&&p.d>=1663&&p.lastPath!==2)fail='The bypass was near the edge of the road at 12.3 km.';
 if(fail){finishJob(p,fail);return true}
 return false
}
function stationService(p,i){
 if(!p.serv||p.serv.stage!=='menu'||p.serv.type!==0)return '';
 const cost=priceRepair(p.bike);
 return '<button class="second" '+(!cost||cost>save.cash?'disabled':'')+' onclick="Trail.fixBike('+i+')">Repair · ₹'+cost+'　 '+Math.floor(100-stats(p.bike).wear)+'%</button>'
}
