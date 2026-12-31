// Structural and mechanical geometry is built in real vehicle coordinates, independent of labels and paint.
let {id,wb,h,f,r,F,B,front,rear,rubber:width,motor,frame:chassis,nose,tank:section,wing,beak,screen:screenTop,rise,tail,exhaust,trim,bags,shaft,count}=D;
let [W,H,L,waist,shoulder,soft]=section,[tip,upper,jaw,lower,vent]=wing,flatTwin=['box','box13'].includes(motor),light=count===1 && ![0,5,6,11,55].includes(id),dirt=Math.abs(f)===21;
let offset=h-825,dy=offset*.55,cast=0x383b3e,powder=0x1d2124,alum=0x9a9da2,
 accent=chassis==='orange'?0xf25709:chassis==='rust'?0xa92721:chassis==='lattice'?0x787d80:0x32363a;
let stock=id===0,classic=['circle','round','split','halo'].includes(nose),adventure=[18,34,35,33,36,47].includes(id),hasShield=!classic||id===6;
const tube=(p,r,c=powder,m='frame')=>routePipe(p,r,c,m,lod===2?5:9,lod===0?3:2);
const scaled=(points,x,y,z)=>points.map(([a,b,c])=>[a*x,b+y,c+z]);
const contact=(s,v)=>[s*v[0],v[1],v[2]];
const head=[0,941+dy,front+316],peg=[0,422,141];
const down=chassis==='cradle'||chassis==='double'||chassis==='spine';
function spokes(frontWheel){
 let y=frontWheel?F:B,z=frontWheel?front:rear,d=Math.abs(frontWheel?f:r),rad=12.7*d;
 let blades=[1,2,3,4,7,10,14,17,37,41,50,51,52,53,54].includes(id)?(id===7?5:id===17?6:id===4?7:id===10?8:id===53?5:10):7;
 at(frontWheel?'frontSpin':'rearSpin');
 for(let i=0;i<blades;i++){
 let a=tau*i/blades,P=(r,t)=>[z+r*sin(a+t),y+r*cos(a+t)],bend=id===10||id===52?-.13:.155;
 edge([P(34,-.25),P(114,bend-.09),P(rad-10,bend-.042),P(rad-10,bend+.04),P(103,bend+.097),P(34,.28)],1,0,frontWheel?22:32,iron,'steel',1.6);
 if(blades<9)edge([P(90,bend-.08),P(rad-12,-bend-.047),P(rad-12,-bend+.03),P(127,bend+.04)],1,0,17,iron,'steel',1)
 }
 if(id===7||id===50||id===53||id===10)for(let s of sides)ringX(s*(frontWheel?38:47),y,z,rad-4,2,5,white,'accent')
}
if(f<0)spokes(1);if(r<0)spokes(0);
at('chassis');
if(!stock){
 for(let s of sides){
 let N=[s*72,head[1],head[2]],J=[s*158,433,144],U=[s*148,h-108,15],R=[s*(light?105:135),h+rise-68,tail-55],V=[s*153,h-152,336];
 // Perimeter beam, modular shell, double cradle, single backbone or open steel trellis.
 if(['bridge','beam','shell','diamond'].includes(chassis)){
 let A=chassis==='shell'?90:chassis==='bridge'?57:39;
 edge([[head[2],head[1]],[-254,h+10],[25,h-92],[156,h-133],[194,480],[124,390],[88,430],[63,h-197],[-310,h-13],[head[2]-9,head[1]-A]],s,148,21,flatTwin?0x767a79:cast,'steel',4,[],2,(x,y,z)=>[x+s*22*sin((z-60)*.006),y,z]);
 tube([N,[s*134,h+82,-349],U,J],21,cast);
 edge([[99,549],[133,581],[163,511],[154,458],[111,440]],s,173,9,iron,'steel',2,[[136,493,15]])
 }else{
 tube([N,[s*(light?96:126),h-10,-199],U,J],chassis==='spine'?13:17,accent);
 if(down)tube([N,[s*113,754+dy,-308],[s*156,474,-267],[s*165,324,-222],[s*166,286,34],J],16,iron);
 else{
 let Q=[s*156,h-231,-121],v=[s*151,h-108,-210];
 for(let [a,b] of [[N,v],[v,Q],[Q,U],[Q,J],[Q,[s*96,h-58,-316]],[J,[s*141,h-132,162]],[U,[s*159,h-205,230]]])pipe(a,b,12.6,accent,'frame',8)
 }}
 tube([U,[s*152,h-83,244],[s*134,h+rise-74,492],R],13,accent);
 tube([J,V,R],chassis==='shell'?18:12,accent);
 if(!down||chassis==='double'){
 let third=[s*131,h+rise-59,474],K=[s*147,h-70,213];
 pipe(K,V,11,accent,'frame');pipe(third,V,10,accent,'frame');
 if(chassis==='orange'||chassis==='lattice')pipe(K,J,12,accent,'frame')
 }
 if(chassis==='cradle'||id===6||id===18||adventure||id===14){
 let x=W+24;
 tube([[s*148,340,-181],[s*(flatTwin?386:247),410,-232],[s*(flatTwin?397:244),625,-329],[s*(x+21),L-35,-340],[s*175,714,-174]],13,adventure?alloy:black,'steel');
 if(chassis==='cradle'||id===6||flatTwin)tube([[s*103,923+dy,-478],[s*x,944+dy,-453],[s*(x+8),L+62,-369],[s*(x+2),L+33,-204],[s*154,747,-91]],12,flatTwin?steel:powder,'frame')
 }
 for(let [y,z] of [[h-104,34],[461,127],[h-48,258]])bolt([s*164,y,z],[s,0,0],6)
 }
}
if(shaft){
 at('arm');
 let s=motor==='super'||motor==='guzzi'?1:-1;
 let joint=[s*124,414,141],hub=[s*119,B,rear];
 turned(joint,hub,[[0,47],[37,58],[83,54],[134,38],[wb*.33,47],[rear-173,63],[rear-135,51]],0x454848,'steel',22);
 for(let j=0;j<5;j++)turned(joint,hub,[[30+j*8,61],[36+j*8,61]],black,'rubber',18);
 let H=[s*55,B,rear];
 turned(H,axle(H,s),[[0,67],[30,92],[62,104],[93,88],[112,69],[131,53],[132,30],[116,25],[116,1]],0x646869,'steel',32);
 ringX(s*187,B,rear,48,6,13,black,'frame');
 for(let j=0;j<8;j++)bolt(polar(s*178,B,rear,59,j*pi/4),[s,0,0],6);
 tube([[s*143,489,159],[s*165,449,385],[s*142,B+93,rear-12]],13,alloy,'steel');
 if(flatTwin){
 at('steer');for(let t of sides){
 tube([[t*90,704,front+165],[t*155,616,front+280],[t*197,519,-171]],22,iron,'steel')
 }}
}
at('engine');
let transverse=flatTwin||motor==='guzzi',single=count===1;
if(transverse){
 for(let s of sides){
 let horizontal=flatTwin,dy=horizontal?0:148,deep=s>0?12:-21,y=horizontal?469:542;
 let a=[s*91,y,deep-62],b=[s*354,y+dy,deep-62],finish=motor==='box13'?0x3f4140:0x595b5a;
 turned(a,b,[[0,104],[41,105],[64,101],[164,106],[176,112],[209,107]],iron,'steel',28);
 for(let i=0;i<8;i++)turned(a,b,[[61+i*13,110],[66+i*13,110]],steel,'steel',24,1);
 let ext=horizontal?371:332;
 if(!horizontal)dy=120;
 let z=deep-60;edge(cham(z,y+dy,257,199,48),s,ext-47,64,finish,'steel',10);
 edge(cham(z,y+dy,220,152,32),s,ext-10,21,0x2e3131,'frame',6);
 for(let i=-1;i<=1;i++)edge([[z-96,y+dy+i*26-11],[z+56,y+dy+i*26],[z+90,y+dy+i*26+13],[z-94,y+dy+i*26-5]],s,ext+6,5,steel,'steel',2);
 for(let t of sides)for(let k of sides)bolt([s*(ext+9),y+dy+t*56,z+88*k],[s,0,0],7);
 tube([[s*312,y+dy-38,z-80],[s*310,y+dy-105,z-153],[s*202,282,-152],[s*122,264,79],[s*114,315,275]],24,0xac8e65,'steel')
 }
}else if(!stock){
 let Vee=['v2','v4'].includes(motor),fin=['air','airTwin'].includes(motor);
 for(let i=0;i<count;i++){
 let x=(i-(count-1)*.5)*(count===2?101:67),z=Vee&&i%2?94:-147;
 let q=[x,487,-34],o=[x,643,z];
 if(!single){
 turned(q,o,[[0,62],[44,65],[135,61],[139,75],[181,73],[185,25]],0x434644,'steel',14);
 for(let k=0;k<(fin?11:3);k++)turned(q,o,[[28+11*k,73],[33+11*k,73]],fin?0x858686:iron,'steel',15,1)
 }
 if(Vee&&i%2)tube([[x,661,111],[x+102,624,205],[139,446,273],[120,318,221]],22,0x998669,'steel');
 else tube([[x,611,-202],[x*1.17,577,-254],[x*1.15+36,426,-253],[x*.81+56,326,-183],[x*.49+102,294,69],[114,323,285]],count>=3?17:22,0xa98b69,'steel');
 }
 if(fin||count>1)for(let s of sides){
 let out=(count===3?183:count===1?121:155);
 for(let k=0;k<(fin?10:5);k++){
 let y=529+k*(fin?13:23),d=k*4;
 edge([[-182-d,y+3],[-168-d,y+9],[-37-d,y+9],[-24-d,y+4]],s,out-3,21,fin?0x969690:0x5b6061,'steel',1,[],1)
 }
 }
}
if(exhaust!=='factory'){
 let left=['super','guzzi'].includes(motor),s=left?-1:1;
 if(exhaust==='belly'){
 skin([[-65,273,346,123],[26,246,342,133],[165,257,359,143],[291,278,365,107],[351,302,371,65]],0x373a3d,'steel','z',.51,20,2);
 turned([123,296,169],[219,354,281],[[0,39],[99,46],[140,40],[155,34],[155,25],[95,25],[95,0]],iron,'steel',18);
 edge([[52,314],[173,282],[246,298],[326,364],[98,347]],1,160,12,steel,'steel',3,[[148,319,6]]);
 }else{
 let [endY,endZ,wide,length,finish]={hex:[611,842,78,453,0x979a9a],steel:[614,881,68,463,0xb4b7b3],stub:[485,729,81,328,0x60646a],low:[463,803,65,385,0x414548],rally:[647,850,63,418,0xa2a098],trail:[705,870,53,444,0x45494a],enduro:[699,903,64,436,0x737977],long:[539,892,64,520,0x858586],short:[428,641,58,269,0x929597],twincan:[749,913,52,391,iron]}[exhaust];
 let baseY=endY>640?endY-185:371,zz=endZ-length;
 for(let side of exhaust==='twincan'?sides:[s]){
 let x=side*(light?165:189),a=[x,baseY,zz],b=[x,endY,endZ],len=Math.hypot(length,endY-baseY);
 tube([[96*side,321,186],[side*134,342,zz-58],a],25,steel,'steel');
 let n=['hex','stub','enduro','short'].includes(exhaust)?7:20;
 turned(a,b,[[0,26],[24,41],[64,wide*.96],[len-55,wide],[len-21,wide*.84],[len,wide*.6],[len,2]],finish,'steel',n);
 for(let t of [.22,.75])turned(a,b,[[len*t,wide+2],[len*t+16,wide+2]],0x343738,'frame',n);
 turned(a,b,[[len-33,wide*.92],[len+6,wide*.76],[len+16,35],[len+16,24],[len-12,24],[len-12,0]],black,'frame',n);
 tube([[x,baseY+.62*(endY-baseY),zz+length*.62],[side*149,h+rise-102,tail-162]],11,iron,'frame');
 }
 }
}
