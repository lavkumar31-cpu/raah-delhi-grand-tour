function multi(){
 modal(heading('Multiplayer')+onlineOptions()+'<b>Split screen • Same computer</b><div class="row">'+[2,3,4].map(n=>'<button class="flex" onclick="start('+n+')">'+n+' riders</button>').join('')+'</div><p class="muted">P1 • WASD + left Shift<br>P2 • Arrows + right Shift<br>P3 • IJKL + U<br>P4 • Numpad 8 4 5 6 + 0<br>Or use gamepads with triggers, left stick and A. Player 1 earns the garage credits.</p>')
}
function start(n){
 nLocal=n;firstPerson=false;keys={};pointer={};paused=false;initSound();mode='ride';viewMap=false;show('ride');state=[];runTime=-3.1;setWorld();hero.visible=false;
 for(let i=0;i<n;i++){
 let seat=net?net.seat:i,id=save.owned[(save.owned.indexOf(bikeId)+i)%save.owned.length];
 let m=bike(id,true,seat);rideModels.push(m);scene.add(m);state.push(rider(seat,id))
 }
 setupActors();layout();updateChunks([0]);updateHud();cockpit()
}
function layout(){
 let n=nLocal,w=innerWidth,h=innerHeight,nx=n==1?1:n==2&&w<h?1:2,ny=Math.ceil(n/nx),html='';
 $('ride').className=n>1?'local':'';
 for(let i=0;i<n;i++){
 html+='<div class="viewport" id="vp'+i+'" style="top:'+Math.floor(i/nx)*100/ny+'%;left:'+(i%nx)*100/nx+'%;width:'+100/nx+'%;height:'+100/ny+'%"><div class="hudTop"><div class="eyebrow" style="color:'+colors[state[i].i]+'">'+(n>1?'P'+(i+1)+' • ':'')+route.to+'</div><h4 id="zn'+i+'"></h4><div class="bar"><div id="pg'+i+'"></div></div><small id="km'+i+'"></small></div><canvas class="navmap" id="mini'+i+'" width="246" height="278"></canvas><div class="speed"><div class="row"><span id="spd'+i+'" class="num"></span><small>km/h</small></div><div class="row spread"><span class="money" id="co'+i+'"></span><small id="gear'+i+'"></small></div><div class="bar"><div id="boost'+i+'"></div></div></div><div id="tip'+i+'" class="prompt"></div><div class="toast" id="msg'+i+'"></div><div class="big" id="big'+i+'"></div></div>'
 }
 if(n===3)html+='<div class="viewport" style="left:50%;top:50%;width:50%;height:50%;background:#142732;padding:4%"><h3>'+route.to+'</h3><div id="standings" class="stack" style="margin-top:15px"></div></div>';
 html+='<div id="navs"><button class="dark" onclick="openMap()" title="Map">'+ic('map')+'</button>'+(n==1?'<button class="dark" onclick="cameraToggle()" title="Change camera">'+ic('cam')+'</button>':'')+'<button class="dark" onclick="pause()" title="Pause">'+ic('pause')+'</button></div><div id="cockpit" hidden></div>'+(net?'<div class="crew" id="crew"></div>':'');
 html+='<div id="touch"><div class="row"><button data-k="2">◀</button><button data-k="3">▶</button></div><div class="row"><button class="boost" data-k="4">BOOST</button><button data-k="1">▼</button><button data-k="0" class="gas">▲</button></div></div>';
 $('ride').innerHTML=html;
 document.querySelectorAll('[data-k]').forEach(e=>{e.onpointerdown=v=>{v.preventDefault();initSound();e.setPointerCapture(v.pointerId);pointer[e.dataset.k]=true};e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>pointer[e.dataset.k]=false;e.oncontextmenu=()=>false});
}
addEventListener('resize',()=>{if(mode=='ride')layout()});
function mini(p,i){
 let c=$('mini'+i).getContext('2d');c.clearRect(0,0,246,278);c.fillStyle='#f7ebce';c.font='bold 16px Arial';c.fillText('NEXT  180 m',16,25);
 const x=d=>123+(road(d)-road(p.d))*1.65,y=d=>235-(d-p.d)*1.04;
 c.beginPath();for(let j=-40;j<191&&p.d+j<=route.len;j+=2)c.lineTo(x(p.d+j),y(p.d+j));
 c.strokeStyle='#69828e';c.lineCap='round';c.lineWidth=24;c.stroke();c.lineWidth=5;c.strokeStyle='#ffc460';c.stroke();
 function dot(q,co,r){if(q.d-p.d>184||q.d-p.d< -32)return;c.fillStyle=co;c.beginPath();c.arc(x(q.d)+q.x*1.61,y(q.d),r,0,PI*2);c.fill()}
 for(let q of traffic)if(q.m.visible)dot({d:q.at,x:q.x},'#ff594c',4);
 for(let q of [...state,...Object.values(remote)])if(q!==p)dot(q,colors[q.i],7);
 dot(p,'#fff',11);dot(p,colors[p.i],7)
}
function updateHud(){
 for(let i=0;i<state.length;i++){
 let p=state[i],vel=Math.round(p.v*3.6),left=route.len-p.d;
 $('zn'+i).textContent=zone(p.zone);$('pg'+i).style.width=(100*p.d/route.len)+'%';
 $('km'+i).textContent=(left>1000?(left/1000).toFixed(2)+' km':Math.floor(left)+' m')+' left  •  '+clock(p.time);
 $('spd'+i).textContent=vel;$('gear'+i).textContent=p.firing?'BOOST':'G '+(vel==0?'N':Math.min(6,Math.ceil(vel/31)));
 $('co'+i).textContent=fmt(p.score+p.bonus);$('boost'+i).style.width=100*p.boost+'%';
 $('tip'+i).textContent=runTime<5&&p.d<49&&!firstPerson?(nLocal>1?['WASD','Arrows','IJKL','Numpad 8456'][i]:'WASD / Arrows   •   Shift boost   •   C camera   •   M map'):'';
 $('msg'+i).textContent=p.until>runTime?p.msg:p.done?'Arrived':Math.abs(p.x)>width(p.d)-.15?'Road shoulder!':'';
 $('big'+i).textContent=runTime<0?Math.min(3,Math.ceil(-runTime)):runTime<.79?'GO!':p.done?clock(p.time):'';
 mini(p,i)
 }
 if(nLocal==3)$('standings').innerHTML=ranking();
 if(viewMap)mapMarker();
 $('cockpit').hidden=!firstPerson;if(firstPerson)$('cockpit').textContent=Math.round(state[0].v*3.6)+' KM/H';
}
function cameraToggle(){if(nLocal==1)firstPerson=!firstPerson}
function ranking(){return state.slice().sort((a,b)=>b.d-a.d||a.time-b.time).map(p=>'<div class="row spread"><b style="color:'+colors[p.i]+'">Rider '+(p.i+1)+'</b><span>'+(p.done?clock(p.time):Math.floor(100*p.d/route.len)+'%')+'</span></div>').join('')}
function showFinish(){
 mode='result';let p=state[0];updateHud();
 modal('<div class="eyebrow">'+route.state+' • Destination reached</div><h2>'+route.to+'</h2><div class="row spread"><span class="money gold">+'+fmt(p.won)+'</span><span>Best '+clock(save.records[route.i])+'</span></div><hr>'+(net?'<div id="standings"></div>':ranking())+'<p class="muted">'+p.got.size+' gold tokens collected • '+p.hit+' traffic hits<br>Garage balance '+fmt(save.cash)+' credits</p><button class="main" onclick="home();openMap()">Explore more routes</button><div class="row"><button class="flex" onclick="home();garage()">Garage</button><button class="flex" onclick="home()">Home</button></div>');
 if(net)drawCrew()
}
function pause(){
 if(viewMap){closeMap();return}
 if(mode!='ride')return;
 if(!$('dialog').hidden){resume();return}
 if(!net)paused=true;keys={};pointer={};
 modal(heading(net?'Crew ride':'Paused','resume()')+(net?'<small>The room keeps riding while this menu is open.</small>':'')+'<button class="main" onclick="resume()">Continue ride</button><button onclick="save.sound=!save.sound;persist();initSound();this.innerText=save.sound?\'Sound on\':\'Muted\'">'+(save.sound?'Sound on':'Muted')+'</button>'+(!net?'<button onclick="start(nLocal)">Restart ride</button>':'')+'<button onclick="home()">Leave ride</button>')
}
function resume(){paused=false;closeDialog();initSound()}
addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName))return;
 if(e.code=='Escape'){
 if(!$('map').hidden)return closeMap();
 if(mode=='ride')return pause();
 if(mode=='result')return home();
 if(!$('dialog').hidden){if(net)return leaveRoom();return closeDialog()}
 if(mode=='garage')home();return
 }
 if(!$('dialog').hidden)return;
 if(e.code=='KeyM'&&!e.repeat&&mode!='garage'){if(!$('map').hidden)closeMap();else openMap();return}
 if(mode!='ride'||paused||viewMap)return;
 if(e.code=='KeyC'&&!e.repeat)cameraToggle();
 if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault();keys[e.code]=true
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{keys={};pointer={};if(isOn()&&!net&&!viewMap)pause()});
