const fs=require('fs'),path=require('path');process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,''),old=f=>read((f.startsWith('node_modules/')?'../../../':'../')+f),wr=(p,s)=>fs.writeFileSync(p,s);
const out='../../../outputs/RideIndia/';
fs.mkdirSync(out,{recursive:true});
fs.copyFileSync('../../../THIRD_PARTY_NOTICES.txt',out+'Notices.txt');
function swap(s,a,b){if(!s.includes(a))throw Error('Unmatched: '+a);return s.split(a).join(b)}
function between(s,a,b,v=''){let x=s.indexOf(a),y=s.indexOf(b,x+1);if(x<0||y<0)throw Error(a+' .. '+b);return s.slice(0,x)+v+s.slice(y)}
function patch(s,pairs){for(let p of pairs)s=swap(s,...p);return s}
let data=old('data.js').split('let route=routes')[0]+read('routes.js')+'\n'+read('journey/rules.js');
let addon=old('node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js').replace(/import[\s\S]*?from 'three';/,'const {BoxGeometry,Vector3}=T;').replace('export { RoundedBoxGeometry };','');
data=swap(data,'0xf1b537,147','0xff620a,147');
let models=between(old('models.js'),'function bike(','function vehicle(',require('./fleet/integrate.cjs')()+'\n');
models=swap(models,'a.add(b.mesh(),blob(w*1.65,d*1.47));return a',`let hull=b.mesh();hull.castShadow=true;hull.receiveShadow=true;
 let leds=new Batch();for(let s of [-1,1]){
 leds.box(s*w*.346,.68,d*.52,.31,.086,.041,0xff3729);
 leds.box(s*w*.346,.69,-d*.522,.346,.118,.062,0xffefba)
 }
 a.userData.axle=[w*.475,d*.338];hull.material=winterTraffic;
 a.add(hull,leds.mesh(flat),blob(w*1.65,d*1.47));return a`);
