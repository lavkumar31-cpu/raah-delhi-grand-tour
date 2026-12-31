const reflection={value:null},projectWet={value:new T.Matrix4()},reflectGain={value:0},heat={value:0};
const wave=new T.MeshPhongMaterial({side:2,shininess:67,specular:0xd3e1f7,vertexColors:true});
worldShader(wave,'swell',{clock:gust,ripple:{value:maps.rockN}},'uniform sampler2D ripple;uniform float clock;',`
 vec2 flow=rp.xz*vec2(.042,.097);
 vec3 r=texture2D(ripple,flow+vec2(clock*.056,0.)).xyz+texture2D(ripple,flow*2.62-vec2(clock*.024,clock*.016)).xyz-1.;
 float crest=sin(.97*rp.x+.38*rp.z+clock*1.87+r.r*2.1);
 float fres=1.-abs(normalize(cameraPosition-rp).y);
 diffuseColor.rgb=mix(vec3(.016,.176,.22),diffuseColor.rgb,.54+.21*crest+.36*r.g);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.73,.78),pow(fres,6.)*.4);
 diffuseColor.rgb+=vec3(.48,.58,.59)*smoothstep(.85,1.48,r.r+crest*.6);
`);
for(const mat of [land,rough]){
 const prev=mat.onBeforeCompile;
 mat.onBeforeCompile=(s,r)=>{
  prev(s,r);Object.assign(s.uniforms,{heat,cycle:gust});
  s.vertexShader='uniform float heat,cycle;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   gl_Position.y+=heat*smoothstep(29.,124.,gl_Position.w)*.152*sin(cycle*4.4+position.z*.23+position.y*16.);
  `)
 }
}
const mirrorCam=new T.PerspectiveCamera(64,2,.13,790),rearCam=new T.PerspectiveCamera(43,2.8,.12,790);
let puddleRT,backRT,sinceRain=-1e5,sinceRear=-1e5;
function pass(rt,camera){
 let sc=gfx.getScissorTest(),sm=gfx.shadowMap.autoUpdate,prior=gfx.getRenderTarget();
 let h=backdrop.position.clone();backdrop.position.copy(camera.position);
 gfx.shadowMap.autoUpdate=false;gfx.setScissorTest(false);
 try{gfx.setRenderTarget(rt);gfx.clear();gfx.render(scene,camera)}
 finally{gfx.setRenderTarget(prior);gfx.setScissorTest(sc);gfx.shadowMap.autoUpdate=sm;backdrop.position.copy(h)}
}
function rearView(p,now){
 backRT??=new T.WebGLRenderTarget(288,104);
 if(!dash.userData.glass){
  for(let s of [-1,1]){
   let geo=new T.CircleGeometry(1,32),uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,.5+s*.18+(.5-uv.getX(i))*.625,uv.getY(i));
   const mat=new T.MeshBasicMaterial({map:backRT.texture,toneMapped:false});mat.userData.perBike=true;
   const glass=new T.Mesh(geo,mat);glass.name='Rear view';glass.scale.set(.121,.054,1);glass.rotation.z=.13*s;glass.position.set(s*.732,-.142,-.934);dash.add(glass)
  }
  dash.userData.glass=true;sinceRear=-1e5
 }
 if(Math.abs(now-sinceRear)<[.166,.089,.059,.041][qLevel()])return;
 const d=p.d,ang=slope(d);
 rearCam.position.set(road(d)+p.x,height(d)+1.35,-d+.74);
 rearCam.lookAt(road(d-18)+p.x,height(d-18)+.53,-d+18);
 rearCam.rotateZ(-p.lean*.16);
 let hidden=[];
 for(let [id,chunk] of chunks)if(!chunk.visible&&id*96<d&&id*96+169>d){chunk.visible=true;hidden.push(chunk)}
 pass(backRT,rearCam);for(let c of hidden)c.visible=false;sinceRear=now
}
function wetPass(d,now){
 if(Math.abs(now-sinceRain)<[.18,.123,.083,.059][qLevel()]&&puddleRT){reflectGain.value=.64;return}
 const h=height(d)+.025,v=cam.getWorldDirection(V());
 mirrorCam.position.copy(cam.position);mirrorCam.position.y=2*h-cam.position.y;
 v.y*=-1;mirrorCam.up.set(0,-1,0).applyAxisAngle(v,cam.rotation.z*.25);
 mirrorCam.lookAt(v.add(mirrorCam.position));mirrorCam.fov=cam.fov;mirrorCam.aspect=cam.aspect;
 mirrorCam.updateProjectionMatrix();mirrorCam.updateMatrixWorld();
 projectWet.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
 puddleRT??=new T.WebGLRenderTarget(qLevel()>1?436:272,qLevel()>1?246:154);
 // No feedback into the active draw framebuffer. Exclude the pavements below the plane.
 const hidden=[];
 for(let chunk of chunks.values())if(chunk.visible)for(let a of chunk.children)
 if(a.visible&&[asphalt,paint,land].includes(a.material)){a.visible=false;hidden.push(a)}
 reflection.value=null;pass(puddleRT,mirrorCam);
 for(let a of hidden)a.visible=true;
 reflection.value=puddleRT.texture;reflectGain.value=.62;sinceRain=now
}
const drops=(()=>{
 let g=new T.BufferGeometry(),pos=[];
 for(let i=0;i<1320;i++){
  let x=hash(i+47)*26-13,y=hash(i*71)*12-5,z=hash(i*17)*28-14;
  pos.push(x,y,z,x+.045,y-.26,z+.046)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('tail',new T.Float32BufferAttribute(Array.from({length:pos.length/3},(_,i)=>i%2),1));
 let m=new T.LineBasicMaterial({transparent:true,depthWrite:false,opacity:.15,color:0xcadcea});
 m.onBeforeCompile=s=>{s.uniforms.clock=gust;s.vertexShader='uniform float clock;attribute float tail;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float phase=mod(clock*9.6+position.y+.26*tail+5.,12.);
 transformed.y=7.-phase-.26*tail;
 transformed.x+=phase*.16;
 `)};
 let mesh=new T.LineSegments(g,m);mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);return mesh
})();
const plumes=(()=>{
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(240*3),3));
 let tex=canvasTex(64,64,c=>{let a=c.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'#fff');a.addColorStop(.45,'#ffffff73');a.addColorStop(1,'#ffffff00');c.fillStyle=a;c.fillRect(0,0,64,64)});
 let m=new T.PointsMaterial({color:0xc5a176,map:tex,transparent:true,depthWrite:false,size:.59,opacity:.085});
 let p=new T.Points(g,m);p.visible=false;p.frustumCulled=false;scene.add(p);return p
})();
let last=-99;
function draw(d,p,racing,now){
 drops.visible=plumes.visible=false;reflectGain.value=0;
 const fp=racing&&firstPerson&&nLocal===1&&!p.serv&&!p.foot&&runTime>=0&&dash;
 if(fp)rearView(p,now);
 if(!racing||alpine(d))return;
 const rain=wet.value,off=p.zone===4||Math.abs(p.x)>width(d)-.18;
 if(rain>.03){
  if(nLocal===1&&qLevel()>0)wetPass(d,now);
  drops.visible=true;drops.material.opacity=.154*rain;drops.position.copy(cam.position);
  drops.geometry.setDrawRange(0,2*Math.floor(rain*[346,733,1024,1320][qLevel()]))
 }
 if(!p.serv&&!p.foot&&p.v>3&&(off||rain>.18)){
  const wetRoad=rain>.16,arr=plumes.geometry.attributes.position;
  plumes.material.color.setHex(wetRoad?0xc4dfed:0xc09b6e);
  plumes.material.opacity=(wetRoad?.091:.128)*cut(p.v/17);
  plumes.material.size=wetRoad?.156:.52;plumes.visible=!fp;
  for(let i=0;i<arr.count;i++){
   let a=(now*1.53+hash(i))%1,b=hash(i*2),f=hash(i*303)-.5,t=d-.74-a*Math.min(14,p.v*.55);
   arr.setXYZ(i,road(t)+p.x+f*(.19+1.34*a),height(t)+.08+Math.max(0,(.62+2.78*b)*a-a*a*1.94)*(wetRoad?.49:1),-t)
  }
  arr.needsUpdate=true
 }
 let dt=cut(now-last,0,.08);last=now;
 dust.value=cut(dust.value+dt*((off&&p.v>1?.15:0)-.001-.042*rain))
}
function finishMaterial(sh,key){
 Object.assign(sh.uniforms,{soilAmount:dust,drizzle:wet,scuff:{value:grainMap}});
 sh.fragmentShader='uniform float soilAmount,drizzle; uniform sampler2D scuff;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 vec2 speck=texture2D(scuff,(iceLocal.xy+iceLocal.z*vec2(.63,.884))*.46).rg;
 float soil=soilAmount*(1.-smoothstep(.24,1.1,iceLocal.y))*smoothstep(.32,.89,speck.y)*.76;
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.24,.16,.094),vec3(.097,.051,.023),drizzle),soil);
 roughnessFactor=mix(roughnessFactor,.81,soil);
 roughnessFactor=mix(roughnessFactor,.156,drizzle*(.28+smoothstep(.87,.987,speck.x)*.64));
 `+(key==='jacket'?`
 float fold=sin(iceLocal.y*128.+12.*sin(iceLocal.z*14.)+iceLocal.x*30.);
 diffuseColor.rgb*=.91+.14*speck.r+.064*fold;
 `:''))
}
