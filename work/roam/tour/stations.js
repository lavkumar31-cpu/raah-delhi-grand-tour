const saffron=0xff8429,petrol=0x057c7a,lit=0xffefbd;
function stopGeometry(root,b,emit,c,type){
 const x=road(c)-width(c)-5.65,y=height(c),z=-c;
 function B(dx,dy,dz,w,h,l,k,angle=0){b.box(x+dx,y+dy,z+dz,w,h,l,k,angle)}
 function L(dx,dy,dz,w,h,l,k){emit.box(x+dx,y+dy,z+dz,w,h,l,k)}
 function sign(str,dx,dy,dz,w,h,col,angle=0){board(root,str,x+dx,y+dy,z+dz,w,h,col,'#fff5cf',angle)}
 B(-1,.01,0,16,.12,37,0x8d8780);
 B(-4,1.67,-6,10,3.4,4.2,type?0xc4662d:0xd6ddcb);
 B(-4,1.65,-3.873,8.89,1.92,.17,0x283e48);
 for(let i=-3;i<=3;i++)B(-4+i*1.31,1.6,-3.763,.107,2.11,.18,cream);
 B(4.82,3.36,10,.27,6.86,.27,metal);
 B(4.82,6.29,10,3.85,2.55,.32,type?0x993c15:petrol);
 sign(type?'DHABA':'PETROL',4.82,6.671,10.19,3.68,1.39,type?'#972907':'#056763');
 sign('↙   STOP',4.82,5.57,10.19,3.68,.73,'#28313d');
 L(4.82,7.65,10,3.884,.097,.32,lit);
 if(!type){
 B(.41,4.47,.31,8.97,.57,11.49,petrol);
 L(.41,4.663,.31,9.05,.145,11.526,0xaffff4);
 B(.41,4.213,.31,9.03,.121,11.55,saffron);
 sign('RAAH  •  FUELS',.38,4.426,6.102,8.97,.812,'#08706a');
 sign('PETROL',4.948,4.437,0,9.75,.79,'#08706a',PI/2);
 for(let z1 of [-2.5,2.52]){
 B(.28,2.2,z1,.275,4.39,.331,metal);
 B(1,.17,z1,3.59,.28,1.48,cream);
 B(1.58,1.082,z1,1.065,1.74,.88,petrol);
 B(1.58,1.632,z1,1.111,.795,.9,cream);
 B(1.58,1.68,z1+.47,.897,.448,.061,dark);
 L(1.58,1.72,z1+.508,.64,.126,.03,0x83f8d6);
 B(2.184,1.24,z1,.124,.702,.168,0x182e35);
 b.bar([x+2.18,y+1.65,z+z1],[x+2.63,y+.544,z+z1],.067,rubber);
 b.bar([x+2.63,y+.544,z+z1],[x+2.2,y+.699,z+z1],.067,rubber);
 L(.803,4.071,z1,5.1,.07,.358,0xfffadc)
 }
 }else{
 B(-1.48,3.82,-1.58,12.28,.288,8.98,0xaf311c);
 for(let j=-5;j<6;j++)B(-1.48+j*1.08,3.72,2.672,1.07,.27,1.79,j%2?0xc84322:cream,.153);
 sign('पंजाबी ढाबा   •   DESI DHABA',-1.48,4.707,2.931,12.22,1.634,'#99270b');
 sign('TANDOOR   •   CHAI',4.71,4.147,-1.9,8.47,1.054,'#98290f',PI/2);
 for(let t of [-1,1])B(-1.5+t*5.953,1.83,2.51,.211,3.73,.23,0x753524);
 for(let j=0;j<15;j++){let u=x-7.2+j*.82;
 emit.ball(u,y+3.39-.285*cos(j*.9),z+3.183,.192,.226,.192,[0xffc15d,0xff6743,0xfff776][j%3])}
 for(let u of [-3.23,1.45]){
 B(u,.911,.11,2.48,.121,1.384,0xc9863a);B(u,.511,.11,.195,.913,.193,dark);
 for(let s of [-1,1]){B(u,.566,.11+s*1.2,2.583,.118,.505,0xe9a652);B(u,.287,.11+s*1.2,.206,.568,.185,dark)}
 for(let t of [-1,1])b.cyl(x+u+t*.54,y+1.014,z+.125,.508,.074,.51,cream)
 }
 B(-.43,1.08,-2.88,8,1.21,.96,0xfac65b)
 tableSetting(root,b,emit,c)
 }
 for(let i=-1;i<=1;i++)L(3.9,.094,i*4,.131,.036,2.58,amber)
}
function indiaGate(b,e){
 const cx=road(94),h=height(94),z=-94;
 for(let s of [-1,1]){
 b.box(cx+s*7.916,h+4.2,z,3.6,9.5,5,0xca9253);b.box(cx+s*7.916,h+.66,z,4.48,1.714,6.3,0xb87536);
 b.box(cx+s*7.916,h+7.2,z,4.05,.39,5.78,0xe4b175);
 for(let n=0;n<4;n++)b.box(cx+s*(8.77-n*.63),h+4.41,z+2.51,.17,4.79,.214,0xaf773e)
 }
 b.box(cx,h+11.8,z,19.339,6.7,5,0xbe8046);
 b.box(cx,h+14.887,z,20.84,.726,6,0xefc58a);
 b.box(cx,h+15.85,z,14.8,1.311,4.72,0xdeaf76);
 for(let i=0;i<19;i++){
 let a=i*PI/18;b.box(cx+cos(a)*6.079,h+6.187+sin(a)*4.88,z,1.47,1.8,5.153,0xe5ad72,0,0,a);
 }
 e.box(cx,h+15.28,z+3.125,13,.073,.066,lit)
}
function roadExtras(root,b,e,start,end){
 journeySites(root,b,e,start,end);
 if(start===0){indiaGate(b,e);board(root,'I N D I A',road(94),height(94)+13.29,-91.24,5.612,1.324,'#a96c38','#ffe5b1')}
 for(let t of [0,1]){
 let c=ahead(start,t);
 if(c<end&&c<route.len-170)stopGeometry(root,b,e,c,t);
 let pre=ahead(start+115,t)-115;
 if(pre<end&&pre+115<route.len-170){
 let xx=road(pre)-width(pre)-.85,h=height(pre);
 b.box(xx,h+1.406,-pre,.12,3.108,.124,metal);
 board(root,t?'DHABA   ↙':'PETROL   ↙',xx,h+2.655,-pre+.061,4.288,1.038,t?'#9f300a':'#066651')
 }}
 for(let d=start;d<end;d+=3){
 const st=segment(d),x=road(d),h=height(d),w=width(d);
 if(st===6){
 let v=width(d+3),x1=road(d+3),y1=height(d+3);
 // Expressway has two three-lane carriageways with a painted median and cat's eyes.
 for(let s of [-1,1])for(let j=1;j<3;j++){
 let a=s*j*w/3,k=s*j*v/3;
 if(d%12<6)e.quad([x+a,h+.058,-d],[x+a+.126,h+.058,-d],[x1+k+.126,y1+.058,-d-3],[x1+k,y1+.058,-d-3],0xc3c9c7)
 }
 b.box(x,h+.114,-d-1.5,.25,.147,3.24,d%6==0?0x69665d:0xc2a34e,pitch(d),-slope(d));
 if(d%12===0)e.box(x,h+.263,-d,.192,.1,.151,0xffbf46);
 if(viaBridge(d)!==null)continue;
 if(d%24===0&&pitDist(d)>32){
 for(let s of [-1,1]){
 let u=x+s*(w+.93);b.box(u,h+3.55,-d,.143,7.42,.142,0x37424a);
 b.bar([u,h+7.07,-d],[u-s*2.71,h+7.34,-d],.15,metal);
 e.box(u-s*2.41,h+7.203,-d,1.177,.118,.336,0xffe8b1);
 }}
 if(d%480===180&&pitDist(d)>60){
 for(let s of [-1,1])b.box(x+s*8.57,h+3.419,-d,.24,7.18,.276,metal);
 b.box(x,h+7,-d,17.5,.367,.39,metal);
 board(root,route.to.toUpperCase()+'   ↑',x-3.896,h+6.684,-d+.34,7.553,1.88,'#075895');
 board(root,'EXPRESSWAY',x+3.896,h+6.684,-d+.34,7.553,1.88,'#08669d')
 }
 if(d%690===213&&pitDist(d)>85){
 for(let s of [-1,1])b.box(x+s*10,h+3.231,-d,2.69,7.884,3.671,0x868c94);
 b.box(x,h+7.262,-d,38,1.237,6.1,0x93989e);b.box(x,h+8.27,-d,38,1.05,6.29,0xbbb6a6)
 }
 }
 if(st<2&&d>=45&&!atJunction(d)&&d%24==0)for(let s of [-1,1])e.box(x+s*(w+.096),h+5.918,-d,.723,.116,.281,lit);
 }
 if(e.v.length)root.add(e.mesh(flat))
}
