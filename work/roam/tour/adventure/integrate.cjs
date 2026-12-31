const fs=require('fs');
module.exports=(src,page,{read,swap,between,stage})=>{
 const fix=(a,b)=>src=swap(src,a,b);
 for(let n of ['road','height','pitch','slope','width']){
  let old='old'+n.charAt(0).toUpperCase()+n.slice(1);
  fix('function '+n+'(d){','function '+n+'(d){return Trail.'+n+'(d)}\nfunction '+old+'(d){')
 }
 fix('if(d>=615&&d<948)return 615;','if(d>=615&&d<948)return null;');
 fix('if(!alpine(start)){\n  cityDetails(o);','if(o.custom){plantBlock(o);blockProps(o)}else if(!alpine(start)){\n  cityDetails(o);');
 fix('function chunk(id){','function chunk(id){if(Trail.active(id*96))return Trail.tile(id);');
 fix('function locate(m,d,x=0,h=0){','function locate(m,d,x=0,h=0,k=0){if(Trail.active(d))return Trail.place(m,d,x,h,k);');
 fix('locate(m,r.d,r.x,.002);','locate(m,r.d,r.x,.002,r.path);');
 fix('poseRider(m,r,now)','m.rotation.z+=Trail.at(r.d,r.path).bank;poseRider(m,r,now)');
 fix('locate(o.m,o.sd,o.sx);','locate(o.m,o.sd,o.sx,0,o.path);');
 fix('q.x=q.center+.139*sin(at*.077+q.d)+.076*cos(at*.117);','q.x=Trail.laneX(q,at);');
 fix('function step(p,dt){','function step(p,dt){return Trail.trailStep(p,dt)}\nfunction stepRide(p,dt){');
 fix('gravel=st==4,grip=', 'gravel=st==4||p.path===1,grip=');
 fix('let bend=(slope(p.d+5)-slope(p.d-1))/6;', 'let bend=Trail.active(p.d)?Trail.curvature(p):(slope(p.d+5)-slope(p.d-1))/6;');
 fix('let pull=-bend*v*v*.073;', 'let pull=clamp(-bend*v*v*.073,-2.9,2.9);');
 fix('p.x+=p.lat*dt;let maxW=width(p.d)+.295;', 'Trail.approach(p,steer,dt);p.x+=p.lat*dt;let maxW=Trail.boundary(p);');
 fix('if(Math.abs(p.x)>maxW){','if(Math.abs(p.x)>maxW){if(Trail.active(p.d)&&p.cool<=0&&p.v>4){p.hit++;p.v*=.74;p.cool=1.6;flash(p,"Barrier · slow down")}');
 fix('const advance=Math.min(ADVANCE_CAP,p.v*Math.cos(slope(p.d)*.55))*dt;', 'const advance=Trail.drive(p,dt);');
 fix('if(p.v>.13&&Math.abs(t-p.d)', 'if(!p.path&&p.v>.13&&Math.abs(t-p.d)');
 fix('Math.abs(a.x-p.x)<(a.type==1?1.41:1.15)','Math.abs(Trail.laneX(a,t)-p.x)<(a.type==1?1.41:1.15)');
 fix('if(!racing)animateBike(hero,','Trail.marker(p,racing);if(!racing)animateBike(hero,');
 fix('journeyCamera(p,a,vw,vh,now);VISTA.shot','journeyCamera(p,a,vw,vh,now);Trail.camera(p);VISTA.shot');
 fix('sunShadows(d,rc+playerX,ht,now);','Trail.light(d,p,racing);sunShadows(d,rc+playerX,ht,now);Trail.lamps(d,p,racing);');
 fix('function setWorld(){','function setWorld(){Trail.clear();');
 fix('function start(n){lastStored=0;', 'function start(n){Trail.init();lastStored=0;');
 fix('storeTrip(true);snowPreview=false;quitNetwork();','storeTrip(true);Trail.homeReset();snowPreview=false;quitNetwork();');
 fix('let save={cash:1500,','let save={cash:5000,');
 fix('save.trips[route.i]={bike,d,x:clamp(x,-4.1,4.1)', 'save.trips[Trail.slot()]={...Trail.snapshot(p),bike,d,x:clamp(x,-8.1,8.1)');
 fix('if(!force&&p.time-lastStored<8)','if(!force&&p.time-lastStored<3)');
 fix('function restart(){','function restart(){if(Trail.job())return Trail.begin(Trail.job().id);');
 fix('function mini(p,i){','function mini(p,i){return Trail.gps(p,i)}\nfunction oldMini(p,i){');
 fix("home();$('failure').hidden=true;", "Trail.boot();home();$('failure').hidden=true;");
 fix("if(p.d>=route.len){", "if(p.d>=route.len&&!Trail.job()){");
 fix("if(state.every(p=>p.done)&&!net)", "if(mode!=='ride')return;if(state.every(p=>p.done)&&!net)");
 fix('rearCam.position.set(road(d)+p.x,height(d)+1.35,-d+.74);','rearCam.position.copy(Trail.world(d-.74,p.x,p.path,1.35));');
 fix('rearCam.lookAt(road(d-18)+p.x,height(d-18)+.53,-d+18);','rearCam.lookAt(Trail.world(d-12,p.x,p.path,.53));');
 fix('arr.setXYZ(i,road(t)+p.x+f*(.19+1.34*a),height(t)+.08+Math.max(0,(.62+2.78*b)*a-a*a*1.94)*(wetRoad?.49:1),-t)','let v=Trail.world(t,p.x+f*(.19+1.34*a),p.path,.08+Math.max(0,(.62+2.78*b)*a-a*a*1.94)*(wetRoad?.49:1));arr.setXYZ(i,v.x,v.y,v.z)');
 fix('off=p.zone===4||Math.abs(p.x)', 'off=p.path===1||p.zone===4||Math.abs(p.x)');
 fix("let pos=width(d)+1.51","if(Trail.active(d))continue;let pos=width(d)+1.51");
 fix("let pose=dismountState(p)||departurePose(p),data=m.userData;","let pose=dismountState(p)||departurePose(p),data=m.userData;if(p.foot&&Trail.active(p.d)){let y=Trail.at(-pose.z,p.path),pt=Trail.world(-pose.z,pose.x-road(-pose.z),p.path,.016);pose={...pose,x:pt.x,h:pt.y,z:pt.z,yaw:pose.yaw-y.angle}}");
 if(!stage)src=require('./expand.cjs')(src,{read,swap,between});
 fix('function signalTraffic(t,q,line){','function signalTraffic(t,q,line){if(!q.v)return t;');
 fix("if(!rescue&&(!a||a.gap>155))return;","if(!rescue&&(!a||a.gap>155))return;if(!rescue&&a.center===486&&p.d<460){flash(p,'Merge first · fuel beyond the fork');return}");
 fix('left=route.len-p.d;', 'left=(Trail.job()?Trail.task(Trail.job().id).points.at(-1):route.len)-p.d;');
 fix("viaBridge(p.d)!==null?'River crossing':zone(p.zone,p)","Trail.zoneName(p)|| (viaBridge(p.d)!==null?'River crossing':zone(p.zone,p))");
 fix('100*p.d/route.len', '100*p.d/(Trail.job()?Trail.task(Trail.job().id).points.at(-1):route.len)');
 const docs=['graph','mesh','contracts','navigation',...stage?[]:['terrain','career','events','crew']].map(f=>read('adventure/'+f+'.js'));
 let api='zoneName,road,height,pitch,slope,width,active,at,slot,world,clear,marker,camera,place,choose,jobs,brief,begin,act,init,homeReset,light,lamps,tile,laneX,gps,trailStep,drive,approach,boundary,curvature,loop,junction,snapshot,boot,task,job:()=>contract';
 let more=stage?',workshop:jobs,passport:jobs':',workshop,passport,interact,stats,eventAt,roomData,team,climate,fixBike,stamp,stageCard,crewUI,buildPart,adjust,crewSummary,rememberCrew,stationService,rotary,pulse,groupGoal,shortcut,opposite:(d,dir)=>dir<0&&active(d)>384&&d-active(d)>282&&d-active(d)<374';
 fix('const onlineGame=','const Trail=(()=>{const extended='+!stage+';\n'+docs.join('\n')+'\nreturn {'+api+more+'}\n})();\nconst onlineGame=');
 page=page.replace('</style>',read('adventure/trail.css')+'</style>');
 return {src,page}
}
