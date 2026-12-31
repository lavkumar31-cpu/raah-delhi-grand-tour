// Retarget the original riding suit, scaled by the same assembly dimensions as each bike.
// Bind space is the GLB's local frame. Independent skin matrices avoid mixing world
// translations (hundreds of km) into the small steering/arm corrections.
function suitRig(u){
 const q=u.pivot,d=u.d,dy=(d.h-825)*.001,dz=(d.front+760)*.001;
 const sw=['box','box13'].includes(d.motor)?1.053:d.count===1&&d.id!==0?.967:1;
 const parent=q.pilot.children[0],bones=Array.from({length:8},()=>new T.Bone());
 const skeleton=new T.Skeleton(bones),bind=new T.Matrix4();
 bones.forEach((b,i)=>b.name=['Chest','Left shoulder','Left elbow','Left glove','Right shoulder','Right elbow','Right glove','Neck'][i]);
 for(let m of [...parent.children]){
  if(!m.isMesh||!['pilot/jacket','pilot/hide','pilot/accent','pilot/paint','pilot/mirror','pilot/frame','pilot/plastic'].includes(m.name))continue;
  let src=m.geometry,g=new T.BufferGeometry(),weights=[],joints=[],p=src.attributes.position;
  g.setIndex(src.index);for(let k in src.attributes)g.setAttribute(k,src.attributes[k]);
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i)-dy,z=(p.getZ(i)-.095)/(1-dz)+.095,k=x>0?4:1;
   let arm=smooth((Math.abs(x)/sw-.18)/.081)*smooth((1.39-y)/.094);
   let neck=smooth((y-1.378)/.052);
   let fore=smooth((1.208-y-z*.58)/.112),glove=smooth((-.216-z)/.079);
   if(neck>0){joints.push(0,7,0,0);weights.push(1-neck,neck,0,0)}
   else{joints.push(0,k,k+1,k+2);weights.push(1-arm,arm*(1-fore),arm*fore*(1-glove),arm*fore*glove)}
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  let skin=new T.SkinnedMesh(g,m.material);skin.bindMode=T.DetachedBindMode||'detached';skin.bind(skeleton,bind);
  skin.name=m.name;skin.frustumCulled=false;skin.castShadow=m.castShadow;skin.receiveShadow=m.receiveShadow;
  parent.remove(m);parent.add(skin)
 }
 parent.userData.cleanup=()=>skeleton.dispose();
 const arms=[-1,1].map(s=>({s,k:s<0?1:4,shoulder:V(s*.218*sw,1.307+dy,-.011),elbow:V(s*.29*sw,1.132+dy,.022),wrist:V(s*.356*sw,1.123+dy,.095-.407*(1-dz)),grip:V(s*.356*sw,1.123+dy*.68,-.311+dz)}));
 return {bones,arms,neck:V(0,1.39+dy,0)}
}
function transform(b,r,from,to){
 b.quaternion.copy(r);b.position.copy(from).applyQuaternion(r).negate().add(to);b.updateMatrixWorld(true)
}
function riding(m,p,now){
 if(!m.visible||p.foot||p.serv||m.position.distanceToSquared(cam.position)>168)return;
 const u=m.userData.levels.find(o=>o?.visible)?.userData;
 if(!u?.pivot?.pilot)return;
 let q=u.pivot,r=u.armature??=suitRig(u),lean=p.lean||0;
 q.pilot.rotation.x=-.047*cut(p.v/25)+m.userData.dive*1.49+.004*sin(now*3.2);
 q.pilot.rotation.z=lean*.198;
 const {bones,arms,neck}=r;
 transform(bones[7],new T.Quaternion().setFromEuler(new T.Euler(-.55*q.pilot.rotation.x,-(p.lat||0)*.021,-lean*.32)),neck,neck);
 const inv=q.pilot.quaternion.clone().invert(),turn=inv.clone().multiply(q.steer.quaternion);
 for(let {s,k,shoulder:a,elbow:b,wrist:c,grip} of arms){
  let hand=grip.clone().sub(q.steer.position).applyQuaternion(q.steer.quaternion).add(q.steer.position).sub(q.pilot.position).applyQuaternion(inv).add(q.pilot.position);
  let dir=hand.clone().sub(a),dist=Math.max(.001,dir.length());dir.normalize();
  let upper=a.distanceTo(b),lower=b.distanceTo(c),along=(upper*upper-lower*lower+dist*dist)/(2*dist);
  let bend=b.clone().sub(a);bend.addScaledVector(dir,-bend.dot(dir)).normalize();
  let mid=a.clone().addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-along*along)));
  const align=(p0,p1,v0,v1)=>new T.Quaternion().setFromUnitVectors(p1.clone().sub(p0).normalize(),v1.clone().sub(v0).normalize());
  transform(bones[k],align(a,b,a,mid),a,a);transform(bones[k+1],align(b,c,mid,hand),b,mid);transform(bones[k+2],turn,c,hand)
 }
}
const views=new WeakMap();
function shot(p,now){
 if(p.serv||p.foot||runTime<0||paused)return;
 let v=views.get(p),fp=firstPerson&&nLocal===1;
 if(!v||v.fp!==fp||Math.abs(p.d-v.d)>8||now-v.time>.21)v={fp,d:p.d,time:now,q:cam.quaternion.clone(),vel:p.v,force:0};
 let delta=cut(now-v.time,.001,.1),u=1-Math.exp(-delta*(fp?18:13));
 v.force=lerp(v.force,cut((v.vel-p.v)/delta,-13,22),u);
 v.q.slerp(cam.quaternion,u);cam.quaternion.copy(v.q);
 cam.rotateX(v.force*(fp?-.0014:-.00052));
 cam.position.y-=Math.abs(v.force)*.0012;
 cam.position.y+=(p.zone===4?.022:.005)*sin(2.7*p.d)*cut(p.v/15);
 cam.translateX(p.lean*(fp?-.24:.43));
 v.vel=p.v;v.time=now;v.d=p.d;views.set(p,v)
}
