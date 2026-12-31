const shop=[
 ['शर्मा चाय','SHARMA TEA HOUSE','#973b1e'],['किराना स्टोर','GUPTA GENERAL STORE','#185342'],['दिल्ली मोटर्स','DELHI MOTORS','#213d58'],['दवाइयाँ','LIFE CARE PHARMACY','#196352'],['साइकिल वर्क्स','KHAN CYCLE WORKS','#9d361c'],['मिष्ठान भंडार','AGGARWAL SWEETS','#b05a19'],['किताब घर','NATIONAL BOOKS','#563850'],['पहाड़ी ढाबा','PAHADI DHABA','#773525'],['सफर','SAFAR TRAVELS','#2a5064'],['होटल','HOTEL MADHUBAN','#433a32'],['चाय की टपरी','CHAI POINT','#842c21'],['पराठे','PUNJAB RASOI','#2f5b51']
];
const sk=canvasTex(2048,2048,(c)=>{
 for(let i=0;i<12;i++){
  c.save();c.translate((i%2)*1024,Math.floor(i/2)*256);
  const [hi,en,bg]=shop[i];
  c.fillStyle=bg;c.fillRect(0,0,1024,256);c.fillStyle='#fff2ca';c.fillRect(0,9,1024,4);c.fillRect(0,240,1024,4);
  c.textAlign='center';c.font='bold 96px "Nirmala UI",Arial,sans-serif';c.fillText(hi,512,127,943);
  c.font='bold 61px Arial';c.fillText(en,512,213,977);c.restore()
 }
 for(let i=0;i<4;i++){
  c.save();c.translate(i*512,1536);
  c.fillStyle=['#1f3031','#293b4d','#302822','#242320'][i];c.fillRect(0,0,512,512);
  for(let j=0;j<8;j++){
   c.fillStyle=['#563629','#bb8560','#806a45','#30725d'][j%4];c.fillRect(8,105+j*46,496,4);
   for(let k=0;k<25;k++){
    c.globalAlpha=.28+hash(53*k+3*j)*.5;c.fillStyle=['#c6945e','#f7e7bf','#92ae80','#be664d','#44a3af'][Math.floor(hash(5*k+j)*5)];
    c.fillRect(9+20*k,74+46*j,15,20+hash(j+19*k)*17)
   }
  }
  c.globalAlpha=1;c.fillStyle='#fcdda8';c.fillRect(36,24,202,9);c.fillRect(285,24,172,9);
  let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#080d12cc');g.addColorStop(.42,'#120f0b66');g.addColorStop(1,'#07080a33');c.fillStyle=g;c.fillRect(0,0,512,512);c.restore()
 }
});
const signsMat=new T.MeshLambertMaterial({map:sk,side:2,emissiveMap:sk,emissive:0xffffff,emissiveIntensity:.26});
function fascia(o,x,y,z,s,w,h,num){
 const sheet=o.signGeo??={pos:[],uv:[],idx:[]},i=sheet.pos.length/3;
 let uv=num<12?[(num%2)*.5,1-(Math.floor(num/2)+1)/8,.5,.125]:[(num-12)/4,0,.25,.25];
 for(let [l,t] of [[0,0],[1,0],[1,1],[0,1]]){
  sheet.pos.push(x+(l-.5)*.31,y+t*h,z+(l-.5)*w*s);
  sheet.uv.push(uv[0]+uv[2]*(.012+l*.976),uv[1]+uv[3]*(.012+t*.976));
 }
 sheet.idx.push(i,i+1,i+2,i,i+2,i+3)
}
function bay(variety){
 const key='window'+variety;
 if(props.has(key))return props.get(key);
 const a=new Batch(),c=variety?0xc6bba2:0xf3e0bb;
 // Local -X points outwards. Recessed glazing and cast lintels.
 a.box(-.014,0,0,.046,1.8,1.87,0x29363b);
 for(let s of [-1,1]){
  a.box(-.044,.078,s*.415,.036,1.45,.769,variety?0x475961:0x3d4844);
  a.box(-.067,0,.89*s,.17,1.86,.084,c);
 }
 a.box(-.082,0,0,.116,1.68,.061,0x878681);
 a.box(-.08,.547,0,.084,.061,1.74,0xd0cdc1);
 a.box(-.111,-.86,0,.34,.142,1.963,0x989288);
 a.box(-.222,.995,0,.72,.101,2.21,0xc9bead);
 if(variety){
  a.box(-.48,-1.16,0,1.18,.14,2.65,c);
  for(let j=-1;j<=1;j++)a.box(-1.047,-.69,j*1.19,.044,.89,.055,0x383b3c);
  for(let j=0;j<4;j++)a.box(-1.05,-.244-.198*j,0,.065,.044,2.45,0x474641);
  for(let k of [-1,1])a.box(-.54,-.24,1.19*k,1.02,.055,.055,0x43463e);
 }else for(let j=0;j<4;j++)a.box(-.13,-.58+j*.34,0,.031,.024,1.79,0x202125);
 let geo=reuse(a.mesh().geometry);props.set(key,geo);return geo
}
function facade(o,x,y,z,s,j,market){
 const b=o.b,q=hash(j*42+37*s),v=hash(j*31+s*245),t=theme(),oldCity=j<360;
 let pal=oldCity?[0xd1b79b,0xb7aba1,0x999991,0xd6b59c,0xb79782,0xc7b9a7,0xb7b3a5,0x95a5a1]:
 (t===2||t===5)?[0xb37952,0xedc299,0xda9c6f,0xeab773]:t===1?[0xf2dba4,0xcb7363,0x79b1b0,0xebe6d3]:[0xa49788,0xc8b393,0x99a69b,0xc6bbaf];
 let floors=market?Math.floor(v*2):1+Math.floor(v*3.87),h=4.17+floors*3.09,w=market?5.95:8.93;
 x+=s*(q*.67+.22);let col=pal[Math.floor(pal.length*q)];
 const wall=(u,v,a,l,m,n,tint)=>b.box(x+s*u,y+v,z+a,l,m,n,tint);
 // Elevation from a variable footprint, inset shop and roof terrace.
 wall(3.4,h/2-.4,0,6.34,h+.8,w,col);
 wall(.01,3.7,0,.91,.29,w+.094,0x9e9685);
 wall(3.45,h+.12,0,6.91,.24,w+.16,0xd3c6ae);
 wall(.14,h+.54,0,.18,.8,w,col);
 for(let f of [-1,1]){
  wall(.13,1.79,(w/2-.17)*f,.77,3.83,.35,0xa09382);
  wall(3.12,h+.5,f*(w/2-.07),6,.75,.18,col);
  wall(-.005,h*.5,f*(w/2-.177),.165,h,.164,0x766f65);
 }
 let shutter=hash(j+s*31)<.33;
 if(shutter){
  wall(.12,1.58,0,.15,3.2,w-.61,0x444848);
  for(let k=0;k<22;k++)wall(.024,.15+k*.123,0,.088,.094,w-.79,[0x736e61,0x6c746c,0x556368,0x7a5541][Math.floor(v*4)])
 }else{
  fascia(o,x-s*.07,y+.16,z,s,w-.63,2.53,12+Math.floor(v*4));
  for(let k of [-1,1])wall(-.27,.57,k*w*.305,.9,.9,w*.238,0x8d5b3c);
  wall(-.23,2.6,0,.98,.16,w-.45,0x4f443b);
  wall(-.35,.081,0,1.34,.25,w-.46,0xb8a592);
  if(q>.4||market){
   for(let i=0;i<12;i++){
    let u=(i/12-.5)*w;
    b.box(x-1.14*s,y+2.73,z+u+w/24,1.98,.075,w/12+.015,i%2?0xd5c8a3:v>.5?0xad5539:0x43685b,0,0,.18*s);
    wall(-2.11,2.49,u+w/24,.071,.163,w/12+.01,i%2?0xc2bca3:v>.5?0xa63825:0x344a41);
   }
  }
 }
 let boardID=hash(j*8+s*21);let num=Math.floor(boardID*shop.length);
 if(j%63===0&&s<0)num=0;
 fascia(o,x-s*.539,y+2.88,z,s,Math.min(w-.32,6.9),1.04,num);
 for(let k=0;k<floors;k++){
  let count=market?2:3;
  for(let i=0;i<count;i++){
   let at=(i-(count-1)*.5)*2.69;
   (o.build[hash(k+j+i*91+s)>.56?1:0]??=[]).push([x+.188*s,y+5.39+k*3.09,z+at,.99,1,1,s>0?0:PI])
  }
  if(v>.57){
   wall(-.071,5.38+k*3.09,-w*.41,.62,.59,.74,0xb6b7a8);
   for(let l=0;l<5;l++)wall(-.394,5.17+.095*l+k*3.09,-w*.41,.048,.027,.6,0x414542)
  }
 }
 if(q>.32){
  let tx=x+s*(1.22+v),tz=z+1.2,r=.72;
  stem(b,[[tx,y+h+.27,tz,r],[tx,y+h+1.53,tz,r],[tx,y+h+1.73,tz,.36],[tx,y+h+1.83,tz,.36]],0x313332,14);
  for(let a=0;a<4;a++)stem(b,[[tx,y+h+.49+a*.28,tz,.75],[tx,y+h+.546+a*.28,tz,.75]],0x414140,14)
 }
 if(!oldCity&&(t===1||t===3||t===4)){
  for(let sign of [-1,1])b.quad([x-s*.44,y+h+.36,z+sign*w*.55],[x+s*7,y+h+.36,z+sign*w*.55],[x+s*7,y+h+2.97,z],[x-s*.44,y+h+2.97,z],t===1?0xa05239:0x4b645e)
 }
}
function cityDetails(o){
 const {b,root,start}=o;
 for(let d=start;d<start+96;d+=3){
  let st=segment(d),w=width(d),x=road(d),y=height(d);
  if(d<46||viaBridge(d)!==null||atJunction(d)||pitDist(d)<33)continue;
  for(let s of [-1,1]){
   const r=hash(d*31+s),u=x+s*(w+1.05);
   if(st<=1){
    if(d%24===0){
     const xp=x+s*(w+2.16);
     stem(b,[[xp,y,z0(d),.142],[xp,y+7.94,-d,.094]],0x5b5345);
     b.box(xp,y+7.7,-d,1.57,.088,.084,0x4a4441);
     for(let i=0;i<3;i++){
      let dx=s*(i-1)*.612,pt=[xp+dx,y+7.83,-d];
      for(let k=1;k<=5;k++){
       let p=k/5,xx=road(d+24)+s*(width(d+24)+2.16);
       let next=[lerp(xp,xx,p)+dx,lerp(y,height(d+24),p)+7.83-(.49+i*.13)*sin(p*PI),-d-24*p];
       b.bar(pt,next,.032,0x22242b);pt=next
      }
     }
    }
    if((s<0?d%24===12:d%27===0)&&Math.abs(d-94)>5)seedTree(o,x+s*(w+1.21),y-.08,-d,4.53+2.03*r);
    if(d%12===0){
     for(let k=0;k<6;k++)b.box(x+s*(w+.63),y+.023,-d+k*.127,.422,.027,.08,0x363b3c);
    }
    if(d%6===0&&r>.6)o.plant.push(['shrub',u,y-.02,-d,.55+r*.38]);
   }else if(st!==4&&d%12===0){
    for(let i=0;i<2;i++)b.bar([u,y+.36+i*.21,-d],[road(d+12)+s*(width(d+12)+1.05),height(d+12)+.36+i*.21,-d-12],.073,0x7d898c);
    b.box(u,y+.49,-d,.094,1.08,.093,0x6c7478);b.box(u,y+.83,-d,.19,.117,.081,s<0?0xf9e7ac:0xd84420)
   }
  }
 }
}
function z0(d){return -d}
// End radii and the windscreen rake follow the width of the vehicle.
function coach(b,w,d,col,tuk){
 let last,glass=0x26383d,roof=tuk?0xeeb52c:0xe0d8c9;
 function profile(y,a,f,r,c){
  let rim=[];
  for(let j=0;j<24;j++){
   const q=PI*j/12,rad=tuk?.49:.26;
   const x=Math.sign(cos(q))*(a*w*.5-rad)+cos(q)*rad;
   rim.push([x,y,sin(q)<0?-d*f*.5+rad+sin(q)*rad:d*r*.5-rad+sin(q)*rad])
  }
  if(last)for(let j=0;j<24;j++)b.quad(last[j],rim[j],rim[(j+1)%24],last[(j+1)%24],c);
  last=rim
 }
 profile(.31,.84,.85,.93,0x232a2f);profile(.41,.99,.95,.975,0x242425);profile(.58,1,.99,.995,col);
 profile(.86,.99,1,1,col);profile(1.02,.975,.96,.999,col);profile(1.066,.97,.95,.999,0x202a30);
 profile(1.67,.933,tuk?.69:.956,.979,glass);profile(1.743,.97,tuk?.721:.969,.992,roof);
 profile(1.879,.94,tuk?.739:.98,1,roof);profile(1.988,.8,tuk?.65:.852,.89,roof);
 for(let k=0;k<24;k++)b.tri(last[k],last[(k+1)%24],[0,2.026,.08],roof);
 for(let s of [-1,1]){
  for(let j=0;j<(tuk?2:7);j++){
   let z=tuk?-.54+j*1.3:j*.94-2.82;
   b.bar([s*w*.477,1.03,z],[s*w*.462,1.76,z],tuk?.076:.095,tuk?roof:0x242b30)
  }
  b.bar([s*w*.37,.99,-d*.479],[s*w*.364,1.73,-d*(tuk?.339:.465)],.059,roof);
  b.bar([s*w*.454,1.13,-d*.418],[s*w*.56,1.314,-d*.399],.024,0x212528);
  b.bar([s*w*.56,1.285,-d*.399],[s*w*.56,1.413,-d*.399],.091,0x22252b)
 }
 for(let j=0;j<3;j++)b.bar([-.32,.52+j*.076,d*.5],[.32,.52+j*.076,d*.5],.028,0x262827)
}
function blockProps(o){
 let {root,start,signGeo}=o;
 for(let i=0;i<2;i++)if(o.build[i])instances(o,'Balconies',bay(i),solid,o.build[i],false,true);
 if(signGeo){
  let g=new T.BufferGeometry();
  g.setIndex(signGeo.idx);g.setAttribute('position',new T.Float32BufferAttribute(signGeo.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(signGeo.uv,2));g.computeVertexNormals();
  let m=new T.Mesh(g,signsMat);m.receiveShadow=true;root.add(m)
 }
}
