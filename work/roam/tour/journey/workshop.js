// The fitted bitmask is part of a bike instance. A remote player may have
// selected the same model but installed different parts.
function installKit(code,d,target,a,lod,paint){
 let fit=code&15;if(!fit)return;
 let b=new Batch(),leds=new Batch(),brushed=0xbac5d1,black=0x1d2530;
 function bolt(group,parent,material=solid,name='Part'){
 if(!group.v.length)return;let mesh=group.mesh(material);mesh.castShadow=material===solid;mesh.receiveShadow=true;mesh.name='Workshop / '+name;parent.add(mesh)
 }
 for(let side of [-1,1]){
 if(fit&1){
 let x=side*.318,y=a.lensY*.001-.156,z=a.lampZ*.001+.113;
 b.bar([side*.084,y+.065,z+.145],[x,y,z+.043],.031,black);
 b.cyl(x,y,z,.148,.128,.148,black,PI/2);
 b.cyl(x,y,z-.058,.15,.027,.15,brushed,PI/2);
 leds.cyl(x,y,z-.074,.114,.012,.114,0xffe087,PI/2);
 for(let j=-1;j<=1;j++)b.box(x,y+.032*j,z-.083,.121-.017*Math.abs(j),.006,.009,black);
 let halo=lampSprite(target.chassis,x,y,z-.097,.28,0xffd772);halo.material.opacity=.49
 }
 if(fit&8){
 let x=side*(d.motor.startsWith('box')?.413:.314);
 let pipe=[[side*.16,.395,-.11],[x,.395,-.208],[1.035*x,.464,-.364],[x,.722,-.509],[x*.86,.83,-.417],[.91*x,.761,-.124],[x,.522,-.121],[side*.16,.395,-.11]];
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(pipe.map(p=>V(...p))),lod===2?14:32,.022,lod===2?5:10,false);
 let m=new T.Mesh(g,guardFinish);m.name='Workshop / Engine protection';m.castShadow=true;target.chassis.add(m);
 b.bar(pipe[2],pipe[5],.028,brushed);b.bar(pipe[3],[x*.24,.7,-.443],.031,black);
 b.bar(pipe[2],pipe[3],.011,paint);
 for(let p of [pipe[2],pipe[5]])b.ball(...p,.062,.062,.062,black)
 }
 }
 if(fit&2){
 let z=.684+a.tipZ*.001,y=1.095+a.rearLift*.001;
 if(d.bags===3)y+=.316;
 b.box(0,y-.17,z,.625,.047,.366,black);
 for(let s of [-1,1]){
 b.bar([s*.113,y-.33,z-.13],[s*.276,y-.182,z-.1],.026,brushed);
 b.bar([s*.122,y-.32,z+.073],[s*.278,y-.179,z+.117],.026,brushed);
 }
 b.cyl(0,y,z,.355,.703,.355,0xd48935,0,0,PI/2);
 for(let s of [-1,1]){
 b.cyl(s*.354,y,z,.33,.034,.33,black,0,0,PI/2);
 b.cyl(s*.37,y,z,.255,.019,.255,0x81522e,0,0,PI/2);
 b.cyl(s*.201,y,z,.375,.052,.375,black,0,0,PI/2);
 b.box(s*.201,y,z+.186,.062,.079,.018,brushed);
 b.box(s*.201,y,z+.198,.046,.049,.016,black)
 }
 b.box(0,y,z+.179,.19,.076,.02,0x23282e);
 b.box(0,y,z+.194,.146,.022,.012,0xffd694);
 }
 if(fit&4){
 for(let fw of [true,false]){
 let tyre=new Batch(),radius=(fw?d.F:d.B)*.001,z=(fw?d.front:d.rear)*.001,n=lod===2?30:52;
 for(let j=0;j<n;j++){
 let t=j*2*PI/n,phi=t+.019;
 let w=fw?.041:d.rubber*.00039;
 for(let s of [-1,1]){
 let r=radius-.009,ang=s>0?t:phi;
 tyre.box(s*w*.77,radius+r*sin(ang),z+r*cos(ang),w*1.43,.027,.034,0x23262a,-ang,.17*s)
 }}
 bolt(tyre,target[fw?'frontSpin':'rearSpin'],treadFinish,'Tread')
 }}
 bolt(b,target.chassis,solid,'Touring hardware');bolt(leds,target.chassis,flat,'Fog lamps')
}
const guardFinish=new T.MeshStandardMaterial({color:0x87909b,roughness:.32,metalness:.79,envMap:motoDepot.env});
const treadFinish=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
function openWorkshop(){
 if(!save.owned.includes(bikeId)){notify('Buy this bike first');return}
 draft={id:bikeId,...loadout(bikeId)};activeDir=.38-performance.now()*.00026;
 let w=document.createElement('div');w.id='workshop';w.className='catalog';
 $('garage').querySelector('.catalog').hidden=true;$('garage').append(w);
 $('garage').classList.add('tuning');refreshShop()
}
function modPrice(){return equipment.reduce((n,[bit,,,cost])=>n+((draft.fit&bit)&&!(draft.owned&bit)?cost:0),0)}
function refreshShop(){
 let cost=modPrice(),t=draft,b=list[t.id];
 let text='<div class="row spread"><div><div class="eyebrow">Bike workshop</div><h3>'+b.name+'</h3></div><button class="navbutton" onclick="closeWorkshop()" aria-label="Close workshop">'+ic('close')+'</button></div>';
 text+='<div class="shopBody"><div class="row spread"><small>PAINT　/　'+paints[t.paint][0]+'</small><span class="money">'+fmt(save.cash)+'</span></div><div class="samples">';
 for(let [i,[name,paint]] of paints.entries()){
 text+='<button class="'+(i===t.paint?'picked':'')+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(i===t.paint)+'" style="--sw:#'+(paint??b.paint).toString(16).padStart(6,'0')+'" onclick="changeKit('+i+',0)"></button>'
 }
 text+='</div>';
 for(let [bit,label,desc,price] of equipment){
 let checked=!!(t.fit&bit),owned=!!(t.owned&bit);
 text+='<button class="fitRow '+(checked?'fitted':'')+'" id="fit'+bit+'" aria-pressed="'+checked+'" onclick="changeKit(-1,'+bit+')"><span class="tick">'+(checked?'✓':'+')+'</span><div><b>'+label+'</b><small>'+desc+'</small></div><span class="'+(owned?'':'money')+'">'+(owned?checked?'On':'Owned':price)+'</span></button>'
 }
 text+='<div class="modSpecs"><span>Fuel <b>'+(capacity(b)+((t.fit&2)?3:0))+' L</b></span><span>Grip <b>'+gripOf(t.id,t.fit)+'</b></span><button onclick="changeKit(0,-1)">Stock</button></div></div>';
 text+='<button id="saveParts" class="main" onclick="saveWorkshop()" '+(cost>save.cash?'disabled':'')+'>'+(cost>save.cash?'Need '+(cost-save.cash)+' more':cost?'Buy & fit • '+cost:'Save changes')+'</button>';
 $('workshop').innerHTML=text;
 let stat=$('stats')?.lastElementChild;
 if(stat){stat.querySelector('strong').textContent=gripOf(t.id,t.fit);stat.querySelector('.bar div').style.width=gripOf(t.id,t.fit)+'%'}
}
function changeKit(p,n){
 if(!draft)return;
 let old=$('workshop').querySelector('.shopBody').scrollTop;
 if(p>=0)draft.paint=p;
 if(n>0)draft.fit^=n;else if(n<0)draft.fit=0;
 if(n===4||n===1||n===8)activeDir=.46-performance.now()*.00026;
 if(n===2)activeDir=-.86-performance.now()*.00026;
 resetHero();refreshShop();$('workshop').querySelector('.shopBody').scrollTop=old
}
function closeWorkshop(){
 if(!draft)return;
 draft=null;$('workshop')?.remove();$('garage').classList.remove('tuning');
 $('garage').querySelector('.catalog').hidden=false;catalog();preview(bikeId)
}
function saveWorkshop(){
 if(!draft||draft.id!==bikeId||!save.owned.includes(bikeId))return;
 let cost=modPrice();if(cost>save.cash)return;
 let {id,paint,fit,owned}=draft;
 save.cash-=cost;save.builds[id]={paint,fit,owned:owned|fit};persist();balance();closeWorkshop();notify('Changes saved • '+list[id].name)
}
