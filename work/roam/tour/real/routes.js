const reliefGrid=atob('/*RELIEF*/');
function elevationGrid(u,v){
 const x=Math.floor(u),z=Math.floor(v),a=u-x,b=v-z;
 const sample=(i,j)=>reliefGrid.charCodeAt((i&127)+128*(j&127))/255;
 return lerp(lerp(sample(x,z),sample(x+1,z),a),lerp(sample(x,z+1),sample(x+1,z+1),a),b)-.5
}
function bank(a,r,s,base){
 const t=theme(),h=height(a),f=smooth((a/route.len-.22)*5);
 const u=a*.043,v=r*.153+s*3.4;
 let ridge=1-Math.abs(sin(u*.86+v*.43+.8*sin(u*.24-v*.51)));
 let erode=.46*sin(u*1.58+v*.82)+.19*sin(u*3.38-v*.67)+.096*sin(u*7+v*2.685);
 let shape=1.3+sin(u*.51+v*.29)+ridge*.91+erode*.475+.87*elevationGrid(a*.37,r*.91+s*4);
 let rise=(1-Math.exp(-Math.max(0,r-4)*.039));
 if(t===5)shape=1.28+sin(u*.49+v*.54+.5*sin(v*.52))+.226*sin(u*.92+v*.96);
 const amp=route.i===10?.85:[15,3.1,5.6,17,9,6,14,17][t]||5;
 return h+rise*(.86+amp*f)*shape*(t===4?.88:1)-.1
}
const streamMat=new T.MeshLambertMaterial({transparent:true,depthWrite:false,side:2,color:0xe1eff4});
worldShader(streamMat,'cascade',{time:gust,rock:{value:maps.height}},'uniform float time;uniform sampler2D rock;',`
 vec2 uv=vec2(rp.z*.74,rp.y*.088+time*1.22);
 float spray=texture2D(rock,uv).r*.65+texture2D(rock,uv*2.33).r*.35;
 diffuseColor.a=smoothstep(.25,.71,spray)*.87;
`);
function falls(o,sign,d){
 let f=new Batch(),x=road(d)+sign*(width(d)+9),y=height(d),z=-d;
 for(let i=0;i<12;i++){
  const a=i*.48-2.9,b=a+.49,j=.17*hash(i),path=(t,h)=>[x+sign*(h*h*.015+j-3.2+t*.41),y+h,z+t*(1.18-h*.036)];
  for(let n=-1;n<14;n++)f.quad(path(a,n),path(a,n+1),path(b,n+1),path(b,n),0xfafafa);
  if(i%2===0)for(let y0 of [2.36,6.53,10.46])o.rock(x+sign*(3.63+y0*.19+a*.42),y+y0,z+1.34*a,9.9+hash(i)*1.8)
 }
 let m=f.mesh(streamMat);m.name='Monsoon cascade';o.root.add(m)
}
function viaduct(o,d){
 const b=o.b,x=road(d),y=height(d);
 for(let s of [-1,1]){
  const u=x+s*(width(d)+1.41);
  stem(b,[[u,y-.34,-d,1.04],[u,y+.58,-d,1.04],[u,y+.76,-d,.82],[u,y+5.5,-d,.82],[u,y+6.44,-d,1.38]],0xa8a49d,12);
  b.box(u,y+6.58,-d,2.84,.56,5.8,0xc2bdb3);
  for(let i=0;i<2;i++)b.box(x,y+7.4,-d+s*(1.1+i*.88),44,1.24,.51,0x928b82);
  b.box(x,y+8.48,-d+s*2.82,43,1.38,.25,0xbfbab1);
  b.box(x,y+8.46,-d+s*2.965,43,.171,.043,0x893134);
  for(let k=-2;k<3;k++)b.box(x+k*9,y+9.58,-d+s*2.82,.066,.86,.066,metal);
  for(let k=0;k<3;k++)b.box(x,y+9.26+k*.34,-d+s*2.82,43,.041,.044,metal)
 }
 b.box(x,y+7.96,-d,43,.38,5.78,0xaeaba2);
 b.box(x,y+8.99,-d+3,2,.43,.057,0x153965);
}
const people=[];
function terrain(o){
 const {start,b}=o,t=theme(),snowy=alpine(start),tea=t===4&&route.i!==10;
 if(start===192)viaduct(o,232);
 if(tea&&start>route.len*.4)o.plant=o.plant.filter(([kind,x,y,z])=>x>road(-z)||Math.abs(-z-72-384*Math.round((-z-72)/384))>16);
 if(snowy){
  for(let d=start;d<start+96;d+=12){
   if(pitDist(d)<32||viaBridge(d)!==null||atJunction(d))continue;
   let x=road(d),w=width(d),y=height(d);
   if(d%288===0&&(t===0||t===7))bunting(b,x,y,-d,w+1.4);
   if(segment(d)===1)continue;
   if(t===3||t===6)for(let s of [-1,1]){
    if(s===1&&lakeWeight(d)>.2)continue;
    let f=hash(d+s);
    o.plant.push(['pine',x+s*(w+2.55+3*f),y-.42,-d,4.53+f*4.8]);
   }else if(d%24===0)o.rock(x-w-3.7,y+.19,-d,1.48+4*hash(d));
  }
  return
 }
 for(let d=start;d<start+96;d+=3){
  if(d<51||viaBridge(d)!==null||atJunction(d)||pitDist(d)<33)continue;
  const x=road(d),w=width(d),y=height(d),st=segment(d);
  if(st<2){
   if(d%66===6&&Math.abs(d-232)>9){
    let j=Math.trunc(d/66),s=j%2?1:-1;
    let m=vehicle(2,j+1);locate(m,d,s*(w+1.19),.106);if(s>0)m.rotation.y+=PI;
    m.scale.setScalar(.92);o.root.add(m)
   }
   continue
  }
  if(tea&&st===3&&d%384===72)falls(o,-1,d);
  for(let s of [-1,1]){
   let f=hash(d+s),g=hash(d*3+s*72);
   if(s===1&&coast()&&d>route.len*.39)continue;
   let pos=x+s*(w+1.32+1.05*f);
   if(f>.13)for(let j=0;j<3;j++)o.plant.push(['grass',pos+j*s*.29,y-.09,-d+j*.87,.24+.46*hash(d+j*s)]);
   if(tea&&d>route.len*.4&&st===3){
    if(s<0&&Math.abs(d-72-384*Math.round((d-72)/384))<6)continue;
    for(let j=0;j<6;j++)for(let k=0;k<2;k++){
     let r=3.54+j*2.18+.61*sin(d*.102+j*.12),a=d+k*1.5;
     o.plant.push(['shrub',road(a)+s*(width(a)+r),bank(a,r,s)-.14,-a,1.41+g*.17])
    }
   }else if(g>(sandy()?.84:.37)){
    let r=3.2+g*6;
    o.plant.push(['shrub',x+s*(w+r),bank(d,r,s)-.1,-d,.79+1.27*g])
   }
   if(t===1&&f>.71&&d>route.len*.34)seedTree(o,x+s*(w+8.33),bank(d,8.33,s),-d,6.1+f*4.7,true);
   if((t===2||t===5)&&d%288===0&&d>route.len*.52&&s===(hash(d)>.5?1:-1)){
    let xx=x+s*(w+13.7),yy=bank(d,13.7,s);
    stem(b,[[xx,yy-4,-d,3.2],[xx,yy+3.83,-d,2.8],[xx,yy+4.39,-d,3],[xx,yy+4.7,-d,3]],0xca9162,16);
    for(let j=0;j<10;j++){let a=2*PI*j/10;b.box(xx+2.67*sin(a),yy+4.72,-d+2.67*cos(a),1,.94,.79,0xd19a68,0,a)}
   }
  }
 }
}
// Pool pedestrians. Their gait follows the shared trip clock, independent of frame rate.
function extras(p,now){
 let t=Math.max(0,runTime);
 for(let i=0;i<4;i++){
  const s=i%2?1:-1,a=i*25+7+s*t*(1.08+i*.057),d=a+Math.ceil((p.d-a-6)/101)*101;
  let w=people[i];if(w)w.visible=false;
  if(d<49||d-p.d>57||segment(d)>1||atJunction(d)||pitDist(d)<31||qLevel()===0)continue;
  if(!w){
   w=people[i]=pedestrian(i);scene.add(w);
   w.scale.setScalar(.94+hash(i)*.095)
  }
  let pos=width(d)+1.51+.17*sin(d*.346);if(Math.abs(d-232)<2.05||Math.abs(d-6-66*Math.round((d-6)/66))<2)pos+=.94;
  locate(w,d,s*pos,.049);if(s<0)w.rotation.y+=PI;w.visible=true;
  w.geometry=pedFrames.get(i)[Math.floor((t*(1.04+i*.04)+i*.23)*16)%16];
 }
}
// Bake 16 phases of a walking cycle. Each entire person is one indexed-time draw.
const pedFrames=new Map();
function pedestrian(id){
 const suit=[0x8e5939,0x27726a,0xbc8444,0x7a273f][id],skin=0xa95e38,ink=0x22201f;
 const frames=[];
 for(let j=0;j<16;j++){
  const b=new Batch(),f=sin(j*PI/8),y=.028*Math.abs(f);
  function form(x,h,z,rows,col,angle=0){
   let prev;
   for(let [v,w,l,d=0,dx=0] of rows){
    let ring=[];
    for(let k=0;k<10;k++){
     let u=k*PI/5,t=cos(u)*l+d;
     ring.push([x+sin(u)*w+dx,h+v*cos(angle)-t*sin(angle),z+v*sin(angle)+t*cos(angle)])
    }
    if(prev)for(let k=0;k<10;k++)b.quad(prev[k],ring[k],ring[(k+1)%10],prev[(k+1)%10],col);
    prev=ring
   }
  }
  form(0,y,0,[[.843,.165,.113],[.919,.177,.14],[1,.159,.127],[1.2,.194,.141,-.022],[1.353,.229,.119],[1.406,.113,.081],[1.42,0,0]],suit);
  form(0,y,0,[[1.36,.061,.066],[1.46,.068,.085,-.013],[1.514,.097,.107,-.046],[1.59,.116,.124,-.035],[1.682,.086,.1,-.023]],skin);
  form(0,y,0,[[1.52,.094,.063,.021],[1.594,.116,.121,-.017],[1.655,.115,.129,-.029],[1.714,.078,.102,-.023],[1.739,0,0]],ink);
  for(let s of [-1,1]){
   let a=.41*f*s-.09,h=.946+y,leg=0x273645;
   form(.093*s,h,0,[[0,.101,.11],[-.106,.103,.118],[-.35,.079,.081],[-.449,.07,.082]],leg,a);
   let u=h-.42*cos(a),v=-.42*sin(a),angle=a+.163+.48*Math.max(0,f*s);
   form(.093*s,u,v,[[.039,.069,.079],[-.121,.078,.087],[-.34,.052,.058],[-.452,.069,.071]],leg,angle);
   form(.093*s,u-.41*cos(angle),v-.41*sin(angle),[[.016,.057,.063],[-.044,.071,.132,-.049],[-.089,.075,.149,-.067],[-.094,0,0]],ink);
   let q=-.47*f*s+.106;
   form(.223*s,1.344+y,0,[[.042,0,0],[-.016,.088,.087],[-.183,.074,.083,0,.027*s],[-.302,.064,.061,0,.041*s]],suit,q);
   form(.269*s,1.344+y-.279*cos(q),-.279*sin(q),[[0,.062,.064],[-.16,.05,.042],[-.251,.032,.035],[-.31,.036,.052],[-.372,0,0]],skin,q+.24)
  }
  frames.push(reuse(b.mesh().geometry))
 }
 pedFrames.set(id,frames);let m=new T.Mesh(frames[0],solid);m.name='Pedestrian';m.castShadow=m.receiveShadow=true;return m
}
