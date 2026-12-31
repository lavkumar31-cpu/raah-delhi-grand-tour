// All dimensions in mm. +X is rider's right, -Z forward, Y up. Surfaces are authored at ride height.
const pi=Math.PI, tau=pi*2,{sin,cos,abs,pow,sign,round}=Math, V=(...a)=>new T.Vector3(...a),mix=(x,y,u)=>x+(y-x)*u,sp=(x,n)=>sign(x)*abs(x)**n,sides=[-1,1];
const black=0x181b1f,iron=0x38414a,alloy=0xafb6bb,steel=0x838c92,chrome=0xe1e2df,brass=0xc99347,rubber=0x242425,white=0xffffff,carbon=0x101318,red=0xc1130a;
const parts=[],paints={paint:[.48,.24],steel:[.86,.32],chrome:[.98,.155],rubber:[.03,.82],hide:[.015,.61],plastic:[.09,.46],frame:[.55,.38],visor:[.32,.11],light:[0,.27],tail:[0,.4],left:[0,.33],right:[0,.33],jacket:[.04,.76],accent:[.29,.26],mirror:[1,.055]};
let node='chassis',level=2;
const at=(name,l=2)=>{node=name;level=l};
function push(g,col,mat='plastic',tier=level){
 if(!paints[mat])throw Error(mat);
 if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);
 if(!g.attributes.normal)g.computeVertexNormals();
 parts.push({g,col:new T.Color(col),mat,tier,node})
}
function grid(n,m,calc,c,f,closed=false,tier=level){
 let pts=[],indices=[],uv=[],ss=0,tt=Array(n+1).fill(0),prev=[];
 for(let j=0;j<=m;j++){
 let row=[],u=0;
 for(let i=0;i<=n;i++){
 let p=calc(i/n,j/m,i,j);if(!p.every(Number.isFinite))throw Error([node,c,p]);
 if(i)u+=V(...p).distanceTo(V(...row[i-1]));
 if(j)tt[i]+=V(...p).distanceTo(V(...prev[i]));
 pts.push(...p);row.push(p);uv.push(u/238,tt[i]/238);
 if(j&&i){let k=j*(n+1)+i;indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }prev=row
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 if(closed){let a=g.attributes.normal;for(let j=0;j<=m;j++){
 let q=j*(n+1),p=q+n,r=V().fromBufferAttribute(a,q).add(V().fromBufferAttribute(a,p)).normalize();
 a.setXYZ(q,r.x,r.y,r.z);a.setXYZ(p,r.x,r.y,r.z)
 }}
 push(g,c,f,tier);return g
}
function spline(a,q){
 let u=Math.min(a.length-1.000001,Math.max(0,q)*(a.length-1)),j=Math.floor(u),t=u-j;
 let l=a[Math.max(j-1,0)],r=a[Math.min(j+2,a.length-1)];
 return a[j].map((v,i)=>{let x=l[i]||0,y=a[j+1][i]||0,z=r[i]||0;return v+.5*t*(y-x+t*(2*x-5*v+4*y-z+t*(3*(v-y)+z-x)))})
}
// Longitudinal/vertical forming dies [station,base,crown,half-width,offset,camber]
function skin(rows,c,f='plastic',axis='z',p=.76,n=32,sub=3){
 grid(n,(rows.length-1)*sub,(u,v)=>{
 let [z,b,t,w,x=0,k=0]=spline(rows,v),h=sp(sin(u*tau),p),a=x+w*sp(cos(tau*u),p)*(1+k*h),y=mix(b,t,.5+.5*h);
 return axis=='y'?[a,z,-y]:axis=='x'?[z,y,-a]:[a,y,z]
 },c,f,true)
}
function basis(a,b){
 let w=V(...b).sub(V(...a)).normalize(),u=V(...(abs(w.x)>.96?[0,1,0]:[1,0,0]));
 u.addScaledVector(w,-u.dot(w)).normalize();return [u,w.clone().cross(u),w]
}
// Turned contours including reliefs / lips. Cross sections are axial millimetres and tool radius.
function turned(a,b,profile,c,f='steel',n=20,tier=level){
 let [u,v,w]=basis(a,b),o=V(...a);
 grid(n,profile.length-1,(t,l,i,j)=>{
 let [z,r]=profile[j];return o.clone().addScaledVector(w,z).addScaledVector(u,cos(t*tau)*r).addScaledVector(v,sin(t*tau)*r).toArray()
 },c,f,true,tier)
}
function pipe(a,b,r,c=steel,f='steel',n=12,tier=level,r2=r){
 let len=V(...a).distanceTo(V(...b));turned(a,b,[[0,r],[len,r2]],c,f,n,tier)
}
function routePipe(pts,r,c=steel,f='steel',segments=8,res=3,tier=level){
 let path=new T.CatmullRomCurve3(pts.map(q=>V(...q))),m=(pts.length-1)*res,frames=path.computeFrenetFrames(m,false),o=path.getSpacedPoints(m);
 grid(segments,m,(t,v,i,j)=>o[j].clone().addScaledVector(frames.normals[j],cos(t*tau)*r).addScaledVector(frames.binormals[j],sin(t*tau)*r).toArray(),c,f,true,tier)
}
const bolt=(p,ax,r=5,col=chrome,tier=1)=>{
 let [x,y,z]=p,end=[x+ax[0],y+ax[1],z+ax[2]];
 turned(p,end,[[0,r*1.23],[r*.22,r*1.21],[r*.29,r],[r*.8,r],[r*.95,r*.79],[r*.95,r*.44],[r*.53,r*.41]],col,'steel',6,tier)
};
function die(points,base,thickness,c,f='plastic',plane='x',bevel=1,holes=[],tier=level,warp=null){
 let shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
 for(let [x,y,r] of holes){let h=new T.Path();h.absarc(x,y,r,0,tau,true);shape.holes.push(h)}
 let g=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:5});
 let a=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<a.count;i++){let u=a.getX(i),v=a.getY(i),h=base+a.getZ(i);
 let p=plane==='x'?[h,v,-u]:plane==='y'?[u,h,-v]:[u,v,h];if(warp)p=warp(...p);
 a.setXYZ(i,...p);uv.setXY(i,uv.getX(i)/238,uv.getY(i)/238)}
 g.computeVertexNormals();push(g,c,f,tier)
}
function edge(pts,s,x,th,c,f='plastic',bevel=1,holes=[],tier=level,warp=null){
 die(pts.map(([z,y])=>[-z,y]),s*x-th/2,th,c,f,'x',bevel,holes.map(([z,y,r])=>[-z,y,r]),tier,warp)
}
function cham(x,y,w,h,r){
 return [[x-w/2+r,y-h/2],[x+w/2-r,y-h/2],[x+w/2,y-h/2+r],[x+w/2,y+h/2-r],[x+w/2-r,y+h/2],[x-w/2+r,y+h/2],[x-w/2,y+h/2-r],[x-w/2,y-h/2+r]]
}
const axle=(p,s=1)=>[p[0]+s,p[1],p[2]],up=[0,1,0],aft=[0,0,1],nose=[0,0,-1];
function ringX(x,y,z,r,w,h,c,f='steel',n=52,tier=level){turned([x,y,z],[x+1,y,z],[[-w/2,r-h],[-w/2,r],[w/2,r],[w/2,r-h],[-w/2,r-h]],c,f,n,tier)}
const polar=(x,y,z,r,t)=>[x,y+r*cos(t),z+r*sin(t)];
