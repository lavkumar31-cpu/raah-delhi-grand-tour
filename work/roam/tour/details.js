function rockShader(m){
 m.onBeforeCompile=s=>{
 s.uniforms.rock={value:grainMap};
 s.vertexShader='varying vec3 land;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n land=position;');
 s.fragmentShader='varying vec3 land;uniform sampler2D rock;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 p=vec2((land.x+land.z*.3)*.00091,land.y*.00049);
 float a=texture2D(rock,p).r,b=texture2D(rock,p*3.71).g,c=texture2D(rock,p*13.81).b;
 float ridge=(a-.5)*.5+(b-.5)*.36+(c-.5)*.29;
 vec3 rockFace=diffuseColor.rgb*(.97+ridge);
 float strata=step(.22,abs(a-.5)+.21*(b-.51));
 float fold=abs(sin(land.x*.18+land.y*.065+land.z*.09+9.*ridge));
 rockFace*=vec3(.85+.17*fold+.04*strata);
 diffuseColor.rgb=mix(rockFace,diffuseColor.rgb,.12);
 `);
 }
}
function streetscape(root,b,e,start,end){
 for(let d=start;d<end;d+=3){
 let zone=segment(d),x=road(d),y=height(d),w=width(d);
 if(pitDist(d)<37||d<48||viaBridge(d)!==null||atJunction(d))continue;
 for(let s of [-1,1]){
 let q=rand(s*d+641);
 if(zone===0&&d%9===0){
 let xx=x+s*(w+3.15),h=5+Math.floor(rand(d*23+s)*6)*2.78;
 for(let n=4.8;n<h;n+=2.78){
 for(let j of [-1,1]){
 let z=-d+j*1.46;
 b.box(xx-s*.13,y+n,z,.098,1.545,.057,0x858f91);
 b.box(xx-s*.13,y+n+.162,z,.103,.049,1.635,0xb9aea2);
 b.box(xx-s*.125,y+n+.811,z,.18,.111,1.8,cream);
 if(rand(n*d+33*j)>.82)e.box(xx-s*.117,y+n-.328,z+.377,.019,.8,.698,0xffcc81)
 }
 if(q>.53){
 let z=-d-2.832;b.box(xx-s*.36,y+n-.59,z,.637,.593,.752,0xd2d0c1);
 b.cyl(xx-s*.691,y+n-.59,z,.448,.022,.448,0x63686b,0,0,PI/2)
 }}
 let col=[0x81807b,0x556468,0x98734d,0x397f72][Math.floor(4*q)];
 for(let n=0;n<9;n++)b.box(xx-s*.139,y+.18+n*.252,-d,.071,.224,6.052,col);
 b.box(xx-s*.164,y+1.144,-d,.126,2.243,.128,ironTint);
 board(root,['DELHI CAFE','MOTORS','KIRANA','चाय  •  CHAI','AUTO PARTS','फूल  •  FLORIST','BOOK STORE','PHARMACY'][Math.floor(q*8)],xx-s*.39,y+3.432,-d,5.98,.981,['#865643','#1c654c','#365474','#ae4636'][Math.floor(q*4)],'#fff6da',-s*1.45);
 if(d%27===0){
 let u=x+s*(w+1.66);
 b.box(u,y+.23,-d,.89,.72,.91,0x866e59);
 b.bar([u,y+.38,-d],[u,y+2.403,-d],.115,0x584336);
 for(let j=0;j<8;j++){let v=rand(d+j);b.geo('stone',u+.6*sin(j*PI*.6),y+2.307+.79*v,-d+.642*cos(j*1.3),1.167,.971,1.12,[0x57813c,0x436e35,0x5f8e48][j%3])}
 }
 }
 if(zone===6&&d%9===0&&q>.32&&!(coast()&&s===1&&km(d)>.39*route.km)){
 let u=x+s*(w+2.45+q*4.65);
 b.bar([u,y-.18,-d],[u,y+2.89,-d],.224,0x584432);
 for(let j=0;j<11;j++){let v=rand(d+j);let k=1.207*sin(j*1.53),z=-d+1.25*cos(j*1.49);
 b.geo('stone',u+k,y+2.916+v*1.973,z,1.43+v*1.3,1.84,1.588,[0x3b6933,0x557845,0x698249][j%3])}
 }
 if(zone!==1&&zone!==0&&!(s===1&&coast()&&d>route.len*.39)){
 let x1=x+s*(w+1.22),arid=sandy()&&zone!==6;
 for(let j=0;j<6;j++){
 let u=x1+s*1.597*rand(d*s+j),v=-d-rand(21*d+j)*3;
 let h=.13+rand(d+j)*.366;
 if(arid)b.geo('stone',u,y-.078,v,h*.942,h*.75,h*.791,0x8d7966);
 else for(let k=0;k<4;k++){
 let xx=u+.088*k;b.tri([xx,y-.19,v],[xx+.072,y-.19,v],[xx+.157*sin(k+d),y+h*.88,v-.16],k%2?0x648344:0x8a9c56)
 }
 }}
 }}
}
const ironTint=0x545350;
function tableSetting(root,b,e,c){
 let x=road(c)-width(c)-5.65,y=height(c),z=-c;
 for(let q of [-3.23,1.45])for(let side of [-1,1]){
 let u=x+q+.54*side;b.cyl(u,y+1.068,z+.125,.324,.028,.324,0xe4b973);
 b.cyl(u+.19,y+1.122,z+.396,.116,.224,.116,0xa0a7ac);
 for(let k=0;k<3;k++){
 let v=u-.123+k*.132;
 b.cyl(v,y+1.12,z-.133,.117,.135,.118,0xa4a9aa);
 b.cyl(v,y+1.19,z-.133,.091,.026,.091,[0x884117,0xff9725,0x569024][k])
 }}

 for(let dx of [-1.2,2.66]){
 b.cyl(x+dx,y+1.11,z-1.85,.79,1.15,.81,0xb26e4a);
 b.cyl(x+dx,y+1.733,z-1.85,.65,.19,.65,0x393738);
 e.cyl(x+dx,y+1.84,z-1.85,.519,.042,.51,0xff6d19);
 b.box(x+dx+.71,y+.726,z-2.42,.482,1.43,.427,cream);
 b.ball(x+dx+.71,y+1.651,z-2.42,.351,.478,.394,0xac6e53);
 b.cyl(x+dx+.71,y+1.851,z-2.42,.458,.17,.476,0xd69630)
 }
}
