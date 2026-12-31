module.exports=(src,{swap,between})=>{
 const put=(a,b)=>src=swap(src,a,b);
 put("if(start<2025||d>=start+333", "if(Trail.active(start)||Trail.active(start+332))return null;if(start<2025||d>=start+333");
 put('if(!urban(j-40)','if(Trail.active(j)||!urban(j-40)');
 put('if(q.dir<0){q.m.rotation.y+=PI;', 'Trail.rotary(q.m,at,q.x,q.dir<0);if(q.dir<0){q.m.rotation.y+=PI;');
 put('let modeSky=save.weather||\'Dynamic\'', 'let modeSky=Trail.climate(p)');
 put('Trail.marker(p,racing);','Trail.marker(p,racing);Trail.pulse(d,p,racing);');
 put('let v=p.v,acc=go?(10+data.handling*.049)','let v=p.v,acc=go?Trail.adjust(p,0)*(10+data.handling*.049)');
 put('if(brake)acc=-25*traction;', 'if(brake)acc=-25*traction*Trail.adjust(p,3);');
 put('grip=gripOf(p.bike,p.kit)/100;', 'grip=gripOf(p.bike,p.kit)/100*Trail.adjust(p,1);');
 put('bump=(p.zone===4?.018:.0046)*speed;', 'bump=(p.zone===4||p.path?.018:.0046)*speed*Trail.adjust(p,2);');
 put('if(p.cruise&&urban(p.d)){','if(p.cruise&&urban(p.d)&&!Trail.active(p.d)){');
 put('function hour(){return ((snowPreview?17.47:',"function hour(){return ((Trail.job()?.id===9?21:Trail.job()?.id===3?17.45:snowPreview?17.47:");
 put("if(next&&next.gap<155)", "if(next&&next.gap<155&&!(next.center===486&&p.d<460))");
 put("+'Ride on</button><small>Costs", "+'Ride on</button>'+Trail.stationService(p,i)+'<small>Costs");
 put('save.cash+=p.won;save.records','Trail.stamp();save.cash+=p.won;save.records');
 put("function balance(){$('cash').textContent=fmt(save.cash)}","function balance(){$('cash').textContent='₹'+fmt(save.cash)}");
 put('let stop=rewardPlan(route)[p.stops];if(stop)txt=',"let stop=rewardPlan(route)[p.stops];if(Trail.job())txt='<span>HEALTH '+Math.floor(100-Trail.stats(p.bike).wear)+'%</span>';else if(stop)txt=");
 put('p.v,foot:dismountState(p),time:p.time,done:p.done','p.v,foot:dismountState(p),time:p.time,done:p.done,...Trail.roomData(p)');
 put('n.players=res.players;', 'n.players=res.players;Trail.rememberCrew(n);');
 put("if($('members'))$('members').innerHTML=ht;", "if($('members'))$('members').innerHTML=ht+'<small>Team rescue • Stop together at 4.8 km for 2s. Cross 5.5 km for ₹890 and 240 XP each. Finish the tour together for ₹2,300.</small>';");
 put("Math.floor(100*q.d/route.len)+'%'", "Math.floor(100*q.d/route.len)+'% · '+(q.tokens||0)+' assists'");
 put('if(-z>450&&!alpine(-z)','if(!o.custom&&-z>450&&!alpine(-z)');
 put("if(!racing)for(let m of people)if(m)m.visible=false;","if(!racing||Trail.active(d))for(let m of people)if(m)m.visible=false;");
 put("if(!p.path&&p.v>.13&&Math.abs(t-p.d)","if(!p.path&&!Trail.opposite(p.d,a.dir)&&p.v>.13&&Math.abs(t-p.d)");
 return src
}
