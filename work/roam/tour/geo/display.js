const brand='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a>';
function boot(){
 let el=document.createElement('button');el.id='geoLaunch';el.textContent='GPS rides  ⌖';el.onclick=()=>menu();$('home').append(el)
}
const label=i=>i==='pilot'?'Manali → Rohtang Pass':routes[+String(i).split('_')[0]].to;
// Keep pre-1.5 saves in the original physical distance system.
function slotFor(key,quick){return 'gps:'+(key==='8'?'8_04':key==='8_legacy'?'8':key)+':'+Number(quick)}
function menu(key=String(data.catalog[route.i]?route.i:'pilot'),quick=false){
 key=String(key);let rows=ids.filter(id=>data.catalog[id]).concat('pilot'),st=data.catalog[key].stats,slot=slotFor(key,quick);
 let html=heading('GPS rides')+'<div class="gpsPick"><div class="gpsModes"><button id="full" class="'+(!quick?'main':'')+'">Realistic</button><button id="rapid" class="'+(quick?'main':'')+'">Quick ride</button></div>';
 html+='<select id="gpsWhere">'+rows.map(i=>'<option value="'+i+'" '+(key.split('_')[0]==i?'selected':'')+'>'+(i==='pilot'?'Pass test · ':i==8?'04 · Delhi → ':'Delhi → ')+label(i)+'</option>').join('')+'</select>';
 if(key==='8')html+='<div class="atlasLine"><b>04 &nbsp; DELHI <span>→</span> LEH</b><small>Inner Circle · Manali · Atal Tunnel · Old Fort Road</small></div>';
 let alt=key.split('_')[0]+'_alt';
 if(data.catalog[alt]&&key!=='8')html+='<button id="otherWay">'+(key===alt?'Main road':'Alternative')+' · '+kmfmt(data.catalog[key===alt?key.split('_')[0]:alt].stats.km)+' km</button>';
 html+='<div class="gpsBand"><b>'+(key.endsWith('_alt')?'Alt · ':'')+kmfmt(st.km)+' km</b>   /   '+st.high+' m peak   /   '+st.bridges+' bridges</div><p>'+(quick?'Fast-forward on long, straight stretches. Full control through bends.':'1 metre = 1 metre. Full journey with automatic saves.')+'</p><div class="gpsModes">'+(save.trips[slot]?'<button id="geoResume">Resume · '+kmfmt(save.trips[slot].d/1000)+' km</button>':'')+'<button id="geoRide" class="main">Start GPS ride  ↗</button></div><small>'+brand+' · Copernicus DEM · <a href="#" id="gpsData">Get route data</a><br>Offline game route · Not for real navigation</small></div>';
 if(key==='8'){
  let prev=save.trips[slotFor('8_legacy',quick)];
  let extras='<div class="gpsModes atlasExtra"><button id="otherWay">Alternative · '+kmfmt(data.catalog[alt].stats.km)+' km</button>'+(route.i===8?'<button id="oldTour">'+(save.trips[8]?'Resume classic':'Classic tour')+'</button>':'')+(prev?'<button id="oldLeh">Resume v1.4 · '+kmfmt(prev.d/1000)+' km</button>':'')+'</div>';
  html=html.replace('<small>'+brand,extras+'<small>'+brand)
 }
 modal(html);
 if($('oldTour'))$('oldTour').onclick=()=>startSolo(true);
 if($('oldLeh'))$('oldLeh').onclick=()=>begin('8_legacy',quick,true);
 $('gpsData').onclick=ev=>{ev.preventDefault();const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({license:'Road database © OpenStreetMap contributors, ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/ · Elevation produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Other cells use WorldDEM-90 under the same attribution.',format:'zlib base64 JSON. Concatenate blocks in catalog order. Rows are lat, lon (microdegrees), height (dm), four lateral DEM heights, junction. Inflate catalog data as [properties, markers, property indices, dense heights, OSM arms].',...data})],{type:'application/json'}));link.download='RAAH-ODbL-routes.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)};
 $('gpsWhere').onchange=e=>menu(e.target.value,quick);$('full').onclick=()=>menu(key,false);$('rapid').onclick=()=>menu(key,true);
 if($('otherWay'))$('otherWay').onclick=()=>menu(key===alt?key.split('_')[0]:alt,quick);
 $('geoRide').onclick=()=>{if(!save.trips[slot]||confirm('Replace your saved GPS ride for this mode?'))begin(key,quick)};
 if($('geoResume'))$('geoResume').onclick=()=>begin(key,quick,true)
}
async function begin(key,quick=false,resuming=false){
 key=String(key);
 let slot=slotFor(key,quick),t=resuming?save.trips[slot]:null;
 modal('<h3>Loading road…</h3><p>'+label(key)+' · WGS84</p>');
 try{
  let loaded=await load(key,quick);
  const base=routes[key==='pilot'?3:Number(String(key).split('_')[0])];
  G=loaded;G.slot=slot;SCALE=1000;route={...base,checks:null,len:G.length,km:G.length/1000,from:key==='pilot'?'Manali':'Connaught Place'};
  if(t){bikeId=t.bike;save.depart=t.depart}
  start(1);
  let p=state[0];p.x=G.lane({center:0,dir:1},0);
  if(t){Object.assign(p,t);restoreJourney(p,t);runTime=t.time;lastStored=t.time;updateChunks([t.d])}
  else delete save.trips[slot];
  p.zone=segment(p.d);updateHud()
 }catch(err){console.error(err);home();modal(heading('GPS data unavailable')+'<p>Choose Ride solo for the original tour.</p>')}
}
async function change(){
 let old=G,p=state[0],id=old.id.endsWith('_alt')?old.id.split('_')[0]:old.id+'_alt',button=$('switchWay');
 if(!data.catalog[id])return;
 button.disabled=true;button.textContent='Checking…';
 let other=await load(id,old.quick);
 if(old!==G||!viewMap)return;
 let common=new Map();
 for(let j=0;j<other.a.length-1;j++){
  let r=other.a[j],s=other.a[j+1];
  common.set([r.lat,r.lon,s.lat,s.lon].join(':'),j)
 }
 let start=old.locate(p.d),index=-1,station=-1;
 for(let k=start;k<old.a.length-1&&old.a[k].d<=p.d+15000;k++){
  let r=old.a[k],s=old.a[k+1],j=common.get([r.lat,r.lon,s.lat,s.lon].join(':'));
  if(j!=null&&Math.abs(other.a[j].d/other.length-r.d/old.length)<.18){
   index=j;station=r.d;break
  }
 }
 if(index===-1){button.textContent='No nearby link';return}
 if(station<=p.d){reroute(p,other,other.a[index].d+p.d-station);closeMap();return}
 old.plan={station,other,at:other.a[index].d};closeMap();flash(p,'Switch in '+kmfmt((station-p.d)/1000)+' km')
}
function reroute(p,other,d){
 let old=G;
 if(save.trips[old.slot])delete save.trips[old.slot];
 G=other;G.slot=slotFor(G.id,G.quick);
 route={...route,checks:null,len:G.length,km:G.length/1000};
 p.d=d;p.lastStop=-1;p.stops=rewardPlan(route).filter(r=>r.d<=d).length;p.zone=segment(d);
 for(let m of chunks.values())discard(m);chunks.clear();stream(d);
 p.x=cl(p.x,-G.at(d).w+.3,G.at(d).w-.3);
 storeTrip(true);flash(p,'GPS updated · '+kmfmt((G.length-d)/1000)+' km')
}
function map(){
 let p=state[0];if(!G||!p)return;
 oldPause=paused;paused=true;keys={};pointer={};viewMap=true;storeTrip(true);
 $('map').hidden=false;
 $('map').innerHTML='<div id="geoFull"><div class="row spread"><h3>'+route.from+' → '+route.to+'</h3><button onclick="closeMap()">Ride on ×</button></div><canvas width="994" height="545" id="geoplan"></canvas><div class="row spread"><small id="gpsCoord"></small><button id="focusRoad">Near rider</button><button id="geoDebug">Debug '+(G.debug?'on':'off')+'</button></div><small>'+brand+' · Copernicus DEM / <span style="color:#ff698d">Source</span> + <span style="color:#52ffda">Road</span></small></div>';
 if(G.id!=='pilot'&&G.id!=='8_legacy'){
  let sw=document.createElement('button');sw.id='switchWay';sw.textContent='Reroute';sw.onclick=()=>{let s=slotFor(G.id.endsWith('_alt')?G.id.split('_')[0]:G.id+'_alt',G.quick);if(!save.trips[s]||confirm('Replace your other saved GPS ride when these roads join?'))change()};
  $('focusRoad').before(sw)
 }
 let c=$('geoplan').getContext('2d'),a=G.a,v=G.at(p.d),focus=G.debug;
 let book=G.views?atlasControls(G,p,c,()=>{focus=false;draw()}):null;
 function draw(){
  let ll=a[v.i],next=a[v.i+1],lat=lerp(ll.lat,next.lat,v.frac),lon=lerp(ll.lon,next.lon,v.frac);
  $('gpsCoord').textContent=(lat/1e6).toFixed(6)+'° N   '+(lon/1e6).toFixed(6)+'° E · '+Math.round(v.h)+' m';
  $('focusRoad').textContent=focus?'Whole route':'Near rider';
  c.clearRect(0,0,994,545);
  if(book&&!focus){book();return}
  const llp=q=>focus?G.project(q.u):[(q.lon-lon)*.1,(lat-q.lat)*.111];
  let pts=focus?a.slice(Math.max(0,v.i-300),v.i+301):a;
  let box=focus?[v.x-270,v.z-145,v.x+270,v.z+145]:pts.reduce((b,q)=>{let [x,y]=llp(q);return [Math.min(x,b[0]),Math.min(y,b[1]),Math.max(x,b[2]),Math.max(y,b[3])]},[0,0,0,0]);
  let scale=Math.min(920/(box[2]-box[0]),483/(box[3]-box[1])),xy=([x,y])=>[497+(x-(box[0]+box[2])/2)*scale,272+(y-(box[1]+box[3])/2)*scale];
  function path(list,tint,w){c.lineWidth=w;c.strokeStyle=tint;c.beginPath();for(let u of list)c.lineTo(...xy(u));c.stroke()}
  path(pts.map(llp),G.debug?'#ff698d':'#63e8d4',G.debug?9:4);
  if(G.debug&&focus)for(let g of chunks.values())for(let tile of g.children)path(tile.userData.road.map(r=>{let pt=G.at(r.d);return [pt.x,pt.z]}),'#33ffdc',3);
  let boxes=[];
  for(let m of [...G.marks].reverse())if(!['signal','toll'].includes(m.name)){
   if(!focus&&m.name==='fuel')continue;
   let [x,y]=xy(llp(a[m.i]));c.fillStyle='#ffca65';c.fillRect(x-4,y-4,8,8);c.font='600 23px Arial';
   let text=m.name==='CP'?'Delhi':m.name,wide=c.measureText(text).width+14;
   if(x<0||x>994||y<0||y>545)continue;
   for(let side of [1,-1]){
    let l=side>0?x+11:x-9-wide;
    if(l<0||l+wide>990||boxes.some(b=>l<b[1]&&l+wide>b[0]&&Math.abs(y-b[2])<28))continue;
    boxes.push([l,l+wide,y]);c.fillText(text,l,y+6);break
   }
  }
  c.fillStyle='white';c.beginPath();c.arc(...xy(focus?[v.x,v.z]:[0,0]),8,0,7);c.fill()
 }
 $('focusRoad').onclick=()=>{focus=!focus;draw()};
 $('geoDebug').onclick=()=>{G.debug=!G.debug;focus=G.debug;$('geoDebug').textContent='Debug '+(G.debug?'on':'off');for(let m of chunks.values())discard(m);chunks.clear();stream(p.d);draw()};draw()
}
function mini(p,i){
 if(!paused&&p.geoTime!==undefined&&runTime-p.geoTime<.08&&runTime>=p.geoTime)return;
 p.geoTime=runTime;
 let el=$('mini'+i),c=el.getContext('2d'),v=G.at(p.d),s=sin(v.angle),h=cos(v.angle);
 if(!el.onclick){el.onclick=()=>{G.zoom=G.zoom===1?.27:1;p.geoTime=-99};el.style.pointerEvents='auto';el.style.cursor='zoom-in';
 let cr=document.createElement('div');cr.innerHTML=brand;cr.id='geoCredit';$('vp'+i).appendChild(cr)}
 const xy=r=>[123+((r.x-v.x)*h+(r.z-v.z)*s)*G.zoom,212+((r.z-v.z)*h-(r.x-v.x)*s)*G.zoom];
 c.clearRect(0,0,246,278);c.save();c.beginPath();c.rect(1,40,244,202);c.clip();
 let lo=Math.max(0,p.d-170/G.zoom),hi=Math.min(G.length,p.d+320/G.zoom);
 c.lineJoin='round';c.beginPath();c.moveTo(...xy(G.at(lo)));
 for(let n=G.locate(lo)+1;n<G.a.length&&G.a[n].d<hi;n++)c.lineTo(...xy(G.at(G.a[n].d)));
 c.lineTo(...xy(G.at(hi)));c.strokeStyle='#092631';c.lineWidth=18;c.stroke();c.strokeStyle='#56ecd0';c.lineWidth=8;c.stroke();
 for(let m of G.marks.slice(upper(G.marks,lo),upper(G.marks,hi))){
  let [x,y]=xy(G.at(m.d));c.fillStyle=m.name==='fuel'?'#ffad45':'white';c.fillRect(x-6,y-6,12,12);
  c.font='bold 16px Arial';c.fillText(m.name,x+9,y)
 }
 if(hi===G.length){c.fillStyle='#ff6087';c.fillRect(...xy(G.at(hi)),16,16)}
 c.translate(123+p.x*G.zoom,212);c.fillStyle='#ffcd60';c.beginPath();c.moveTo(0,-15);c.lineTo(10,10);c.lineTo(0,6);c.lineTo(-10,10);c.fill();c.restore();
 const turn=G.near(p.d),gap=turn?turn.d-p.d:G.length-p.d;
 let name=turn?(turn.delta<0?'↰ L':'↱ R')+(Math.abs(turn.delta)>2?' HAIRPIN':''):'Finish';
 c.fillStyle='#ffe4a3';c.font='bold 24px Arial';c.fillText(name+' · '+(gap>=1000?kmfmt(gap/1000)+' km':Math.max(0,Math.round(gap))+' m'),8,28,231);
 c.fillStyle='#fff';c.font='bold 22px Arial';c.fillText(Math.round(v.h)+' m  /  '+v.f[3]+' km/h'+(G.quick?'  ×'+G.a[v.i].rate.toFixed(1):''),8,265,230)
}
return {load,menu,begin,map,mini,stream,boot,upper,reroute}
})();
