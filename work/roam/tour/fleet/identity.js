// Rear three-quarter silhouette, guards and model-specific trim viewed in the chase camera.
at('chassis');
let sport=['sport','eyes','brow','raptor','slash'].includes(nose),sportTour=[15,17,24,33,37,40,51,52,53].includes(id);
if(!classic&&id!==18){
 let y=baseHeight-107,z=tail+95,tw=ktm?81:flatTwin?136:sport?112:94,sh=ktm?15:sport?28:19;
 skin([[tail-112,y-38,y+54,130],[tail+8,y-39,y+55,tw+10],[z-31,y-41,y+35,tw+8],[z-2,y-32,y+26,tw]],black,'frame','z',.53,18,2);
 let section=flatTwin?cham(0,y,242,41,14):[[-tw,y+sh],[-55,y+13],[0,y+4],[55,y+13],[tw,y+sh],[tw-17,y-11],[37,y-29],[-37,y-29],[-tw+17,y-11]];
 die(section,z-1,10,white,'tail','z',2);
 for(let side of sides){
 tube([[side*7,y-17,z+14],[side*58,y-8,z+14],[side*(tw-14),y+4,z+14]],2.4,red,'frame');
 let mount=flatTwin?176:ktm?128:151;
 tube([[side*27,y-59,z-11],[side*mount,y-66,z+6]],7,black);
 die(cham(side*mount,y-65,ktm?49:63,19,6),z-1,20,black,'frame','z',2);
 die(cham(side*mount,y-65,ktm?41:54,12,4),z+20,3,white,side<0?'left':'right','z',1)
 }
 let plate=tail+200;
 edge([[z-99,y],[z,y-28],[plate+17,y-190],[plate+13,y-238],[plate-35,y-224],[z-53,y-88]],1,0,46,black,'frame',3);
 die(cham(0,y-189,221,108,6),plate-17,21,iron,'frame','z',2);
 die(cham(0,y-257,83,16,6),plate+8,10,red,'plastic','z',1)
}
if(!stock)for(let s of sides){
 let paintTone=ktm?0x202534:classic?0x494b49:0x383d43;
 let hp=front+155;
 if(sportTour||[8,12,14,16,22,29,30,31,39,43,44,47].includes(id)){
 let x=W-19,ventY=upper-191;
 edge([[shoulder+94,upper-115],[jaw+88,lower+64],[jaw+28,lower-103],[jaw-28,lower-132],[jaw-60,lower+182]],s,x,25,0x20242a,'frame',4);
 for(let j=0;j<4;j++){
 edge([[jaw-38,lower-12+j*18],[jaw+58,lower-5+j*18],[jaw+34,lower-16+j*18],[jaw-32,lower-21+j*18]],s,x+15,3,0x696c70,'steel',1)
 }
 }
 if([1,2,5,11,48,54].includes(id))for(let j=0;j<10;j++){
 let t=154+j*14;
 turned([s*87,F,front],[s*87,1060,front+352],[[t,25],[t+4,31],[t+7,31],[t+13,25]],black,'rubber',12,1);
 }
 if([1,2,6,55].includes(id)){
 let x=W+1;
 edge([[-482,H-66],[-360,H-62],[-204,H-92],[-356,L-34],[-410,L-61],[-391,L+63]],s,x,6,white,'paint',3);
 edge([[-434,H-87],[-324,H-109],[-241,H-106],[-384,L+41]],s,x+6,3,trim,'frame',1);
 for(let k=0;k<2;k++)edge([[-410+k*33,L+93],[-379+k*32,L+76],[-396+k*32,L+71]],s,x+8,2,black,'frame',0)
 }
 if([9,10,49,4].includes(id)){
 // KTM-specific boomerang tank scoops, skid plate and WP-style fork shrouds.
 let x=W+18,y=upper;
 edge([[-439,y-31],[-350,y-79],[-297,lower+48],[-308,lower-26],[-393,lower+67]],s,x-11,12,iron,'frame',2);
 for(let k=0;k<3;k++)edge([[-390+k*26,y-158],[-382+k*27,y-160],[-354+k*24,y-211],[-365+k*24,y-202]],s,x,4,0x71767e,'steel',1);
 edge([[-242,316],[-174,242],[161,252],[219,298],[133,318]],s,153,7,0x3e3d40,'steel',4);
 for(let k=0;k<5;k++)edge([[-142+k*52,299],[-108+k*52,299],[-84+k*52,273],[-115+k*52,273]],s,159,2,carbon,'frame',1);
 at('fork');
 edge([[front+9,F+28],[front+54,F+31],[front+133,F+234],[front+82,F+262]],s,113,5,0x202735,'frame',2);
 for(let k=0;k<3;k++)edge([[front+45+k*12,F+101+k*21],[front+75+k*12,F+84+k*21],[front+81+k*12,F+98+k*21],[front+51+k*12,F+115+k*21]],s,117,3,k===1?white:0xed4e0e,'plastic',0);
 at('chassis');
 }
 if([18,5,11].includes(id)){
 let a=[s*87,F,front],b=[s*87,1090+dy*.68,front+352];
 turned(a,b,[[299,29],[310,30],[715,29],[750,29]],0x202427,'frame',24);
 for(let y of [312,597,712])turned(a,b,[[y,30],[y+6,31]],steel,'steel',22)
 }
 if(id===18){
 edge([[-714,990],[-590,1010],[-537,970],[-569,890],[-686,896]],s,154,11,0x383c3e,'frame',3);
 tube([[s*183,705,-319],[s*228,686,-288],[s*231,489,-212],[s*163,369,-137]],12,black);
 edge([[-93,449],[-56,509],[49,514],[111,468],[113,384],[86,340],[-33,334],[-91,378]],s,191,25,0x525255,'steel',6);
 let a=[s*196,410,0];
 turned(a,axle(a,s),[[0,78],[18,79],[29,71],[30,55],[27,52],[27,1]],0x48494a,'steel',26);
 for(let i=0;i<8;i++)bolt(polar(s*218,410,0,76,i*pi/4),[s,0,0],5);
 }
 if(flatTwin){
 let x=W+13;
 tube([[s*116,971,-686],[s*146,931,-616],[s*206,950,-532],[s*239,972,-441]],21,0x343438,'frame');
 edge([[-676,989],[-575,1022],[-486,997],[-407,926],[-596,914],[-682,938]],s,167,33,white,'paint',5);
 edge([[-481,971],[-407,984],[-181,931],[-127,804],[-247,723],[-384,719],[-426,862]],s,x-21,28,0x777981,'steel',5);
 for(let j of [-1,1])for(let k of [-1,1])bolt([s*(x+18),874+69*j,-239+66*k],[s,0,0],7);
 // Horizontal radiators and lower fins on the boxer cover.
 for(let k=0;k<7;k++){
 let z=(s===1?-52:-83);
 pipe([s*269,503+k*4,z-83],[s*282,557,z+32+k*6],4.2,alum,'steel',6,1);
 }
 }
 // Handguard profile varies with the front subassembly.
 if(flatTwin||id===18||dirt&&!classic){
 at('steer');
 let lift=dy*.68;
 let cx=flatTwin?354:310;
 let frontZ=front+297;
 die(cham(s*cx,1105+lift,flatTwin?233:172,91,27),frontZ,9,flatTwin?0x282d34:0x323539,'frame','z',5,[],2,(x,y,z)=>[x,y,z+.0027*(abs(x)-288)**2]);
 at('chassis')
 }
}
