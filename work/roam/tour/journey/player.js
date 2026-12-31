// A second pose for the existing rider. Split the baked jacket and helmet
// into separate drawables and articulate the limbs at shoulder, hip and knee.
const walkingParts=[];
function walkerModel(paint){
 let walker=new T.Group(),chest=new T.Group(),helmet=new T.Group(),head=new T.Group(),body=new T.Group();
 walker.name='Rider on foot';walker.add(body);body.add(chest,helmet,head);
 if(!walkingParts.length)for(let {g,key} of motoDepot.parse(1).pilot){
 let pos=g.attributes.position,idx=g.index.array,faces=[[],[]];
 for(let j=0;j<idx.length;j+=3){
 let a=idx[j],c=idx[j+1],d=idx[j+2],y=(pos.getY(a)+pos.getY(c)+pos.getY(d))/3;
 if(y<1.381&&Math.abs(pos.getX(a)+pos.getX(c)+pos.getX(d))>.632)continue;
 faces[Number(y>1.405)].push(a,c,d)
 }
 for(let k of [0,1])if(faces[k].length){
 let geo=new T.BufferGeometry();for(let name in g.attributes)geo.setAttribute(name,g.attributes[name]);
 geo.setIndex(faces[k]);geo.userData.fleet=true;walkingParts.push({geo,key,k})
 }
 }
 for(let {geo,key,k} of walkingParts){
 let m=new T.Mesh(geo,motoDepot.material(key,paint));m.castShadow=m.receiveShadow=true;(k?helmet:chest).add(m)
 }
 chest.rotation.x=helmet.rotation.x=.123;
 chest.position.z=helmet.position.z=-.155;
 let flesh=0xb9784d,jacket=0x22282f,ink=0x151920,trim=0xadb3b0;
 function piece(parent,make){
 let b=new Batch();make(b);let m=b.mesh();m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 function joint(parent,x,y,z){let m=new T.Group();parent.add(m);m.position.set(x,y,z);return m}
 piece(head,b=>{
 b.ball(0,1.552,-.021,.25,.315,.243,flesh);b.cyl(0,1.422,.021,.165,.174,.158,flesh);
 b.ball(0,1.654,.003,.261,.189,.278,ink);b.ball(0,1.567,.063,.261,.22,.199,ink);
 b.ball(0,1.53,-.137,.039,.058,.041,flesh);b.ball(0,1.46,-.069,.179,.118,.133,0x533a2c);
 for(let s of [-1,1]){b.ball(.051*s,1.568,-.131,.028,.014,.018,ink);b.ball(.125*s,1.534,.007,.036,.072,.044,flesh)}
 });
 piece(body,b=>{b.ball(0,.925,.008,.366,.283,.291,jacket);b.cyl(0,.974,.019,.393,.068,.307,ink);b.box(0,.965,-.144,.113,.047,.018,trim)});
 const limbs=[];
 for(let s of [-1,1]){
 let leg=joint(walker,.109*s,.925,0),foot=joint(leg,0,-.435,0);
 piece(leg,b=>{b.ball(0,-.2,0,.207,.546,.221,0x262c32);b.ball(0,-.413,-.017,.174,.174,.204,ink);b.box(.082*s,-.209,.01,.059,.17,.166,0x343b40)});
 piece(foot,b=>{b.ball(0,-.166,0,.17,.432,.181,jacket);b.cyl(0,-.312,-.006,.163,.283,.19,ink);b.ball(0,-.415,-.048,.178,.139,.336,ink);b.box(0,-.47,-.052,.169,.044,.3,0x131a20);for(let i=0;i<3;i++)b.box(0,-.26-.057*i,-.092,.137,.023,.025,trim)});
 let upper=joint(body,.207*s,1.289,.016),arm=joint(upper,0,-.291,0);
 piece(upper,b=>{b.ball(0,-.107,0,.174,.43,.183,jacket);b.ball(s*.021,-.008,.012,.17,.198,.204,0x363e45);b.cyl(0,-.11,.003,.173,.056,.19,paint);b.cyl(0,-.15,.003,.173,.018,.186,trim)});
 piece(arm,b=>{b.ball(0,-.118,-.014,.151,.363,.144,0x343b43);b.cyl(0,-.222,0,.149,.067,.154,ink);b.ball(0,-.299,.0,.115,.181,.135,ink)});
 let bowl=joint(arm,0,-.34,0);
 if(s<0)piece(bowl,b=>{b.cyl(0,0,0,.23,.076,.23,0xe9dac1);b.cyl(0,-.043,0,.2,.016,.2,0xd49238)});
 limbs.push({leg,foot,upper,arm,bowl,s})
 }
 let ao=blob(.92,.67);ao.position.y=.04;walker.add(ao);
 walker.userData={limbs,body,helmet,head};return walker
}
function departurePose(p){
 if(snowPreview||p.d>.01||runTime>=-.52||p.done)return null;
 let u=smooth((runTime+3.1)/2.58);
 return {x:road(0)+p.x-.59+.239*(1-u),z:(1-u)*4.47,h:.027,yaw:0,moving:true}
}
function poseRider(m,p,now){
 if(!m.visible)return;
 let pose=dismountState(p)||departurePose(p),data=m.userData;
 for(let l of data.levels)if(l?.visible&&l.userData.pivot.pilot){
 l.userData.pivot.legs.visible=l.userData.pivot.pilot.visible=!pose
 }
 if(!pose){if(data.walker)data.walker.visible=false;return}
 if(!data.walker){
 let model=data.levels.find(l=>l?.visible);
 data.walker=walkerModel(p.i?colors[p.i]:paintOf(model.userData.d.id,data.kit));m.add(data.walker)
 }
 let w=data.walker;w.visible=true;m.updateWorldMatrix(true,false);
 w.position.copy(m.worldToLocal(V(pose.x,pose.h+.023,pose.z)));
 w.quaternion.copy(m.quaternion).invert().multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),pose.yaw));
 let {body,helmet,head,limbs}=w.userData,walk=pose.moving?sin(runTime*8.85):0,eat=pose.eating,rest=pose.progress??(eat?1:0);
 let sit=smooth((rest-.84)/.16);
 body.position.y=-.307*sit+.027*Math.abs(walk);body.rotation.z=.024*walk;
 helmet.visible=!(eat||sit>.96);head.visible=!helmet.visible;
 for(let {leg,foot,upper,arm,s,bowl} of limbs){
 let bend=Math.max(0,-s*walk)*.63;
 leg.position.y=.925+body.position.y;leg.rotation.x=walk*s*.53+.11+bend*.34+sit*1.26;
 foot.rotation.x=-.15-bend-1.18*sit;
 upper.rotation.x=-walk*s*.38+.082+sit*.75;upper.rotation.z=.102*s;
 arm.rotation.x=.282+sit*.514;
 if(eat&&s>0){let k=.5+.5*sin(runTime*5.22);upper.rotation.x+=.45*k;arm.rotation.x+=1.43*k;upper.rotation.y=.49*k;upper.rotation.z=-.37*k}
 bowl.visible=eat&&s<0;bowl.rotation.x=-upper.rotation.x-arm.rotation.x
 }
}
function journeyCamera(p,a,vw,vh,now){
 if(p.d===0&&runTime<0&&!snowPreview){
 let u=smooth((runTime+1.66)/1.66),az=lerp(2.768,0,u);
 let dist=lerp(vw>vh?5.42:6.07,4.78,u);
 cam.position.set(a.x+sin(az)*dist,lerp(1.31,2.39,u),a.z+cos(az)*dist);
 cam.lookAt(a.x,lerp(1.63,1,u),a.z-9.63*u);cam.fov=lerp(54,58,u);
 }
 if(p.foot){
 let q=p.foot,point=V(q.x,q.h+.915,q.z);
 cam.position.copy(point).add(V(-2.632,1.42,3.37));cam.lookAt(point);cam.fov=57
 }
 if(p.serv?.type===1&&p.serv.stage!=='rescue'){
 let s=p.serv,k=s.stage==='approach'?smooth(s.t/s.duration):s.stage==='leaving'?1-smooth(s.t/1.6):1;
 let t=dismountState(p)?.progress??0;
 let spot=V(road(s.center)-width(s.center)-4.2,height(s.center)+1.23,-s.center+1.49);
 let pos=spot.clone().add(V(5.04-3.06*smooth(t/.77),1.09-.55*t,6.026-6.48*t));
 let rot=cam.quaternion.clone();
 cam.position.lerp(pos,k);cam.lookAt(spot.x+.847-.74*t,spot.y-.225*t,spot.z+.72-.74*t);cam.quaternion.copy(rot.slerp(cam.quaternion.clone(),k));
 cam.fov=lerp(cam.fov,vw<vh?68:56,k);
 if(vw>vh)cam.setViewOffset(vw,vh,vw*.113*k,0,vw,vh);
 else cam.setViewOffset(vw,vh,0,vh*.065*k,vw,vh)
 }
}
