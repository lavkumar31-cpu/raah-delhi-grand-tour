// Shared by all streamed tiles. No shaders or textures are created per frame.
const qLevel=()=>({Low:0,Medium:1,High:2,Ultra:3,Auto:1}[save.quality]??1);
const cut=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),hash=x=>{let n=Math.sin(x*97.712+51.76)*42159.421;return n-Math.floor(n)};
const level={value:qLevel()},wet={value:0},air={value:0},gust={value:0},haze={value:0},dust={value:0};
const maps={},maxAniso=gfx.capabilities.getMaxAnisotropy();
for(const [k,src] of Object.entries(files)){
 const tex=maps[k]=new T.TextureLoader().load('data:image/webp;base64,'+src);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=Math.min(maxAniso,k==='tar'?8:2);
 if(!['tarN','tarR','rockN','height'].includes(k))tex.colorSpace=T.SRGBColorSpace;
}
const rough=new T.MeshLambertMaterial({side:2,vertexColors:true});
const land=new T.MeshLambertMaterial({side:2,vertexColors:true});
function worldShader(m,id,uniforms,decl,body){
 m.customProgramCacheKey=()=>id;
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms);
  sh.vertexShader='varying vec3 rp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rp=position;');
  sh.fragmentShader='varying vec3 rp;\n'+decl+'\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body);
 };
}
worldShader(rough,'plaster-v1',{pl:{value:maps.plaster},damp:wet},'uniform sampler2D pl;uniform float damp;',`
 vec3 wN=normalize(cross(dFdx(rp),dFdy(rp)));
 vec2 wUV=abs(wN.y)>.72?rp.xz:vec2(abs(wN.x)>.63?rp.z:rp.x,rp.y);
 vec3 wx=texture2D(pl,wUV*vec2(.247,.234)).rgb;
 float wBlur=texture2D(pl,wUV*.045).r;
 diffuseColor.rgb*=clamp(.63+wx*.85+wBlur*.25,.4,1.21)*(1.-.18*damp);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.27,.63,.1))),.19);
`);
worldShader(land,'eroded', {soil:{value:maps.soil},rock:{value:maps.rock},turf:{value:maps.grass},relief:{value:maps.height},stoneNormal:{value:maps.rockN},clock:lighting.time,damp:wet},'uniform sampler2D stoneNormal,soil,rock,turf,relief; uniform float clock,damp;',`
 vec3 landN=abs(normalize(cross(dFdx(rp),dFdy(rp))));
 vec2 sUV=vec2(rp.x+rp.y*.54,rp.z+rp.y*.89);
 float bands=texture2D(relief,rp.xz*.036).r;
 float banks=smoothstep(.22,.65,1.-landN.y+.25*bands);
 vec3 orig=diffuseColor.rgb;
 vec3 rockC=texture2D(rock,sUV*.112+bands*.037).rgb;
 float stones=dot(rockC,vec3(.6,.97,.43));
 stones*=.67+.51*texture2D(stoneNormal,sUV*.112).r;
 vec3 gravel=texture2D(soil,sUV*.187).rgb;
 vec3 leafC=texture2D(turf,sUV*.124).rgb;
 float green=smoothstep(.93,1.29,orig.g/max(.001,orig.r));
 vec3 mixGround=mix(orig*(.37+stones*1.7+gravel.r*2.6),mix(leafC*1.47,orig*.72,.28)*(bands+.37),green);
 diffuseColor.rgb=mix(mixGround,mix(orig,rockC,.55)*(.48+stones),banks)*(1.-damp*.32);
 if(orig.b>orig.r*1.36&&orig.b>orig.g*.72){
  vec2 waterUV=vec2(rp.x*.104+clock*.11,rp.z*.71);
  float foam=texture2D(relief,waterUV*.25).g+texture2D(relief,waterUV*.63+vec2(.1*clock,0.)).r;
  diffuseColor.rgb=mix(orig*.41,vec3(.47,.72,.77),.15+.52*smoothstep(1.0,1.46,foam));
 }
`);
const asphalt=new T.MeshStandardMaterial({side:2,roughness:.91,vertexColors:true,envMap:motoDepot.env,envMapIntensity:.37,normalMap:maps.tarN,normalScale:new T.Vector2(.49,.49),roughnessMap:maps.tarR});
const roadU={...lighting,albedo:{value:maps.tar},warp:{value:grainMap},damp:wet};
asphalt.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,roadU,{reflection,projectWet,reflectGain});
 sh.vertexShader='varying vec3 rp; varying vec2 laneUV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rp=position;laneUV=uv;');
 sh.fragmentShader=`varying vec3 rp; varying vec2 laneUV;uniform sampler2D albedo,warp,reflection;uniform mat4 projectWet;uniform float reflectGain;uniform float night,time,damp;uniform vec3 lamp,forward;\n`+sh.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 vec2 roadp=laneUV*6.;
 vec2 macroUV=rp.xz*.0026;
 vec3 base=texture2D(albedo,laneUV).rgb;
 vec3 macro=texture2D(warp,macroUV).rgb;
 float dist=length(cameraPosition-rp);
 float nearDetail=(1.-smoothstep(14.,86.,dist));
 float agg=dot(base,vec3(.22,.6,.18));
 float repair=smoothstep(.947,.993,texture2D(warp,floor(roadp*vec2(.56,.33))*.061).x-.024*macro.z);
 float split=abs(roadp.x+1.32+sin(rp.z*1.485)*.054+.068*texture2D(warp,roadp*.12).g+.44*sin(rp.z*.39));
 float fissure=(1.-smoothstep(.003,.022+fwidth(split),split))*smoothstep(.43,.69,macro.g);
 float roll=abs(abs(roadp.x)-2.12);
 float track=(1.-smoothstep(.04,.34,abs(roll-.79)));
 float tarDark=1.-.34*repair-.58*fissure-.125*track;
 float edge=smoothstep(.83,.995,abs(roadp.x)/max(1.,vColor.r*24.));
 vec3 tarCol=vec3(.953,.96,.97)*(.028+.48*agg)*(.74+.43*macro.b)*mix(1.,tarDark,nearDetail);
 tarCol=mix(tarCol,vec3(.255,.189,.13)*(.5+macro.g),.64*edge);
 float pool=damp*smoothstep(.47,.73,macro.r*.65+.35*macro.b+.12*track);
 diffuseColor.rgb=tarCol*(1.-damp*.31-pool*.27);
 vec2 delta=rp.xz-lamp.xz;
 float dz=dot(delta,forward.xz),dx=abs(dot(delta,vec2(-forward.z,forward.x)));
 float bright=smoothstep(0.,3.,dz)*(1.-smoothstep(9.,47.,dz))*(1.-smoothstep(.38,1.,dx/(1.08+max(0.,dz)*.173)));
 `)
 .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(.72+.27*roughnessFactor,.37-.265*pool,damp);`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(mix(normal,nonPerturbedNormal,pool*.96));`)
 .replace('#include <opaque_fragment>',`outgoingLight+=vec3(.79,.68,.52)*night*bright*(.45+agg);
 outgoingLight+=vec3(.22,.265,.293)*pool*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 if(reflectGain>.0&&pool>.015){
  vec4 pp=projectWet*vec4(rp,1.);
  vec2 coord=pp.xy/max(pp.w,.01)*.5+.5+vec2(.003,.011)*(macro.xy-.5);
  vec3 sceneRadiance=texture2D(reflection,clamp(coord,.001,.999)).rgb;
  outgoingLight=mix(outgoingLight,sceneRadiance,reflectGain*pool*(1.-smoothstep(12.,62.,dist)));
 }
 #include <opaque_fragment>`);
};
const paint=new T.MeshLambertMaterial({side:2,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
worldShader(paint,'lane-paint',{damp:wet,noise:{value:grainMap},tar:{value:maps.tar}},'uniform sampler2D noise,tar;uniform float damp;',`
 float flakes=texture2D(noise,rp.xz*.18).r,fade=texture2D(noise,rp.xz*.008).g;
 diffuseColor.a=clamp(.39+.57*fade+.5*(flakes-.5),.15,.9);
 diffuseColor.rgb*=.44+.74*texture2D(tar,rp.xz*.123).r+.17*flakes;
`);
function makeBlock(root,b,start){
 if(pilot&&(start<0||start>=288))return;
 const roadBatch=new Batch(),lines=new Batch(),uv=[],plant=[],build=[],sheet=[],walk=[];
 const block={b,root,start,roadBatch,lines,uv,plant,build,sheet,walk,wall:rough,land,rock(x,y,z,h){plant.push(['rock',x,y,z,h])},
 strip(d,e,l,r,f,g,c,h){
  let x=road(d),z=road(e),a=height(d)+h,t=height(e)+h;
  let pts=[[x+l,a,-d],[x+r,a,-d],[z+g,t,-e],[z+f,t,-e]];
  if(h>.016){lines.quad(...pts,c);return}
  if(segment(d)===4){block.gravel??=new Batch();block.gravel.quad(...pts,c);return}
  const clr=new T.Color((r-.05)/24,1,1);
  roadBatch.quad(...pts,clr);
  for(const [u,v] of [[l,d],[r,d],[g,e],[l,d],[g,e],[f,e]])uv.push(u/6,v/6);
 }};
 b.block=block;return block;
}
function finish(o,ground){
 const {root,b,start,roadBatch,lines,uv}=o;
 if(roadBatch.v.length){
  const m=roadBatch.mesh(asphalt);
  m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));m.receiveShadow=true;m.name='Riding surface';root.add(m);
 }
 if(lines.v.length){let m=lines.mesh(paint);m.renderOrder=1;m.receiveShadow=true;root.add(m)}
 if(o.gravel)root.add(o.gravel.mesh(land));
 if(o.ocean)root.add(o.ocean.mesh(wave));
 if(!alpine(start)){
  cityDetails(o);terrain(o,ground);plantBlock(o);blockProps(o);
 }else{terrain(o,ground);plantBlock(o)}
 delete b.block;
}
function controls(){
 return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:7px"><b style="width:100%">Graphics</b>'+['Low','Medium','High','Ultra','Auto'].map(q=>'<button style="padding:9px 11px" class="btn ghost '+(q===save.quality?'on':'')+'" onclick="quality(this.textContent)">'+q+'</button>').join('')+
 '</div><div class="row"><label for="climate">Weather</label><select id="climate" onchange="save.weather=this.value;persist()">'+['Dynamic','Clear','Rain','Mist'].map(q=>'<option '+((save.weather||'Dynamic')===q?'selected':'')+'>'+q+'</option>').join('')+'</select></div>'
}
let lowTime=0,upTime=0,prior=0;
function adapt(ms,dt){
 if(paused||mode!=='ride'||save.quality!=='Auto'||document.hidden)return;
 if(prior){let t=ms-prior;
 lowTime=t>22&&t<150?lowTime+1:Math.max(0,lowTime-1);
 upTime=t<18.6?upTime+1:Math.max(0,upTime-4);
 if(lowTime>34||upTime>225){
  const old=window.raahScale||1,next=cut(old+(lowTime>34?-.09:.045),.64,1.0);
  if(Math.abs(next-old)>.012){window.raahScale=next;dim()}
  lowTime=upTime=0
 }}
 prior=ms
}
function quality(){level.value=qLevel();maps.tar.anisotropy=Math.min(maxAniso,[2,8,12,16][level.value]);maps.tar.needsUpdate=true;lowTime=0;upTime=0;
 if(mode==='home'){setWorld();writeHome()}}
