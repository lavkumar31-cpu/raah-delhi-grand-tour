const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
const input='../raah-online/game/',target='ios/RAAH/Game/';
fs.mkdirSync(target,{recursive:true});
for(const f of fs.readdirSync(input)){
 let text=fs.readFileSync(input+f,'utf8');
 const rep=(a,b)=>{if(!text.includes(a))throw Error('Game changed: '+a);text=text.replace(a,()=>b)};
 if(f==='index.html'){
   text=text.replaceAll('src="/','src="./');
   rep('</head>','<style>body{touch-action:manipulation} #touch button{touch-action:none} #roomCode,#riderName{font-size:16px} @media(max-height:520px){.sheet{padding:16px 22px;gap:12px}.sheet:has(.inviteBox){gap:10px}.inviteBox{grid-template-columns:100px 1fr}}</style></head>');
   rep('Please open this file in Chrome or Edge with graphics acceleration enabled.','RAAH needs WebGL. Update your device software and reopen the game.');
 }
 if(f==='game.js'){
  rep("const canHost=location.protocol.startsWith('http'), internet=location.protocol==='https:';","const canHost=true,internet=true;");
  rep("const url=(d.url||location.origin+'/')","const url=onlineGame");
  rep('if(!copy&&navigator.share){',`if(window.RAAHAndroid){RAAHAndroid.invite(net.code,!!copy);return}
    if(window.webkit?.messageHandlers?.raah){webkit.messageHandlers.raah.postMessage({action:copy?'copy':'share',code:net.code});return}
    if(!copy&&navigator.share){`);
  rep("(navigator.share?","(true?");
  rep("const r=await fetch('/room',",`if(window.webkit?.messageHandlers?.raah)return iosRoom({cmd,...obj});
 const r=await fetch('/room',`);
  rep("let invite=(new URLSearchParams",`let rideSerial=0;
 const iosCalls=new Map();
 function iosRoom(data){
   return new Promise((resolve,reject)=>{
     const id=++rideSerial, timer=setTimeout(()=>{iosCalls.delete(id);reject(Error('Check your connection'))},11500);
     iosCalls.set(id,result=>{clearTimeout(timer);iosCalls.delete(id);if(result.error)reject(Object.assign(Error(result.error),{closed:result.closed}));else resolve(result)});
     webkit.messageHandlers.raah.postMessage({action:'room',id,data})
   })
 }
 window.rideReply=(id,response)=>iosCalls.get(id)?.(response);
 window.rideBack=()=>{
   if(mode==='home'&&$('dialog').hidden&&$('map').hidden)return false;
   if(document.activeElement?.blur)document.activeElement.blur();
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));return true
 };
 window.rideSleep=()=>{
   keys={};pointer={};storeTrip(true);audioCtx?.suspend();
   if(!net&&mode==='ride'&&!paused&&!viewMap&&$('dialog').hidden)pause();
 };
 window.rideWake=()=>{if(save.sound&&mode==='ride'&&!paused)audioCtx?.resume()};
 document.addEventListener('visibilitychange',()=>document.hidden?rideSleep():rideWake());
 let invite=(new URLSearchParams`);
  rep("JSON.parse(localStorage.getItem('raah4')||'{}')","JSON.parse(window.rideSaved||localStorage.getItem('raah4')||'{}')");
  rep('function persist(){try{',"function persist(){if(window.webkit?.messageHandlers?.raah)webkit.messageHandlers.raah.postMessage({action:'save',data:JSON.stringify(save)});try{");
  rep("let pad=navigator.getGamepads?.()[k];","let pad=null;try{pad=navigator.getGamepads?.()[k]}catch{}");
  rep("const r=await fetch('/room',","const r=await fetch('/room',");
  new Function(text);
 }
 fs.writeFileSync(target+f,text);
}
console.log('Packaged game scripts and local assets');
