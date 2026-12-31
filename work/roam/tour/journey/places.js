function atJunction(d){
 let j=signalSite(d);return j!==null&&Math.abs(d-j-6)<11
}
function delhiHouse(root,b,lights){
 const x=road(0),plaster=0xffdfaa,brown=0x683f30,stone=0xb49b85,glass=0x284454,iron=0x26363c,slab=0xfff1d5,clay=0xbd5838;
 const wall=(u,y,z,w,h,l,c)=>b.box(x+u,y,z,w,h,l,c);
 // West Delhi courtyard and an open garage, with a tiled apron leading to the lane.
 wall(0,-.117,6,74,.2,55,0xb0a191);
 wall(0,3.7,11.8,16,7.6,5.5,plaster);
 wall(-3.5,5.77,8.76,8.8,3.35,3.51,slab);
 wall(3.8,5.8,8.83,7.4,3.5,3.42,clay);
 for(let y of [3.867,7.67]){wall(0,y,8,16.5,.268,4.18,slab);wall(0,y-.204,7.17,16.27,.15,2.33,stone)}
 for(let u of [-7.7,-2.79,.59,7.7]){wall(u,1.9,7.26,.51,3.82,3.39,stone);wall(u,.2,7.26,.59,.42,3.44,slab)}
 wall(-5.23,1.76,8.865,4.68,3.52,.25,iron);
 for(let j=0;j<21;j++)wall(-5.23,.08+j*.158,8.72,4.4,.115,.08,0x4b6065);
 wall(-1.2,1.7,8.87,2.46,3.34,.281,brown);
 for(let j=0;j<13;j++)wall(-2.338+j*.19,1.66,8.71,.13,3.19,.08,0x9d6238);
 wall(-.35,1.41,8.62,.067,.53,.07,metal);
 for(let i=0;i<3;i++)wall(-1.21,.061+.139*i,7.37+.47*i,2.84,.178,1.6-i*.32,slab);
 for(let [u,y,w,z] of [[3.78,2.06,4.75,8.83],[-4.77,5.66,4.54,6.944],[2.72,5.702,4.87,7.062]]){
 wall(u,y,z,w+.34,2.433,.3,brown);wall(u,y,z-.164,w,2.206,.12,glass);
 for(let i=-2;i<3;i++)wall(u+i*w/5,y,z-.24,.065,2.15,.08,0xb79873);
 for(let i=-1;i<=1;i++)wall(u,y+.61*i,z-.238,w,.063,.07,0xe4cbae);
 wall(u,y+1.31,z-.18,w+.68,.134,.891,slab)
 }
 for(let j=0;j<=42;j++)wall(-7.68+j*.365,4.597,5.92,.046,1.155,.049,iron);
 for(let y of [4.12,4.65,5.133])wall(0,y,5.92,15.72,.068,.081,iron);
 for(let j=0;j<18;j++)wall(5.65+j*.115,5.79,6.81,.066,3.47,.369,brown);
 wall(1.52,8.12,9.46,7.57,1.24,4.35,plaster);b.cyl(x+2.68,9.1,10.5,1.91,2.16,1.91,iron);
 for(let u of [-6.31,-1.16,3.29,6.151]){wall(u,3.54,6.419,.57,.091,.39,brown);lights.box(x+u,3.48,6.419,.45,.06,.33,0xffeca7)}
 for(let i=-6;i<=6;i++)for(let j=0;j<12;j++)wall(i*1.03,-.006,6-j*1.15,1.015,.035,1.136,(i+j)%2?0xd9cbbc:0xcfbfa8);
 for(let s of [-1,1]){
 wall(s*6.8,.83,1.06,.245,1.65,10.41,plaster);
 wall(s*6.8,1.7,1.06,.39,.12,10.47,slab);
 wall(s*5.67,.8,-4.24,2.46,1.6,.26,plaster);
 wall(s*4.59,1.15,-4.24,.63,2.3,.6,clay);
 wall(s*4.59,2.28,-4.24,.78,.16,.76,slab);
 lights.box(x+s*4.59,2.539,-4.24,.33,.384,.33,0xffda7f);
 wall(s*4.47,1.02,-2.17,.1,.16,4.13,iron);
 for(let j=0;j<10;j++)wall(s*4.47,.215+j*.193,-2.17,.19,.116,4.11,0x593b30);
 for(let z of [1.13,3.1,5.4]){
 let xx=x+s*(4.2+.19*z);
 b.cyl(xx,.347,z,.79,.68,.79,clay);b.cyl(xx,.66,z,.85,.115,.85,brown);
 for(let k=0;k<9;k++)b.geo('stone',xx+.347*sin(k*1.61),1.01+rand(k*z)*.61,z+.29*cos(k*1.61),.514,.963,.409,k%2?0x406643:0x727c37,k*.252)
 }
 trees(b,x+9*s,0,3.1,8.1);trees(b,x+8*s,0,-6.2,6.625)
 }
 board(root,'B - 17    /    NEW DELHI',x-1.041,3.164,6.244,3.067,.59,'#183139','#ffe6b0',PI);
 board(root,'DELHI    ↑    RING ROAD',x+3.22,2.06,-12.1,2.438,.681,'#175040');
 b.box(x+3.24,1,-12.21,.102,2.14,.148,iron);
 for(let s of [-1,1])for(let j=0;j<4;j++){
 let z=13+j*9;building(root,b,road(z)+s*(width(z)+4.13),height(z),-z,s,z,false);
 }
}
function police(b,x,y,z,s){
 const skin=0xaa6841,white=0xf5f1e3,navy=0x252e43,vest=0xb7c832;
 function box(a,h,t,w,l,d,c){b.box(x+a,y+h,z+t,w,l,d,c)}
 function arm(a,c,k,col){b.bar([x+s*a[0],y+a[1],z+a[2]],[x+s*c[0],y+c[1],z+c[2]],k,col)}
 for(let j of [-1,1]){
 box(j*.129,.078,.054,.164,.149,.323,0x1a2630);
 arm([j*.137,.121,0],[j*.093,.91,0],.181,navy);
 arm([j*.101,.16,.08],[j*.082,.79,.084],.021,0xeac790)
 }
 b.ball(x,y+.941,z,.405,.366,.303,navy);box(0,1.199,0,.4,.537,.31,white);
 box(0,1.218,.003,.415,.372,.318,vest);
 box(0,1.20,.004,.428,.072,.342,white);box(0,.989,0,.425,.073,.344,0x242528);
 for(let j of [-1,1])box(j*.14,1.27,.169,.044,.366,.017,white);
 arm([-.185,1.372,0],[-.28,1.111,.04],.145,white);arm([-.28,1.12,.04],[-.186,.937,.152],.097,skin);
 arm([.19,1.363,0],[.38,1.207,.119],.135,white);arm([.38,1.22,.119],[.449,1.472,.195],.103,skin);
 b.ball(x+s*.454,y+1.51,z+.207,.141,.167,.094,white);
 b.cyl(x,y+1.479,z,.174,.188,.174,skin);b.ball(x,y+1.629,z,.306,.377,.31,skin);
 box(0,1.652,.144,.242,.061,.055,navy);b.cyl(x,y+1.789,z,.41,.12,.404,white);box(0,1.73,.128,.392,.055,.285,navy);
 box(0,1.791,.201,.081,.071,.022,0xe9b547)
}
const bulbs=[0xff2c1b,0xffbd12,0x16ff86].map(hex=>new T.MeshBasicMaterial({color:hex})),unlit=new T.MeshBasicMaterial({color:0x29383b});
function trafficLights(root,b,j){
 let x=road(j+4),w=width(j),y=height(j+4),z=-j-4;
 b.box(x,y-.138,z,77,.18,12.5,0x51565c);
 for(let k=0;k<6;k++){
 let u=j+1+k*.87;
 for(let m=-5;m<=5;m++)if(k===0||k===3)b.box(road(u)+m*(w-.47)/5,height(u)+.069,-u,.502,.049,2.19,0xf5efe0,pitch(u),-slope(u))
 }
 b.box(road(j),height(j)+.069,-j,2*w,.046,.318,0xfdf0d4,pitch(j));
 for(let side of [-1,1]){
 let a=x+side*(w+.52);
 b.cyl(a,y+2.99,z,.15,6.1,.15,0x304144);
 b.bar([a,y+5.876,z],[x+side*w*.33,y+5.876,z],.163,0x33474a);
 for(let [u,h] of [[a,3.592],[x+side*w*.424,5.126]]){
 b.box(u,y+h,z,.76,2.151,.333,0x161d22);b.box(u,y+h,z+.172,.687,2.039,.06,0x31393c);
 for(let k=0;k<3;k++){
 let v=y+h+.633*(1-k);
 b.cyl(u,v,z+.218,.584,.091,.584,0x0e161b,PI/2);
 b.box(u,v+.284,z+.303,.656,.063,.463,0x111b24);
 let lens=new T.Mesh(new T.CircleGeometry(.232,24),unlit);lens.position.set(u,v,z+.272);
 (root.userData.bulbs??=[]).push({lens,k,j});root.add(lens)
 }}
 let off=road(j-2)+side*(w+.319);
 b.cyl(off,height(j-2)+.13,-j+2,1.066,.271,1.066,0xf9b230);
 police(b,off,height(j-2)+.272,-j+2,-side);
 board(root,'TRAFFIC POLICE',a,y+2.083,z+.343,2.2,.48,'#32415e');
 for(let t of [-13,13])building(root,b,x+side*(w+6.61),y,z+t,side,j+t,false);
 }
}
function speedBoard(root,b,d){
 for(let s of [-1,1]){
 let x=road(d)+(width(d)+.729)*s,y=height(d);
 b.cyl(x,y+1.549,-d,.116,3.22,.116,0x374550);
 b.cyl(x,y+2.884,-d,1.54,.14,1.54,0xd42920,PI/2);
 b.cyl(x,y+2.884,-d+.09,1.284,.082,1.284,0xf7f3ea,PI/2);
 const speedKey='limit50';
 if(!signs.has(speedKey))signs.set(speedKey,new T.MeshBasicMaterial({map:canvasTex(256,192,c=>{
 c.fillStyle='#f7f3ea';c.fillRect(0,0,256,192);c.font='900 166px Arial';c.fillStyle='#18242b';c.textAlign='center';c.fillText('50',128,155)
 })}));
 let plate=new T.Mesh(new T.PlaneGeometry(.964,.723),signs.get(speedKey));
 plate.position.set(x,y+2.884,-d+.152);root.add(plate);
 board(root,'SLOW  •  CITY',x,y+1.735,-d+.096,2.244,.578,'#eeac13','#17232e')
 }
}
function bridgeSpan(root,b,e,d,base){
 let w=width(d),x=road(d),h=height(d),a=d-base;
 let z=-d,u=road(d+3),v=height(d+3),l=width(d+3);
 b.quad([-238,-6,z],[238,-6,z],[238,-6,z-3],[-238,-6,z-3],0x267283);
 for(let s of [-1,1]){
 let r=x+w*s,t=u+l*s;
 b.quad([r,h,z],[r+s*.95,h,z],[t+s*.95,v,z-3],[t,v,z-3],0xb9b7ac);
 b.quad([r,h,z],[t,v,z-3],[t,v-1.1,z-3],[r,h-1.1,z],0x797e78);
 let ox=r+s*.45,ex=t+s*.45;
 b.box(ox,h+.446,z,.155,.919,.16,0xc9cbd2);
 for(let k of [.25,.527,.833])b.bar([ox,h+k,z],[ex,v+k,z-3],k>.8?.141:.085,k>.8?0xe7d7b6:0x617481);
 if(a%9===0)e.box(ox,h+.891,z,.178,.136,.202,0xffac35);
 for(let k=0;k<6;k++){
 let xx=s*(w+4+rand(d+15*k+s)*129),zz=z-3*rand(k+d+24);
 b.tri([xx,-5.94,zz],[xx+2,-5.94,zz-.041],[xx+5,-5.94,zz+.09],k%3?0x6aa5ac:0xc3dadd)
 }
 if(a%21===0){
 for(let j=0;j<4;j++){
 let off=s*(103+j*12+rand(j+d)*14),rise=4+17*rand(j+3*d);
 b.box(off,rise*.5-5,z,12,rise,12,[0x957e6e,0xd2c6ad,0x8b9da8,0xb99375][j]);
 for(let y=0;y<rise-3;y+=2.1)b.box(off-6.1*s,y-3,z,.217,.951,11.7,0x476777)
 }}
 if([81,249].includes(a)){
 let top=[x+s*(w-.295),h+24,z];
 b.bar([r+s*1.032,-7,z],top,.89,0xf4e3c8);b.bar([r+s*1.037,h+1,z],top,.459,0xc4482b);
 b.bar(top,[x,h+18.66,z],.61,0xeee4cc);
 for(let sign of [-1,1])for(let i=1;i<=9;i++){
 let dist=d+sign*i*8.34,xx=road(dist)+s*(width(dist)+.929);
 b.bar([top[0],top[1]-.765*(9-i),z],[xx,height(dist)+.94,-dist],.067,i%3?0xe2d8c2:0xff7537)
 }
 e.ball(...top,.43,.46,.43,0xff502b);
 if(s===1){
 b.bar([x-w-.25,h+7.89,z],[x+w+.25,h+7.89,z],.176,0x788899);
 for(let t of [-3.41,3.41])b.bar([x+t,h+7.89,z],[x+t,h+7.14,z+.65],.12,0x4f6b74);
 board(root,base===615?'YAMUNA    /    DELHI':'RIVER CROSSING',x,h+7.235,z+.66,7.327,1.184,'#145261')
 }
 }
 }
}
function rewardStop(root,b,e,q){
 const x=road(q.d),h=height(q.d),w=width(q.d),z=-q.d;
 for(let side of [-1,1]){
 let r=x+side*(w+.62);
 b.box(r,h+3.07,z,.494,6.37,.491,0x164a48);
 for(let k=0;k<6;k++)b.box(r,h+.25+k*.537,z,.54,.235,.534,0xfbb838);
 e.box(r,h+4.53,z+.258,.177,2.65,.068,0x82ffce)
 }
 b.box(x,h+6.313,z,w*2+1.97,1.683,.583,0x103e43);
 e.box(x,h+5.46,z+.289,w*2+1.88,.108,.074,0xffb833);
 board(root,'CHECKPOINT   '+q.n+'     /     '+q.km+' KM',x,h+6.654,z+.313,Math.min(9.02,w*2+.71),.793,'#103e43');
 board(root,'+'+q.value+'    COINS',x,h+5.91,z+.335,4.3,.725,'#ffb632','#172933')
}
function journeySites(root,b,e,start,end){
 if(start===0)delhiHouse(root,b,e);
 for(let d=start;d<end;d+=3){
 let j=signalSite(d);
 if(d===j)trafficLights(root,b,j);
 if(d===45||d===237||d>345&&signalSite(d+51)===d+51)speedBoard(root,b,d);
 let base=viaBridge(d);
 if(base!==null)bridgeSpan(root,b,e,d,base);
 if((d<45||atJunction(d))&&d>=0){
 let u=road(d),v=road(d+3),h=height(d)-.056,y=height(d+3)-.056;
 b.quad([u-120,h,-d],[u+120,h,-d],[v+120,y,-d-3],[v-120,y,-d-3],d<45?0x9b9c8d:0x666d69)
 }
 }
 for(let q of rewardPlan(route))if(q.d>=start&&q.d<end)rewardStop(root,b,e,q)
}
function animateSites(d){
 for(let g of chunks.values())if(g.visible&&g.userData.bulbs)for(let {lens,j,k} of g.userData.bulbs)lens.material=lightAt(j).lamp===k?bulbs[k]:unlit
}
