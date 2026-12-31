// Render a radiance probe from the same HDR skydome used in the main view.
// A PMREM is refreshed only when the time band changes.
let hdrProbe,probeFrame='',probeTools,mirrorTarget,spray;
const canHDR=gfx.capabilities.isWebGL2&&gfx.extensions.has('EXT_color_buffer_float');
const oldContact=shadowMat.map;
const snowContact=canvasTex(128,128,c=>{
 let g=c.createRadialGradient(64,64,3,64,64,64);
 g.addColorStop(0,'#435978ce');g.addColorStop(.48,'#52698688');g.addColorStop(1,'#7088a200');
 c.fillStyle=g;c.fillRect(0,0,128,128)
});
function iceEnv(){return save.quality!=='Low'&&frost.amount.value&&hdrProbe?hdrProbe.texture:null}
function updateProbe(hr,dome,twilight){
 if(save.quality==='Low'||!canHDR||mode==='ride'&&nLocal>1)return;
 let epoch=route.i+'_'+(twilight>.2?'sun'+Math.round(hr*4):Math.round(hr));
 if(probeFrame===epoch)return;
 if(!probeTools)probeTools=new T.PMREMGenerator(gfx);
 const sky=new T.Scene(),d=new T.Mesh(dome.geometry,dome.material);sky.add(d);
 let prev=gfx.getScissorTest();gfx.setScissorTest(false);
 hdrProbe?.dispose();hdrProbe=probeTools.fromScene(sky,0,.1,1550);
 gfx.setRenderTarget(null);gfx.setScissorTest(prev);probeFrame=epoch
}
function winterLight(d,now){
 let value=snow()?smooth((d-snowStart()+48)/110):0;
 frost.amount.value=value;
 if(spray)spray.mesh.visible=false;
 ambient.color.setHex(0xfffaff);ambient.groundColor.setHex(0x999ab4);
 shadowMat.map=value?snowContact:oldContact;
 let mountains=backdrop.getObjectByName('Cirque');
 if(value&&!mountains){mountains=buildCirque();backdrop.add(mountains)}
 if(mountains)mountains.visible=value>.04;
 backdrop.getObjectByName('peaks').visible=value<=.04;
 if(!value){winterTraffic.envMap=motoDepot.env;return}
 let dome=backdrop.getObjectByName('dome'),sky=dome.material.uniforms,hr=hour(),tw=sky.dusk.value,nt=sky.darkness.value;
 frost.midnight.value=nt;frost.twilight.value=tw;
 let solar=V(.31*sin((hr-12)*PI/12),.208+.76*Math.max(0,sin((hr-6)*PI/12)),-1).normalize();
 sky.solar.value.lerp(solar,value).normalize();frost.sunDir.value.copy(sky.solar.value);
 sky.band.value.lerp(new T.Color(0xe3ebff).lerp(color(0xffbda1),tw).lerp(color(0x234369),nt),value);
 sky.zenith.value.lerp(new T.Color(0x3064ac).lerp(color(0x43578e),tw).lerp(color(0x07112c),nt),value);
 frost.skyBlue.value.copy(sky.zenith.value);frost.skyRose.value.copy(sky.band.value);
 scene.fog.color.lerp(new T.Color(0xd2e4f6).lerp(color(0xf4c3bb),tw*.68).lerp(color(0x193457),nt),value);
 sunlight.position.lerp(solar.clone().multiplyScalar(36),value);
 sunlight.color.lerp(new T.Color(0xfff4eb).lerp(color(0xffb371),tw).lerp(color(0x9ebdff),nt),value);
 sunlight.intensity=lerp(sunlight.intensity,(1.98+1.47*tw)*(1-nt*.87),value);
 ambient.color.lerp(new T.Color(0xb9d4ff).lerp(color(0x97bcff),tw),value);
 ambient.groundColor.lerp(color(0x98aecd),value);
 ambient.intensity=lerp(ambient.intensity,(1.88-.25*tw)*(1-.74*nt),value);
 bikeLamp.intensity=nt*11+tw*4.5;
 updateProbe(hr,dome,tw);
 winterTraffic.envMap=iceEnv()||motoDepot.env;
 winterTraffic.envMapIntensity=.73-.54*nt
}
function rimeCracks(){
 let c=document.createElement('canvas');c.width=c.height=1024;let ctx=c.getContext('2d');
 let i=7,r=()=>{i=(1664525*i+1013904223)>>>0;return i/4294967296};
 ctx.fillStyle='black';ctx.fillRect(0,0,1024,1024);
 function vein(x,y,t,count,width,depth){
 ctx.beginPath();ctx.moveTo(x,y);let branches=[];
 for(let k=0;k<count;k++){
 let v=4+r()*11;t+=(r()-.5)*.63;x+=v*cos(t);y+=v*sin(t);ctx.lineTo(x,y);
 if(depth&&r()<.153)branches.push([x,y,t+(r()>.5?1:-1)*(.57+r()*.77),Math.ceil(4+r()*count*.43),width*.51,depth-1])
 }
 ctx.lineWidth=width;ctx.strokeStyle='rgba(245,250,255,'+(.39+r()*.56)+')';ctx.stroke();branches.forEach(v=>vein(...v))
 }
 for(let k=0;k<13;k++)vein(1024*r(),1024*r(),r()*6.283,27+r()*71,.83+r()*1.9,2);
 let map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map
}
const frozenMat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.2,metalness:.08});
let cracksTex;
frozenMat.onBeforeCompile=s=>{
 winterShader(s);s.uniforms.veins={value:cracksTex??=rimeCracks()};
 s.fragmentShader='uniform sampler2D reflected,veins;uniform float reflecting;uniform mat4 iceMatrix;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 iceP=iceWorld.xz;
 float n=flurry(iceP*.41),micro=flurry(iceP*5.3);
 float cracks=texture2D(veins,iceP*.041+.011*n).r;
 float dust=smoothstep(.608,.745,n+.16*(micro-.5));
 diffuseColor.rgb=mix(vec3(.079,.196,.305),vec3(.817,.903,1.),max(dust,cracks*.86));
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.2,.9,dust);')
 .replace('#include <opaque_fragment>',`
 vec3 ray=normalize(iceWorld-cameraPosition);
 vec4 pc=iceMatrix*vec4(iceWorld,1.);
 vec2 q=pc.xy/pc.w*.5+.5+vec2(n-.5,micro-.5)*.004;
 vec3 fallback=iceSky(reflect(ray,vec3(0.,1.,0.)));
 vec3 mirror=mix(fallback,texture2D(reflected,clamp(q,.001,.999)).rgb,reflecting);
 float grazing=.16+.76*pow(1.-abs(ray.y),2.25);
 outgoingLight=mix(outgoingLight,mirror*vec3(.891,.962,1.),grazing*(1.-dust)*(1.-cracks));
 outgoingLight+=vec3(.72,.883,1.)*cracks*(.73-.52*midnight);
 #include <opaque_fragment>`)
};
const reflectedCam=new T.PerspectiveCamera();
function lakePass(vw,vh,d){
 frost.reflecting.value=0;
 if(save.quality==='Low'||nLocal>1&&mode==='ride'||cam.position.y<=.18||lakeWeight(d+55)<.76&&lakeWeight(d)<.76)return;
 let ice=[];
 for(let root of chunks.values())if(root.visible&&root.userData.ice)ice.push(root.userData.ice);
 if(!ice.length)return;
 let factor=save.quality==='High'?.68:.445,w=Math.max(1,Math.floor(vw*factor)),h=Math.max(1,Math.floor(vh*factor));
 if(!mirrorTarget)mirrorTarget=new T.WebGLRenderTarget(w,h,{type:canHDR?T.HalfFloatType:T.UnsignedByteType});
 mirrorTarget.setSize(w,h);
 let c=reflectedCam;c.copy(cam,false);c.position.y*=-1;
 let f=cam.getWorldDirection(V());f.y*=-1;c.up.set(0,1,0).applyQuaternion(cam.quaternion);c.up.y*=-1;
 c.lookAt(c.position.clone().add(f));c.updateMatrixWorld();
 // Transform the lake plane to view space and use it as the oblique near plane.
 let plane=new T.Plane(V(0,1,0),0).applyMatrix4(c.matrixWorldInverse);
 let clip=new T.Vector4(...plane.normal.toArray(),plane.constant),m=c.projectionMatrix.elements;
 let q=new T.Vector4((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
 clip.multiplyScalar(2/clip.dot(q));m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1-.001;m[14]=clip.w;
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
 frost.iceMatrix.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
 let auto=gfx.shadowMap.autoUpdate;
 try{
 for(let mesh of ice)mesh.visible=false;
 backdrop.position.copy(c.position);gfx.shadowMap.autoUpdate=false;
 gfx.setRenderTarget(mirrorTarget);gfx.clear();gfx.render(scene,c);
 frost.reflected.value=mirrorTarget.texture;frost.reflecting.value=1;
 }finally{
 for(let mesh of ice)mesh.visible=true;
 backdrop.position.copy(cam.position);gfx.shadowMap.autoUpdate=auto;gfx.setRenderTarget(null)
 }
}
// Real axle offsets are transformed into the common road coordinate system.
// Keys stay stable across streamed sections and multiplayer interpolation.
function wheelContacts(d){
 let contacts=[];
 function add(key,channel,t,x,speed,side,axle,isBike){
 let a=slope(t),z=t+axle*cos(a)-side*sin(a);
 let wx=road(t)+x+side*cos(a)+axle*sin(a);
 contacts.push({key,channel,d:z,x:wx-road(z),worldX:wx,speed,side,isBike})
 }
 function bikeWheels(key,idx,t,x,v,id){
 if(Math.abs(t-d)>98)return;
 let spec=fleetBook[id]||fleetBook[0];
 add(key+'F',idx,t,x,v,0,-spec.front*.001,true);add(key+'R',idx,t,x,v,0,-spec.rear*.001,true)
 }
 state.forEach((r,i)=>bikeWheels('p'+i,i,r.d,r.x,r.v,r.bike));
 let ix=1;
 for(let [key,r] of Object.entries(remote))if(ix<4)bikeWheels('r'+key,ix++,r.sd,r.sx,r.v??20,r.bike);
 traffic.forEach((q,i)=>{
 if(!q.m.visible)return;
 let [a,b]=q.m.userData.axle;
 for(let sign of [-1,1])for(let ax of [-1,1]){
 add('c'+i+','+ax+','+sign,4+2*(i%6)+(sign+1)/2,q.at,q.x,q.v,a*sign,b*ax,false)
 }
 });return contacts
}
function sprayPool(){
 const cap=6200,g=new T.BufferGeometry(),values={},history=new Map();
 for(let [name,n] of [['position',3],['kick',3],['life',4]]){
 let a=values[name]=new T.BufferAttribute(new Float32Array(cap*n),n);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)
 }
 const uni={...frost,clockNow:{value:0},scaleY:{value:0}};
 let mat=new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,vertexShader:`
 attribute vec3 kick;attribute vec4 life;uniform float clockNow,scaleY;
 varying float opacity,mist;
 void main(){
 float t=clockNow-life.x;mist=life.z;
 if(life.y<=.0||t<.0||t>life.y){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;opacity=0.;return;}
 float drag=mix(1.58,3.85,mist),wind=(1.-exp(-drag*t))/drag;
 vec3 p=position+kick*wind;
 p.y-=mix(9.81,.63,mist)*(t-wind)/drag;p.x+=t*mist*.43;
 vec4 vp=modelViewMatrix*vec4(p,1.);
 float size=life.w+mist*t*.77;
 gl_Position=projectionMatrix*vp;
 gl_PointSize=clamp(size*scaleY/max(.6,-vp.z),1.,150.);
 opacity=(1.-smoothstep(.08,1.,t/life.y))*mix(.86,.085,mist)*(1.-smoothstep(25.,83.,-vp.z));
 }`,fragmentShader:`
 varying float opacity,mist;uniform float midnight,twilight;
 void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float a=opacity*(1.-smoothstep(mix(.3,.0,mist),1.,r));
 vec3 c=mix(vec3(.84,.934,1.),vec3(1.18,.874,.751),twilight)*(1.-.66*midnight);
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
 }`});
 let mesh=new T.Points(g,mat);mesh.frustumCulled=false;mesh.renderOrder=8;scene.add(mesh);
 let mark=0;
 function tick(wheels,t,vh,slot){
 uni.clockNow.value=t;uni.scaleY.value=vh*.86;mesh.visible=true;
 for(let w of wheels){
 let k=w.isBike?w.key:slot+w.key,p=history.get(k);
 let v=Math.min(Math.abs(w.speed),51),dt=clamp(t-(p?.t??t),0,.12);
 let h=height(w.d)+.081;
 if(p?.t===t)continue;
 history.set(k,{x:w.worldX,y:h,z:w.d,t});
 if(v<1.1||!dt||Math.abs(p.z-w.d)>12)continue;
 let a=slope(w.d),dir=Math.sign(w.speed);
 let rate=(w.isBike?73:19)*(save.quality==='Low'||nLocal>1?.24:1);
 let count=Math.floor(rate*v*dt+Math.random());
 for(let j=0;j<count;j++){
 let r=Math.random,u=r(),spritz=r()<.028,scatter=(r()-.5)*(spritz?2:3.48),away=(.59+r()*.66)*Math.sqrt(v);
 let axis=dir*away;
 let i=mark++%cap;
 values.position.setXYZ(i,lerp(p.x,w.worldX,u)+(r()-.5)*.15,lerp(p.y,h,u),-lerp(p.z,w.d,u));
 values.kick.setXYZ(i,scatter-axis*sin(a),(.44+.62*r())*away*(spritz?.62:1),axis*cos(a)+scatter*sin(a));
 values.life.setXYZW(i,t-dt*(1-u),spritz?.85+r()*.46:.29+r()*.53,spritz?1:0,spritz?.165+r()*.41:.008+.026*r())
 }}
 for(let a of Object.values(values))a.needsUpdate=true
 }
 return {mesh,tick,clear(){history.clear();values.life.array.fill(0);values.life.needsUpdate=true;mesh.visible=false;mark=0}}
}
