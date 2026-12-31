module.exports=({read,swap,between,patch,world,engine,ui,play,network,server,page})=>{
 world=patch(world,[
 ['let water=wet&&s==1;', 'let water=wet&&s==1; if(viaBridge(d)!==null||d<45||atJunction(d))continue;'],
 ['if(d==24||','if(d>=50&&viaBridge(d)===null&&('],
 ['d%855===0&&pitDist(d)>50)){','d%855===0&&pitDist(d)>50))){'],
 ['if(!trail){\n if(st==2||d%9===0)','if(!trail&&d>44&&!atJunction(d)){\n if(st==2||d%9===0)'],
 ['if(wet&&!alpine(d)){','if(wet&&!alpine(d)&&viaBridge(d)===null){']
 ]);
 engine=between(engine,' homeD=route.i==0?', ' hero=bike(bikeId,false);',' homeD=0;\n');
 engine=patch(engine,[
 ['let turn=gar?activeDir+now*.26:(coast()?2.53:.61)+.08*sin(now*.242);','let turn=gar?activeDir+now*.26:1.015+.07*sin(now*.24);'],
 ['if([0,2,5,7].includes(theme())||route.i===10)monument(b,road(homeD+37)-19,height(homeD+37)-2,-homeD-37,theme());',''],
 ['cam.aspect=vw/vh;', 'cam.near=gar?Math.max(.07,cam.position.distanceTo(a)-1.87):.07;if(racing)journeyCamera(p,a,vw,vh,now);cam.aspect=vw/vh;'],
 ['animateBike(m,r,now)','animateBike(m,r,now);poseRider(m,r,now)'],
 ['v:o.done?0:(o.v??21)},now)','v:o.done?0:(o.v??21)},now);poseRider(o.m,{...o,d:o.sd,x:o.sx},now)'],
 ['positionActors(p,now);','positionActors(p,now);if(p.kit&1)bikeLamp.intensity+=lighting.night.value*13;'],
 ['winterDraw(d,p,racing,now,x,y,vw,vh)','animateSites(d);winterDraw(d,p,racing,now,x,y,vw,vh)'],
 ['if(racing&&firstPerson&&nLocal===1&&!p.serv)','if(racing&&firstPerson&&nLocal===1&&!p.serv&&!p.foot&&runTime>=0)']
 ]);
 ui=patch(ui,[
 ['function home(){','function home(){draft=null;'],
 ['function garage(){','function garage(){draft=null;'],
 ['<small id="matches"></small>','<div class="row spread"><small id="matches"></small><button id="modify" onclick="openWorkshop()">Modify bike</button></div>'],
 ["$('bank').textContent=fmt(save.cash)","$('bank').textContent=fmt(save.cash);$('modify').disabled=!save.owned.includes(id);$('modify').title=$('modify').disabled?'Buy this bike first':'Paint and parts'"],
 ["b.paint.toString(16)","paintOf(b.id,kitCode(b.id)).toString(16)"],
 ["['Trail grip',b.grip,100]","['Trail grip',gripOf(id,kitCode(id)),100]"],
 ['F toggles cruise control. Use E at a stop, then E to fill up or eat. R buys 5 L or chai. X leaves the stop. Riding uses fuel and energy. Each day lasts 20 min. Solo progress saves every 8 s.', 'F toggles cruise. Brake and press G to get off or get back on. E pulls in at a stop. Walk into the dhaba, then order with E or R. X leaves. Follow the 50 km/h signs and stop on red. Rewards go to the garage at marked checkpoints.']
 ]);
 play=patch(play,[
 ["$('co'+i).textContent=fmt(p.score+p.bonus)","$('co'+i).textContent=fmt(p.score+p.bonus+p.paid)"],
 ['runTime<5&&p.d<49&&!firstPerson','runTime<5&&p.d<10&&!firstPerson&&!p.foot'],
 ["$('zn'+i).textContent=zone(p.zone,p)","$('zn'+i).textContent=p.foot?'On foot':p.d<35?'Home • Delhi':viaBridge(p.d)!==null?'River crossing':zone(p.zone,p)"],
 ["$('big'+i).textContent=runTime<0?","$('big'+i).textContent=p.d===0&&runTime<0?'':runTime<0?"],
 ["if(mode=='garage')home();return","if(draft){closeWorkshop();return}if(mode=='garage')home();return"],
 ["if(nLocal==1)firstPerson=!firstPerson","if(nLocal==1&&!state[0].foot&&!state[0].serv&&runTime>=0)firstPerson=!firstPerson"],
 ['for(let type of [0,1]){let center=ahead(p.d,type);','let atLight=signalAhead(p.d);if(atLight!==null)dot({d:atLight,x:0},["#ff5342","#ffac34","#44ffa1"][lightAt(atLight).lamp],7);if(!snowPreview)for(let g of rewardPlan(route))dot({d:g.d,x:0},"#ffd16a",9);for(let type of [0,1]){let center=ahead(p.d,type);'],
 ["$('cockpit').hidden=!firstPerson||!!state[0].serv;","$('cockpit').hidden=!firstPerson||!!state[0].serv||!!state[0].foot||runTime<0;"],
 ]);
 network=patch(network,[
 ['bike:save.pick,route:route.i','bike:save.pick,kit:kitCode(save.pick),route:route.i'],
 ['bike(q.bike,true,q.seat)','bike(q.bike,true,q.seat,q.kit||0)'],
 ['v:p.v,time:p.time','v:p.v,foot:dismountState(p),time:p.time']
 ]);
 server=patch(server,[
 ['bike:Math.floor(num(o.bike,0,55))','kit:Math.floor(num(o.kit,0,127)),bike:Math.floor(num(o.bike,0,55))'],
 ['p.done=!!o.done','p.foot=o.foot?{x:num(o.foot.x,-125,125),z:num(o.foot.z,-330000,25),h:num(o.foot.h,-40,60),yaw:num(o.foot.yaw,-7,7),eating:!!o.foot.eating,moving:!!o.foot.moving}:null;p.done=!!o.done']
 ]);
 page=swap(page,'</style>',read('journey/ride.css')+'</style>');
 return {world,engine,ui,play,network,server,page}
}