function update(d,p,racing,t){
 level.value=qLevel();gust.value=t;
 if(pilot&&d>288)return;
 gfx.toneMapping=T.ACESFilmicToneMapping;gfx.toneMappingExposure=1.04;
 if(!frost.amount.value){
 let city=segment(d)<2,nt=lighting.night.value;
 let modeSky=save.weather||'Dynamic',humid=theme()===4&&route.i!==10;
 let rain=modeSky==='Rain'?1:modeSky==='Dynamic'&&racing&&d>300&&!sandy()?smooth((sin(Math.max(0,runTime)*.025+route.i*3.1-1.42)-.68)/.28):0;
 wet.value=rain;
 haze.value=modeSky==='Mist'?1:humid?.35:city?.24:.06;
 let fog=scene.fog,peaks=backdrop.getObjectByName('peaks');
 peaks.visible=d>985;peaks.position.y=0;
 peaks.scale.y*=.37+.57*smooth((d/route.len-.32)*4);
 peaks.material.color.lerp(fog.color,.22);
 heat.value=theme()===5&&d/route.len>.4?(1-nt)*(1-rain):0;
 if(humid&&d>route.len*.37){let c=backdrop.getObjectByName('clouds');c.position.y=-63;c.material.opacity=.17}
 fog.near=city?9:22;fog.far=(city?162:229)-nt*39-rain*54-47*haze.value;
 fog.color.lerp(color(city?0xcebdac:0xc0d3dc),.4*(1-nt)).lerp(color(0x94a9b4),rain*.74*(1-nt));
 let sk=backdrop.getObjectByName('dome').material.uniforms;
 sk.band.value.lerp(fog.color,.42);sk.zenith.value.lerp(color(0x738491),.76*rain*(1-nt));
 ambient.color.setHex(0xd5e5ff);ambient.groundColor.setHex(0xb59f84);
 ambient.intensity*=1.21;sunlight.intensity*=1.13-.78*rain;
 sunlight.position.z=-19;sunlight.position.y*=.84;
 asphalt.envMapIntensity=.21+.63*rain;
 frost.sunDir.value.copy(sk.solar.value);frost.twilight.value=sk.dusk.value;frost.midnight.value=nt;
 updateProbe(hour(),backdrop.getObjectByName('dome'),sk.dusk.value);
 asphalt.envMap=winterTraffic.envMap=iceEnv()||motoDepot.env;
 gfx.toneMappingExposure=1.015+nt*.17;
 }else{wet.value=0;gfx.toneMapping=T.NoToneMapping}
 if(!racing)for(let m of people)if(m)m.visible=false;
 if(d<345||!racing)backdrop.getObjectByName('clouds').position.y=0;
 for(const [id,ch] of chunks){
 let off=id*96-d,tall=off<(qLevel()===0?45:95)&&off>-150;
 for(const obj of ch.userData.detail||[])obj.visible=tall;
 }
}
