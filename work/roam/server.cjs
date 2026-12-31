'use strict';
const http=require('node:http'),os=require('node:os'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'Ride-India.html'));
const ips=Object.values(os.networkInterfaces()).flat().filter(a=>a.family==='IPv4'&&!a.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>a.address);
const port=Number(process.env.RAAH_PORT||8833);
const url='http://'+(ips[0]||'127.0.0.1')+':'+port+'/';
const rooms=new Map(),num=(n,min,max)=>Math.max(min,Math.min(max,Number(n)||0)),alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function clean(){
 for(let [k,r] of rooms){for(let [key,p] of r.members)if(Date.now()-p.last>22000)r.members.delete(key);
 if(!r.members.size||(!r.active&&!r.members.has(r.host)))rooms.delete(k)}
}
setInterval(clean,4000).unref();
function processMsg(o,address){
 const {cmd}=o;let code=String(o.code||''),key=String(o.key||''),room=rooms.get(code),now=Date.now();
 if(cmd==='create'){
 if(rooms.size>=64)return {error:'Room limit reached'};
 do{code=Array.from({length:5},()=>alphabet[crypto.randomInt(alphabet.length)]).join('')}while(rooms.has(code));
 room={members:new Map(),route:Math.floor(num(o.route,0,7)),active:false,start:0,url:address};rooms.set(code,room)
 }
 if(!room)return {error:'Room closed or invalid code'};
 let p=room.members.get(key),initial=cmd==='create'||cmd==='join';
 if(initial){
 if(room.active)return {error:'Ride already in progress'};
 if(room.members.size>=4)return {error:'Room is full'};
 let seat=[0,1,2,3].find(i=>![...room.members.values()].some(a=>a.seat===i));
 key=crypto.randomBytes(16).toString('hex');p={seat,name:String(o.name||'Rider').replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,15),bike:Math.floor(num(o.bike,0,55)),d:0,x:[-2.55,-.94,.914,2.551][seat],lean:0,time:0,done:false};
 room.members.set(key,p);if(cmd==='create')room.host=key
 }
 if(!p)return {error:'Room closed'};
 if(cmd==='leave'){room.members.delete(key);clean();return {left:true}}
 p.last=now;
 if(cmd==='start'&&!room.active){
 if(key!==room.host||room.members.size<2)return {error:'Host needs at least two players'};
 room.start=now+3250;room.active=true
 }
 if(room.active&&cmd==='sync'&&o.d!==undefined){
 p.d=num(o.d,0,4150);p.x=num(o.x,-7,7);p.lean=num(o.lean,-.7,.7);p.time=num(o.time,0,86400);p.done=!!o.done
 }
 return {code,key,seat:p.seat,url:room.url,players:[...room.members.values()],route:room.route,now,active:room.active,start:room.start}
}
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 let host=req.headers.host||'',ip=host.split(':')[0];
 if(!['localhost','127.0.0.1',...ips].includes(ip)||req.headers.origin&&req.headers.origin!=='http://'+host){res.writeHead(403);res.end();return}
 if(req.method==='GET'&&['/','/Ride-India.html'].includes(req.url.split('?')[0])){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);return}
 if(req.method==='POST'&&req.url==='/room'&&req.headers['content-type']?.startsWith('application/json')){
 let s='';req.on('data',buf=>{s+=buf;if(s.length>4096)req.destroy()});req.on('end',()=>{
 res.setHeader('Content-Type','application/json');try{res.end(JSON.stringify(processMsg(JSON.parse(s),ips.includes(ip)?'http://'+host+'/':url)))}catch{res.end('{"error":"Invalid input"}')}});return}
 res.writeHead(404);res.end()
});
server.on('error',e=>console.log(e.code==='EADDRINUSE'?'Game already open on port '+port:e.message));
server.listen(port,'0.0.0.0',()=>{console.log('RAAH  |  RIDE INDIA   -   PRIVATE WI-FI GAME\n\nPC: http://127.0.0.1:'+port+'/\nFriends: '+ips.map(ip=>'http://'+ip+':'+port+'/').join(' or ')+'\n\nKeep this window open. Ctrl+C stops the room server.');if(!ips.length)console.log('No private IPv4 network found. Connect this PC to Wi-Fi to play across devices.')})
