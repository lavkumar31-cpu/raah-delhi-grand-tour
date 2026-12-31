let state=[],keys={},pointer={},nLocal=1,runTime=0,paused=false,firstPerson=false,accum=0,frame=0,net=null,viewMap=false,slow=false,remote={},places=[],activeDir=0;
let homeD=0,roadFinish,hero,heroBase,lootModel,guard=0,seedTick=0,shown=new Set();
const choice=id=>list[id]||list[0],isOn=()=>mode=='ride'&&!paused;
function locate(m,d,x=0,h=0){
 m.position.set(road(d)+x,height(d)+h,-d);m.rotation.order='YXZ';m.rotation.y=-slope(d);m.rotation.x=pitch(d)
}
function setWorld(){
 [backdrop,hero,roadFinish,...chunks.values(),...traffic.map(t=>t.m),...treasure.map(t=>t.m),...rideModels,...Object.values(remote).map(o=>o.m)].forEach(discard);
 chunks.clear();traffic=[];treasure=[];rideModels=[];remote={};signs.forEach(m=>{m.map.dispose();m.dispose()});signs.clear();
 backdrop=landscape();scene.add(backdrop);scene.fog=new T.Fog(route.i==5?0xf6d19d:0xc2d6e2,58,213);
 homeD=route.len*(route.i==0?.927:route.i==2?.944:route.i==5?.942:.632);
 for(let k=0;k<65;k++){let a=homeD+k;if(a%60>38&&a%60<46&&Math.abs(slope(a))<.42){homeD=a;break}}
 hero=bike(bikeId,false);scene.add(hero);locate(hero,homeD,0);
 roadFinish=new T.Group();let b=new Batch(),d=route.len,x=road(d),y=height(d);
 for(let s of [-1,1]){b.box(x+s*5.11,y+2.58,-d,.469,5.36,.523,dark);b.box(x+s*5.11,y+2.571,-d+.291,.273,4.533,.063,amber)}
 board(roadFinish,route.to.toUpperCase(),x,y+5.5,-d,10.74,1.52,'#12332d','#ffdd83');
 for(let i=0;i<18;i++)for(let j=0;j<2;j++)b.box(x-4.675+i*.55,y+.075,-d+j*.5,.549,.033,.5,(i+j)%2?cream:dark);
 const side=route.i===1?1:-1;
 monument(b,x+side*17,y-1,-d-19,route.i);
 if([0,2,5,7].includes(route.i))monument(b,road(homeD+37)-19,height(homeD+37)-2,-homeD-37,route.i);
 roadFinish.add(b.mesh());scene.add(roadFinish);
}
function updateChunks(ds){
 let ids=new Set();
 for(let d of ds){let j=Math.floor(d/96);for(let i=j-1;i<=j+2;i++)ids.add(i)}
 for(let [i,a] of chunks)if(!ids.has(i)){discard(a);chunks.delete(i)}
 for(let i of ids)if(!chunks.has(i)){
 let a=chunk(i);chunks.set(i,a);scene.add(a)}
}
function resetHero(){
 discard(hero);hero=bike(bikeId,false);scene.add(hero);locate(hero,homeD,0)
}
function setupActors(){
 for(let i=0;i<28;i++){
 let type=i%6==3?1:i%3==0?2:0,dir=i%2?-1:1,d=51+i*145+rand(i*7)*50;
 let m=vehicle(type,i);scene.add(m);m.visible=false;
 traffic.push({m,d,v:dir*(type==2?6+rand(i)*2:9+rand(i*2)*6),x:dir*(i%4<2?-1.82:-2.62),type,dir,at:d})
 }
 for(let j=0;j<Math.floor((route.len-80)/54);j++){
 let b=new Batch(),d=42+54*j,off=(j%4==1?1:-1)*(j%3==0?2.66:1.43);
 b.cyl(0,0,0,.82,.16,.82,0xffa31f,PI/2);
 b.cyl(0,0,0,.627,.176,.627,0xffdb53,PI/2);
 for(let s of [-1,1]){b.box(0,0,.099*s,.259,.26,.035,0xff9909,0,0,PI/4)}
 let m=b.mesh(flat);scene.add(m);locate(m,d,off,.99);treasure.push({m,d,x:off,id:j})
 }
}
function rider(i,id){
 return {d:0,x:(net||nLocal>1?[-2.55,-.94,.914,2.551][i]:-1.8),v:0,lat:0,lean:0,score:0,zone:0,cool:0,id,bike:id,i,done:false,got:new Set(),time:0,bonus:0,hit:0,boost:1,won:0}
}
let audioCtx,vol,engine,sfx,wind;
function initSound(){
 if(!save.sound)return;
 try{
 if(!audioCtx){
 audioCtx=new AudioContext();let ctx=audioCtx,lp=ctx.createBiquadFilter(),gain=ctx.createGain();vol=ctx.createGain();vol.gain.value=.00001;vol.connect(ctx.destination);
 lp.type='lowpass';lp.frequency.value=285;lp.connect(vol);
 engine=ctx.createOscillator();engine.type='sawtooth';engine.frequency.value=51;engine.connect(lp);engine.start();
 let buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);let data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()-.5;
 let source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;wind=ctx.createGain();wind.gain.value=.025;let windfilter=ctx.createBiquadFilter();windfilter.frequency.value=1250;source.connect(windfilter);windfilter.connect(wind);wind.connect(vol);source.start()
 }
 audioCtx.resume()}catch{}
}
function sound(n=620,t=.095,g=.055){
 if(!audioCtx||!save.sound)return;
 let c=audioCtx,o=c.createOscillator(),a=c.createGain();o.frequency.value=n;o.frequency.exponentialRampToValueAtTime(n*1.32,c.currentTime+t);o.connect(a);a.connect(c.destination);a.gain.setValueAtTime(g,c.currentTime);a.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t);o.start();o.stop(c.currentTime+t)
}
function inputs(p){
 let a=[['KeyW','KeyS','KeyA','KeyD','ShiftLeft'],['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftRight'],['KeyI','KeyK','KeyJ','KeyL','KeyU'],['Numpad8','Numpad5','Numpad4','Numpad6','Numpad0']];
 let k=nLocal===1?0:p.i;let v=a[k].map((x,j)=>!!(keys[x]||nLocal===1&&(keys[a[1][j]]||pointer[j])));
 let pad=navigator.getGamepads?.()[k];if(pad){v[0]||=pad.buttons[7]?.pressed;v[1]||=pad.buttons[6]?.pressed;v[2]||=pad.axes[0]<-.21;v[3]||=pad.axes[0]>.21;v[4]||=pad.buttons[0]?.pressed}
 return v
}
function flash(p,msg){
 p.msg=msg;p.until=runTime+1.51
}
function step(p,dt){
 if(p.done)return;
 let data=list[p.bike],st=segment(p.d),[go,brake,left,right,boost]=inputs(p);
 let steer=Number(right)-Number(left),max=data.top/3.6,off=Math.abs(p.x)>width(p.d)-.13,gravel=st==4,grip=data.grip/100;
 if(st==1)max*=.81;if(gravel)max*=.55+.34*grip;if(off)max*=.39;
 let use=boost&&p.boost>0&&go;
 if(use){max*=1.31;p.boost=Math.max(0,p.boost-dt*.23)}else if(!boost)p.boost=clamp(p.boost+dt*.045);
 p.firing=use;
 let v=p.v;
 let acc=go?(11+data.handling*.043)*(1-.72*v/max):-(2.8+.07*v);
 if(brake)acc=-24;
 if(use)acc+=6;
 if(v>max)acc=Math.min(acc,-12-(v-max)*.8);
 p.v=clamp(v+dt*acc,0,100);
 let bend=(slope(p.d+5)-slope(p.d-1))/6;
 let pull=-bend*v*v*.085;
 p.lat=lerp(p.lat,steer*Math.min(8.6,p.v*.78)*(.58+data.handling*.0055)*(gravel?.35+grip*.62:1)+pull,1-Math.exp(-dt*(gravel?4.1:7.4)));
 p.x+=p.lat*dt;
 let maxW=width(p.d)+.295;
 if(Math.abs(p.x)>maxW){p.x=Math.sign(p.x)*maxW;p.lat*=.15;p.v=Math.max(0,p.v-dt*18)}
 p.lean=lerp(p.lean,clamp(-.063*p.lat-.25*bend*p.v,-.65,.65),1-Math.exp(-dt*8));
 p.d+=p.v*dt*Math.cos(slope(p.d)*.55);p.time+=dt;p.cool=Math.max(0,p.cool-dt);
 for(let a of traffic){
 if(a.m.visible&&Math.abs(a.at-p.d)<(a.type==1?4.1:2.41)&&Math.abs(a.x-p.x)<(a.type==1?1.41:1.15)&&p.cool<=0){
 p.v*=.32;p.cool=1.48;p.hit++;p.x=clamp(a.x+(a.x>p.x?-1:1)*1.59,-maxW,maxW);
 flash(p,'Traffic!  Slow down');if(p===state[0])sound(83,.186,.13)
 }}
 for(let q of treasure)if(!p.got.has(q.id)&&Math.abs(q.d-p.d)<1.51&&Math.abs(q.x-p.x)<.98){
 p.score+=40;p.got.add(q.id);p.boost=clamp(p.boost+.08);if(p===state[0])sound(930)
 }
 if(st!=p.zone){p.zone=st;p.bonus+=120;flash(p,zone(st)+'  +120');if(p===state[0])sound(530)}
 if(p.d>=route.len){
 p.d=route.len;p.done=true;p.firing=false;p.v=0;p.won=p.score+p.bonus+950+(p.hit==0?250:0);
 if(p===state[0]){
 save.cash+=p.won;save.records[route.i]=Math.min(save.records[route.i]||Infinity,p.time);persist();balance();sound(780,.38);
 }
 }
}
function motion(dt){
 runTime+=dt;
 if(runTime<0)return;
 for(let q of traffic){
 let at=(q.d+runTime*q.v+route.len+330)%(route.len+330);
 q.at=at;q.m.visible=at<route.len-42&&segment(at)!=4&&!(segment(at)==1&&q.type===1);
 if(q.m.visible){locate(q.m,at,q.x);if(q.dir<0){q.m.rotation.y+=PI;q.m.rotation.x*=-1}}
 }
 for(let p of state)step(p,dt);
 if(state.every(p=>p.done)&&!net){showFinish();return}
 if(net&&state[0].done&&!net.finished){net.finished=true;showFinish()}
}
function renderWorld(p,vw,vh,x,y,index,now){
 let racing=mode==='ride'||mode==='result',gar=mode=='garage';
 let d=racing?p.d:homeD,rc=road(d),ht=height(d),ang=slope(d),playerX=racing?p.x:0;
 let a=V(rc+playerX,ht,-d);let fwd=V(sin(ang),0,-cos(ang)),side=V(cos(ang),0,sin(ang));
 if(!racing){
 let turn=gar?activeDir+now*.26:(coast()?-2.32:-.69)+.08*sin(now*.242);
 let tall=vh>vw;
 let dist=gar?(tall?7.72:4.45):(tall?6.44:4.39);
 cam.position.copy(a).addScaledVector(side,dist*cos(turn)).addScaledVector(fwd,dist*sin(turn));
 cam.position.y+=gar?1.69:1.39;
 let target=a.clone();target.y+=gar?.97:1.03;
 cam.fov=gar?40:tall?52:47;cam.lookAt(target);
 cam.setViewOffset(vw,vh,gar?(tall?0:vw*.166):(tall?0:-vw*.177),gar?(tall?vh*.25:vh*.045):(tall?-vh*.008:-vh*.038),vw,vh)
 }else{
 cam.clearViewOffset();
 let fp=firstPerson&&nLocal==1,vel=p.v,shake=(p.zone==4?.033:.006)*sin(vel*now*1.7)*Math.min(vel/7,1);
 let back=fp?-.235:5.47+Math.min(vel/51,1)*.73;
 cam.position.copy(a).addScaledVector(fwd,-back);
 cam.position.y+=fp?1.99+shake:2.74+shake+Math.max(-.95,height(d-back)-ht)*.65;
 let t=fp?13.5:9.63;
 let look=V(road(d+t)+playerX*.79,height(d+t)+(fp?1.425:1.00),-d-t);
 cam.lookAt(look);cam.rotateZ(p.lean*(fp?.207:.061));cam.fov=(fp?75:58)+vel*.115+(p.firing?4:0)+(vw/vh<.86?8:0);
 }
 cam.aspect=vw/vh;cam.updateProjectionMatrix();
 backdrop.position.copy(cam.position);backdrop.getObjectByName('clouds').position.x=sin(now*.028)*34;
 birds.position.set(61*sin(now*.047),25+3*cos(now*.13),-116);
 birds.children.forEach((m,j)=>{m.position.y=2*sin(j+now*.8);m.rotation.z=.3*sin(now*2+j);m.scale.y=1.2+sin(now*6+j)*1.09});
 for(let [k,root] of chunks)root.visible=k*96<d+220&&k*96+96>d-15;
 if(racing){
 rideModels.forEach((m,i)=>{
 let r=state[i];m.visible=!(firstPerson&&nLocal==1);locate(m,r.d,r.x,.017);
 m.rotation.z=r.lean;m.rotation.y-=r.lat*.026;m.userData.wheels.forEach(q=>q.rotation.x=-r.d/.413)
 });
 for(let o of Object.values(remote)){
  const lag=o.done||o.foot?0:clamp((performance.now()-o.snapshot)/1000,0,.42);
  const target=Math.min(route.len,o.d+Math.min(ADVANCE_CAP,o.v||0)*lag);
  o.sd=lerp(o.sd,target,.22);o.sx=lerp(o.sx,o.x+(o.lat||0)*Math.min(.14,lag),.22);
  locate(o.m,o.sd,o.sx);o.m.rotation.z=o.lean;o.m.userData.wheels.forEach(q=>q.rotation.x=-o.sd/.413)}
 for(let q of treasure){q.m.visible=q.d>d-3&&q.d<d+156&&!p.got.has(q.id);if(q.m.visible){q.m.rotation.y=now*2.7+q.id;q.m.position.y=height(q.d)+.946+.115*sin(3*now+q.id)}}
 }
 gfx.setScissor(x,y,vw,vh);gfx.setViewport(x,y,vw,vh);gfx.clear();gfx.render(scene,cam)
 if(racing&&firstPerson&&nLocal===1)drawDash(p,vw,vh,now)
}
let prev=performance.now();
function animate(ms){
 requestAnimationFrame(animate);
 let dt=Math.min((ms-prev)*.001,.14);prev=ms;frame++;
 let now=ms*.001;
 if(isOn()){
 let n=Math.ceil(dt/.016);for(let i=0;i<n&&isOn();i++)motion(dt/n);
 if(isOn())updateHud()
 }
 if(vol){let p=state[0];vol.gain.setTargetAtTime(isOn()&&save.sound&&p&&!p.done?.028:0,audioCtx.currentTime,.06);
 if(p){engine.frequency.setTargetAtTime(43+2.39*p.v+13*(p.v%10)/10,audioCtx.currentTime,.037);wind.gain.value=p.v*.032}}
 if(mode=='result'||paused)return;
 if(mode!='ride'&&frame%2==0)return;
 let play=mode=='ride';
 updateChunks(play?state.map(p=>p.d):[homeD]);let n=play?nLocal:1;
 let w=innerWidth,h=innerHeight;
 gfx.setScissorTest(true);
 if(n==1)renderWorld(state[0],w,h,0,0,0,now);
 else{
 let nx=n==2&&w<h?1:2,ny=Math.ceil(n/nx);
 for(let i=0;i<n;i++)renderWorld(state[i],Math.ceil(w/nx),Math.ceil(h/ny),(i%nx)*w/nx,h-(1+Math.floor(i/nx))*h/ny,i,now);
 if(n==3){gfx.setScissor(w/2,0,w/2,h/2);gfx.clear()}
 }
}
