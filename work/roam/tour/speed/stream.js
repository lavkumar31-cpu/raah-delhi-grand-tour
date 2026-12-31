// Keep 500 m logical tiles for routing. Render only nearby 100 m strips, reusing them across origins.
function rebase(root){
 let {U,E,N,alt}=root.userData.frame;
 let f=G.axes(),[x,z]=G.project(U),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 root.matrixAutoUpdate=false;
 root.matrix.set(dot(f.E,E),0,-dot(f.E,N),x, 0,1,0,alt-f.alt, -dot(f.N,E),0,dot(f.N,N),z, 0,0,0,1);
 root.matrixWorldNeedsUpdate=true;
}
function stream(d){
 let shifted=G.center(d),last=Math.ceil(G.length/100)-1,here=cl(Math.floor(d/100),0,last);
 let lo=Math.max(0,Math.floor((d-65)/100)),reach=Pace.lite()?163:222,
 hi=Math.min(last,Math.floor((d+reach+77)/100));
 if(roadFinish)roadFinish.visible=false;
 for(let [id,group] of chunks){
  if(id*5>hi||id*5+4<lo){discard(group);chunks.delete(id);continue}
  for(let j=group.children.length-1;j>=0;j--){
   let part=group.children[j],u=part.userData.slice;
   if(u<lo||u>hi){discard(part);group.userData.marksDirty=true;continue}
   if(shifted)rebase(part);
   part.visible=u*100<d+reach&&u*100+100>d-55
  }
 }
 for(let u=lo;u<=hi;u++){
  const id=Math.floor(u/5);
  let group=chunks.get(id);
  if(!group){
   group=new T.Group();group.name='GPS '+id;group.userData.bulbs=[];chunks.set(id,group);scene.add(group)
  }
  if(group.children.some(c=>c.userData.slice===u))continue;
  let tile=mesh(id,u);
  tile.userData.slice=u;tile.userData.frame=G.axes();
  tile.visible=u*100<d+reach;
  group.add(tile);group.userData.marksDirty=true
 }
 for(let group of chunks.values())if(group.userData.marksDirty){
  group.userData.bulbs=group.children.flatMap(c=>c.userData.bulbs||[]);
  group.userData.marksDirty=false
 }
}
