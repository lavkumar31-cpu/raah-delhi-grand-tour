// Optional full-screen orbit inspector. It uses the active garage model and its live light/steering rig.
const studio={on:false,angle:.62,lift:.14,spin:true,zoom:1,center:.692,brake:false};
let stage,photoCam,studioBike;
function studioStart(){
 if(studio.on||mode!=='garage')return;
 if(!stage){
 stage=new T.Scene();photoCam=new T.PerspectiveCamera(24,1,.036,64);
 const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 p;void main(){
 float falloff = exp(-1.24*pow((p.x-.17)*.86,2.)-3.25*pow(p.y+.054,2.));
 vec3 c = mix(vec3(.008,.013,.021),vec3(.327,.38,.436),falloff);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`.replace('pow((p.x-.17)*.86,2.)','(p.x-.17)*(p.x-.17)*.74').replace('pow(p.y+.054,2.)','(p.y+.054)*(p.y+.054)'),depthWrite:false,depthTest:false}));
 back.frustumCulled=false;back.renderOrder=-100;stage.add(back);
 let floorMat=new T.MeshStandardMaterial({color:0x585957,roughness:.66,metalness:.12,transparent:true});
 floorMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 p;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n p=position.xy;');
 s.fragmentShader='varying vec2 p;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 float dis=length(p);
 float g=fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
 float ao = exp(-p.x*p.x*4.8-p.y*p.y*1.55);
 float vignette=1.-smoothstep(1.41,6.2,dis);
 outgoingLight=(outgoingLight*(.96+.08*g))*(1.-.56*ao)*(.7+.30*vignette);
 diffuseColor.a = vignette;
 #include <opaque_fragment>`)
 };
 let floor=new T.Mesh(new T.PlaneGeometry(18,18),floorMat);
 floor.rotation.x=-piHalf;floor.position.y=-.001;floor.receiveShadow=true;floor.renderOrder=-10;stage.add(floor);
 let direct=new T.DirectionalLight(0xfff0d6,2.56);direct.position.set(2.1,4.1,-1.35);direct.castShadow=true;direct.shadow.mapSize.set(2048,2048);Object.assign(direct.shadow.camera,{left:-2,right:2,bottom:-2,top:2,near:.4,far:10});direct.shadow.camera.updateProjectionMatrix();direct.shadow.normalBias=.0018;direct.shadow.bias=-.00019;direct.shadow.radius=4;
 let rim=new T.DirectionalLight(0xc5dcff,2.56);rim.position.set(-3,1.7,1.4);
 let hemi=new T.HemisphereLight(0xe0ecff,0xffefdc,.53);stage.add(direct,rim,hemi);
 }
 studioBike=hero;stage.add(studioBike);studioBike.position.set(0,0,0);studioBike.rotation.set(0,0,0);
 Object.assign(studio,{on:true,lift:.15,spin:true,zoom:1,center:.727,brake:false,last:0,angle:.64});
 $('garage').hidden=true;$('inspect').hidden=false;
 $('iBike').textContent=list[bikeId].name;$('iMake').textContent=list[bikeId].make;
 updateStudioUI()
}
function studioEnd(){
 if(!studio.on)return;studio.on=false;scene.add(studioBike);locate(studioBike,homeD,-1.47,.015);
 studioBike.userData.dive=0;
 $('inspect').hidden=true;$('garage').hidden=false
}
function studioChange(step){
 if(!studio.on)return;
 let choices=Array.from(document.querySelectorAll('#bikes button[id]')).map(b=>Number(b.id.slice(1))).filter(i=>fleetBook[i]);
 if(!choices.length)return;
 let next=choices[(choices.indexOf(bikeId)+step+choices.length)%choices.length];
 let {angle,lift,spin,zoom,center,brake}=studio;
 studioEnd();preview(next);studioStart();Object.assign(studio,{angle,lift,spin,zoom,center,brake});
 $('b'+next)?.scrollIntoView({block:'nearest'});updateStudioUI()
}
function updateStudioUI(){
 $('iSpin').textContent=studio.spin?'Pause 360°':'Spin 360°';
 $('iBrake').classList.toggle('lit',studio.brake)
}
function inspectAngle(t){
 studio.angle=t;studio.lift=.102;studio.spin=false;studio.zoom=1;studio.center=.727;updateStudioUI()
}
function studioDraw(t){
 let aspect=innerWidth/innerHeight;
 if(studio.spin&&studio.last)studio.angle+=Math.min(.06,t-studio.last)*.369;
 studio.last=t;
 let r=Math.max(4.94+.66*sin(studio.lift)*sin(studio.lift),6.28/aspect)/studio.zoom,x=r*cos(studio.lift)*cos(studio.angle),z=-r*cos(studio.lift)*sin(studio.angle);
 photoCam.aspect=aspect;photoCam.position.set(x,studio.center+r*sin(studio.lift),z);
 photoCam.lookAt(0,studio.center,0);photoCam.updateProjectionMatrix();
 gfx.setScissor(0,0,innerWidth,innerHeight);gfx.setViewport(0,0,innerWidth,innerHeight);
 gfx.shadowMap.enabled=save.quality!=='Low';motoDepot.lights(.89);
 animateBike(studioBike,{d:0,braking:studio.brake},t,true);
 gfx.clear();gfx.render(stage,photoCam)
}
(()=>{
 const layer=document.createElement('section');layer.id='inspect';layer.hidden=true;
 layer.innerHTML='<header><button onclick="studioEnd()">← Garage</button><div><small id="iMake"></small><strong id="iBike"></strong></div><button id="iSpin" onclick="studio.spin=!studio.spin;updateStudioUI()">Pause 360°</button></header><footer><div><button onclick="inspectAngle(1.570796)">Front</button><button onclick="inspectAngle(0)">Right</button><button onclick="inspectAngle(-1.570796)">Rear</button><button onclick="inspectAngle(3.141593)">Left</button></div><div><button id="iBrake" onclick="studio.brake=!studio.brake;updateStudioUI()">Brake light</button><button aria-label="Zoom out" onclick="studio.zoom=Math.max(.83,studio.zoom/1.2)">−</button><button aria-label="Zoom in" onclick="studio.zoom=Math.min(2.6,studio.zoom*1.2)">+</button></div></footer>';
 layer.insertAdjacentHTML('beforeend','<button id="prevModel" aria-label="Previous motorcycle" onclick="studioChange(-1)">‹</button><button id="nextModel" aria-label="Next motorcycle" onclick="studioChange(1)">›</button>');
 addEventListener('keydown',e=>{if(studio.on&&['ArrowLeft','ArrowRight'].includes(e.code)){e.stopImmediatePropagation();e.preventDefault();studioChange(e.code==='ArrowLeft'?-1:1)}},true);
 document.body.appendChild(layer);
 let drag=null;
 layer.onpointerdown=e=>{
 if(e.target.closest('button'))return;
 drag={x:e.clientX,y:e.clientY};layer.setPointerCapture(e.pointerId);studio.spin=false;updateStudioUI()
 };
 layer.onpointermove=e=>{
 if(!drag)return;studio.angle+=(e.clientX-drag.x)*.009;
 if(e.shiftKey||e.buttons===2)studio.center=clamp(studio.center+(e.clientY-drag.y)*.002,.15,1.33);
 else studio.lift=clamp(studio.lift+(e.clientY-drag.y)*.005,.018,1.29);
 drag={x:e.clientX,y:e.clientY}
 };
 layer.onpointerup=layer.onpointercancel=layer.onlostpointercapture=()=>{drag=null};
 layer.oncontextmenu=e=>e.preventDefault();
 layer.onwheel=e=>{e.preventDefault();studio.zoom=clamp(studio.zoom*Math.exp(-e.deltaY*.0012),.83,2.6)};
 addEventListener('keydown',e=>{if(studio.on&&e.code==='Escape'){e.stopImmediatePropagation();studioEnd()}},true)
})();
