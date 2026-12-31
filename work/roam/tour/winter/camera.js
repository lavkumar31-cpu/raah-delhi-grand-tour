// Depth reprojection is per view. HUD and dashboard are composed after this pass.
let winterFrame,film;
function winterReset(){
 for(let t of trailBooks.values())t.tex.dispose();
 trailBooks.clear();spray?.clear();
 if(film)film.last=null;
 frost.amount.value=0;frost.tracks.value=null;frost.reflecting.value=0;
 if(!snow()){
 hdrProbe?.dispose();hdrProbe=null;probeFrame='';
 mirrorTarget?.dispose();mirrorTarget=null;frost.reflected.value=null;
 winterFrame?.dispose();winterFrame=null
 }
}
function makeFilm(){
 let quad=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={...frost,
 radiance:{value:null},depthField:{value:null},px:{value:new T.Vector2()},prevClip:{value:new T.Matrix4()},unprojectView:{value:new T.Matrix4()},camBasis:{value:new T.Matrix3()},
 riderView:{value:new T.Matrix4()},riderSize:{value:0},exposureTime:{value:0},sunUV:{value:new T.Vector3()},groundEye:{value:0},
 cones:{value:Array.from({length:4},()=>new T.Vector4())},aims:{value:Array.from({length:4},()=>new T.Vector4())},
 movers:{value:Array.from({length:6},()=>new T.Matrix4())},bounds:{value:Array.from({length:6},()=>new T.Vector4())},prevMotion:{value:Array.from({length:6},()=>new T.Matrix4())},mCount:{value:0}
 };
 let mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 screen;
 void main(){screen=uv;gl_Position=vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 screen;uniform sampler2D radiance,depthField;
 uniform mat4 prevClip,unprojectView,riderView,movers[6],prevMotion[6];
 uniform mat3 camBasis;uniform float exposureTime,midnight,twilight,flurryTime,riderSize,groundEye;
 uniform int mCount;uniform vec2 px;uniform vec3 sunUV;
 uniform vec4 cones[4],aims[4],bounds[6];
 vec3 sampleScene(vec2 st){return texture2D(radiance,clamp(st,px*.5,1.-px*.5)).rgb;}
 float response(vec3 x){return dot(x,vec3(.24,.66,.1));}
 float hazeBeam(vec3 dir,float lengthRay,vec4 source,vec4 facing){
  if(source.w<.001)return 0.;
  // Integrate only in front of the depth buffer, with a soft angular profile.
  vec3 axis=facing.xyz;
  float t=max(0.,dot(source.xyz,dir)),limit=min(lengthRay,t+26.);
  if(limit<=max(0.,t-4.))return 0.;
  float ray=0.,stepSize=(limit-max(.0,t-4.))*.1;
  for(int i=0;i<10;i++){
   vec3 p=dir*(max(0.,t-4.)+stepSize*(float(i)+.5))-source.xyz;
   float u=dot(p,axis),rr=length(p-u*axis);
   float cone=(1.-smoothstep(.04,.28,max(.0,rr-.135)/(max(.0,u)+.63)));
   ray+=cone*smoothstep(.0,.56,u)*exp(-.133*max(.0,u));
  }
  return ray*stepSize*source.w;
 }
 void main(){
 vec2 st=screen;float depth=texture2D(depthField,st).r;
 vec4 view=unprojectView*vec4(st*2.-1.,depth*2.-1.,1.);view/=view.w;
 float metres=length(view.xyz);
 vec3 dir=camBasis*normalize(view.xyz);
 vec4 before=prevClip*view;
 if(metres<90.){
 for(int j=0;j<6;j++){
 if(j>=mCount)break;
 vec3 local=(movers[j]*view).xyz;local.y-=bounds[j].w;
 if(all(lessThan(abs(local),bounds[j].xyz))){before=prevMotion[j]*view;break;}
 }}
 vec3 obj=(riderView*view).xyz;
 float keep=riderSize*float(abs(obj.x)<.70&&obj.y>.043&&obj.y<2.17&&abs(obj.z)<1.33);
 vec2 velocity=st-(before.xy/max(.01,before.w)*.5+.5);
 velocity*=exposureTime*(1.-keep);velocity*=min(1.,.042/max(.00001,length(velocity)));
 vec3 c=sampleScene(st);
 if(length(velocity/px)>.63){
 float total=1.;
 for(int i=0;i<7;i++){
 float ratio=(float(i)+.5)/7.-.28;
 vec2 at=st-velocity*ratio;
 float sampleDepth=texture2D(depthField,at).r;
 float weight=step(depth-.00086,sampleDepth);
 c+=sampleScene(at)*weight;total+=weight;
 }
 c/=total;
 }
 // Thin mist collects close to the road. Integrate to the first opaque surface.
 float range=min(128.,metres);
 float low=exp(-.42*max(0.,groundEye+dir.y*range*.38));
 float fog=(1.-exp(-range*(.0012+.009*low)))*(1.-smoothstep(128.,380.,metres));
 vec3 mist=mix(vec3(.66,.77,.91),vec3(.94,.685,.664),twilight);
 mist=mix(mist,vec3(.083,.139,.241),midnight);
 c=mix(c,mist,.61*fog*(1.-keep));
 float beams=0.;
 for(int i=0;i<4;i++)beams+=hazeBeam(dir,metres,cones[i],aims[i]);
 c+=vec3(.79,.895,1.)*(.29*(1.-exp(-beams*3.)));
 // Occluders along the sun ray break up scattering between the boughs.
 vec2 toSun=sunUV.xy-st;
 if(sunUV.z>0.&&length(toSun)<.91){
 float vis=0.;
 for(int i=0;i<14;i++){
 vec2 at=st+toSun*((float(i)+.25)/16.);
 float z=texture2D(depthField,clamp(at,0.,1.)).x;
 vis+=smoothstep(.9996,.99992,z);
 }
 c+=vec3(1.,.523,.264)*sunUV.z*(vis/14.)*exp(-length(toSun)*4.3)*smoothstep(3.,34.,metres)*.33;
 }
 vec3 bloom=vec3(0.);
 for(int i=0;i<12;i++){
 float angle=2.39996*float(i),r=float(i)*.92+1.;
 vec3 light=sampleScene(st+px*vec2(cos(angle),sin(angle))*r);
 bloom+=max(light-vec3(.84),vec3(.0))*(1.-float(i)*.047);
 }
 c+=bloom*.017;
 float luminance=response(c);
 c*=mix(vec3(.916,.981,1.114),vec3(1.062,1.016,.974),smoothstep(.024,.83,luminance));
 c=(c*(1.46*c+.176))/(c*(1.27*c+.556)+.109);
 c=mix(vec3(response(c)),c,1.073);
 vec2 uv=st-.5;c*=1.-.205*smoothstep(.056,.497,dot(uv,uv));
 float grit=fract(52.982*fract(dot(gl_FragCoord.xy+floor(flurryTime*23.),vec2(.06711,.00584))));
 c+=(grit-.5)*.0105;
 gl_FragColor=vec4(max(vec3(.0),c),1.);
 #include <colorspace_fragment>
 }`});
 let mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat);mesh.frustumCulled=false;quad.add(mesh);
 return {quad,camera,uniforms,last:null}
}
function gradeWinter(d,p,now,racing,w,h){
 let {uniforms:u,last}=film;
 let view=cam.matrixWorldInverse,delta=now-(last?.now||0),valid=!!last&&delta>0&&delta<.29&&Math.abs(d-last.d)<16&&last.fp===firstPerson;
 u.px.value.set(1/w,1/h);u.radiance.value=winterFrame.texture;u.depthField.value=winterFrame.depthTexture;
 u.groundEye.value=cam.position.y-height(d);
 let basis=cam.matrixWorld;
 u.camBasis.value.setFromMatrix4(basis);
 u.unprojectView.value.copy(cam.projectionMatrixInverse);
 let vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,view);
 u.prevClip.value.multiplyMatrices(valid?last.vp:vp,basis);
 u.exposureTime.value=valid&&racing?clamp(.009/delta,.042,.7):0;
 let r=racing?rideModels[0]:hero;
 u.riderSize.value=r.visible?1:0;u.riderView.value.copy(r.matrixWorld).invert().multiply(basis);
 let light=frost.sunDir.value.clone().transformDirection(view);
 let uv=light.clone().applyMatrix4(cam.projectionMatrix);
 u.sunUV.value.set(.5+.5*uv.x,.5+.5*uv.y,light.z<0?frost.twilight.value:0);
 for(let v of u.cones.value)v.w=0;
 let count=0,mi=0,poses=new Map();
 let beam=(x,y,z,axis,power)=>{
 if(count>=4)return;
 let v=V(x,y,z).applyMatrix4(view);axis.transformDirection(view);
 u.cones.value[count].set(v.x,v.y,v.z,power*(.002+.011*frost.twilight.value+.034*frost.midnight.value));
 u.aims.value[count++].set(axis.x,axis.y,axis.z,0)
 };
 let a=slope(d),rise=pitch(d);
 beam(road(d)+(racing?p.x:-1.47)+.86*sin(a),height(d)+1.074,-d-.86*cos(a),V(sin(a),rise-.083,-cos(a)),1);
 function motionFor(mesh,bx,by,bz){
 if(mi>=6||!mesh.visible)return;
 let prev=valid&&last.poses.get(mesh);
 poses.set(mesh,mesh.matrixWorld.clone());
 if(!prev)return;
 let modelView=u.movers.value[mi].copy(mesh.matrixWorld).invert().multiply(basis);
 u.prevMotion.value[mi].copy(last.vp).multiply(prev).multiply(modelView);
 u.bounds.value[mi++].set(bx,by,bz,by)
 }
 if(racing){
 for(let q of traffic)if(q.m.visible&&q.at-d<90){
 let [side,len]=q.m.userData.axle,t=q.at;
 motionFor(q.m,side+.23,1.11,len*1.61);
 let f=slope(t),dir=V(sin(f)*q.dir,pitch(t)*q.dir-.066,-cos(f)*q.dir);
 for(let i of [-1,1]){
 let pos=V(i*side*.756,.7,-len*1.541).applyMatrix4(q.m.matrixWorld);
 beam(pos.x,pos.y,pos.z,dir.clone(),.87)
 }}
 for(let o of Object.values(remote))motionFor(o.m,.6,1.13,1.27)
 }
 u.mCount.value=mi;film.last={vp,now,d,poses,fp:firstPerson};
 gfx.clear();gfx.render(film.quad,film.camera)
}
function winterDraw(d,p,racing,now,x,y,vw,vh){
 if(!frost.amount.value){if(film)film.last=null;gfx.clear();gfx.render(scene,cam);return}
 cam.updateMatrixWorld();let slot=racing?p.i:-1;
 let contacts=racing?wheelContacts(d):[];stampWheels(slot,d,contacts);
 frost.beaming.value=1;
 if(racing){spray??=sprayPool();spray.tick(contacts,runTime,vh,slot)}
 else if(spray)spray.mesh.visible=false;
 lakePass(vw,vh,d);
 let post=gfx.capabilities.isWebGL2&&save.quality!=='Low'&&(!racing||nLocal===1);
 if(post){
 const size=gfx.getDrawingBufferSize(new T.Vector2()),w=size.x,h=size.y;
 if(!winterFrame){
 film??=makeFilm();
 winterFrame=new T.WebGLRenderTarget(w,h,{type:canHDR?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});
 }
 if(w!==winterFrame.width||h!==winterFrame.height){film.last=null;winterFrame.setSize(w,h)}
 let samples=save.quality==='High'&&canHDR?Math.min(4,gfx.capabilities.maxSamples):0;
 if(samples!==winterFrame.samples){winterFrame.dispose();winterFrame.samples=samples}
 gfx.setRenderTarget(winterFrame);gfx.clear();gfx.render(scene,cam);gfx.setRenderTarget(null);
 gfx.setScissor(x,y,vw,vh);gfx.setViewport(x,y,vw,vh);
 gradeWinter(d,p,now,racing,w,h)
 }else{
 if(film)film.last=null;
 gfx.setScissor(x,y,vw,vh);gfx.setViewport(x,y,vw,vh);gfx.clear();gfx.render(scene,cam)
 }
}
