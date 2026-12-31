const icons={next:'M4 12H20 M13 5 20 12 13 19',prev:'M20 12H4 M11 5 4 12 11 19',map:'M3 5 9 3 15 5 21 3V19L15 21 9 19 3 21Z M9 3V19 M15 5V21',users:'M16 20V18C16 12 3 12 3 18V20 M13 7A3.5 3.5 0 1 1 6 7 3.5 3.5 0 0 1 13 7 M16 4Q23 7 16 10 M19 14Q22 15 22 20',bike:'M9 16A4 4 0 1 1 1 16A4 4 0 1 1 9 16M23 16A4 4 0 1 1 15 16A4 4 0 1 1 23 16 M5 16 11 9 16 9 19 16 M6 7H10L12 15H5 M16 9 15 5H12',settings:'M3 6H9 M13 6H21M3 12H14 M18 12H21 M3 18H6 M10 18H21 M9 4V8H13V4Z M14 10V14H18V10Z M6 16V20H10V16Z',close:'M5 5L19 19 M19 5 5 19',pause:'M8 5 V19 M16 5V19',cam:'M3 7H7L9 4H15L17 7H21V20H3Z M16 13A4 4 0 1 1 8 13 4 4 0 1 1 16 13',play:'M7 4 20 12 7 20Z'};
const ic=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
document.querySelectorAll('i[data-i]').forEach(v=>v.outerHTML=ic(v.dataset.i));
const safe=s=>String(s).replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,15);
function balance(){$('cash').textContent=fmt(save.cash)}
let toastTimer;
function notify(s){$('pop').textContent=s;$('pop').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('pop').hidden=true,2350)}
function show(id){for(let v of ['home','ride','garage','map'])$(v).hidden=v!==id;closeDialog()}
function modal(content){$('dialog').hidden=false;$('dialog').innerHTML='<div class="sheet">'+content+'</div>'}
function closeDialog(){$('dialog').hidden=true;$('dialog').innerHTML=''}
function heading(t,fn='closeDialog()'){return '<div class="row spread"><h2>'+t+'</h2><button class="ghost" onclick="'+fn+'">'+ic('close')+'</button></div>'}
function home(){
 quitNetwork();mode='home';paused=false;viewMap=false;keys={};pointer={};bikeId=save.pick;
 route=routes[save.route];setWorld();show('home');writeHome()
}
function writeHome(){
 balance();$('make').textContent=list[bikeId].make;$('model').textContent=list[bikeId].name;
 $('location').textContent=route.state+'  /  '+route.land;
 $('routeno').textContent='Route '+String(route.i+1).padStart(2,'0')+' / 08  •  Open map';
 $('pair').textContent=route.from+' → '+route.to;
 $('description').textContent=route.from+' to '+route.to+'   •   '+(route.len/1000).toFixed(2)+' km';
 let n=route.to.split(' ');$('destination').innerHTML=n[0]+'<br><span class="gold">'+(n[1]||'Ride')+'</span>'
}
function pickRoute(n){save.route=(route.i+n+routes.length)%routes.length;persist();home()}
function options(){
 modal(heading('Ride settings')+'<div class="row spread"><b>Engine & effects</b><button class="btn '+(save.sound?'on':'')+'" onclick="save.sound=!save.sound;persist();options()">'+(save.sound?'Sound on':'Muted')+'</button></div><div class="row"><span class="flex">Graphics</span>'+['Low','Auto','High'].map(n=>'<button class="btn ghost '+(save.quality==n?'on':'')+'" onclick="quality(this.textContent)">'+n+'</button>').join('')+'</div><hr><h4>Controls</h4><p><kbd>W A S D</kbd> or <kbd>↑ ← ↓ →</kbd> ride, steer & brake<br><kbd>Shift</kbd> Boost &nbsp; <kbd>C</kbd> Camera &nbsp; <kbd>M</kbd> Map &nbsp; <kbd>Esc</kbd> Pause</p><p class="muted">Stay left. Steer into bends, dodge traffic and collect gold tokens. Complete a ride to bank your credits. A clean finish adds 250. Use the garage to buy and equip bikes.</p><small>Touch controls and standard gamepads supported. Routes, prices and performance are fictional game values.</small>')
}
function quality(s){save.quality=s;persist();dim();options()}
let filter='',brand='All makes';
function garage(){
 show('garage');mode='garage';bikeId=save.pick;activeDir=-.45;filter='';brand='All makes';
 $('garage').innerHTML='<div id="garPreview"><div class="row spread"><button class="navbutton" onclick="home()">'+ic('prev')+' Back</button><button class="navbutton" onclick="activeDir+=1.1">↻ Rotate</button></div><div id="spec"></div></div><div class="catalog"><div class="row spread"><h3>ADV Garage</h3><div class="tag money" id="bank"></div></div><div class="row"><input id="find" placeholder="Search bikes" maxlength="28" aria-label="Find a bike" oninput="filter=this.value;catalog()"><select aria-label="Brand" onchange="brand=this.value;catalog()">'+[brand,...new Set(list.map(b=>b.make).sort())].map(n=>'<option>'+n+'</option>').join('')+'</select></div><small id="matches"></small><div id="bikes" class="routeList"></div><button class="main" id="buy" onclick="buy()"></button></div>';
 catalog();preview(bikeId)
}
function catalog(){
 let all=list.filter(b=>(brand=='All makes'||brand===b.make)&&(b.make+' '+b.name).toLowerCase().includes(filter.toLowerCase()));
 $('matches').textContent=all.length+' models   /   '+save.owned.length+' owned';
 $('bikes').innerHTML=all.map(b=>'<button id="b'+b.id+'" onclick="preview('+b.id+')" class="'+(b.id==bikeId?'on':'')+'"><i class="paint" style="background:#'+b.paint.toString(16).padStart(6,'0')+'"></i><span class="flex"><small>'+b.make+'</small><strong>'+b.name+'</strong></span>'+(save.owned.includes(b.id)?'<small class="gold">'+(save.pick==b.id?'Equipped':'Owned')+'</small>':'<span class="money">'+fmt(b.price)+'</span>')+'</button>').join('')||'<p>No bike found. Try a different make.</p>';
}
function preview(id){
 $('b'+bikeId)?.classList.remove('on');$('b'+id)?.classList.add('on');bikeId=id;resetHero();
 let b=list[id];$('spec').innerHTML='<p class="eyebrow">'+b.make+'</p><h2>'+b.name+'</h2><div id="stats">'+[['Speed',b.top,260],['Steering',b.handling,100],['Trail grip',b.grip,100]].map(([n,v,m])=>'<div class="stat"><span>'+n+'</span><strong>'+v+'</strong><div class="bar"><div style="width:'+v/m*100+'%"></div></div></div>').join('')+'</div>';
 $('buy').textContent=save.owned.includes(id)?save.pick===id?'Ride this bike':'Equip bike':save.cash>=b.price?'Buy & equip  •  '+fmt(b.price):'Earn '+fmt(b.price-save.cash)+' more';
 $('buy').disabled=!save.owned.includes(id)&&save.cash<b.price;$('bank').textContent=fmt(save.cash)
}
function buy(){
 let b=list[bikeId];if(save.owned.includes(bikeId)){save.pick=bikeId;persist();home();return}
 if(save.cash<b.price)return;
 modal(heading('Buy bike?')+'<h3>'+b.make+' '+b.name+'</h3><div class="row spread"><span class="money">'+fmt(b.price)+'</span><small>Balance after purchase '+fmt(save.cash-b.price)+'</small></div><p class="muted">Only in-game credits are used.</p><button class="main" onclick="confirmBike('+b.id+')">Confirm & equip</button>')
}
function confirmBike(id){let b=list[id];if(save.cash<b.price||save.owned.includes(id))return;save.cash-=b.price;save.owned.push(id);save.pick=id;persist();closeDialog();catalog();preview(id);balance();notify(b.name+' equipped')}
const tracks=[
['M349 74 Q386 39 401 83 T471 66',349,74,471,66,12,-23,9,5],
['M163 488 Q127 509 171 531 T215 566',163,488,215,566,-71,-8,-102,16],
['M273 283 C324 302 303 245 354 253 S369 215 404 209',273,283,404,209,-18,28,16,6],
['M330 163 Q296 125 356 135 T444 127',330,163,444,127,-81,0,12,5],
['M233 628 Q275 593 296 633 T369 594',233,628,369,594,-65,19,14,5],
['M172 297 C127 275 149 232 103 245 S72 215 53 224',172,297,53,224,-79,28,-27,-23],
['M247 98 Q270 39 216 64 T143 51',247,98,143,51,-70,19,-92,5],
['M480 262 Q481 209 536 233 T614 193',480,262,614,193,-19,30,14,6]
];let selected=0,oldPause=false;
function openMap(){
 if(mode=='ride'&&viewMap){closeMap();return}
 selected=route.i;viewMap=mode=='ride';oldPause=paused;
 if(viewMap&&!net)paused=true;keys={};pointer={};
 $('map').hidden=false;
 $('map').innerHTML='<div id="atlas"><div class="mapHead row spread"><div><div class="eyebrow">Raah / Expedition atlas</div><h2>Ride India</h2><p class="muted">Choose a road on the map to explore its stops.</p></div><button class="navbutton" onclick="closeMap()">'+ic('close')+'</button></div><svg class="world" id="svgMap" viewBox="0 0 735 704"></svg><div class="row spread"><small>Illustrated route map • Not to scale</small><b class="gold">'+Object.keys(save.records).length+' / 8 explored</b></div></div><div class="routePanel"><div class="row spread"><div class="eyebrow">'+(viewMap?'Current ride':'Choose destination')+'</div><span class="tag">8 routes</span></div><div id="trails" class="routeList"></div><div id="detail"></div><button class="main" id="mapGo" onclick="mapGo()"></button></div>';
 drawMap();$('r'+selected)?.scrollIntoView({block:'nearest'})
}
function drawMap(){
 let lines='';
 for(let j=0;j<16;j++){let x=j*14;lines+='<path d="M'+(77-x)+' '+(58+x)+' Q380 '+(-68+x)+' 643 '+(55+x)+' T805 '+(303+x)+' Q 515 '+(310+x)+' 394 '+(584+x)+' T153 '+(578+x)+' Q119 '+(406+x)+' 22 '+(368+x)+' T'+(77-x)+' '+(58+x)+'" fill="none" stroke="#478685" opacity=".17"/>'}
 $('svgMap').innerHTML='<defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" fill="none" stroke="#c3f4da" opacity=".077"/></pattern></defs><rect width="100%" height="100%" rx="25" fill="#142e37"/><path fill="#214549" d="M46 202 204 10 398 5 471 85 691 173 603 278 479 327 397 440 354 625 266 690 126 491 136 375 29 273Z"/>'+lines+'<rect width="100%" height="100%" fill="url(#grid)"/><g fill="none" stroke="#87a999" stroke-dasharray="5 7" stroke-width="2" opacity=".57"><path d="M247 98 Q302 87 349 74 L330 163 Q366 202 404 209 L480 262 M444 127 Q516 124 614 193 M273 283 Q220 266 172 297 Q113 401 163 488 M215 566 Q258 601 233 628 M273 283 Q350 441 163 488 M480 262 Q341 434 369 594 M143 51 L53 224"/></g><text x="570" y="407" style="font:italic 17px Georgia;fill:#68989e;stroke:none">Bay of Bengal</text><text x="14" y="444" style="font:italic 17px Georgia;fill:#68989e;stroke:none">Arabian Sea</text><path d="M661 75 671 35 683 75 671 62Z" fill="#fac669"/><text x="665" y="25">N</text>'+tracks.map(([line,x,y,u,v,ax,ay,bx,by],i)=>{
 let r=routes[i],color=i==selected?'#ffb12b':save.records[i]?'#96dfa3':'#90b9c4';
 return '<g class="road '+(i==selected?'on':'')+'" tabindex="0" onclick="mapPick('+i+')" onkeydown="if(event.key===&quot;Enter&quot;)mapPick('+i+')"><path d="'+line+'" stroke="transparent" stroke-width="38" fill="none"/><path d="'+line+'" fill="none" stroke="#0b222b" stroke-width="13"/><path id="road'+i+'" d="'+line+'" fill="none" stroke="'+color+'" stroke-width="7"/><path class="line" d="'+line+'" fill="none" stroke="#12242d" stroke-dasharray="6 5" stroke-width="1.8"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="#12242d" stroke="'+color+'" stroke-width="3"/><circle cx="'+u+'" cy="'+v+'" r="11" fill="'+color+'"/><circle cx="'+u+'" cy="'+v+'" r="4" fill="#14303b"/><text x="'+(x+ax)+'" y="'+(y+ay)+'">'+r.from+'</text><text x="'+(u+bx)+'" y="'+(v+by)+'" style="font-size:18px">'+r.to+'</text></g>'
 }).join('')+'<g id="rpos"></g>';
 $('trails').innerHTML=routes.map((r,i)=>'<button class="'+(selected==i?'on':'')+'" id="r'+i+'" onclick="mapPick('+i+')"><span class="num">0'+(i+1)+'</span><div class="flex"><strong>'+r.from+' → '+r.to+'</strong><small>'+r.state+' • '+r.land+'</small></div><small>'+(save.records[i]?'✓ ':'')+(r.len/1000).toFixed(2)+' km</small></button>').join('');
 let r=routes[selected];$('detail').innerHTML='<b class="gold">'+r.from+' → '+r.to+'</b> &nbsp; '+(save.records[selected]?clock(save.records[selected])+' best':'')+'<small>'+[r.from+' City',r.market+' Market','Highway',r.hill,'Gravel trail',r.end].join(' → ')+'</small>';
 $('mapGo').textContent=viewMap?net?'Back to group':selected===route.i?'Resume ride':'Switch route': 'Select route  →';
 if(viewMap)mapMarker()
}
function mapMarker(){
 let path=$('road'+route.i);if(!path)return;
 $('rpos').innerHTML=state.map((p,i)=>{let q=path.getPointAtLength(path.getTotalLength()*clamp(p.d/route.len));return '<circle cx="'+q.x+'" cy="'+q.y+'" r="8" stroke="white" stroke-width="3" fill="'+colors[i]+'"/>'}).join('')
}
function mapPick(i){let v=$('trails').scrollTop;selected=i;drawMap();$('trails').scrollTop=v;$('r'+i).scrollIntoView({block:'nearest'})}
function closeMap(){$('map').hidden=true;if(viewMap)paused=oldPause;viewMap=false}
function mapGo(){if(viewMap){if(selected==route.i||net)return closeMap();closeMap();paused=true;modal(heading('Switch route?','resume()')+'<p>This ride will end without banking its credits.</p><button class="main" onclick="save.route=selected;persist();home()">Open '+routes[selected].to+'</button>');return}save.route=selected;persist();home()}
