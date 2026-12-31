const career=save.career??={xp:0,stamps:{},done:{},tune:{},wear:{},friends:{},jobs:{},attempts:0,active:null};
let contract=null,pending=null,lastNote='',navNode;
const trial=[
 ['Delhi calling','Story','Leave home, ride through both signals and cross the river. Finish the 5 km stage.',[94,295,529,635,675],140,400,120],
 ['The village post','Delivery','Take the village fork on the left. Slow down at the post office, deliver the parcel, then reach the tunnel exit.',[116,422,651],144,550,155,-1,422,'Deliver parcel'],
 ['Water line','Off-road','Take the dirt track on the right, ford the stream and finish with fewer than three hits.',[194,428,542,675],126,600,170,1],
 ['Bridge at dusk','Photography','Stop on the river bridge. Capture a photo of the ride, then reach the 5 km marker.',[350,548,675],155,520,140,null,548,'Take photo'],
 ['Reserve tank','Limited fuel','Ride 5 km using only the reserve. No refuelling. Avoid boost and idling.',[150,365,510,675],120,680,185]
];
const listJobs=extended?trial.concat(moreJobs()):trial;
function day(){return Math.floor(Date.now()/86400000)}
function task(id){
 let [name,type,brief,points,limit,pay,xp,path,action,verb]=listJobs[id];
 let token=id===5?'d'+day():id===6?'w'+Math.floor((day()+3)/7):id===14?'tour'+route.i:id+'';
 if(id===14){points=[675,Math.floor(route.len*.25),Math.floor(route.len*.5),Math.floor(route.len*.8),route.len];limit=Math.ceil(route.km*19+1200)}
 if(id===5||id===6)brief+=' Use '+label(path)+'. The first finish pays the reward.';
 let level=xp>=205?'Expert':xp>=150?'Sport':'Easy';
 return {name,type,brief,points,limit,pay,xp,path,action,verb,id,level,token}
}
function slot(){return contract?'stage'+route.i:route.i}
function snapshot(p){return {path:p.path||0,lastPath:p.lastPath||0,plan:p.plan,secret:p.secret,seed:p.seed,branchAt:p.branchAt,mission:contract?{...contract}:null,events:p.events||{},crewStep:p.crewStep||0,sideDone:p.sideDone||false}}
function begin(id,resumeStage=false){
 let j=task(id),t=save.trips['stage'+route.i];
 if(!resumeStage&&locked(j))return;
 if((id===5||id===6)&&career.done[j.token]){notify('Challenge already claimed');return}
 if(!resumeStage&&t&&t.mission?.id!==id&&!confirm('Replace your unfinished mission? Your regular tour stays saved.'))return;
 if(resumeStage&&!t)return;
 pending=resumeStage?{...t.mission}:{id,token:j.token,step:0,done:false,delivered:false};
 if(!resumeStage){delete save.trips['stage'+route.i];career.attempts++;persist()}
 if(resumeStage){bikeId=t.bike;save.depart=t.depart}
 start(1);let p=state[0];
 if(resumeStage){Object.assign(p,t);restoreJourney(p,t);p.zone=segment(p.d);runTime=t.time;lastStored=t.time;updateChunks([p.d])}
 if(j.path!=null&&p.d<396){p.plan=j.path;p.branchAt=396}
 if(id===4&&!resumeStage)p.litres=5/economy(list[p.bike])*1.32+.041;
 updateHud()
}
function init(){
 contract=pending;pending=null;lastNote='';navNode=null;loops.clear();
 if(extended)resetEvents()
}
function locked(j){return extended&&unlockCost(j)>career.xp}
function jobs(){
 const t=save.trips['stage'+route.i];
 let html=heading('Ride missions')+'<div class="advMeta"><b>Delhi → '+route.to+'</b><span>₹'+fmt(save.cash)+' · '+career.xp+' XP</span></div>';
 html+='<div class="advTabs"><button class="main" onclick="Trail.jobs()">Missions</button><button onclick="Trail.workshop()">Workshop</button><button onclick="Trail.passport()">Passport</button></div>';
 if(t?.mission)html+='<button class="advResume" onclick="Trail.begin('+t.mission.id+',true)">Resume · '+task(t.mission.id).name+' · '+kmfmt(km(t.d))+' km ↗</button>';
 html+='<p class="muted">Start a separate ride from Delhi. Your regular tour stays saved.</p><div class="advJobs">';
 for(let i=0;i<listJobs.length;i++){
  let j=task(i),lock=locked(j);
  html+='<button onclick="Trail.brief('+i+')" class="jobCard"><small>'+j.type+' · '+j.level+'</small><b>'+(career.done[j.token]?'✓ ':'')+j.name+'</b><span>'+(lock?'Unlock at '+unlockCost(j)+' XP':kmfmt(km(j.points.at(-1)))+' km　 ₹'+j.pay+' / '+j.xp+' XP')+'</span></button>'
 }
 modal(html+'</div>')
}
function brief(id){
 const j=task(id),lock=locked(j);
 modal(heading(j.name,'Trail.jobs()')+'<div class="advMeta">'+j.type+' · '+j.level+'<b>₹'+j.pay+' + '+j.xp+' XP</b></div><p>'+j.brief+'</p><p>Finish within '+j.limit+' seconds. '+(id===2?'Three impacts end the ride.':'')+' '+(j.action?'Slow to below 10 km/h at the marker.':'')+'</p><div class="advMeta">'+j.points.map(d=>kmfmt(km(d))+' km').join(' → ')+'</div><small>Fork controls · 1 Village　2 Highway　3 Dirt. You can also steer into a lane.</small><button class="main" '+(lock?'disabled':'')+' onclick="Trail.begin('+id+')">'+(lock?'Needs '+unlockCost(j)+' XP':'Start mission')+'</button><button onclick="Trail.jobs()">All missions</button>')
}
function award(p,name,amount,xp){
 save.cash+=amount;career.xp+=xp;balance();persist();sound(861,.21);
 p.ribbon=name+'  ·  +₹'+amount+'  ·  +'+xp+' XP';p.ribbonEnd=runTime+4;flash(p,p.ribbon)
}
function finishJob(p,why=''){
 if(!contract||contract.done)return;
 let j=task(contract.id);contract.done=true;delete save.trips['stage'+route.i];
 if(!why){
  career.done[j.token]=(career.done[j.token]||0)+1;
  award(p,j.name,j.pay,j.xp);
  if(extended)bonusJob(j)
 }
 persist();p.done=true;mode='result';p.v=0;
 modal('<div class="advMedal '+(why?'failed':'')+'">'+(why?'×':'✓')+'</div><div class="eyebrow">'+(why?'Mission failed':'Mission complete')+'</div><h2>'+j.name+'</h2><p>'+(why||'+'+j.xp+' XP　 +₹'+j.pay+'　 ·　 '+clock(p.time))+'</p><button class="main" onclick="Trail.begin('+j.id+')">'+(why?'Retry mission':'Ride again')+'</button><button onclick="home();Trail.jobs()">Mission board</button><button onclick="home()">Home</button>')
}
function act(){
 let p=state[0];if(!p||paused||!contract||contract.done)return;
 let j=task(contract.id),d=j.points[contract.step];
 if(j.action!==d||Math.abs(p.d-d)>13)return;
 if(p.v>2.78){flash(p,'Brake below 10 km/h');return}
 if(j.id===3){
  renderWorld(p,innerWidth,innerHeight,0,0,0,runTime);
  let canvas=document.createElement('canvas');canvas.width=512;canvas.height=288;canvas.getContext('2d').drawImage(gfx.domElement,0,0,512,288);
  career.photo=canvas.toDataURL('image/jpeg',.84)
 }
 contract.delivered=true;flash(p,'✓ '+j.verb);tickJob(p)
}
function tickJob(p){
 if(!contract||contract.done||p!==state[0])return;
 let j=task(contract.id),m=contract,target=j.points[m.step];
 if(p.time>j.limit)return finishJob(p,'Time expired. Try a faster line.');
 if(j.id===2&&p.hit>=3)return finishJob(p,'Too many impacts on the trail.');
 if(j.id===4&&(p.litres<.0001||p.serv?.type===0||p.serv?.stage==='rescue'))return finishJob(p,'Reserve exceeded or refuelling started.');
 if(j.path!=null&&p.d>398&&p.d<1289&&p.lastPath!==j.path)return finishJob(p,'Wrong fork. Follow the '+label(j.path).toLowerCase()+' sign.');
 if(j.id===6&&p.d>=1180&&p.d<1270&&p.plan==null){p.plan=j.path;p.branchAt=1290}
 if(extended&&special(p,j,m))return;
 if(j.action===target&&!m.delivered){
  if(p.d>target+13)finishJob(p,'You passed the '+j.type.toLowerCase()+' marker.');
  return
 }
 if(p.d>=target||j.action===target&&m.delivered){
  m.step++;m.delivered=false;sound(625,.09);
  if(m.step===j.points.length)return finishJob(p);
  flash(p,'Checkpoint '+m.step+' / '+j.points.length);storeTrip(true)
 }
}
function next(p){
 if(contract&&!contract.done){
  let j=task(contract.id);
  return {d:j.points[contract.step],name:j.name,action:j.action===j.points[contract.step]?j.verb:null,j}
 }
 if(extended)return eventTarget(p);
 return {d:route.len,name:route.to}
}
function badge(p){
 if(!contract||contract.done)return '';
 let {d,name,action,j}=next(p),delta=d-p.d;
 let text=name+'　'+contract.step+'/'+j.points.length+'　'+Math.max(0,Math.ceil(j.limit-p.time))+'s';
 if(action&&Math.abs(delta)<=13)return '<button class="advAct" onclick="Trail.act()">'+action+' · R</button>';
 return '<span>'+text+' · '+(delta<135?Math.max(0,Math.ceil(1000*km(delta)))+' m':kmfmt(km(delta))+' km')+'</span>'
}
function marker(p,racing){
 if(!racing){if(navNode)navNode.visible=false;return}
 let n=next(p);
 if(navNode&&navNode.parent!==scene)navNode=null;
 if(!n||n.d-p.d>154||n.d<p.d-13){if(navNode)navNode.visible=false;return}
 if(!navNode){
  let geo=new T.TorusGeometry(1,.113,6,32),mat=new T.MeshBasicMaterial({color:0xffca61,transparent:true,opacity:.87,depthWrite:false});
  mat.userData.unique=1;navNode=new T.Mesh(geo,mat);scene.add(navNode)
 }
 let k=branch(n.d,p.path||n.j?.path||p.plan||0),a=at(n.d,k);
 navNode.visible=true;navNode.position.set(...pos(a,0,2.44));navNode.scale.set(a.w*.82,2.37,1);navNode.rotation.y=-a.angle
}
function clear(){
 if(navNode){discard(navNode);navNode=null}
 if(extended)clearEvents()
}
function homeReset(){contract=null;pending=null;lastNote='';clear()}
function boot(){
 let btn=document.createElement('button');btn.id='missionButton';btn.textContent='Missions  ↗';btn.onclick=jobs;$('home').appendChild(btn);
 window.addEventListener('keydown',ev=>{
  if(!isOn()||ev.repeat||viewMap||!$('dialog').hidden)return;
  if(/^Digit[123]$/.test(ev.code))choose(state[0],Number(ev.code.slice(-1))-2);
  if(ev.code==='KeyR'){if(contract)act();else if(extended)interact()}
 })
}
