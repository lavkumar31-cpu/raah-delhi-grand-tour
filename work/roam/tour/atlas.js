const picks=[['Sunrise',6.2],['Noon',12],['Sunset',17.65],['Night',22]];
function timeChoice(){
 modal(heading('Departure')+'<div class="eyebrow">Delhi • '+fmtTime(save.depart)+'</div><p>One full day takes 20 minutes of riding. Set the starting light for your next trip.</p><div class="stack">'+picks.map(([s,h])=>'<button class="row spread btn '+(h==save.depart?'on':'')+'" onclick="setHour('+h+')"><b>'+s+'</b><span>'+fmtTime(h)+'</span></button>').join('')+'</div>')
 $('dialog').querySelector('.sheet').insertAdjacentHTML('beforeend','<button id="snowRide" class="row spread btn" onclick="previewWinter()"><b>❄ Snow ride</b><span>Preview · Sunset</span></button>')
}
function setHour(h){save.depart=h;persist();closeDialog();writeHome()}
const waypoints=[
 ['M321 269 C319 166 484 215 471 107 S558 68 584 79',584,79,10,4],
 ['M321 269 C133 328 122 404 183 468 S217 514 200 563',200,563,-98,10],
 ['M321 269 Q236 253 202 315',202,315,-125,4],
 ['M321 269 C295 148 437 195 420 114',420,114,16,0],
 ['M321 269 C447 377 277 443 309 538 T320 652',320,652,17,5],
 ['M321 269 C233 185 147 222 61 257',61,257,-36,-18],
 ['M321 269 Q284 112 192 81 T121 70',121,70,-84,-18],
 ['M321 269 C419 311 499 201 586 203',586,203,16,5],
 ['M321 269 C363 132 267 80 340 47',340,47,-46,-19],
 ['M321 269 C215 201 230 155 265 145',265,145,-85,3],
 ['M321 269 Q392 305 469 319 T615 345',615,345,13,5],
 ['M321 269 Q259 308 265 366',265,366,12,11]];
