const kinds=['Construction','Rockfall','Rail crossing','Breakdown','Stranded rider','Cattle crossing','Traffic queue','Roadblock','Rain','Fog','Snow squall'];
const pool=new Map();
function resetEvents(){clearEvents()}
function clearEvents(){for(let g of pool.values())discard(g);pool.clear()}
function seed(p){return net?Math.floor((net.start||1)/1000):nLocal>1?route.i*19:(p.seed??=Math.floor(Math.random()*75013))}
const rnd=n=>{let a=sin(n*12.773+33.3)*48752;return a-Math.floor(a)};
function eventAt(p){
 if(!p||p.done||snowPreview)return null;
 if(net||nLocal>1){
  let d=652+1350*Math.max(0,Math.ceil((p.d-677)/1350));
  if(d-p.d<135)return {d,k:4,key:'crew'+d,name:'Crew rescue'}
 }
 if(contract&&contract.id===10&&p.d<675)return {d:653,k:4,key:'tube',name:'Stranded rider'};
 if(contract&&contract.id===12&&p.d<456)return {d:439,k:11,key:'case',name:'Lost pannier'};
 let i=Math.max(0,Math.floor((p.d-822+321)/356));
 for(let j=i;j<i+3;j++){
  let d=822+j*356,index=seed(p)+route.i*115+j*13;
  if(d<=p.d-25||pitDist(d)<112||d>route.len-126||atJunction(d))continue;
  let n=loopFor(d),t=n?d-n.start:0;
  if(n&&(t<268||t>=390&&t<980))continue;
  let k=Math.floor(rnd(index)*(alpine(d)?11:10));
  if(k===1&&route.i===10)k=0;
  return {d,k,key:String(j),name:kinds[k]}
 }
 return null
}
function loopFor(d){let q=active(d);return q?loop(q):null}
function gateClosed(ev,t){return ((t+ev.d*.09)%29+29)%29<9}
function blocked(ev,p){
 let a=ev.d-p.d,x=p.x;
 if(ev.k===2)return gateClosed(ev,runTime);
 if(ev.k===5)return Math.abs(x-width(ev.d)*.77*sin(1.32*runTime+ev.d))<1.37;
 if(ev.k===6)return x<-.4&&a> -18;
 if(ev.k===0||ev.k===1||ev.k===7)return x<.45;
 return false
}
function eventTarget(p){
 let ev=eventAt(p);
 if(net||nLocal>1){
  let crew=groupGoal(p);
  if(crew&&(!ev||crew.d<ev.d))return crew
 }
 return ev||{d:route.len,name:route.to}
}
function animal(){
 let b=new Batch(),c=0x995735;
 b.ball(0,1.08,0,1.79,.84,.73,c);
 b.ball(.83,1.32,0,.53,.61,.47,c);
 b.ball(1.08,1.29,0,.43,.32,.38,0xbb9065);
 for(let s of [-1,1]){
  b.bar([.83,1.49,s*.14],[.79,1.84,s*.3],.075,cream);
  for(let i of [-1,1]){b.bar([i*.56,1.03,s*.176],[i*.63,.12,s*.21],.105,c);b.bar([i*.63,.15,s*.21],[i*.65,.02,s*.21],.145,0x392e26)}
 }
 let m=b.mesh();m.castShadow=true;return m
}
function actor(ev){
 if(pool.has(ev.k))return pool.get(ev.k);
 let g=new T.Group(),b=new Batch();g.name=ev.name;
 if(ev.k===5)g.add(animal());
 else if(ev.k===4){let m=bike(0,true,0);m.userData.select(2);m.rotation.z=.14;g.add(m)}
 else if(ev.k===3||ev.k===6){
  for(let j=0;j<(ev.k===6?3:1);j++){let car=vehicle(j===1?2:0,j+1);car.position.z=-j*5.05;g.add(car)}
 }else if(ev.k===2){
  for(let s of [-1,1]){
   b.box(0,.022,s*.87,33,.084,.12,0x9ca7ae);
   b.bar([s*6,0,0],[s*6,3.33,0],.134,0xffc64a)
  }
  let bar=new Batch();
  for(let j=0;j<20;j++)bar.box(.5+j,0,0,1,.19,.18,j%2?0xb73427:cream);
  let arm=bar.mesh();arm.position.set(-9,1,0);g.userData.gate=arm;g.add(arm);
  let train=new T.Group();for(let i=0;i<5;i++){let m=vehicle(1,2);m.position.x=i*7.06;m.rotation.y=PI/2;train.add(m)}
  train.position.z=-1;g.add(train);g.userData.train=train
 }else if(ev.k===1){
  for(let j=0;j<14;j++)b.geo('stone',-1-rnd(j)*4.92,.23,rnd(j*3)*3,1.5+rnd(j),2.19*rnd(j),1.9,route.rock)
 }else if(ev.k===11){
  b.box(0,.49,0,1.2,.88,.76,0xc5842c);
  for(let x of [-.4,.4])b.box(x,.5,0,.1,.91,.79,0x52321b)
 }else{
  for(let j=0;j<14;j++)b.box(-j*.46,.78,0,.46,.56,.25,j%2?0xffbd38:0x282928);
  for(let j=0;j<6;j++)b.bar([-j*1.11,0,0],[-j*1.11,.85,0],.08,metal);
  for(let j=0;j<6;j++)b.bar([-j*.78,.048,j*1.65],[-j*.78,.89,j*1.65],.245,0xf36b2b)
 }
 if(b.v.length)g.add(b.mesh());
 pool.set(ev.k,g);scene.add(g);return g
}
function showEvent(p,racing){
 for(let o of pool.values())o.visible=false;
 if(!racing)return;
 const ev=eventAt(p);
 if(!ev||ev.k>=8&&ev.k!==11||ev.d-p.d>139||p.events?.[ev.key])return;
 let g=actor(ev),k=ev.k===11?-1:0,r=at(ev.d,k),dx=ev.k===5?r.w*.77*sin(1.32*runTime+ev.d):ev.k===3||ev.k===4||k?-(r.w-1):ev.k===6?-2:0;
 g.visible=true;place(g,ev.d,dx,.04,k);
 if(ev.k===2){
  let tm=(runTime+ev.d*.09)%29;
  g.userData.gate.rotation.z=gateClosed(ev,runTime)?0:1.51;
  g.userData.train.visible=gateClosed(ev,runTime);g.userData.train.position.x=25-8*tm
 }
}
function effects(p,dt,d0,h0){
 if(p.done||snowPreview)return;
 let loss=(p.hit-h0)*6.4+Math.max(0,p.d-d0)*(p.path===1?.0021:.00034);
 if(p===state[0])career.wear[p.bike]=cap(stats(p.bike).wear+loss*(1-.12*stats(p.bike).suspension),0,100);
 if(net||nLocal>1)team(p,dt);
 if(p.serv||p.foot)return;
 const ev=eventAt(p);
 if(!ev||p.events?.[ev.key])return;
 const delta=ev.d-p.d,old=ev.d-d0;
 if(delta>54)return;
 const block=blocked(ev,p);
 if(block&&delta>0&&p.cruise){
  if(ev.k===2)p.v=Math.min(p.v,Math.sqrt(Math.max(0,(delta-3.21)*16)));
  else if(!inputs(p)[2]&&!inputs(p)[3])p.x=lerp(p.x,1.88,1-Math.exp(-dt*3))
 }
 if(ev.k===2&&block&&delta<=2.85&&old>=2.8){
  p.d=ev.d-2.86;p.v=0;flash(p,'Train passing · wait');return
 }
 if(delta<=2&&old>2&&block&&ev.k!==2){
  p.v*=.32;p.hit++;p.x=Math.min(2.06,at(p.d).w-.48);p.cool=1.65;flash(p,'Diversion · keep right');
  if(p===state[0])career.wear[p.bike]=Math.min(100,stats(p.bike).wear+4)
 }
 if(ev.k===6&&delta<38&&delta> -13&&p.x<0)p.v=Math.min(p.v,6)
}
function interact(){
 const p=state[0],ev=eventAt(p);
 if(!isOn()||!ev||ev.key.startsWith('crew')||Math.abs(p.d-ev.d)>13||p.v>2.78||![3,4].includes(ev.k)||p.events?.[ev.key])return;
 (p.events??={})[ev.key]=1;award(p,'Rescue complete',240,65);storeTrip(true)
}
function eventUI(p){
 let ev=eventAt(p),t='';
 if(ev&&ev.d-p.d<76&&ev.d-p.d> -13&&!p.events?.[ev.key]&&!contract&&!ev.key.startsWith('crew')){
  let action=ev.k===3||ev.k===4,info=ev.k===2?gateClosed(ev,runTime)?'STOP':'Cross now':action?'Slow down':ev.k<8?'Keep right':'Low visibility';
  t=action&&Math.abs(ev.d-p.d)<13&&p.v<=2.78?'<button class="advAct" onclick="Trail.interact()">Help rider · R</button>':'<span>'+ev.name+' · '+info+' · '+Math.round(Math.max(0,ev.d-p.d)*1000/SCALE)+' m</span>'
 }
 if(!t&&net)t=crewUI(p);
 let e=loopFor(p.d);
 if(e&&!e.A&&p.d-e.start>=368&&p.d-e.start<410)t+='<button onclick="state[0].secret=true" class="'+(p.secret?'picked':'')+'">Follow tyre marks ↗</button>';
 return t
}
function climate(p){
 if(contract?.id===11)return 'Rain';
 if(!p||mode!=='ride'||save.weather&&save.weather!=='Dynamic')return save.weather||'Dynamic';
 let ev=eventAt(p);return ev&&ev.d-p.d<156&&[8,9].includes(ev.k)?ev.k===8?'Rain':'Mist':'Dynamic'
}