models=between(models,' b.box(0,.684,0,w',' for(let s of [-1,1]){\n for(let j of [-1,1]){\n b.cyl(s*w*.475', ' touringShell(b,type,w,d,c);\n');
let world=between(old('world.js'),' const sky=new T.ShaderMaterial',' for(let l=0;l<3;l++){',' a.add(skyDome());\n');
world=patch(world,[
['obj.traverse(a=>{','obj.traverse(a=>{if(a.isInstancedMesh)a.dispose();'],
['if(a.geometry)a.geometry.dispose();','if(a.geometry&&!a.geometry.userData.fleet&&!a.isSprite)a.geometry.dispose();if(a.material?.userData.perBike)a.material.dispose();'],
['if(k==2||k==5){',`if(route.i===10){
 b.cyl(x,y+1,z,18,3.6,18,0xbd8d51);
 b.ball(x,y+1,z,17.8,24,17.8,0xdcb67f);
 for(let s of [-1,1]){
 let prev;
 for(let j=0;j<58;j++){
 let r=j/58,ang=s*(.24+3.21*r),h=r*11.8,radius=8.86*Math.sqrt(1-Math.pow(h/12,2))+.25;
 let u=x+sin(ang)*radius,v=z+cos(ang)*radius;
 b.box(u,y+1+h,v,.68,.48,1.23,0xecc895,0,ang);
 let rail=[u+.57*sin(ang),y+2.03+h,v+.57*cos(ang)];
 if(prev)b.bar(prev,rail,.133,0x985d33);
 if(j%3===0)b.bar([rail[0],rail[1]-1,rail[2]],rail,.114,0x985d33);
 prev=rail
 }}
 b.cyl(x,y+13,z,4.6,.85,4.6,cream);
 b.box(x,y+2.25,z+8.65,1.57,2.48,.52,0x493328);
 return
 }
 if(k==2||k==5){`],
['if(i==4||i==6){','if((i==4&&route.i!==10)||i==6){'],
['if(sandy()){','if(sandy()||route.i===10){'],
['(route.i==2?', '(theme()===2&&market?'],
['if(k>=6)yy=water?-14:yy+(k-6)*(i===1?1:3.5);','if(k>=6)yy=water?-14:yy+(k-6)*(i===1?1:3.5);if(k>2&&!water&&(route.i===10||a<route.len*.28))yy=height(a)+.19*(yy-height(a));'],
['let j=5,wy=i===1?-5:-10;', 'let j=5,wy=route.i===10?-3:i===1?-5:-10;'],
['if(f<(sandy()?.13:.58)&&!(i==0&&st>=3))','if(f<(sandy()?.13:.58)&&!(i==0&&st>=3)&&!(route.i===10&&st===5&&d>route.len-47))'],
['if((!sandy()&&d%6==0)&&i!=1)','if((!sandy()&&d%6==0)&&i!=1&&!(route.i===10&&st===5&&d>route.len-47))'],
['i=route.i,coastal','i=theme(),coastal'],['count=107','count=201'],['rows=8','rows=11'],['i==3?4.35:2.45','i==3?5.7:3.61'],
['a.add(ridgeMesh);','ridgeMesh.name="peaks";rockShader(ridgeMesh.material);a.add(ridgeMesh);'],
['root=new T.Group(),b=new Batch(),roadbed=new Batch()','root=new T.Group(),b=new Batch(),eLight=new Batch(),roadbed=new Batch()'],
['n=rand(d),i=route.i','n=rand(d),i=theme()'],
['let wet=coast()&&st>=2&&(i!=0||st>=4);','let wet=coast()&&st>=2&&d>route.len*.39&&(i!=0||st===4||st===5);if(st===6||st===0)ground=0x778851;'],
['st==2?0x48515a:0x53575c','st==6?0x41454a:st==2?0x48515a:0x53575c'],
['let f= k>2','let f= k>2'],['return [road(a)+offset*s,yy,-a]','if(s===-1&&k<6&&pitDist(a)<32)yy=height(a)-.021;return [road(a)+offset*s,yy,-a]'],
['if(st<2){','if(s===-1&&pitDist(d)<33)continue;\n if(st<2){'],
['if(d==24||d===Math.ceil(route.len*.263/3)*3||d===Math.ceil(route.len*.716/3)*3)','if(d==24||((st===2||st===4)&&d%855===0&&pitDist(d)>50))'],
["route.from.toUpperCase()+'  •  CITY'","'DELHI   /   '+route.to.toUpperCase()"],
['if(d%60===0&&(route.i==0||st==1||route.i==3&&st>=3))','if(pitDist(d)>50&&d%126===0&&((i==0&&st===3)||st==1||i==3&&st===3))'],
['if(d%192===24&&d<route.len-115)','if(d%426===72&&d<route.len-115&&pitDist(d)>58&&st!==0)'],
['for(let k=0;k<marks.length;k++){','for(let k=0;!alpine(d)&&k<marks.length;k++){'],
['if(!water){','if(alpine(d)){}else if(!water){'],
['if(wet){','if(wet&&!alpine(d)){'],
['roadbed.quad([x+l1','if(alpine(d))return;roadbed.quad([x+l1'],
['root.add(b.mesh(),roadbed.mesh(flat));return root',`roadExtras(root,b,eLight,start,end);if(alpine(start))winterTile(root,b,start,end);else streetscape(root,b,eLight,start,end);
 let city=b.mesh(),tarmac=roadbed.mesh(shadedStreet);city.receiveShadow=true;city.castShadow=true;tarmac.receiveShadow=true;
 root.add(city,tarmac);return root`]
]);
let engine=between(old('engine.js'),'function setupActors()','let audioCtx');
engine=between(engine,'function step(p,dt)','function renderWorld(',read('systems.js')+'\n');
engine=between(engine,' for(let q of treasure){','\n }\n gfx.setScissor',' positionActors(p,now);');
engine=patch(engine,[
['function setWorld(){','function setWorld(){\n winterReset();'],
['gfx.clear();gfx.render(scene,cam)','winterDraw(d,p,racing,now,x,y,vw,vh)'],
["if(mode=='result'||paused)return;","if(mode=='result'||paused)return; if(studio.on){frost.amount.value=0;studioDraw(now);return}"],
['2.74+shake','2.39+shake'],
['let turn=gar?activeDir+now*.26:(coast()?-2.32:-.69)+.08*sin(now*.242);','let turn=gar?activeDir+now*.26:(coast()?2.53:.61)+.08*sin(now*.242);'],
['locate(hero,homeD,0)','locate(hero,homeD,-1.47,.015)'],['playerX=racing?p.x:0','playerX=racing?p.x:-1.47'],
['(tall?7.72:4.45):(tall?6.44:4.39)','(tall?6.94:4.26):(tall?5.48:3.56)'],
['gar?1.69:1.39','gar?1.34:1.17'],['gar?.97:1.03','gar?.745:.72'],
['locate(m,r.d,r.x,.017)','locate(m,r.d,r.x,.002)'],
['5.47+Math.min(vel/51,1)*.73','4.78+Math.min(vel/51,1)*.74+(alpine(d)?.85:0)'],
['monument(b,x+side*17,y-1,-d-19,route.i);','monument(b,x+side*17,y-1,-d-19,theme());'],
['if([0,2,5,7].includes(route.i))monument(b,road(homeD+37)-19,height(homeD+37)-2,-homeD-37,route.i);','if([0,2,5,7].includes(theme())||route.i===10)monument(b,road(homeD+37)-19,height(homeD+37)-2,-homeD-37,theme());'],
['let s=state[i];','let s=state[i];'].slice(0,0).concat(['m.userData.wheels.forEach(q=>q.rotation.x=-r.d/.413)','animateBike(m,r,now)']),
['o.m.userData.wheels.forEach(q=>q.rotation.x=-o.sd/.413)','animateBike(o.m,{...o,d:o.sd,v:o.done?0:21},now)'],
['cam.aspect=vw/vh;cam.updateProjectionMatrix();',`if(racing&&p.serv&&p.serv.stage!=='rescue'){
 let s=p.serv,u=s.stage==='approach'?smooth(s.t/s.duration):s.stage==='leaving'?1-smooth(s.t/1.6):1;
 let at=V(road(s.center)-width(s.center)-3.8,height(s.center)+1.69,-s.center+1);
 let vcam=at.clone().add(V(7.3,1.49,10.7)),q=cam.quaternion.clone();
 cam.position.lerp(vcam,u);cam.lookAt(at);cam.quaternion.copy(q.slerp(cam.quaternion.clone(),u));cam.fov=lerp(cam.fov,58,u)
 }
 cam.aspect=vw/vh;cam.updateProjectionMatrix();
 daylight(d,playerX,now,gar);winterLight(d,now);sunShadows(d,rc+playerX,ht,now);
 motoDepot.lights(.91-.745*lighting.night.value,iceEnv());
 if(!racing)animateBike(hero,{d:0},now,true);`],
['m.visible=!(firstPerson&&nLocal==1)','m.visible=!(firstPerson&&nLocal==1&&!r.serv)'],
['homeD=route.len*(route.i==0?.927:route.i==2?.944:route.i==5?.942:.632);','homeD=route.i==0?route.len-716:route.len*(route.i==2?.944:route.i==5?.942:.632);'],
['if(racing&&firstPerson&&nLocal===1)','if(racing&&firstPerson&&nLocal===1&&!p.serv)'],
['cam.fov=gar?40:tall?52:47;','cam.fov=gar?40:tall?52:47;']
]);
let ui=between(old('ui.js'),'const tracks=[','function mapPick(i)',"let selected=0,oldPause=false;\n"+read('atlas.js')+'\n');
ui=patch(ui,[
["let all=list.filter(b=>","let all=[9,0,18,35,34,7,13,25,46,54,...list.map(b=>b.id).filter(v=>![9,0,18,35,34,7,13,25,46,54].includes(v))].map(v=>list[v]).filter(b=>"],
['<button class="navbutton" onclick="activeDir+=1.1">','<button class="navbutton" id="bike360" onclick="studioStart()">Inspect 360°</button><button class="navbutton" onclick="activeDir+=1.1">'],
['quitNetwork();mode=',"storeTrip(true);snowPreview=false;quitNetwork();mode="],
["' / 08  •  Open map'","' / 12  •  Open map'"],
["(route.len/1000).toFixed(2)+' km'","kmfmt(route.km)+' km';$('timeBtn').textContent=phaseName(save.depart)+' • '+fmtTime(save.depart)+'  ▾';$('soloLabel').textContent=save.trips[route.i]?'Resume':'Ride solo'"],
['This ride will end without banking its credits.','Your solo progress is saved automatically. Start the selected route from Delhi.'],
['Stay left. Steer into bends, dodge traffic and collect gold tokens. Complete a ride to bank your credits. A clean finish adds 250. Use the garage to buy and equip bikes.', 'F toggles cruise control. Use E at a stop, then E to fill up or eat. R buys 5 L or chai. X leaves the stop. Riding uses fuel and energy. Each day lasts 20 min. Solo progress saves every 8 s.'],
['Routes, prices and performance are fictional game values.','Road lengths are estimates. Terrain, expressways and bike performance are stylised.']
]);
let play=patch(old('play.js'),[
['function start(n){','function start(n){lastStored=0;'],
['setupActors();layout();','setupActors();layout();'],
["+$('illustration')",0].slice(0,0).concat(["+100/ny+'%\"><div class=\"hudTop\">" ,"+100/ny+'%\">'+tripPanel(i)+'<div class=\"hudTop\">"]),
['<div id="navs">','<div id="navs">\'+(n===1?\'<button class="dark" id="auto" onclick="toggleCruise(0)" title="Cruise • F">AUTO</button>\':\'\')+\''],
["'NEXT  180 m'","'NEXT  1.3 km'"],
['for(let q of traffic)if(q.m.visible)dot({d:q.at,x:q.x},\'#ff594c\',4);',`for(let q of traffic){let at=lane(q,p.d);if(trafficActive(q,at))dot({d:at,x:q.x},'#ff594c',4)}
 for(let type of [0,1]){let center=ahead(p.d,type);if(center<route.len-170)dot({d:center,x:-6},type?'#ffc823':'#32ffb2',8)}`],
['zone(p.zone);','zone(p.zone,p);'],
["(left>1000?(left/1000).toFixed(2)+' km':Math.floor(left)+' m')","(left>SCALE?kmfmt(km(left))+' km':Math.floor(1000*km(left))+' m')"],
['mini(p,i)','mini(p,i)'],[' mini(p,i)\n }',' mini(p,i);meter(p,i)\n }'],
['$('+ "'cockpit'"+').hidden=!firstPerson;',"$('cockpit').hidden=!firstPerson||!!state[0].serv;"],
["p.got.size+' gold tokens collected", "p.stops+' checkpoints • +'+p.paid+' already credited<br>'+p.tickets+' challans • −'+p.fines+' included in costs"],
["p.until>runTime?p.msg:p.done?", "p.serv?'':p.until>runTime?p.msg:p.done?"],
["+' traffic hits<br>Garage balance '","+' traffic hits<br>'+p.filled+' fuel stops • '+p.meals+' meals • −'+p.expense+' credits<br>Garage balance '"],
['if(!net)paused=true;','if(!net){paused=true;storeTrip(true)}'],
['<button onclick="start(nLocal)">Restart ride</button>','<button onclick="restart()">Restart from Delhi</button>'],
['Leave ride','Save &amp; leave'],
['P1 • WASD + left Shift','Use E, Enter, O and Num 7 respectively to stop and order.<br>P1 • WASD + left Shift']
]);
let network=swap(old('network.js'),'bike:save.pick,route:route.i','bike:save.pick,route:route.i,depart:save.depart');
network=swap(network,'lean:p.lean,time:p.time','lean:p.lean,braking:!!p.braking,lat:p.lat,v:p.v,time:p.time');
engine=swap(engine,'v:o.done?0:21','v:o.done?0:(o.v??21)');
let server=patch(old('server.cjs'),[['num(o.route,0,7)','num(o.route,0,11)'],['members:new Map(),route:','members:new Map(),depart:num(o.depart,0,24),route:'],['route:room.route,now,','route:room.route,depart:room.depart,now,'],['num(o.d,0,4150)','num(o.d,0,330000)'],['num(o.x,-7,7)','num(o.x,-15,15)']]);
let page=patch(old('page.html'),[['</style>',read('tour.css')+'\n</style>'],['<div id="heroText">','<button id="timeBtn" onclick="timeChoice()">Departure</button><div id="heroText">'],['onclick="start(1)">Ride solo','onclick="startSolo()"><span id="soloLabel">Ride solo</span>'],['RAAH • Ride India','RAAH • Delhi Grand Tour']]);
server=swap(server,'p.done=!!o.done','p.braking=!!o.braking;p.lat=num(o.lat,-12,12);p.v=num(o.v,0,100);p.done=!!o.done');
page=page.replace('</style>',read('moto/studio.css')+'</style>');
play=swap(play,'function pause(){','function pause(){if(previewPause())return;');
({world,engine,ui,play,network,server,page}=require('./journey/integrate.cjs')({read,swap,between,patch,world,engine,ui,play,network,server,page}));
let code=[data,models,world,read('stations.js'),read('light.js'),read('scenery.js'),read('details.js'),read('winter/terrain.js'),read('winter/range.js'),read('winter/surface.js'),read('winter/weather.js'),read('winter/camera.js'),read('journey/workshop.js'),read('journey/places.js'),read('journey/player.js'),engine,ui,read('moto/studio.js'),old('cockpit.js'),play,network,"if(location.hash==='#snow'&&!invite)previewWinter();"].join('\n');
const pilot=process.argv.includes('--pilot');
code=require('./real/integrate.cjs')(code,{read,swap,between,pilot});
const stage=process.argv.includes('--stage');
server=swap(server,'p.done=!!o.done','p.path=Math.trunc(num(o.path,-1,2));p.plan=Math.trunc(num(o.plan,-1,1));p.aid=Math.trunc(num(o.aid??-1,-1,245));p.crewStep=Math.trunc(num(o.crewStep,0,980));p.tokens=Math.trunc(num(o.tokens,0,245));p.best=num(o.best,0,86400);p.done=!!o.done');
if(!pilot)({src:code,page}=require('./adventure/integrate.cjs')(code,page,{read,swap,between,stage}));
if(!pilot&&!stage&&!process.argv.includes('--classic'))({src:code,page}=require('./geo/integrate.cjs')(code,page,{read,swap}));
if(!pilot&&!stage&&!process.argv.includes('--classic'))({src:code,page}=require('./speed/integrate.cjs')(code,page,{read,swap,between}));
if(!pilot)wr('compiled.js',code);new Function(code);
for(let [id,f] of [['FONT1','@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2'],['FONT2','@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2']])page=page.replace(id,fs.readFileSync('../../../node_modules/'+f).toString('base64'));
page=page.replace('LIBRARY',()=>old('node_modules/three/build/three.min.js')).replace('QR_LIB',()=>old('node_modules/qrcode-generator/dist/qrcode.js')).replace('GAME_JS',()=>code);
page=page.replace('</body>',()=>'<template id="licenses">'+read(out+'Notices.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>');
if(process.argv.includes('--gps-test'))wr('geo/Test.html',page);
else if(stage)wr('adventure/Delhi5.html',page);
else if(pilot)wr('real/pilot.html',page);
else{wr(out+'Ride-India.html',page);wr(out+'server.cjs',server);}
console.log('Built',page.length)
