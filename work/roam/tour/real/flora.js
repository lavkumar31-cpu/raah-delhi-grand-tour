const leafMap=canvasTex(1024,1024,c=>{
 const rng=(()=>{let seed=4;return()=>((seed=seed*16807%2147483647)/2147483647)})();
 function line(x,y,a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 function leaf(x,y,a,w,l,col){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-w,-l*.52,0,-l);c.quadraticCurveTo(w,-l*.42,0,0);c.fill();c.restore()}
 for(let i=0;i<41;i++){
  let ax=256,ay=468-i*7,bx=252+(rng()-.5)*384,by=55+rng()*306;
  line(ax,ay,bx,by,2+rng()*3,'#655842');
  for(let j=0;j<104;j++){
   let x=bx+63*(rng()+rng()-1),y=by+72*(rng()+rng()-1);
   let l=21+rng()*34+(1-y/480)*17;
   leaf(x,y,(rng()-.5)*4,7+10*rng(),13+rng()*28,'hsl('+(64+rng()*36)+',34%,'+l+'%)')
  }
 }
 c.save();c.translate(512,0);
 for(let i=0;i<144;i++){
  let v=i/144,y=494-478*v,d=1-v;
  line(256,y,256,y-6,3+d*9,'#909445');
  for(let s of [-1,1]){
   let x=256+s*(52+134*sin(v*2.95)+rng()*33)*(1-.5*v);
   c.fillStyle='hsl('+(74+28*rng())+',52%,'+(22+29*rng())+'%)';c.beginPath();c.moveTo(256,y);
   c.quadraticCurveTo(x,y-45,x+s*12,y+38-83*v);c.quadraticCurveTo(x-s*39,y-13,256,y+12);c.fill()
  }
 }
 c.restore();c.save();c.translate(0,512);
 for(let i=0;i<470;i++){
  let x=60+390*rng(),s=rng()-.5,h=64+(1-Math.abs(s)*1.3)*410*rng();
  let col='hsl('+(56+33*rng())+',43%,'+(19+rng()*45)+'%)';
  c.fillStyle=col;c.beginPath();c.moveTo(x,498);c.quadraticCurveTo(x+s*45,480-h*.6,x+126*s,493-h);
  c.quadraticCurveTo(x+12+s*54,480-h*.58,x+9,498);c.fill();
 }
 c.restore();c.save();c.translate(512,512);
 for(let j=0;j<130;j++){
  let dy=j*3.31,w=(1-j/139)*232;
  for(let s of [-1,1]){
   let x=256+s*w*(.7+.32*rng()),y=461-dy;
   line(256,y,x,y-23,4,'#574536');
   for(let k=0;k<32;k++)leaf(256+(x-256)*rng(),y+11*rng(),s*(.2+rng()*1.4),5,10+35*rng(),'hsl(106,30%,'+(17+38*rng())+'%)')
  }
 }
 c.restore()
});
leafMap.anisotropy=2;
const leaves=new T.MeshLambertMaterial({map:leafMap,side:T.DoubleSide,alphaTest:.39,vertexColors:true});
leaves.onBeforeCompile=s=>{
 s.uniforms.wind=gust;
 s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 gustPos=(instanceMatrix*vec4(position,1.)).xyz;
 transformed.x+=position.y*.016*sin(wind*1.67+gustPos.x*1.7+gustPos.z*.71)+.006*position.y*sin(4.8*wind+position.x*5.);`)
};
const plantGeo=new Map(),props=new Map();
function reuse(geo){geo.userData.fleet=1;return geo}
function makePlants(spec){
 let pos=[],uv=[],colors=[],index=[];
 function card(x,y,z,w,h,a,inc,tile,col,sag=0){
  const off=pos.length/3,rows=tile===1?6:2;
  for(let i=0;i<=rows;i++)for(let side of [-1,1]){
   let u=i/rows,r=sin(inc)*u*h,hw=side*w*.5;
   pos.push(x+cos(a)*hw+sin(a)*r,y+cos(inc)*u*h-sag*u*u,z-sin(a)*hw+cos(a)*r);
   uv.push((tile%2+(side===1?.994:.006))*.5,(1-Math.floor(tile/2)+.006+u*.987)*.5);
   let f=(.51+.62*u)*col;colors.push(f,f,f)
  }
  for(let j=0;j<rows;j++){let q=off+j*2;index.push(q,q+1,q+2,q+1,q+3,q+2)}
 }
 const seed=spec.endsWith('B')?59:4;
 if(spec==='palm'){
  for(let j=0;j<17;j++)card(.097,.81,0,.19,.47+.105*hash(j+4),2.4*j,.38+.89*hash(j+1),1,.91+hash(j)*.4,.2+.175*hash(j+8));
 }else if(spec==='pine'){
  for(let j=0;j<6;j++)card(0,.051,0,.61,1,j*.527,.017,3,1.14);
 }else if(spec==='grass'){
  for(let j=0;j<3;j++)card(0,0,0,1.7,.92,j*1.048,.06,2,1.17);
 }else{
  let bush=spec==='shrub',n=bush?6:14;
  for(let j=0;j<n;j++){
   let a=j*2.4+seed,w=hash(j+seed*14),r=(j/n)**.5*(bush?.39:.308);
   card(sin(a)*r,(bush?.23:.716)-r*.55-w*.128,cos(a)*r,bush?.94:.51+w*.126,bush?.77:.40+.172*w,a+2*w-.84,(j<5?.035:.32)+w*.49,0,.84+w*.37)
  }
 }
 const g=new T.BufferGeometry();
 g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();let normal=g.attributes.normal;
 for(let i=0;i<normal.count;i++)normal.setXYZ(i,.28*normal.getX(i),.87,.31*normal.getZ(i));
 return reuse(g)
}
function instances(o,kind,g,mat,items,shade,near=false){
 if(!items.length)return;
 let m=new T.InstancedMesh(g,mat,items.length),tmp=new T.Object3D();
 for(let i=0;i<items.length;i++){
  const [x,y,z,w,h,l,a,col]=items[i];tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.y=a;tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);if(col!==undefined)m.setColorAt(i,color(col))
 }
 m.name=kind;m.castShadow=shade;m.receiveShadow=true;m.computeBoundingSphere();o.root.add(m);
 if(near)(o.root.userData.detail??=[]).push(m);
 return m
}
function stem(b,rows,c,n=6){
 let prev;
 for(let [x,y,z,r] of rows){
  const ring=[];
  for(let j=0;j<n;j++)ring.push([x+r*cos(j*2*PI/n),y,z+r*sin(j*2*PI/n)]);
  if(prev)for(let i=0;i<n;i++)b.quad(prev[i],ring[i],ring[(i+1)%n],prev[(i+1)%n],c);
  prev=ring
 }
}
function seedTree(o,x,y,z,h,palm=false){
 let f=hash(x+z*3),kind=palm?'palm':sandy()?'crownA':theme()===3||theme()===6?'pine':f>.44?'crownA':'crownB';
 if(-z<350)kind=f>.37?'crownA':'crownB';
 if(theme()===4&&route.i!==10&&-z>route.len*.38&&segment(-z)>1&&hash(z+x)>.266)return;
 if(-z>450&&!alpine(-z)&&segment(-z)>1)y=bank(-z,Math.abs(x-road(-z))-width(-z),Math.sign(x-road(-z)))-.186;
 o.plant.push([kind,x,y,z,h]);
}
function plantBlock(o){
 let groups={};const put=(k,a)=>{(groups[k]??=[]).push(a)};
 for(let [kind,x,y,z,h] of o.plant){
  const f=hash(z*3+x),g=hash(x*7+z);
  if(kind==='rock'){put(kind,[x,y,z,h,.42*h+g*.47,h*.72,6*f]);continue}
  let trunk=kind==='palm',tree=kind!=='shrub'&&kind!=='grass',narrow=sandy()&&-z>385;
  if(narrow&&tree&&!trunk)h*=.74;
  const hue=kind==='grass'?(narrow?0xf8c185:0xc4c586):trunk?0xcbd8a1:narrow?0xefcc8f:[0xa0bc96,0xd4d298,0x96a992,0xabbf89][Math.floor(g*4)];
  let br=kind==='shrub'?1.33:tree&&narrow?1.47:1;
  put(kind,[x,y,z,h*br,h*(.93+g*.13),h*br,trunk?0:6*f,hue]);
  if(tree){
   const k=trunk?.097*h:0, tall=trunk?.83:.69,r=h*.021;
   stem(o.b,[[x,y-.3,z,r*1.36],[x+.39*k,y+.25*h,z+r*f,r],[x+.84*k,y+.58*h,z,r*.78],[x+k,y+tall*h,z,r*.52]],0x57473a);
   if(!trunk&&kind!=='pine')for(let m=0;m<5;m++){
    let a=m*2.4+f,dx=sin(a)*h*.24,dz=cos(a)*h*.24;
    stem(o.b,[[x,y+(.25+.043*m)*h,z,r*.53],[x+dx*.52,y+h*.47,z+dz*.52,r*.34],[x+dx,y+h*(.58+g*.13),z+dz,r*.096]],0x574637,4)
   }
  }
 }
 for(let [k,list] of Object.entries(groups)){
  if(k==='rock'){
   if(!plantGeo.has(k)){
    const g=new T.IcosahedronGeometry(.65,1),p=g.attributes.position;
    for(let i=0;i<p.count;i++){let v=V().fromBufferAttribute(p,i),n=sin(v.x*17+v.z*22)*.14+1;v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z)}
    g.computeVertexNormals();let mesh=new Batch();mesh.v=Array.from(p.array);mesh.c=mesh.v.map((_,i)=>[.51,.37,.25][i%3]);plantGeo.set(k,reuse(mesh.mesh().geometry));
   }
   instances(o,k,plantGeo.get(k),land,list,false);continue
  }
  if(!plantGeo.has(k))plantGeo.set(k,makePlants(k));
  instances(o,k,plantGeo.get(k),leaves,list,k!=='grass'&&k!=='shrub',k==='grass'||k==='shrub')
 }
}
