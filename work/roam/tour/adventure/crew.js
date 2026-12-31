// Shared team state is derived from every authenticated seat in the room.
// Fresh packets carry absolute flags, so missed frames and duplicate syncs are harmless.
function crewRows(){
 if(!net)return state;
 return net.players.map(r=>r.seat===net.seat?state[0]:r).filter(Boolean)
}
function roomData(p){return {path:p.path||0,plan:p.plan??0,aid:p.aid??-1,seed:p.seed||0,crewStep:p.crewStep||0,best:Math.round(p.best||0),tokens:p.tokens||0}}
function groupGoal(p){
 let a=crewRows(),r=Math.min(...a.map(q=>q.crewStep||0)),n=Math.floor(r/4),zone=n*1350,[d,name]=[[150,'Regroup at the lights'],[394,'Reach the fork'],[652,'Rescue · stop for 2s'],[747,'Finish together']][r%4];
 if(zone+d>route.len)return {d:route.len,name:'Arrive together',n,r,final:true};
 return {d:zone+d,name,n,r}
}
function team(p,dt){
 const a=crewRows();
 if(a.length<2)return;
 let goal=groupGoal(p),d=goal.d;
 if(goal.final)return;
 if(p.crewStep==null)p.crewStep=0;
 let n=goal.n;
 if(Math.abs(p.d-(652+n*1350))<=17&&p.v<2.78){
  p.aidTime=(p.aidTime||0)+dt;
  if(p.aidTime>1.96&&p.aid!==n){p.aid=n;flash(p,'Rescue confirmed')}
 }else p.aidTime=0;
 if(p.d>=d-(goal.r%4===2?16:0)&&p.crewStep<=goal.r)p.crewStep=goal.r+1;
 if(n>0&&p.lastGroup!==n){
  p.lastGroup=n;
  let success=a.every(v=>v.aid>=n-1);
  let secs=Math.max(...a.map(q=>q.time||0))-((n-1)*p.lastAt||0);
  p.lastAt=(p.time||0)/n;
  if(success){
   p.tokens=(p.tokens||0)+1;p.best=!p.best?secs:Math.min(p.best,secs);
   if(p===state[0])award(p,'Crew rescue complete',890,240)
  }else if(p===state[0])flash(p,'Rescue missed · retry at next marker')
 }
}
function crewUI(p){
 let rows=crewRows(),g=groupGoal(p);
 if(rows.length<2)return '<span>Waiting for riders</span>';
 const passed=rows.filter(q=>q.crewStep>g.r).length;
 let msg=g.name;
 if(g.r%4===2&&p.aid===g.n)msg='Rescue confirmed';
 if(g.r%4===2&&p.d>g.d+17&&p.aid!==g.n)msg='Missed rescue · retry next sector';
 let gap=g.d-p.d;
 return '<span>'+msg+' · '+(gap>0?kmfmt(km(gap))+' km':'regroup')+' · '+passed+'/'+rows.length+'</span>'
}
function rememberCrew(n){
 if(!n?.active||!n.players)return;
 if(n.players.length>1)n.hadCrew=true;
 if(n.hadCrew&&n.players.length>1&&n.players.every(r=>r.done)&&!n.paidFinish){
  n.paidFinish=true;award(state[0],'Crew destination reached',2300,380)
 }
 let changed=false;
 for(let r of n.players){
  let name=safe(r.name),key='rider '+name,old=career.friends[key];
  if(!old||r.d>old.d+100||r.done&&!old.done||r.tokens>(old.tokens||0)){
   career.friends[key]={name,d:Math.max(old?.d||0,r.d),tokens:Math.max(old?.tokens||0,r.tokens||0),done:!!old?.done||!!r.done};
   changed=true
  }
 }
 if(changed)persist()
}
function crewSummary(){
 let a=Object.values(career.friends).sort((a,b)=>b.tokens-a.tokens||b.d-a.d).slice(0,8);
 return '<hr><b>Friends · best shared rides</b>'+(a.length?a.map((q,i)=>'<div class="advMeta"><span>'+(i+1)+'　'+safe(q.name)+'</span><b>'+q.tokens+' assists · '+kmfmt(km(q.d))+' km</b></div>').join(''):'<small>Join a room to rank your crew. Everyone stops at the rescue ring for two seconds. Each successful sector earns ₹890 + 240 XP. Missed a stop? Retry in the next sector.</small>')
}
