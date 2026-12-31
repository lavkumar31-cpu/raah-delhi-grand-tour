const lighting={time:{value:0},lamp:{value:V()},forward:{value:V()},night:{value:0}};
const streetMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
streetMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,lighting);
 s.vertexShader='varying vec3 wPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wPos = (modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='varying vec3 wPos; uniform vec3 lamp; uniform vec3 forward; uniform float night; uniform float time;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 dp=wPos.xz-lamp.xz;
 float depth=dot(dp,forward.xz);
 float side=abs(dot(dp,vec2(-forward.z,forward.x)));
 float h=fract(sin(dot(floor(wPos.xz*21.),vec2(17.31,6.71)))*684.11);
 float beam=(1.-smoothstep(6.,50.,depth))*smoothstep(-1.,2.,depth)*(1.-smoothstep(.08,.96,side/(1.8+max(depth,0.)*.209)));
 vec3 tar=diffuseColor.rgb;
 float water=step(tar.r*2.25,tar.b)*step(tar.g,tar.b*1.8);
 float ripples=sin(wPos.z*6.+2.*time+2.*sin(wPos.x*.17+time))+sin(wPos.x*.79+wPos.z*11.+time);
 diffuseColor.rgb*=1.+(.21*h-.11)*(1.-smoothstep(0.,55.,length(dp)));
 diffuseColor.rgb+=water*.048*smoothstep(.35,1.85,ripples);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.105,.17,.29)+vec3(.004,.009,.023),night);
 diffuseColor.rgb+=(tar+.105)*vec3(1.55,1.32,.91)*beam*night;
 `);
};
function skyDome(){
 let mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{zenith:{value:color(0x4584ce).clone()},band:{value:color(0xffebc3).clone()},dusk:{value:0},darkness:{value:0},solar:{value:V()},tt:lighting.time},vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 d; uniform vec3 zenith;uniform vec3 band;uniform vec3 solar;uniform float dusk;uniform float darkness;uniform float tt;
 float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
 void main(){
 vec3 v=normalize(d);float y=clamp(v.y,0.,1.);
 float s=distance(v,solar);
 vec3 col=mix(band,zenith,smoothstep(.015,.71,pow(y,.76)));
 float corona=exp(-s*6.)*1.1+.02/(.012+s*s);
 col+=corona*mix(vec3(.7,.57,.33),vec3(1.,.267,.049),dusk)*(1.-darkness);
 col=mix(col,mix(vec3(1.,.96,.79),vec3(1.,.89,.63),dusk),(1.-smoothstep(.052,.055,s))*(1.-darkness)*(1.-winterSky));
 vec2 plane=v.xz/(max(v.y,0.)+.18);
 vec2 uvCloud=(plane+vec2(tt*.010,0.))*.081;
 float vapor=texture2D(noiseTex,uvCloud*.18).r*.51+texture2D(noiseTex,uvCloud*.41).g*.252+texture2D(noiseTex,uvCloud*.92).b*.158+texture2D(noiseTex,uvCloud*2.72).g*.08;
 float cloudCover=smoothstep(.482,.77,vapor)*smoothstep(.02,.22,y);
 vec3 cotton=mix(vec3(.91,.94,1.),mix(vec3(1.,.468,.172),vec3(1.59,.486,.458),winterSky),dusk);
 col=mix(col,cotton*(.68+vapor*.43),cloudCover*(1.-darkness)*.76);
 vec2 grid=vec2(atan(v.x,v.z),asin(v.y))*77.;
 float sd=hash(floor(grid));float star=step(.965,sd)*(1.-smoothstep(.015,.141,length(fract(grid)-.5)));
 col+=darkness*star*(.63+.37*sin(tt*2.+sd*915.))*smoothstep(.05,.25,y);
 float moon=distance(v,normalize(vec3(-.32,.447,-1.)));
 col+=darkness*vec3(.63,.75,1.)*(.13*exp(-11.*moon)+1.-smoothstep(.033,.035,moon));
 if(winterSky>.0){
  vec3 cirrus=mix(vec3(.958,1.,1.2),vec3(1.45,.474,.524),dusk);
  vec2 uv=uvCloud*vec2(.21,.38);
  float f=texture2D(noiseTex,uv).g*.59+texture2D(noiseTex,uv*2.47).r*.27+texture2D(noiseTex,uv*6.3).b*.14;
  col=mix(col,cirrus*(.63+.5*f),.70*dusk*smoothstep(.45,.75,f)*smoothstep(.02,.25,y)*winterSky);
  col+=vec3(2.9,1.69,.71)*winterSky*(1.-smoothstep(.021,.03,s))*(1.-darkness);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 mat.uniforms.noiseTex={value:grainMap};mat.uniforms.winterSky=frost.amount;mat.fragmentShader='uniform sampler2D noiseTex; uniform float winterSky;\n'+mat.fragmentShader;
 mat.userData.unique=true;let sky=new T.Mesh(new T.SphereGeometry(1000,40,32),mat);sky.name='dome';return sky
}
const nightLamp=new T.PointLight(0xffbd74,0,21,1.48),bikeLamp=new T.PointLight(0xfff1d4,0,23,1.45);
scene.add(nightLamp,bikeLamp);
function daylight(d,x,now,gar){
 let hr=hour(),alt=sin((hr-6)*PI/12);
 let dimmer=1-smooth((alt+.285)/.372),sunset=(1-smooth(Math.abs(alt-.095)/.418))*(1-dimmer);
 let sky=backdrop.getObjectByName('dome').material.uniforms;
 let initial=mode=='ride'&&km(d)<11,far=smooth((km(d)/route.km-.1)/.47);
 let plain=new T.Color(0x287bc4).lerp(color(route.sky),far);
 sky.zenith.value.copy(plain).lerp(color(0x524385),sunset).lerp(color(0x040d27),dimmer);
 sky.band.value.setHex(0xffedce).lerp(color(0xff732b),sunset).lerp(color(0x30466a),dimmer);
 sky.solar.value.set(.43*sin((hr-12)*PI/12),alt*.865+.11,-1).normalize();
 sky.dusk.value=sunset;sky.darkness.value=dimmer;
 let ridge=backdrop.getObjectByName('peaks'),clouds=backdrop.getObjectByName('clouds');
 ridge.scale.y=route.i===10?.061:lerp(.15,1,far);ridge.material.color.setHex(0xfff8ec).lerp(color(0xec9072),sunset*.8).lerp(color(0x27375d),dimmer);
 clouds.material.color.setHex(0xffffff).lerp(color(0xff8f54),sunset).lerp(color(0x31406b),dimmer);clouds.material.opacity=.092-.061*dimmer;
 scene.fog.color.setHex(0xbdd6e6).lerp(color(0xf99a59),sunset*.85).lerp(color(0x102440),dimmer);
 scene.fog.near=58-24*dimmer;scene.fog.far=217-64*dimmer;
 sunlight.color.setHex(0xffefdb).lerp(color(0xff9052),sunset).lerp(color(0x9abdff),dimmer);
 sunlight.position.set(-23*cos(hr*.48),42-Math.max(sunset,dimmer)*27,15);
 ambient.intensity=1.81-1.14*dimmer-.22*sunset;sunlight.intensity=2.05-1.48*dimmer;
 if(gar||mode==='home'){ambient.intensity+=.5;sunlight.intensity+=.59}
 flat.color.setHex(0xffffff).lerp(color(0xa0b1e0),dimmer*.22);
 streetMat.color.setHex(0xffffff).lerp(color(0xffc9a6),sunset*.79);
 lighting.night.value=dimmer+.22*sunset;lighting.time.value=now;
 lighting.lamp.value.set(road(d)+x,height(d),-d);let a=slope(d+6);
 lighting.forward.value.set(sin(a),0,-cos(a));
 bikeLamp.position.set(road(d)+x,height(d)+1.8,-d-2);bikeLamp.intensity=dimmer*15;
 let near=ahead(d,0,30),food=ahead(d,1,30),s=Math.min(near,food);
 nightLamp.position.set(road(s)-width(s)-3,height(s)+4,-s+1);
 nightLamp.intensity=Math.abs(s-d)<50?dimmer*92:0;
 birds.visible=dimmer<.53
}
