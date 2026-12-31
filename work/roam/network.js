const onlineGame='https://raah-delhi-grand-tour.prem-pandit-7550.chatgpt.site/';
const canHost=location.protocol.startsWith('http'), internet=location.protocol==='https:';
let syncId,busy=false;
async function api(cmd,obj={}){
 const r=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cmd,...obj}),signal:AbortSignal.timeout(9000)});
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Server unavailable. Please retry.');
 const data=await r.json();
 if(data.error)throw Object.assign(Error(data.error),{closed:data.closed||data.error.includes('Room closed')});
 return data
}
function onlineOptions(){
 return (internet?'<div class="eyebrow">Online • 2–4 riders</div><p>Start a ride with friends on any network. Share your room link or enter a friend’s code.</p><button class="main" onclick="lobby()">Create or join a room</button>':
 '<div class="eyebrow">Online • 2–4 riders</div><p>Ride with friends anywhere. Open the online game to create or join a room.</p><button class="main" onclick="location.href=onlineGame">Play online</button>'+
 (canHost?'<button onclick="lobby()">Local Wi-Fi room</button>':'<small>For local Wi-Fi, run Start-Multiplayer.cmd on the host PC.</small>'))+'<hr>'
}
function lobby(code=''){
 const joining=!!code;
 modal(heading(joining?'Join ride':internet?'Online ride':'Wi-Fi ride')+
 '<div class="eyebrow">'+(joining?'Friend invite • '+safe(code):route.from+' → '+route.to+' • '+fmtTime(save.depart))+'</div>'+
 '<label for="riderName">Rider name</label><input id="riderName" maxlength="15" placeholder="Your name" autocomplete="off" value="'+safe(save.name)+'">'+
 (joining?'':'<button class="main" onclick="enter(true)">Create room</button><hr>')+
 '<div class="row"><input aria-label="Room code" placeholder="Room code" id="roomCode" autocapitalize="characters" autocomplete="off" maxlength="6" value="'+safe(code)+'"><button class="'+(joining?'main':'navbutton')+'" onclick="enter(false)">Join room</button></div>'+
 '<small>Your bike • '+choice(save.pick).name+'<br>The host sets the route and departure time.</small><div role="alert" id="roomError"></div>');
 $('roomCode').onkeydown=e=>{if(e.key==='Enter')enter(false)};
 $('riderName').onkeydown=e=>{if(e.key==='Enter')enter(!$('roomCode').value.trim())};
}
async function shareRoom(copy){
 const url=net?.url;if(!url)return;
 if(!copy&&navigator.share){
   try{await navigator.share({title:'RAAH • Delhi Grand Tour',text:'Join my ride to '+route.to+' • Room '+net.code,url});return}
   catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(url);notify('Invite link copied')}
 catch{let field=$('rideLink');if(!field)return;field.focus();field.select();notify(document.execCommand('copy')?'Invite link copied':'Select and copy the link')}
}
async function enter(host){
 if(busy||net)return;
 const form=$('riderName'),code=$('roomCode').value.trim().toUpperCase();
 if(!host&&!(internet?/^[A-HJ-NP-Z2-9]{6}$/:/^[A-HJ-NP-Z2-9]{5}$/).test(code)){
  $('roomError').textContent='Enter a valid '+(internet?6:5)+'-character room code.';return
 }
 busy=true;$('roomError').textContent='Connecting…';
 try{
 save.name=safe(form.value).trim()||'Rider';persist();
 let d=await api(host?'create':'join',{name:save.name,code,bike:save.pick,route:route.i});
 if(form!==$('riderName')){api('leave',{code:d.code,key:d.key}).catch(()=>{});return}
 const url=(d.url||location.origin+'/')+'?join='+d.code,qr=qrcode(0,'M');qr.addData(url);qr.make();
 net={...d,url,host,fail:0,finished:false,ok:performance.now()};route=routes[d.route];
 modal(heading('Room '+d.code,'leaveRoom()')+
 '<div class="eyebrow">'+route.from+' → '+route.to+' • '+fmtTime(d.depart)+'</div>'+
 '<div class="inviteBox"><div id="qr">'+qr.createSvgTag({scalable:true,margin:8})+'</div><div><b>'+(internet?'Invite friends':'Same Wi-Fi only')+'</b><input readonly id="rideLink" aria-label="Invite link" onclick="this.select()" value="'+url+'"><div class="row"><button onclick="shareRoom(true)">Copy link</button>'+(navigator.share?'<button onclick="shareRoom(false)">Share</button>':'')+'</div></div></div>'+
 '<div class="row spread"><b id="crewCount"></b><small id="roomState" role="status"></small></div><div class="stack" id="members"></div>'+
 (host?'<button id="launch" class="main" onclick="sendRoom(1)" disabled>Start together</button>':'<p>Waiting for host to start…</p>')+'<button onclick="leaveRoom()">Leave room</button>');
 drawCrew();syncId=setTimeout(()=>sendRoom(0),100);
 }catch(e){if(form===$('riderName'))$('roomError').textContent=e.message||'Could not connect. Please try again.'}finally{busy=false}
}
function quitNetwork(){
 clearTimeout(syncId);
 if(net){let n=net;net=null;api('leave',{code:n.code,key:n.key}).catch(()=>{})}
}
function leaveRoom(){quitNetwork();home()}
function drawCrew(){
 if(!net)return;
 let ps=net.players.slice().sort((a,b)=>b.d-a.d||a.time-b.time||a.seat-b.seat);
 let ht=ps.map(q=>'<div class="row spread"><span style="color:'+colors[q.seat]+'">'+safe(q.name)+(q.seat===net.seat?' (you)':'')+'</span><span>'+(net.active?q.done?clock(q.time):Math.floor(100*q.d/route.len)+'%':choice(q.bike).name)+'</span></div>').join('');
 if(!net.active){
 if($('members'))$('members').innerHTML=ht;
 if($('launch'))$('launch').disabled=ps.length<2||net.launching;
 if($('crewCount'))$('crewCount').textContent='Riders '+ps.length+' / 4';
 if($('roomState'))$('roomState').textContent=net.fail?'Reconnecting…':ps.length<2?'Waiting for friends':ps.length===4?'Room full':'Ready to ride'
 }else{
 if(net.fail)ht='<small>Reconnecting…</small>'+ht;
 for(let id of ['crew','standings'])if($(id)&&$(id).dataset.crew!==ht){$(id).innerHTML=ht;$(id).dataset.crew=ht}
 }
}
async function sendRoom(launch){
 const n=net;if(!n)return;
 if(n.wait){if(launch)n.queued=true;return}
 clearTimeout(syncId);n.wait=true;
 if(launch){n.launching=true;drawCrew()}
 const sent=performance.now();
 try{
 let p=n.active?state[0]:null;
 let res=await api(launch?'start':'sync',{code:n.code,key:n.key,...(p?{d:p.d,x:p.x,lean:p.lean,time:p.time,done:p.done}:{})});
 if(net!==n)return;
 const received=performance.now(),oneWay=Math.min(700,(received-sent)/2);
 n.fail=0;n.ok=received;n.players=res.players;
 if(res.active&&!n.active){
 n.active=true;start(1);runTime=(res.now-res.start+oneWay+performance.now()-received)/1000
 }
 if(n.active){
 for(let q of n.players)if(q.seat!==n.seat){
 let o=remote[q.seat];if(!o){
 let m=bike(q.bike,true,q.seat);scene.add(m);o=remote[q.seat]={m,sd:q.d,sx:q.x,i:q.seat}
 }
 Object.assign(o,q);o.snapshot=received-oneWay-Math.max(0,res.now-(q.seen||res.now));
 }
 for(let i in remote)if(!n.players.some(q=>q.seat==i)){discard(remote[i].m);delete remote[i]}
 }
 }catch(e){
 if(net!==n)return;
 if(launch)notify(e.message);
 if(!launch||e.closed)n.fail++;
 if(e.closed||performance.now()-n.ok>95000){leaveRoom();notify('Room closed. Start a new ride.')}
 }finally{
 n.wait=false;n.launching=false;
 if(net===n){
 drawCrew();
 const delay=n.fail?Math.min(5000,500*n.fail):internet?(n.active&&!n.finished?Math.max(24,155-(performance.now()-sent)):750):110;
 const again=n.queued&&!n.active;n.queued=false;
 syncId=setTimeout(()=>sendRoom(again),again?0:delay)
 }
 }
}
addEventListener('pagehide',e=>{if(net&&!e.persisted)fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({cmd:'leave',key:net.key,code:net.code})}).catch(()=>{})});
home();$('failure').hidden=true;requestAnimationFrame(animate);
let invite=(new URLSearchParams(location.search).get('join')||'').trim().toUpperCase();
if(canHost&&invite)lobby(invite);