function openMap(){
 if(mode==='ride'&&viewMap){closeMap();return}
 selected=route.i;viewMap=mode==='ride';oldPause=paused;
 if(viewMap&&!net){paused=true;storeTrip(true)}
 keys={};pointer={};$('map').hidden=false;
 $('map').innerHTML='<div id="atlas"><div class="mapHead row spread"><div><div class="eyebrow">RAAH / Grand tour</div><h2>Roads from Delhi</h2></div><button class="navbutton" onclick="closeMap()">'+ic('close')+'</button></div><svg class="world" id="svgMap" viewBox="0 0 735 704"></svg><div class="row spread"><small>Road distance estimates • Illustrated map</small><b class="gold">'+Object.keys(save.records).length+' / 12 explored</b></div></div><div class="routePanel"><div class="row spread"><div class="eyebrow">'+(viewMap?'Current ride':'Choose destination')+'</div><span class="tag">12 routes</span></div><div id="trails" class="routeList"></div><div id="detail"></div><button class="main" id="mapGo" onclick="mapGo()"></button></div>';
 drawMap();$('r'+selected)?.scrollIntoView({block:'nearest'})
}
function drawMap(){
 let rings='';
 for(let i=0;i<12;i++)rings+='<ellipse cx="321" cy="269" rx="'+i*46+'" ry="'+i*45+'" fill="none" stroke="#5aa2a1" opacity=".15"/>';
 let field='<defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" fill="none" stroke="#c3f4da" opacity=".077"/></pattern></defs><rect width="100%" height="100%" rx="25" fill="#142e37"/><path fill="#214549" d="M46 202 113 37 398 5 654 83 590 181 703 320 572 384 486 387 386 507 313 698 223 607 129 487 126 370 30 290Z"/>'+rings+'<rect width="100%" height="100%" fill="url(#grid)"/><text x="535" y="473" style="font:italic 17px Georgia;fill:#68989e;stroke:none">Bay of Bengal</text><text x="16" y="442" style="font:italic 17px Georgia;fill:#68989e;stroke:none">Arabian Sea</text>';
 $('svgMap').innerHTML=field+waypoints.map(([line,x,y,dx,dy],i)=>{
 let r=routes[i],col=i==selected?'#ffb12b':save.records[i]?'#96dfa3':'#90b9c4';
 return '<g class="road '+(i==selected?'on':'')+'" tabindex="0" onclick="mapPick('+i+')" onkeydown="if(event.key===&quot;Enter&quot;)mapPick('+i+')"><path d="'+line+'" stroke="transparent" stroke-width="26" fill="none"/><path d="'+line+'" fill="none" stroke="#0b222b" stroke-width="12"/><path id="road'+i+'" d="'+line+'" fill="none" stroke="'+col+'" stroke-width="7"/><path class="line" d="'+line+'" fill="none" stroke="#12242d" stroke-dasharray="6 5" stroke-width="1.8"/><circle cx="'+x+'" cy="'+y+'" r="10" fill="'+col+'"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#14303b"/><text x="'+(x+dx)+'" y="'+(y+dy)+'" style="font-size:20px">'+r.to+'</text></g>'
 }).join('')+'<circle cx="321" cy="269" r="15" fill="#f99a35" stroke="white" stroke-width="4"/><text x="342" y="273" style="font-size:22px">DELHI</text><g id="rpos"></g>';
 $('trails').innerHTML=routes.map((r,i)=>'<button class="'+(selected==i?'on':'')+'" id="r'+i+'" onclick="mapPick('+i+')"><span class="num">'+String(i+1).padStart(2,'0')+'</span><div class="flex"><strong>Delhi → '+r.to+'</strong><small>'+r.state+(save.trips[i]?' • Saved ride':'')+'</small></div><small>'+(save.records[i]?'✓ ':'')+kmfmt(r.km)+' km</small></button>').join('');
 let r=routes[selected];$('detail').innerHTML='<b class="gold">'+r.to+' • '+kmfmt(r.km)+' km</b> &nbsp; '+(save.records[selected]?clock(save.records[selected])+' best':'')+'<small>Via '+r.via+' • At least '+minTime(r.km)+' min<br>'+r.exp+' / Market / '+r.end+'<br>Checkpoints • '+rewardPlan(r).map(c=>c.km).join(' / ')+' km • +'+rewardPlan(r)[0].value+' each</small>';
 $('mapGo').textContent=viewMap?net?'Back to group':selected===route.i?'Resume ride':'Switch route': 'Select route  →';
 if(viewMap)mapMarker()
}
function mapMarker(){
 const path=$('road'+route.i);if(!path||!$('rpos'))return;
 let length=path.getTotalLength();
 $('rpos').innerHTML=[...state,...Object.values(remote)].map(p=>{
 let point=path.getPointAtLength(length*clamp(p.d/route.len));
 return '<circle cx="'+point.x+'" cy="'+point.y+'" r="10" stroke="#fff8e9" stroke-width="3" fill="'+colors[p.i]+'"/>'
 }).join('')
}
function tripPanel(i){
 return '<div class="tripinfo" id="trip'+i+'"></div><div class="services" id="services'+i+'"></div><div class="travel" id="travel'+i+'"></div><div class="alerts" id="alerts'+i+'"></div><div id="pit'+i+'" class="pit" hidden></div>'
}
function meter(p,i){
 let hud=$('trip'+i),service=$('services'+i),menu=$('pit'+i),fuel=p.litres/p.tank,next=nearestStop(p),k=serviceNames[i],s=p.serv;
 let text='<span class="sunlabel">'+fmtTime(hour())+' '+phaseName(hour())+'</span><span class="gauge '+(fuel<.25?'warn':'')+'">FUEL '+p.litres.toFixed(1)+' L<span><i style="width:'+Math.round(fuel*100)+'%"></i></span></span><span class="gauge '+(p.energy<22?'warn':'')+'">FOOD '+Math.round(p.energy)+'%<span><i style="width:'+p.energy.toFixed(0)+'%"></i></span></span>';
 if(hud.innerHTML!==text&&frame%6===0||!hud.innerHTML)hud.innerHTML=text;
 let prompt='',msg='';
 if(!p.done&&!s&&runTime>=0){
 if(p.litres<.0001)prompt='<button onclick="stopAct('+i+')">Out of fuel • '+k+' Get help</button>';
 else if(next&&next.gap<155)prompt='<button onclick="stopAct('+i+')">'+k+' • '+(next.type?'Stop at dhaba':'Fuel stop')+' ↙</button>';
 else if(next&&nLocal===1){
 let d0=ahead(p.d,0),d1=ahead(p.d,1);
 prompt='<span>'+(d0<route.len-170?'Fuel '+kmfmt(km(d0-p.d))+' km':'')+(d1<route.len-170?'　Dhaba '+kmfmt(km(d1-p.d))+' km':'')+'</span>'
 }}
 if(service.dataset.last!==prompt){service.innerHTML=prompt;service.dataset.last=prompt}
 travelHUD(p,i);
 if(s?.type&&s.stage==='menu'){
 msg='<div class="eyebrow">Parked • '+kmfmt(km(p.d))+' km</div><h3>Desi Dhaba</h3><p>Energy '+Math.round(p.energy)+'%</p><button class="main" onclick="stopAct('+i+')">'+k+' • Get off &amp; walk in</button><button class="second" onclick="leavePit('+i+')">Ride on</button>'
 }else if(s&&(s.stage==='menu'||s.stage==='table')){
 let food=s.type===1;
 msg='<div class="eyebrow">'+(food?'Highway kitchen':'Raah fuels')+' • '+kmfmt(km(p.d))+' km</div><h3>'+(food?'Desi Dhaba':'Petrol pump')+'</h3><p>'+(food?'Energy '+Math.round(p.energy)+'% • Hot meal':p.litres.toFixed(1)+' / '+p.tank+' L • 4 credits/L')+'</p><button class="main" onclick="stopAct('+i+')">'+k+' • '+(food?'Dal, roti & rice • 24':'Fill tank • '+Math.ceil((p.tank-p.litres)*4))+'</button><button class="second" onclick="stopAct('+i+',true)">'+(nLocal===1?'R • ':'')+(food?'Chai & paratha • 10':'Add up to 5 L')+'</button><button class="second" onclick="leavePit('+i+')">'+(nLocal===1?'X • ':'')+'Ride on</button><small>Costs come out of trip rewards.</small>'
 }else if(s){
 msg='<div class="eyebrow">'+(s.stage==='rescue'?'Fuel delivery • 65 credits':s.type===1?'Desi Dhaba':'Raah Fuels')+'</div><h3>'+(s.stage==='rescue'?'Help in '+Math.ceil(9-s.t)+'s':s.stage==='walkIn'?'Walking in':s.stage==='walkOut'?'Back to bike':s.stage==='approach'?'Pulling in':s.stage==='leaving'?'Back on road':s.type===1?'Eating • '+Math.round(p.energy)+'%':'Refuelling • '+p.litres.toFixed(1)+' L')+'</h3><div class="bar"><div style="width:'+100*clamp(s.t/(s.stage==='leaving'?1.6:s.duration))+'%"></div></div>'
 }
 menu.hidden=!msg;menu.classList.toggle('dining',!!s?.type);if(menu.dataset.last!==msg){menu.innerHTML=msg;menu.dataset.last=msg}
 if(nLocal===1&&$('auto'))$('auto').classList.toggle('enabled',p.cruise)
}
function travelHUD(p,i){
 let el=$('travel'+i),alerts=$('alerts'+i),off=!!p.foot,txt='',alert='';
 if(!p.done&&!p.serv){
 if(p.d<24&&runTime<0)txt='<span class="gold">B-17 • NEW DELHI　/　DEPARTURE</span>';
 else if(urban(p.d)&&!off){
 let at=signalAhead(p.d),sig=at==null?null:lightAt(at);
 txt='<b class="limit '+(p.v>50/3.6?'speeding':'')+'">50</b><span>'+(sig?'<b class="s'+sig.lamp+'">● '+sig.label+'　'+sig.left+'s</b>':p.v>50/3.6?'SLOW DOWN':'CITY LIMIT')+'</span>'
 }else if(!snowPreview&&!off){
 let stop=rewardPlan(route)[p.stops];if(stop)txt='<span class="gold">CHECKPOINT</span><span>'+kmfmt(km(stop.d-p.d))+' km　+'+stop.value+'</span>'
 }
 if((p.v<=1||off)&&runTime>=0){
 let k=['G','P','H','9'][i];
 txt+='<button id="foot'+i+'" onclick="onFoot('+i+')">'+k+' • '+(off?'Back on bike':'Get off')+'</button>'
 }
 }
 if(runTime<p.noticeUntil)alert='<div class="fine">'+p.notice+'</div>';
 if(runTime<p.receiptUntil)alert+='<div class="paid">'+p.receipt+'</div>';
 for(let [node,html] of [[el,txt],[alerts,alert]])if(node.dataset.msg!==html){node.innerHTML=html;node.dataset.msg=html}
}
