function mesh(id){
 let start=id*500,end=Math.min(start+500,G.length),root=new T.Group(),b=new Batch(),ground=new Batch(),o=VISTA.makeBlock(root,b,start);
 o.custom=true;root.name='GPS '+id;let A=G.a;
 function pt(r,x=0,y=0){return [r.x+cos(r.angle)*x,r.y+y-.012*Math.abs(x),r.z+sin(r.angle)*x]}
 function sign(r,label,x,h,w,color='#174d42'){
  board(root,label,...pt(r,x,h),w,w*.225,color,'#fff',-r.angle);
  b.bar(pt(r,x,-.4),pt(r,x,h),.105,metal)
 }
 let rows=[G.at(start)],knots=[start];
 for(let i=G.locate(start);i<A.length-1&&A[i].d<end;i++){
  if(A[i].d>start)knots.push(A[i].d);
  let count=G.dense[i]?.length||0;
  for(let j=1;j<=count;j++){let t=lerp(A[i].d,A[i+1].d,j/(count+1));if(t>start&&t<end)knots.push(t)}
 }
 knots.push(end);
 for(let j=1;j<knots.length;j++){
  let l=knots[j-1],u=knots[j],p=G.at(l),q=G.at(u),steps=Math.max(1,Math.ceil((u-l)/(Math.abs(wrap(q.angle-p.angle))>.13?1.1:4)));
  for(let k=1;k<=steps;k++)rows.push(G.at(k===steps?u:l+(u-l)*k/steps))
 }
 root.userData.road=rows;
 const near=[];
 for(let d=Math.max(0,start-1350);d<Math.min(end+1350,G.length);d+=9)near.push(G.at(d));
 function relief(r,s,j){
  let i=r.i,k=(j===26?3:5)+(s===1?1:0);
  let delta=lerp(A[i].row[k],A[i+1].row[k],r.frac)-r.h;
  let h=(r.f[4]?-6:0)+(j<20?-.3:delta-1);
  let v=pt(r,s*(r.w+j),h);
  if(j>9)for(let f of near){
   if(Math.abs(f.d-r.d)<j*.65||f.f[5]||f.f[4])continue;
   let dx=v[0]-f.x,dz=v[2]-f.z;
   let allowed=Math.max(-1.5,(Math.sqrt(dx*dx+dz*dz)-f.w-15)*.20);
   if(v[1]>f.y+allowed)v[1]=f.y+allowed
  }
  return v
 }
 function edge(r,s){return [pt(r,s*r.w,-.051),pt(r,s*(r.w+1.4),-.156),relief(r,s,26),relief(r,s,89),pt(r,s*285,-126)]}
 if(start===0||end===G.length){
  function apron(p,s){
   const q={...p,x:p.x+s*58*sin(p.angle),z:p.z-s*58*cos(p.angle)};
   b.quad(pt(p,-p.w,-.012),pt(p,p.w,-.012),pt(q,q.w,-.012),pt(q,-q.w,-.012),0x55595f);
   ground.quad([p.x-95,p.y-.84,p.z-95],[p.x+95,p.y-.84,p.z-95],[p.x+95,p.y-.84,p.z+95],[p.x-95,p.y-.84,p.z+95],route.ground)
  }
  if(!start)apron(rows[0],-1);
  if(end===G.length){apron(rows.at(-1),1);sign(rows.at(-1),route.to.toUpperCase(),-rows.at(-1).w-2,2.3,5)}
 }
 for(let j=G.locate(start);j<A.length&&A[j].d<end;j++){
  if(!G.arms[j]||A[j].d<start)continue;
  let p=G.at(A[j].d);
  for(let [east,north,service] of G.arms[j]){
   let norm=Math.hypot(east,north),len=Math.min(norm,70);
   if(len<1.5)continue;
   let u={...p,angle:Math.atan2(east,north)},v={...u,x:u.x+east/norm*len,z:u.z-north/norm*len},w=service?1.62:2.75;
   b.quad(pt(u,-w,-.07),pt(u,w,-.07),pt(v,w,-.115),pt(v,-w,-.115),0x666662)
  }
 }
 let edge0=[edge(rows[0],-1),edge(rows[0],1)];
 for(let i=1;i<rows.length;i++){
  let p=rows[i-1],q=rows[i],f=p.f;
  const paint=(a,c,v,w,color=0xfff2d1,y=.034)=>o.lines.quad(pt(p,a,y),pt(p,c,y),pt(q,w,y),pt(q,v,y),color);
  for(let s of [-1,1]){
   let x=p.w*s,z=q.w*s;
   let roadBatch=/gravel|dirt|unpaved|earth|mud/.test(f[7])?(o.gravel??=new Batch()):o.roadBatch;
   roadBatch.quad(pt(p),pt(p,x),pt(q,z),pt(q),roadBatch===o.roadBatch?new T.Color(p.w/24,1,1):0xa89172);
   if(roadBatch===o.roadBatch){
    for(let [u,v] of [[0,p.d],[x,p.d],[z,q.d],[0,p.d],[z,q.d],[0,q.d]])o.uv.push(u/6,(v-start)/6);
    paint(x-s*.25,x-s*.12,z-s*.25,z-s*.12)
   }
   if(f[4]||f[5]||p.h>1150&&s===-1||f[2]&&s===1&&f[0]>=2){
    let h=f[5]?5.8:.72;
    b.quad(pt(p,x,-.22),pt(q,z,-.22),pt(q,z,h),pt(p,x,h),f[5]?0x595d5b:0xb3afa1);
    b.bar(pt(p,x,h),pt(q,z,h),.074,metal);
    if(p.d%10<q.d-p.d)b.bar(pt(p,x,h),pt(p,x,h+.15),.11,amber)
   }
   let E=s<0?0:1,r=edge0[E],t=edge(q,s);edge0[E]=t;
   if(!f[4]&&!f[5])for(let j=0;j<4;j++)ground.quad(r[j],r[j+1],t[j+1],t[j],j===0?0x958978:p.h>3520?0xe2e6e8:p.h>2700?0x848574:route.ground);
   if(f[4])b.quad(pt(p,x,0),pt(q,z,0),pt(q,z,-.91),pt(p,x,-.91),0x838584)
  }
  if(f[5])b.quad(pt(p,-p.w,5.7),pt(p,p.w,5.7),pt(q,q.w,5.7),pt(q,-q.w,5.7),0x272829);
  if(f[4]&&p.d%28<q.d-p.d)b.bar(pt(p,0,-.76),pt(p,0,-22),1.06,0x878481);
  for(let lane=1;lane<f[0];lane++){
   let u=2*lane/f[0]-1,m=u*p.w,n=u*q.w,median=!f[2]&&u===0;
   if(median||p.d%11<5)paint(m-.067,m+.067,n-.067,n+.067,median?0xffcf78:0xefeee5)
  }
 }
 for(let d=start+4;d<end;d+=12){
  let r=G.at(d);if(r.f[5]){
   b.bar(pt(r,-1.8,5.51),pt(r,1.8,5.51),.08,0xfff0cd);continue
  }if(r.f[4])continue;
  for(let s of [-1,1]){
   let t=Math.abs(Math.sin((d+41*s)*95.53)),v=pt(r,s*(r.w+2+t*3),-.55);
   if(near.some(q=>Math.abs(q.d-r.d)>15&&Math.hypot(v[0]-q.x,v[2]-q.z)<q.w+3))continue;
   if(r.h<800&&G.id!=='pilot'&&(d<15000||r.f[8]==='residential')){
    let h=6+3*Math.floor(t*4),x=s*(r.w+8.8+2*t),face=x-4.1*s;
    const facade=(xx,y,z,w,h,l,tint)=>{
     let v=pt(r,xx,y);
     b.box(v[0]+sin(r.angle)*z,v[1],v[2]-cos(r.angle)*z,w,h,l,tint,0,-r.angle)
    };
    facade(x,h/2-.7,0,8,h+1.4,10.5,[0xb89773,0xe4cfad,0xc7c1ae,0xd4a37a][Math.min(3,Math.floor(t*4))]);
    facade(face,1.38,0,.16,2.86,8.4,0x445459);
    facade(face-s*.53,3.02,0,1.43,.31,10,t>.6?0x237565:0xb26937);
    for(let y=4.8;y<h;y+=3){
     facade(face,y,0,.19,1.56,8.3,0x354854);
     for(let z of [-3,-1,1,3])facade(face-s*.16,y,z,.22,1.68,.14,0xe4d3b3)
    }
    facade(x,h,0,8.43,.29,10.9,0xe8dfca);
    if(d%36<13){
     let k=s*(r.w+1.05);b.bar(pt(r,k,-.24),pt(r,k,6),.07,metal);
     b.bar(pt(r,k,6),pt(r,k-s*1.5,6.38),.07,metal);
     b.box(...pt(r,k-s*1.6,6.37),.75,.13,.34,cream,0,-r.angle)
    }else if(t>.44)o.plant.push(['shrub',...v,2.79])
   }else if(t>.34)o.plant.push([r.h>3400?'rock':r.h>1200?'pine':theme()===1?'palm':'shrub',...v,1.8+t*(r.h>3400?1.5:6)])
  }
 }
 for(let t of G.warnings.slice(upper(G.warnings,start),upper(G.warnings,end)))if(Math.abs(t.delta)>1.36){
  let r=G.at(Math.max(1,t.d-24));sign(r,t.delta<0?'<<   SLOW':'SLOW   >>',-r.w-1.12,1.68,2.21,'#a45417')
 }
 for(let {d,name} of G.marks.slice(upper(G.marks,start-.01),upper(G.marks,end-.01))){
  let r=G.at(d);
  if(d<5)continue;if(name==='signal'){
   let x=-r.w-.42;b.bar(pt(r,x),pt(r,x,3.85),.081,dark);
   b.box(...pt(r,x,3.32),.47,1.32,.37,dark,0,-r.angle);
   for(let k=0;k<3;k++){
    let lens=new T.Mesh(new T.SphereGeometry(.146,7,6),bulbs[k]);lens.position.set(...pt(r,x,3.74-.401*k));lens.position.z+=.22*cos(r.angle);lens.position.x-=.22*sin(r.angle);root.add(lens);(root.userData.bulbs??=[]).push({lens,j:d,k})
   }
  }else if(name!=='fuel'&&name!=='CP')sign(r,name==='toll'?'TOLL':name.toUpperCase(),-r.w-2.3,2.38,4.61)
 }
 for(let {d,k} of G.stations(start,end)){
  let r=G.at(d),x=-r.w-4;
  b.box(...pt(r,x,-.13),8,.25,14,0x777977,0,-r.angle);
  for(let i of [-2,2])b.bar(pt(r,x+i),pt(r,x+i,3.88),.18,cream);
  b.box(...pt(r,x,3.94),7,.5,7,k?0xc56c31:0xd49914,-r.angle);
  b.box(...pt(r,x,.84),1,1.7,.8,cream,0,-r.angle);
  sign(r,k?'DHABA':'PETROL',x,4.42,5.8)
 }
 VISTA.finish(o,ground);
 for(let [batch,mat] of [[ground,o.land],[b,o.wall]])if(batch.v.length){let m=batch.mesh(mat);m.receiveShadow=true;m.castShadow=batch===b;root.add(m)}
 if(G.debug){
  for(let [list,col,h] of [[rows,0x00ffc8,.12],[knots.map(d=>G.at(d)),0xff4173,.17]]){
   let mat=new T.LineBasicMaterial({color:col,depthTest:false});mat.userData.unique=true;
   let line=new T.Line(new T.BufferGeometry().setFromPoints(list.map(r=>V(r.x,r.y+h,r.z))),mat);line.renderOrder=70;root.add(line)
  }
 }
 return root
}
function stream(d){
 if(G.center(d)){for(let v of chunks.values())discard(v);chunks.clear()}
 let lo=Math.max(0,Math.floor((d-65)/500)),hi=Math.min(Math.ceil(G.length/500)-1,Math.floor((d+385)/500));
 for(let [id,g] of chunks)if(id<lo||id>hi){discard(g);chunks.delete(id)}
 for(let i=lo;i<=hi;i++)if(!chunks.has(i)){let root=mesh(i);chunks.set(i,root);scene.add(root)}
 if(roadFinish)roadFinish.visible=false
}

