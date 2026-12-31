const frost={
 amount:{value:0},sunDir:{value:V()},twilight:{value:0},midnight:{value:0},grains:{value:grainMap},
 lampPos:lighting.lamp,heading:lighting.forward,flurryTime:lighting.time,
 skyBlue:{value:new T.Color()},skyRose:{value:new T.Color()},marks:{value:null},tracks:{value:null},
 reflected:{value:null},iceMatrix:{value:new T.Matrix4()},reflecting:{value:0},beaming:{value:0}
};
const winterGLSL=`
 uniform float amount,twilight,midnight,flurryTime,beaming;
 uniform vec3 sunDir,skyBlue,skyRose,lampPos,heading;
 uniform sampler2D grains;
 varying vec3 iceWorld,iceLocal;
 float flurry(vec2 p){
  return .51*texture2D(grains,p*.00625).r+.27*texture2D(grains,p*.0157).g+.15*texture2D(grains,p*.03193).b+.07*texture2D(grains,p*.0743).r;
 }
 vec3 iceSky(vec3 dir){
  vec3 c=mix(skyRose,skyBlue,smoothstep(.014,.77,pow(max(.0,dir.y),.77)));
  return c+vec3(1.,.59,.32)*exp(-length(dir-sunDir)*8.)*(1.-midnight);
 }
`;
function winterShader(s,terrain=false){
 Object.assign(s.uniforms,frost);
 let spec=terrain?'attribute vec4 winter,relief; varying vec4 laneData,bankData;\n':'';
 s.vertexShader='varying vec3 iceWorld,iceLocal;\n'+spec+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 iceVertex=vec4(position,1.);
 #ifdef USE_INSTANCING
 iceVertex=instanceMatrix*iceVertex;
 #endif
 iceLocal=iceVertex.xyz;iceWorld=(modelMatrix*iceVertex).xyz;
 `+(terrain?'laneData=winter;bankData=relief;':''));
 s.fragmentShader=winterGLSL+s.fragmentShader
}
// Contact-hardening filter. Estimate blocker depth then widen the disk with separation.
function penumbra(s){
 let sh=T.ShaderChunk.shadowmap_pars_fragment;
 let i=sh.indexOf('float getShadow('),j=sh.indexOf('#if defined( SHADOWMAP_TYPE_PCF )',i);
 if(i<0||j<0)return;
 let custom=`
 #if defined(SHADOWMAP_TYPE_PCF_SOFT)
 vec2 st=shadowCoord.xy;
 float gap=0.,weight=0.;
 for(int k=0;k<5;k++){
 float phi=float(k)*2.4;
 float sampleZ=unpackRGBAToDepth(texture2D(shadowMap,st+vec2(cos(phi),sin(phi))*float(k)*1.4/shadowMapSize));
 float block=step(sampleZ+.0003,shadowCoord.z);gap+=block*(shadowCoord.z-sampleZ);weight+=block;
 }
 float radius=clamp(1.15+gap*102./max(1.,weight),1.15,7.6);
 shadow=0.;
 float jitter=6.28*fract(dot(floor(gl_FragCoord.xy),vec2(.32,.61)));
 for(int k=0;k<12;k++){
 float phi=float(k)*2.39996+jitter;
 vec2 off=vec2(cos(phi),sin(phi))*radius*sqrt((float(k)+.4)/12.);
 shadow+=texture2DCompare(shadowMap,st+off/shadowMapSize,shadowCoord.z);
 }
 float border=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
 shadow=mix(1.,.115+.885*shadow/12.,smoothstep(.0,.074,border));
 #elif defined( SHADOWMAP_TYPE_PCF )
 `;
 s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>',sh.slice(0,j)+custom+sh.slice(j+'#if defined( SHADOWMAP_TYPE_PCF )'.length))
}
// The profile is a mould of alternating angled tread blocks. RG store tangent slopes,
// B stores compression for the soft blue occlusion, A stores the footprint.
function makeTread(){
 let w=128,h=128,a=new Uint8Array(w*h*4),rel=(x,z)=>{
 let q=Math.abs(x),r=z*4-.31*q+(x<0?.5:0);
 return smooth((1-q)/.18)*(.41+.59*smooth((Math.abs(r-Math.floor(r)-.5)-.061)/.075)*smooth(Math.abs(q-.57)/.085))
 };
 for(let i=0;i<w*h;i++){
 let x=(i%w+.5)/w*2-1,z=(Math.floor(i/w)+.5)/h;
 a.set([127+111*(rel(x+.035,z)-rel(x-.035,z)),127+105*(rel(x,z+.008)-rel(x,z-.008)),255*rel(x,z),255*smooth((1-Math.abs(x))/.13)],4*i)
 }
 let tex=new T.DataTexture(a,w,h);tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
frost.marks.value=makeTread();
const trailBooks=new Map();
function stampWheels(slot,d,contacts){
 let book=trailBooks.get(slot);
 if(!book){
 let a=new Float32Array(2048*16),tex=new T.DataTexture(a,4,2048,T.RGBAFormat,T.FloatType);
 book={a,tex,prev:new Map(),end:-Infinity};trailBooks.set(slot,book)
 }
 let {a,tex,prev}=book,edge=Math.floor(d*8)+1616;
 if(Math.abs(book.end-edge)>=2048){a.fill(100);prev.clear()}
 else for(let i=book.end+1;i<=edge;i++)a.fill(100,(i&2047)*16,(i&2047)*16+16);
 book.end=edge;
 for(let w of contacts){
 let y=Math.round(w.d*8),last=prev.get(w.key);
 if(!last||Math.abs(y-last.y)>125)last={y,x:w.x};
 let gap=y-last.y;
 for(let j=0;j<=Math.abs(gap);j++){
 let n=last.y+Math.sign(gap)*j,addr=(n&2047)*16+w.channel;
 a[addr]=lerp(last.x,w.x,gap?j/Math.abs(gap):1)
 }
 prev.set(w.key,{x:w.x,y})
 }
 tex.needsUpdate=true;frost.tracks.value=tex
}
const snowMat=new T.MeshStandardMaterial({side:2,roughness:.90,metalness:0});
snowMat.onBeforeCompile=s=>{
 winterShader(s,true);penumbra(s);
 s.fragmentShader=`
 varying vec4 laneData,bankData;
 uniform sampler2D tracks,marks;
 vec4 pathAt(float row,float column){return texture2D(tracks,vec2(column,fract((row+.5)/2048.)));}
 vec4 paths(float row,float column,float f){
 vec4 a=pathAt(row,column),b=pathAt(row+1.,column);
 return mix(mix(a,b,f),f<.5?a:b,step(vec4(1.7),abs(a-b)));
 }
 float closestPath(float x,vec4 a){
 vec4 d=x-a;float m=abs(d.x)<abs(d.y)?d.x:d.y;float n=abs(d.z)<abs(d.w)?d.z:d.w;return abs(m)<abs(n)?m:n;
 }
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 p=iceWorld.xz;
 vec2 localP=vec2(p.x,-bankData.w);
 float along=-p.y,dx=laneData.x,ed=abs(dx)-laneData.y;
 float a=flurry(p*.93),b=flurry(p*4.1);
 vec2 detail=texture2D(grains,localP*.233).rg-.5;
 float salt=dot(detail,vec2(.33,.21));
 float shoulder=smoothstep(-1.15,.54,ed),roadMask=1.-smoothstep(-.11,.25,ed);
 float cover=clamp(.26+(a-.36)*1.8+.22*b+.23*salt+.5*shoulder,0.,1.);
 cover*=laneData.w;
 float packed=1.-smoothstep(.17,.89,abs(abs(dx)-2.12));
 float glassy=roadMask*smoothstep(.48,.694,flurry(p*.33)+.091*packed+.065*(b-.5)-.08*shoulder);
 float laneWear=(1.-smoothstep(.0,.36,abs(abs(abs(dx)-2.11)-.76)))*(.4+.60*b);
 vec4 im=vec4(.5,.5,0.,0.);
 if(roadMask>.01&&length(vViewPosition)<87.){
 float loc=along*8.,r=floor(loc),f=fract(loc);
 vec4 wheels=paths(r,.125,f);
 float t=closestPath(dx,wheels)/.117;
 for(int k=0;k<3;k++){
 float column=.375+.25*float(k);
 vec4 ax=paths(r,column,f);
 float o=closestPath(dx,ax)/.163;
 if(abs(o)<abs(t))t=o;
 }
 im=texture2D(marks,vec2(.5+clamp(t,-1.,1.)*.5,bankData.w*3.125));
 im.ba*=1.-smoothstep(32.,84.,length(vViewPosition));
 }
 float printDepth=im.b*roadMask;
 float ice=clamp(glassy*(.85+.15*b)+.098*laneWear,0.,1.)*laneData.w;
 float edgeAO=.16*exp(-pow(abs(ed-.66)*2.2,2.));
 float occlude=clamp(printDepth*.54+.56*bankData.z+edgeAO+.12*laneWear,0.,.71);
 vec3 powder=mix(vec3(.51,.661,.822),vec3(.97,.964,.996),clamp(a*.84+b*.31+salt*.33,0.,1.));
 vec3 slush=mix(vec3(.145,.206,.263),vec3(.53,.633,.71),cover);
 vec3 baseIce=mix(slush,powder,shoulder);
 baseIce=mix(baseIce,vec3(.133,.229,.308),ice*.91);
 baseIce=mix(baseIce,vec3(.195,.303,.427),.34*laneWear+.36*im.a);
 diffuseColor.rgb=mix(vec3(.092,.106,.122),baseIce,laneData.w);
 diffuseColor.rgb*=vec3(1.)-occlude*vec3(1.,.843,.70);
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(.90,.20,smoothstep(.025,.97,ice));
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec2 reliefN=detail*(.23-.132*ice)+.077*(texture2D(grains,localP*.057).ba-.5);
 reliefN+=(im.rg-.5)*im.a*1.21;
 normal=normalize(normal+mat3(viewMatrix)*vec3(reliefN.x,0.,-reliefN.y));
 `).replace('#include <opaque_fragment>',`
 vec3 wn=normalize(normal*mat3(viewMatrix));
 vec3 ray=normalize(iceWorld-cameraPosition);
 vec3 reflection=reflect(ray,wn);
 float fres=.055+.95*pow(1.-clamp(dot(-ray,wn),0.,1.),4.);
 outgoingLight=mix(outgoingLight,iceSky(reflection),ice*fres*.77);
 float wrap=max(0.,dot(wn,sunDir)+.37)*.13;
 float thin=bankData.x*(.18+.82*pow(max(0.,dot(ray,sunDir)),3.));
 outgoingLight+=vec3(1.,.311,.246)*thin*(.63+wrap)*(.31+.69*twilight)*(1.-midnight);
 vec2 delta=p-lampPos.xz;float fwd=dot(delta,heading.xz);
 float crossRoad=abs(dot(delta,vec2(-heading.z,heading.x)));
 float beam=smoothstep(.12,2.,fwd)*(1.-smoothstep(3.,34.,fwd))*(1.-smoothstep(.03,1.,crossRoad/(1.7+.206*max(0.,fwd))));
 outgoingLight+=beaming*vec3(.89,.901,1.)*beam*(.18+.82*midnight+.32*twilight)*diffuseColor.rgb;
 #include <opaque_fragment>`)
};
const firMat=new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.9,flatShading:true});
const winterTraffic=new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.37,metalness:.17,envMap:motoDepot.env});
function winterFinish(mat,key){
 let prev=mat.onBeforeCompile,car=key==='car',pine=key==='pine',tyre=key==='rubber';
 let coat=car||pine||['paint','plastic','hide','jacket','frame'].includes(key);
 if(!coat&&!tyre)return;
 mat.customProgramCacheKey=()=>key+'-snow2';
 mat.onBeforeCompile=function(s,r){
 prev.call(this,s,r);winterShader(s);
 s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float deposit=0.;
 if(amount>.001){
 #ifdef FLAT_SHADED
 vec3 wn=normalize(cross(dFdx(iceWorld),dFdy(iceWorld)));
 #else
 vec3 wn=normalize(vNormal*mat3(viewMatrix));
 #endif
 float flake=flurry(iceLocal.xz*5.7+iceLocal.y*2.16);
 float up=wn.y;
 `+(pine?`
 up=abs(up);
 deposit=smoothstep(.57,.88,up*.5+flake*.68)*.83;
 `:car?`
 deposit=smoothstep(.515,.676,flake+.34*(up-.56))*smoothstep(.73,1.18,iceLocal.y);
 if(iceLocal.y<.72&&diffuseColor.r<.014)roughnessFactor=.95;
 if(iceLocal.y>1.0&&diffuseColor.r<.037&&diffuseColor.b>.05)roughnessFactor=.13;
 `:tyre?'roughnessFactor=.95;':`
 deposit=.81*smoothstep(.591,.756,flake+.32*(up-.77))*smoothstep(.39,1.04,iceLocal.y);
 `)+`
 deposit*=amount;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.895,.994),deposit);
 roughnessFactor=mix(roughnessFactor,.90,deposit);
 }
 `).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor*=1.-deposit;')
 }
}
winterFinish(firMat,'pine');winterFinish(winterTraffic,'car');
