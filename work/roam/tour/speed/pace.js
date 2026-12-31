// Pacing is driven by display callbacks. Never render duplicate frames to claim a higher rate.
function createPacer(){
 const rates=[0,30,60,90,120];
 const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
 const small=(navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=4;
 let supported=true,low=small,scale=small?.74:mobile?.98:1,limit=rates.includes(save.frameRate)?save.frameRate:0;
 let next=0,raw=0,ride=false,start=-1,count=0,fps=0,lastChange=0,slow=0,smooth=0;
 let hud=-Infinity,audio=-Infinity,shadow=-Infinity,peak=60,fast=0,span=0;
 const budget=()=>Math.min(limit||120,peak);
 const lite=()=>!supported||save.quality==='Low'||save.quality==='Auto'&&low;
 function applyNative(active){
  try{window.RAAHAndroid?.refresh?.(active?(limit||120):0)}catch{}
 }
 function reset(){
  next=raw=span=count=fast=slow=smooth=fps=0;start=-1;hud=audio=shadow=-Infinity;lastChange=0;peak=60;
  let el=$('frameGauge');if(el)el.hidden=true
 }
 function change(ms,step){
  let prev=scale;
  scale=Math.min(1,Math.max(.56,Math.round((scale+step)*100)/100));
  if(Math.abs(prev-scale)<.01)return;
  lastChange=ms;low=small||scale<.76||low&&scale<.88;
  window.raahScale=scale;dim()
 }
 // Above 120 Hz a callback can arrive several milliseconds ahead of the next slot.
 // Defer that frame rather than forcing a second empty compositor cycle.
 function delay(ms){
  let early=next-ms;
  return ride&&(!limit||limit===120)&&early>.7&&early<=1000/120?Math.max(.01,next-performance.now()):0
 }
 function begin(ms,playing,deferred=false){
  if(playing!==ride){ride=playing;reset();applyNative(ride)}
  if(document.hidden)return false;
  let d=ms-raw;
  if(raw&&d>3&&d<41&&playing){
   // Infer the refresh ceiling from sustained callback intervals, before limiting FPS.
   if(d<9.65)fast+=2;else if(d<12.6)fast++;span++;
   if(span>=32){let ceiling=fast>=46?120:fast>=18?90:60;peak=Math.max(ceiling,peak);span=fast=0}
  }
  raw=ms;
  let step=1000/(playing?limit||120:30);
  if(!deferred&&ms+.56<next)return false;
  if(ms-next>step||next===0)next=ms;
  next+=step;
  return true
 }
 function sample(ms){
  if(!ride)return;
  if(start<0){start=ms;return}
  count++;
  let elapsed=ms-start;
  if(elapsed<750)return;
  if(elapsed>1800&&count<3){start=ms;count=0;return}
  fps=count*1000/elapsed;
  start=ms;count=0;
  let goal=budget();
  if(save.showFPS){
   const el=$('frameGauge');
   if(el){el.hidden=false;el.textContent=Math.round(fps)+' FPS';el.classList.toggle('busy',fps<goal*.78)}
  }
  if(save.quality!=='Auto'||elapsed>1800)return;
  // React after two slow measurements. Wait much longer before increasing resolution.
  slow=fps<goal*.85?slow+1:0;smooth=fps>=goal*.97?smooth+1:0;
  if(slow>=2&&ms-lastChange>1400){change(ms,fps<goal*.55?-.16:-.09);slow=smooth=0}
  else if(smooth>=9&&ms-lastChange>6200&&!small){change(ms,.05);slow=smooth=0}
 }
 function choose(value){
  if(!rates.includes(value))return;
  limit=save.frameRate=value;peak=60;reset();persist();applyNative(ride);settings()
 }
 function settings(){
  for(let el of document.querySelectorAll('[data-pace]')){
   let yes=+el.dataset.pace===limit;el.classList.toggle('on',yes);el.setAttribute('aria-pressed',String(yes))
  }
  let el=$('showRate');if(el){el.textContent=save.showFPS?'Counter on':'Counter off';el.classList.toggle('on',!!save.showFPS);el.setAttribute('aria-pressed',String(!!save.showFPS))}
 }
 function toggle(){
  save.showFPS=!save.showFPS;persist();settings();
  if(!save.showFPS)$('frameGauge').hidden=true
 }
 function menu(){
  return '<div class="hzPick"><div class="hzHead"><b>Frame rate</b><button class="btn" id="showRate" onclick="Pace.toggle()">Counter</button></div><div class="hzOptions">'+rates.map(n=>'<button class="btn" data-pace="'+n+'" onclick="Pace.choose('+n+')">'+(n||'Auto')+'</button>').join('')+'</div><small>Auto follows your display up to 120 FPS. For a cooler phone, choose 30 or 60.</small></div>'
 }
 function ratio(w,h){
  let pixelCap=lite()?680000:save.quality==='Auto'?(mobile?1100000:1750000):2050000;
  let q=save.quality;
  let requested=!supported?.7:q==='Low'?.69:q==='Medium'?.9:q==='High'?1.32:q==='Ultra'?1.75:scale;
  return Math.min(devicePixelRatio||1,requested,Math.sqrt(pixelCap/(w*h))*(q==='Auto'?scale:1))
 }
 // Assemble the selected rider once while the home scene is idle, reusing the
 // actual model and materials on departure. Keep private scene mutations out of the callbacks.
 let spare=null;
 function preheat(){
  if(document.hidden||mode!=='home'||spare||!gfx.compileAsync)return;
  let id=bikeId,kit=kitCode(id),m=bike(id,true,0,kit);
  spare={id,kit,m};
  gfx.compileAsync(m,cam,scene).catch(()=>{}); // A later normal draw also compiles on unsupported drivers.
 }
 function riderModel(id,seat){
  if(!spare||seat!==0)return bike(id,true,seat);
  let prior=spare;spare=null;
  if(prior.id===id&&prior.kit===kitCode(id))return prior.m;
  discard(prior.m);return bike(id,true,seat)
 }
 function mount(){
  let el=document.createElement('output');el.id='frameGauge';el.hidden=true;el.setAttribute('aria-live','off');document.body.append(el);
  supported=!!gfx.capabilities.isWebGL2;dim();
  if(window.requestIdleCallback)window.requestIdleCallback(preheat,{timeout:1800});
  else setTimeout(preheat,850);
  const canvas=gfx.domElement;
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();storeTrip(true);reset();
   if(mode==='ride'&&!net)paused=true;
   $('loading').textContent='Graphics interrupted. Restoring the ride…';$('failure').hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>{location.reload()});
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){storeTrip(true);applyNative(false);keys={};pointer={}}
   else{prev=performance.now();applyNative(ride)}
   reset()
  });
 }
 window.raahScale=scale;
 return {begin,delay,sample,riderModel,choose,settings,toggle,ratio,menu,mount,reset,lite,
  get fps(){return fps},get target(){return limit||120},get hz(){return peak},get mobile(){return mobile},get weak(){return small},get noShadows(){return !supported||save.quality==='Low'||save.quality==='Auto'&&small},
  updateHud(ms){if(ms-hud<39)return false;hud=ms;return true},
  updateAudio(ms){if(ms-audio<30)return false;audio=ms;return true},
  shadows(t){if(t-shadow<(lite()?.069:.026)&&t>=shadow)return false;shadow=t;return true}
 }
}
const Pace=createPacer();
