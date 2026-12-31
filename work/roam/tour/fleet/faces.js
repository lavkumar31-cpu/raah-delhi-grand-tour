// Different fairing moulds and lamp optics share the same light switch.
let cx=zLight,cy=lampY,w=headWidth;
function lens(x,y,z,r,hot=true){
 let a=[x,y,z],b=[x,y,z-1];
 turned(a,b,[[-22,r*.79],[0,r],[11,r],[14,r*.91],[14,r*.83],[6,r*.74],[11,0]],iron,'frame',30);
 turned(a,b,[[11,r*.93],[15,r*.92],[17,r*.84],[17,r*.79]],alloy,'chrome',32);
 turned(a,b,[[17,r*.79],[18,r*.77],[18,r*.69]],white,'light',30);
 turned(a,b,[[11,r*.45],[18,r*.4],[21,r*.26],[23,.1]],hot?0xcfe6ff:iron,hot?'light':'steel',24);
 turned(a,b,[[17,r*.9],[23,r*.71],[29,0]],0xbcd0d5,'visor',32)
}
function plate(poly,depth,c=black,mat='frame',th=7,ang=.135){
 die(poly.map(([x,y])=>[x,cy+y]),cx+depth,th,c,mat,'z',th>12?5:1.4,[],2,(x,y,z)=>[x,y,z+(y-cy)*ang+x*x*.00045])
}
function ledLine(xy,depth,r=5,ang=.135){tube(xy.map(([x,y])=>[x,cy+y,cx+depth+(y*ang)+x*x*.00045]),r,white,'light')}
if(!stock){
 if(!classic){
 let top=cy+(nose==='quad'?117:105),low=cy-(nose==='projector'?158:104);
 skin([[cx+20,low+29,top-5,w*.79],[cx+49,low,top,w],[front+111,low+5,top-18,w*1.09],[front+184,low+21,top-67,110]],black,'frame','z',.56,26,2)
 }
 if(classic||nose==='orb'||nose==='navigator'){
 let rad=id===18?104:id===1?82:id===26?113:92;
 if(!classic){
 die(cham(0,cy,rad*2.91,rad*2.65,91),cx-12,64,white,'paint','z',9);
 }
 lens(0,cy,cx-18,rad);
 if(nose==='split'||nose==='navigator'||nose==='round')for(let k of sides)ledLine([[-61,k*12],[0,k*12],[61,k*12]],-47,5,0);
 if(nose==='halo'||nose==='orb')for(let s of sides)ledLine([[s*9,19],[s*55,19],[s*48,-6]],-49,4,0);
 if(classic)for(let s of sides){
 tube([[s*135,cy-68,front+216],[s*121,cy-90,front+37],[s*78,cy+52,cx+46]],10,black);
 edge([[cx+45,cy-55],[cx+153,cy-70],[cx+196,cy+17],[cx+69,cy+45]],s,99,12,iron,'frame',3)
 }
 if([5,11].includes(id))for(let s of sides){
 edge(cham(-275,888,243,120,21),s,211,12,black,'frame',4);
 tube([[s*211,808,-144],[s*218,939,-153],[s*222,969,-408],[s*209,814,-426],[s*211,808,-144]],10.5,iron);
 }
 }else if(['projector','stack','vertical','rally','arrow'].includes(nose)){
 let aim=nose==='projector'||nose==='arrow',x=aim?98:79;
 plate([[-x,104],[x,104],[x+17,61],[x-7,-66],[42,-138],[-42,-138],[-x+7,-66],[-x-14,69]],-19,0x181d22,'frame',54);
 if(nose==='arrow'){
 for(let s of sides){
 plate([[15*s,83],[92*s,74],[82*s,2],[24*s,-104],[12*s,-42]],-29,0xbbc8cc,'visor',13);
 ledLine([[s*90,78],[s*71,2],[s*16,-107]],-43,6);
 for(let i=0;i<3;i++)lens(44*s,cy+40-32*i,cx-39,14)
 }
 }else{
 lens(0,cy+46,cx-18,aim?46:43);lens(0,cy-47,cx-32,aim?38:35);
 for(let s of sides){
 ledLine([[s*(x-9),66],[s*(x-20),-26],[s*36,-106]],-28,aim?7:4.5);
 if(aim)plate([[s*x,97],[s*(x+39),73],[s*(x+1),-67],[s*46,-111]],-10,white,'paint',25)
 }}
 }else if(nose==='matrix'||nose==='cross'){
 plate([[-165,63],[-51,84],[51,84],[165,63],[126,-41],[44,-92],[-44,-92],[-126,-41]],-12,black,'frame',41);
 lens(0,cy+1,cx-33,51);
 for(let s of sides)for(let j of sides)ledLine([[35*s,20*j],[s*74,44*j],[s*(j>0?142:98),j*60]],-53,8.7);
 if(boxGS){
 die(cham(0,cy+107,154,72,19),cx-12,45,black,'frame','z',4);
 for(let s of sides){lens(s*182,cy-84,cx+56,29);bolt([s*166,cy+64,cx-6],[0,0,-1],5)}
 }
 }else if(nose==='asym'||nose==='oldgs'){
 plate([[-176,33],[-129,91],[133,61],[162,14],[106,-72],[-128,-58]],-9,black,'frame',48);
 lens(-71,cy+6,cx-16,71);lens(75,cy-1,cx-19,48);
 ledLine([[-128,13],[-122,-44],[-59,-57],[81,-49],[136,7]],-46,6.5);
 ledLine([[-3,-53],[1,-4],[0,52],[82,53]],-46,7)
 }else if(nose==='double'){
 for(let s of sides)lens(s*79,cy,cx-36,id===30?71:67);
 if(id===27)ledLine([[-137,4],[-51,5],[0,-18],[51,5],[137,4]],-69,5)
 }else if(nose==='quad'){
 plate(cham(0,0,206,212,45),-19,black,'frame',45);
 for(let j of sides)for(let s of sides)lens(s*47,cy+j*44,cx-23+j*6,38);
 ledLine([[-79,91],[0,91],[79,91]],-42,5)
 }else if(['bar','square','diamond','suzuki'].includes(nose)){
 let very=nose==='bar';
 plate(very?cham(0,0,381,115,37):nose==='square'?cham(0,0,201,173,29):[[-122,62],[-56,95],[53,95],[122,63],[43,-82],[-43,-82]],-20,iron,'frame',66);
 if(very||nose==='square'){
 let a=very?164:81;plate(cham(0,-3,a*2,very?87:121,13),-29,0xafc4c5,'visor');
 for(let j=-2;j<=2;j++)lens(j*a*.36,cy+3,cx-35,very?21:14);
 ledLine([[-a,26],[0,26],[a,26]],-66,6);
 }else{
 lens(0,cy+5,cx-29,43);
 for(let s of sides)ledLine([[s*106,58],[s*70,28],[s*36,-48]],-42,7)
 }
 }else{
 let radius=nose==='owl'?58:nose==='africa'?52:nose==='triad'?37:nose==='sport'?31:41;
 let apart=nose==='sport'?105:Math.round(w*.5);
 for(let s of sides){
 let peak=nose==='sport'||nose==='raptor'?78:47;
 plate([[s*9,31],[s*(w-6),peak],[s*(w-35),-19],[s*58,-72],[s*15,-38]],-10,0x1f242b,'frame',37);
 lens(s*apart,cy-3,cx-22,radius);
 ledLine([[s*17,23],[s*apart,46],[s*(w-22),peak]],-44,6);
 if(['africa','brow','slash','owl'].includes(nose))ledLine([[s*21,-27],[s*apart,-54],[s*(w-38),-19]],-45,4);
 }
 if(nose==='triad')lens(0,cy-47,cx-37,29)
 }
 let start=cy+80,sz=(classic?91:ktm?101:flatTwin?188:135);
 let visor=(t,u)=>[t*sz*(1-.17*sin(u*pi)+u*(flatTwin?.08:-.09)),start+(screenTop-start)*u-24*t*t*u,cx+21+u*(screenTop-start)*.36+t*t*51];
 grid(20,8,(a,b)=>visor(2*a-1,b),id===41?0x3c4e53:0xa2b2bd,'visor');
 for(let s of sides){
 tube([visor(s,0),visor(s,.55),visor(s,1)],1.75,iron);
 tube([[s*81,cy+1,head[2]-27],[s*80,cy+73,cx+110],visor(s*.65,.42)],7,black);
 for(let t of [.13,.36])bolt(visor(s*.65,t),[0,0,-1],6)
 }
 tube([visor(-1,1),visor(-.6,1),visor(0,1),visor(.6,1),visor(1,1)],2.3,iron);
 if(!classic){
 let z=front+223,y=1140+dy,n=ktm?184:212;
 die(cham(0,y,n,118,14),z,27,black,'frame','z',3,[],2,(x,y1,z)=>[x,y1,z-(y1-y)*.43]);
 die(cham(0,y,n-12,94,9),z+30,1,0x102d30,'mirror','z',1,[],2,(x,y1,z)=>[x,y1,z-(y1-y)*.43]);
 for(let j=0;j<9;j++)pipe([-68+j*13,y+21,z+24],[-68+j*13,y+31,z+20],3,j<7?0x5caacc:0xe96a13,'plastic',5)
 }
}
