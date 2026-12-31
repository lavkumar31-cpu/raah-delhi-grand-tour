// Fuel storage, airbox and tail. Fairing stations are individual to the catalog ID.
at('chassis');
let T0=front+289,baseHeight=h+rise,back=tail+42;
if(!stock){
 let ss=shoulder,wd=waist;
 let rows=[[T0,L+85,H-90,W*.29],[T0+32,L+35,H-44,W*.68],[ss-56,L+7,H-6,W*.952],[ss,L,H,W],[ss+74,L+6,H-7,W*.99],[ss+142,L+24,H-47,W*.84],[wd-58,h-67,h+94,W*.63],[wd-4,h-42,h+28,W*.52],[wd+29,h-26,h+6,W*.41]];
 if(flatTwin){rows[1][3]=W*.86;rows[5][3]=W*.96;rows[4][1]=L-49;rows[3][1]=L-60}
 if(id===32||id===41){rows[3][3]=W;rows[4][2]=H-1;rows[5][2]=H-18}
 for(let row of rows){row.push(0,classic?.12:.035)}
 let bare=classic||[18,27,32,41].includes(id);
 skin(rows,white,'paint','z',soft/100,36,3);
 turned([0,H-4,ss],[0,H+1,ss],[[0,62],[6,64],[9,61],[10,48],[12,41],[12,0]],steel,'steel',32);
 for(let i=0;i<6;i++)bolt([52*sin(i*pi/3),H+6,ss+52*cos(i*pi/3)],up,3.4);
 // Separate rider saddle and tapered pillion with rolled welt. Flat rally seats share a continuous skin.
 let low=rise<48||[4,9,10].includes(id),seatW=(light?127:flatTwin?185:159);
 let seat=[[wd-49,h-54,h+47,87],[wd+12,h-50,h+23,116],[160,h-63,h,seatW*.94],[247,h-61,h+10,seatW],[331,h-65+rise*.27,h+rise*.45,seatW*.98],[405,h-74+rise*.75,baseHeight,seatW*.92],[tail-174,baseHeight-74,baseHeight+11,seatW*.88],[tail-90,baseHeight-58,baseHeight-11,seatW*.69],[tail-56,baseHeight-36,baseHeight-28,66]];
 if(low||chassis==='spine')skin(seat,0x212326,'hide','z',.55,24,3);
 else{
 let rider=seat.slice(0,6);rider.push([414,baseHeight-77,baseHeight-14,seatW*.85]);
 skin(rider,0x232226,'hide','z',.61,28,3);
 skin([[392,baseHeight-45,baseHeight-25,seatW*.9],[422,baseHeight-52,baseHeight+7,seatW*.93],...seat.slice(6)],0x292a2c,'hide','z',.51,24,3);
 }
 skin([[110,h-115,h-50,136],[285,h-109,h-41,152],[447,baseHeight-151,baseHeight-55,149],[tail-180,baseHeight-116,baseHeight-59,113],[tail-60,baseHeight-76,baseHeight-28,104],[tail+45,baseHeight-66,baseHeight-48,84]],low?white:iron,low?'accent':'frame','z',.58,22,2);
 for(let s of sides){
 let track=seat.slice(1,-1).map(([z,a,b,w])=>[s*w*.93,b-16,z]);tube(track,2.1,low?trim:0x969188,'hide');
 if(lod===0)for(let j=0;j<32;j++)pipe(spline(track,j/32),spline(track,(j+.52)/32),1.5,0xe1dac2,'hide',4,0);
 const tailSkin=[[-31,h-44],[113,h-44],[288,h-48],[444,baseHeight-81],[tail-86,baseHeight-70],[tail-163,baseHeight-118],[392,baseHeight-145],[156,h-152],[-6,h-106]];
 edge(tailSkin,s,146,17,low?white:0x34383a,low?'paint':'plastic',3,[],2,(x,y,z)=>[x-(s*Math.max(0,z-296)*.139),y,z]);
 if(low||light||id===19){
 edge([[133,h-63],[299,h-50],[449,baseHeight-74],[tail-109,baseHeight-55],[456,baseHeight-117],[215,h-135]],s,158,4,trim,'frame',1,[],2,(x,y,z)=>[x-s*Math.max(0,z-317)*.124,y,z])
 }
 edge([[-11,h-118],[32,h-77],[214,h-91],[157,h-154],[68,h-141]],s,157,7,0x252627,'frame',3,[[42,h-107,7]]);
 if(rise>48)tube([[s*119,baseHeight-98,tail-260],[s*172,baseHeight-9,tail-185],[s*158,baseHeight+4,tail-97],[s*126,baseHeight-43,tail],[s*85,baseHeight-69,tail-9]],11.8,iron);
 if([4,9,10,49].includes(id)){
 edge([[147,h-43],[309,h-47],[454,baseHeight-59],[tail-62,baseHeight-49],[tail-101,baseHeight-95],[456,baseHeight-157],[296,h-103]],s,158,8,0xecece6,'plastic',2,[],2,(x,y,z)=>[x-s*Math.max(0,z-302)*.081,y,z]);
 edge([[241,h-61],[299,h-58],[482,baseHeight-91],[tail-97,baseHeight-61],[459,baseHeight-122]],s,165,3,0x1f2637,'frame',1,[],2,(x,y,z)=>[x-s*Math.max(0,z-302)*.081,y,z])
 }
 // Panels under the saddle, tie-down eyes and air scoops.
 for(let k=0;k<3;k++)edge([[k*20+5,h-109],[k*20+12,h-109],[k*20+35,h-84],[k*20+25,h-84]],s,162,1,steel,'frame',.5);
 if(classic){
 let side=[[-412,H-61],[-321,H-32],[-161,H-79],[-67,h+47],[-161,h+71],[-304,H-74],[-407,H-102]];
 edge(side,s,W,3,trim,'frame',1,[],2,(x,y,z)=>[x-s*(Math.abs(z-ss)**2*.00184+7),y,z]);
 if([5,11].includes(id))edge(cham(-276,H-108,233,87,15),s,W+24,11,black,'rubber',5);
 }
 }
}
let isSlim=classic||id===18||id===27,boxGS=motor==='box13',ktm=nose==='projector'||nose==='arrow'||id===4;
let lampY=classic?973+dy:Math.round(1020+dy+(beak?9:0)),zLight=front-(id===18?67:classic?-5:51),headWidth=[34,35,14,24,47,32].includes(id)?203:light?132:161;
let eyeHeight=lampY;
if(!stock){
 for(let s of sides){
 if(!classic){
 let reach=tip,t=upper,k=jaw,b=lower,w=W+4,cheek=[zLight+50,lampY+34];
 let contour;
 // Individual tank shoulders and pressed side blades.
 if(ktm)contour=[[zLight+29,lampY+40],[front+176,t+72],[shoulder-49,t+52],[tip,t-47],[k+69,b+42],[k-21,b],[k-44,b+174],[front+133,t-80]];
 else if(id===18)contour=[[zLight+4,lampY+113],[front+167,lampY+61],[-446,1015],[-312,1016],[tip,922],[-178,803],[k,780],[-492,847],[zLight+120,889],[zLight+4,929]];
 else if(boxGS)contour=[[front+75,1039],[-444,1098],[-173,1088],[-62,1016],[-89,765],[-160,688],[-361,663],[-444,714],[-505,942]];
 else if(flatTwin)contour=[[zLight+58,lampY+37],[-496,1064],[-296,1068],[-115,978],[-238,704],[jaw,665],[-454,781],[-477,943]];
 else if(id===41||id===32)contour=[[zLight+38,lampY+55],[front+221,H+19],[shoulder,H],[tip,t-77],[k+20,b+42],[k-75,b+24],[-502,890],[zLight+54,lampY-61]];
 else if(['quad','vertical','orb','double','africa'].includes(nose))contour=[[zLight+45,lampY+101],[front+183,H+30],[shoulder-55,H-2],[tip,t-40],[k+76,b+87],[k-31,b],[-507,830],[zLight+26,lampY-67]];
 else if(['diamond','eyes','sport','raptor','owl','brow'].includes(nose))contour=[[zLight+28,lampY+42],[front+180,H+50],[-399,H+11],[tip,t-86],[tip-85,t-175],[k+115,b+94],[k-30,b],[-499,852],[zLight+70,lampY-60]];
 else contour=[[zLight+48,lampY+33],[front+175,H+14],[-280,H-24],[tip,t-92],[k+73,b+72],[k-34,b],[-509,864],[zLight+80,lampY-52]];
 let skinX=(y,z)=>w+11-((Math.max(0,shoulder-z)/(shoulder-zLight))**1.55)*(w-headWidth*.63)-Math.max(0,z-shoulder-45)*.18-(H-y)*.044;
 let bend=(x,y,z)=>[x+s*(skinX(y,z)-w),y,z];
 edge(contour,s,w,26,white,'paint',4,[],2,bend);
 let x=w+18,unit=t-43;
 if(id===18){
 edge([[-753,977],[-533,975],[-417,958],[-343,905],[-397,888],[-503,916],[-732,921]],s,x,4,0x3d433f,'frame',2,[],2,bend);
 edge([[-749,994],[-582,996],[-433,979],[-410,965],[-572,983]],s,x+3,3,0x9f733d,'steel',1,[],2,bend);
 for(let i=0;i<3;i++)edge([[-586+i*31,952],[-567+i*31,950],[-540+i*31,924],[-562+i*31,926]],s,x+5,4,black,'frame',1,[],2,bend);
 tube([[s*167,893,-673],[s*229,860,-479],[s*254,772,-261],[s*190,708,-96]],12,black);
 }else if(flatTwin){
 edge([[-454,t+12],[-297,H-15],[-158,H-35],[-116,t-55],[-172,805],[-358,799],[-451,864]],s,x,8,boxGS?0xb2b6b7:0x535a60,'steel',5,[],2,bend);
 edge([[-439,883],[-391,974],[-323,961],[-332,822],[-416,799]],s,x+12,2,black,'frame',2,[],2,bend);
 for(let j=0;j<6;j++)edge([[-424,836+j*19],[-350,855+j*19],[-355,861+j*19],[-427,842+j*19]],s,x+17,3,steel,'steel',1,[],1,bend);
 if(boxGS)edge([[-480,975],[-451,1044],[-275,1068],[-202,1044],[-210,982],[-281,966]],s,x+14,16,0x252b2f,'frame',7,[],2,bend);
 tube([[s*127,984,-585],[s*(W+21),941,-442],[s*(W+48),801,-345],[s*(W+32),746,-230],[s*234,739,-140]],14,steel,'steel');
 tube([[s*150,840,-195],[s*312,785,-231],[s*362,649,-227],[s*389,553,-211],[s*384,361,-82],[s*234,314,29]],14,steel,'steel');
 edge([[zLight+21,lampY+33],[-545,1040],[-395,1009],[-411,934],[-643,927],[-772,958]],s,170,38,boxGS?black:trim,'frame',5);
 for(let j=0;j<3;j++)edge([[-716+j*46,1009],[-682+j*46,1007],[-653+j*46,954],[-682+j*46,954]],s,192,4,j===0?0xd22624:j===1?0x182f6a:0x427ab5,'frame',1)
 }else{
 let decal=ktm?[[front+112,t+24],[-412,t+25],[tip-7,t-54],[shoulder-20,t-53],[k+7,b+41],[k-16,b+168],[-502,t-19]]:[[front+133,t+12],[shoulder-56,t+26],[tip-21,t-77],[tip-73,t-109],[shoulder-57,t-25],[front+123,t-13]];
 edge(decal,s,x,3,trim,'frame',1,[],2,bend);
 edge([[shoulder-143,unit-13],[shoulder-69,unit-26],[tip-58,unit-66],[shoulder-132,unit-37]],s,x+6,3,0x222b38,'plastic',1,[],2,bend);
 if(!ktm&&id!==27){
 let z=k+vent*.33,h0=Math.min(t-172,b+121);
 edge([[z-72,h0+71],[z+62,h0+48],[z-11,h0-42],[z-40,h0-47]],s,x,3,black,'plastic',1,[],2,bend);
 for(let j=0;j<3;j++)edge([[z-57+j*17,h0+j*13],[z+j*13,h0+12+j*13],[z+2+j*13,h0+17+j*13],[z-60+j*17,h0+j*13+6]],s,x+5,2,iron,'frame',.5,[],1,bend)
 }
 if(['parallel'].includes(motor)){
 skin([[jaw-131,399,633,54,s*(W-43)],[jaw-42,348,782,75,s*(W-29)],[jaw+40,365,773,65,s*(W-34)],[jaw+148,457,708,46,s*(W-30)]],0x272c30,'frame','z',.56,18,2);
 for(let i=0;i<4;i++)edge([[jaw-94,442+i*24],[jaw+48,398+i*24],[jaw+65,405+i*24],[jaw-84,452+i*24]],s,W+39,6,iron,'frame',2)
 }
 if([19,20,22,29,45].includes(id)){
 let z=shoulder-61;for(let k=0;k<3;k++)edge([[z-231+k*49,t],[z-196+k*49,t+3],[z-117+k*49,t-96],[z-136+k*49,t-94]],s,x+9,2,k===2?0xe53320:0xf0efdf,'frame',1,[],2,bend)
 }
 }
 }
 }
}
// Beak, high dirt fender or touring nose. Unfaired machines retain an open view of their forks.
if(beak&&!stock){
 let z=front-beak,y=lampY-151,w=flatTwin?162:light?91:118,high=classic||ktm;
 let stations=[[z,y-2,y+9,w*.46],[z+48,y-17,y+13,w*.76],[front-40,y-38,y+7,w],[front+102,y-47,y+26,w*1.12],[front+207,y-68,y+(high?36:79),w*1.34]];
 skin(stations,white,'paint','z',flatTwin?.41:.66,22,3);
 skin(stations.map(([z,b,u,w])=>[z-2,b-15,b+4,w*1.01]),black,'frame','z',.47,18,2);
 if(flatTwin||id===21||id===31)for(let s of sides){
 edge([[z+42,y+7],[front+39,y-2],[front+99,y+25],[front-10,y-42],[z+66,y-25]],s,w*.9,9,black,'frame',3)
 }
}
if(bags===3){
 let y=h+rise+2;for(let [u,v,w,x,c] of [[0,29,535,373,iron],[29,223,525,361,0x424648],[245,53,543,377,black],[294,18,493,332,0x3f4347]]){
 die(cham(0,-(tail-64),w,x,44),y+u,v,c,'frame','y',5)
 }
 for(let s of sides){
 die(cham(s*144,y+133,24,211,7),tail+117,9,black,'frame','z',2);
 die(cham(s*149,y+232,60,83,7),tail+128,7,steel,'steel','z',4);
 die(cham(s*144,y+81,144,22,6),tail+116,7,red,'plastic','z',3);
 for(let j of sides){
 edge(cham(tail-64+132*j,y+144,27,220,8),s,263,6,black,'frame',3);
 for(let b of [62,223])bolt([s*268,y+b,tail-64+132*j],[s,0,0],5,chrome)
 }
 tube([[s*181,y+308,tail-152],[s*186,y+332,tail-123],[s*186,y+332,tail+13],[s*181,y+310,tail+28]],6,black)
 }
}
