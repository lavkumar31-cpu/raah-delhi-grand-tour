const unit={box:new T.BoxGeometry(),round:new T.SphereGeometry(.5,12,8),wheel:new T.TorusGeometry(.313,.089,8,26),ring:new T.TorusGeometry(.26,.025,5,24),cyl:new T.CylinderGeometry(.5,.5,1,10),pole:new T.CylinderGeometry(.5,.5,1,5),cone:new T.ConeGeometry(.5,1,7),stone:new T.DodecahedronGeometry(.5,0)};
for(let k in unit)if(unit[k].index)unit[k]=unit[k].toNonIndexed();
const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide,flatShading:true}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const colCache=new Map();
function color(c){if(!colCache.has(c))colCache.set(c,new T.Color(c));return colCache.get(c)}
class Batch{
 constructor(){this.v=[];this.c=[]}
 tri(a,b,c,col){let k=color(col);this.v.push(...a,...b,...c);for(let i=0;i<3;i++)this.c.push(k.r,k.g,k.b)}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 geo(k,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,q){
 let g=unit[k].attributes.position.array,co=color(c),matrix=new T.Matrix4().compose(V(x,y,z),q||new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(w,h,d)),m=matrix.elements,v=this.v;
 for(let i=0;i<g.length;i+=3){let a=g[i],b=g[i+1],l=g[i+2];v.push(m[0]*a+m[4]*b+m[8]*l+x,m[1]*a+m[5]*b+m[9]*l+y,m[2]*a+m[6]*b+m[10]*l+z);this.c.push(co.r,co.g,co.b)}
 }
 box(...a){this.geo('box',...a)} cyl(...a){this.geo('cyl',...a)} ball(...a){this.geo('round',...a)}
 bar(a,b,r,c){let u=V(...a),v=V(...b),p=u.clone().lerp(v,.5),n=v.sub(u);this.geo('pole',p.x,p.y,p.z,r,n.length(),r,c,0,0,0,new T.Quaternion().setFromUnitVectors(V(0,1,0),n.normalize()))}
 mesh(mat=solid){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));if(mat!==flat)g.computeVertexNormals();return new T.Mesh(g,mat)}
}
function blob(w,d){
 let a=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat);a.rotation.x=-PI/2;a.position.y=.046;return a
}
function canvasTex(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const shadowMat=new T.MeshBasicMaterial({map:canvasTex(128,128,c=>{let g=c.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'#000b');g.addColorStop(.65,'#0006');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false});
const dark=0x192334,metal=0x9ba6ac,rubber=0x141a24,cream=0xf9edd0,amber=0xffc74b;
function bike(id,rider=true,player=0){
 let b=new Batch(),a=new T.Group(),m=list[id],c=m.paint,heavy=m.price>3600,gs=m.make=='BMW',kt=m.make=='KTM',retro=m.make=='Royal Enfield'||m.make=='Yezdi',trim=kt?0xff5500:gs?0x1261bb:heavy?0xe8b44e:0xb5c4cf;
 let wgrp=[];
 for(let i of [-1,1]){
 let w=new Batch(),z=.79*i;
 w.geo('wheel',0,0,0,1,1,i==1?1.32:1,rubber,0,PI/2);w.geo('ring',0,0,0,1,1,1,trim,0,PI/2);
 for(let k=0;k<12;k++){let ang=k*PI/6;w.bar([0,0,0],[0,.264*sin(ang),.264*cos(ang)],.018,metal)}
 for(let k=0;k<24;k++){let ang=k*PI/12;w.box(0,.393*sin(ang),.393*cos(ang),i==1?.17:.13,.032,.064,0x292e34,-ang)}
 w.cyl(0,0,0,.15,.24,.15,metal,0,0,PI/2);w.cyl(.074,0,0,.32,.026,.32,0x6b767d,0,0,PI/2);
 let g=w.mesh();g.position.set(0,.414,z);wgrp.push(g);a.add(g);
 }
 b.box(0,.64,.03,.43,.46,.63,dark);b.ball(0,.65,.04,.55,.43,.58,0x4b5662);b.box(0,.425,.03,.4,.08,.58,metal);
 b.box(0,.986,.323,.41,.16,.82,0x25212a,-.09);
 b.box(0,1.033,.77,.48,.18,.46,c,.12);
 b.ball(0,1.075,-.244,heavy?.68:.58,.54,.83,c);
 b.box(0,1.29,-.21,.21,.04,.23,dark);
 b.box(0,1.205,-.713,.43,.46,.31,c,-.17);
 b.box(0,1.065,-.923,gs?.45:.32,.093,retro?.28:.43,c,.12);
 b.box(0,.84,-.8,.236,.09,.49,c);
 if(retro)b.cyl(0,1.246,-.892,.3,.13,.3,0xfffadd,PI/2);
 else b.box(0,1.266,-.876,kt?.21:.38,kt?.32:.15,.07,0xfff8bf,-.12);
 b.box(0,1.58,-.77,heavy?.48:.38,heavy?.47:.35,.047,0x537991,-.37);
 b.box(0,1.38,-.53,.93,.06,.07,dark);
 b.box(0,1.45,-.56,.32,.21,.062,dark,-.44);b.box(0,1.46,-.511,.25,.14,.025,0x2fbad0,-.44);
 for(let s of [-1,1]){
 b.bar([s*.135,.415,-.79],[s*.144,1.323,-.535],.069,0xc48c35);
 b.bar([s*.127,.41,.79],[s*.195,.61,-.07],.086,metal);
 b.bar([s*.212,.63,-.39],[s*.213,1.03,.38],.053,trim);
 b.bar([s*.21,1.02,-.38],[s*.21,.57,.24],.057,trim);
 b.box(s*.25,1.058,-.375,.112,.255,.53,c,.27,s*.15);
 b.box(s*.307,1.09,-.39,.026,.062,.39,cream,.28,s*.16);
 b.cyl(s*.266,.66,.025,.267,gs?.23:.088,.28,0x73808d,0,0,PI/2);
 b.bar([s*.3,.505,-.265],[s*.3,.88,-.48],.045,metal);
 b.box(s*.424,1.406,-.60,.233,.112,.116,c,.1);
 b.bar([s*.31,1.39,-.55],[s*.51,1.614,-.553],.026,dark);
 b.ball(s*.535,1.638,-.55,.192,.133,.078,dark);b.ball(s*.535,1.638,-.528,.159,.101,.065,0x9fd5e0);
 b.box(s*.32,.54,.133,.257,.045,.092,metal);
 b.box(s*.244,.93,.945,.104,.069,.08,0xff8e23);
 if(heavy||retro||gs||id%3==1){
 let pc=heavy?0x9ca7ae:0x394453;
 b.box(s*.407,.927,.714,.318,.41,.59,pc);b.box(s*.407,1.139,.714,.338,.076,.61,dark);
 b.box(s*.407,.778,.714,.35,.058,.61,dark);
 b.box(s*.407,.97,1.013,.187,.049,.03,cream);
 for(let j of [-1,1])b.box(s*.407+j*.112,.955,1.018,.037,.355,.028,dark)
 }}
 b.cyl(.233,.69,.672,.153,.678,.16,metal,1.32);b.cyl(.233,.791,.995,.112,.078,.112,dark,1.32);
 b.box(0,.878,.97,.302,.101,.13,0xfc1c13);
 b.box(0,.73,.998,.252,.142,.031,cream,-.2);b.box(0,.726,1.018,.184,.044,.01,dark);
 b.box(0,1.17,.80,.48,.044,.39,metal);
 if(heavy||id==0||id%4===3){
 b.cyl(0,1.33,.814,.297,.657,.3,id==0?0xe5921b:c,0,0,PI/2);
 for(let s of [-1,1])b.cyl(.192*s,1.33,.814,.311,.066,.314,dark,0,0,PI/2)}
 if(rider){
 const jacket=0x273445,acc=player?colors[player]:c;
 b.ball(0,1.14,.176,.545,.356,.466,dark);
 b.ball(0,1.45,.106,.66,.755,.471,jacket,.24);
 b.box(0,1.617,.044,.658,.225,.358,jacket,.28);
 b.ball(0,1.51,.285,.476,.608,.307,0x131d29,.24);
 b.box(0,1.529,.412,.328,.326,.07,0x374757,.24);
 b.box(0,1.59,.458,.311,.062,.025,acc,.24);
 for(let s of [-1,1]){
 b.bar([s*.18,1.15,.18],[s*.31,.93,-.24],.215,dark);
 b.bar([s*.31,.93,-.24],[s*.299,.588,.127],.177,0x263446);
 b.box(s*.31,.595,.064,.189,.141,.335,rubber,.02);
 b.ball(s*.309,.934,-.233,.18,.202,.17,0x404d5e);
 b.ball(s*.32,1.65,.043,.225,.241,.268,acc);
 b.bar([s*.32,1.65,.061],[s*.417,1.381,-.096],.18,jacket);
 b.bar([s*.417,1.382,-.1],[s*.39,1.39,-.459],.158,jacket);
 b.ball(s*.4,1.398,-.453,.166,.169,.205,rubber);
 b.bar([s*.4,1.397,-.288],[s*.4,1.397,-.342],.172,acc)}
 b.cyl(0,1.81,-.005,.254,.245,.254,dark);
 b.ball(0,2.022,-.051,.514,.534,.54,acc);b.ball(0,2.025,-.166,.53,.312,.428,0x0f2136);
 b.box(0,2.142,-.224,.518,.064,.407,dark,-.1);
 b.box(0,2.037,.192,.226,.066,.052,cream,.16);b.box(0,1.92,.176,.296,.063,.061,dark,.09);
 b.box(0,2.278,-.054,.106,.033,.247,0x343a42)
 }
 a.add(b.mesh(),blob(1.58,3.32));a.userData.wheels=wgrp;return a
}
function vehicle(type,i){
 let b=new Batch(),a=new T.Group(),bus=type===1,tuk=type===2,c=[0xfbf3cf,0xe45537,0xd9e1dd,0x4482b2,0xe09e41][i%5],w=bus?2.32:tuk?1.48:1.87,d=bus?6.95:tuk?2.46:3.81;
 if(tuk)c=0x258560;if(bus)c=0xcd4124;
 b.box(0,.684,0,w,.83,d,c);b.box(0,1.258,0,w*.94,bus?1.02:tuk?.94:.646,d*(bus?.985:tuk?.84:.647),0x29435b);
 b.box(0,bus?1.871:tuk?1.866:1.603,0,w*.985,bus?.28:tuk?.35:.13,d*(bus?1:tuk?.94:.68),tuk?0xffbe17:c);
 for(let s of [-1,1]){
 for(let j of [-1,1]){
 b.cyl(s*w*.475,.352,j*d*.338,.698,.207,.698,rubber,0,0,PI/2);
 b.cyl(s*w*.52,.352,j*d*.338,.386,.221,.386,metal,0,0,PI/2)
 }
 b.box(s*w*.346,.68,d*.506,.368,.164,.061,0xfd2920);b.box(s*w*.346,.69,-d*.506,.368,.164,.062,0xfff5b2);
 if(bus){b.box(s*w*.487,1.13,0,.087,.106,d,cream);for(let j=-3;j<=3;j++)b.box(s*w*.472,1.484,j*1.04,.086,.783,.124,c)}
 if(tuk)b.box(s*.59,1.42,-1,.112,.82,.111,amber);
 }
 b.box(0,.451,d*.516,.474,.157,.043,amber);b.box(0,.431,-d*.505,.408,.149,.04,cream);
 a.add(b.mesh(),blob(w*1.65,d*1.47));return a
}
