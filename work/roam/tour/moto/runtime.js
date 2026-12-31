// RAAH Expedition. Standalone game build: the three binary glTF levels, WebP maps and RGBE sky live in the HTML.
const motoDepot=(()=>{
 const decode=s=>{let raw=atob(s),a=new Uint8Array(raw.length);for(let k=0;k<a.length;k++)a[k]=raw.charCodeAt(k);return a};
 const unzip=(()=>{ /*INFLATE*/ return gunzipSync})();
 const sky=(()=>{ /*RGBE*/ return new RGBELoader().parse(decode('/*SKY*/').buffer)})();
 let env=new T.DataTexture(sky.data,sky.width,sky.height,T.RGBAFormat,sky.type);
 Object.assign(env,{flipY:true,colorSpace:T.LinearSRGBColorSpace,mapping:T.EquirectangularReflectionMapping,magFilter:T.LinearFilter,minFilter:T.LinearFilter});env.needsUpdate=true;
 let textures={},imgs=/*TEXTURES*/{},loader=new T.TextureLoader();
 for(let key in imgs){
 let map=loader.load('data:image/webp;base64,'+imgs[key]);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.name=key;textures[key]=map
 }
 // Each entry is a glTF 2.0 binary with rigid, named subassemblies. Geometry is decoded once per LOD.
 const sources=/*GEOMETRY*/[],cache=[],shared=new Map();
 function parse(lod){
 if(cache[lod])return cache[lod];
 let raw=unzip(decode(sources[lod])),buffer=raw.buffer,start=raw.byteOffset,head=new DataView(buffer,start);
 if(head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2)throw Error('Expected GLB 2.0');
 let n=head.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+n))),base=start+28+n,result={};
 function attr(i){
 let a=doc.accessors[i],view=doc.bufferViews[a.bufferView],size={VEC3:3,VEC2:2,VEC4:4,SCALAR:1}[a.type],type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
 return new T.BufferAttribute(new type(buffer,base+view.byteOffset,a.count*size),size,!!a.normalized)
 }
 for(let mesh of doc.meshes){
 result[mesh.name]=mesh.primitives.map(p=>{
 let g=new T.BufferGeometry();
 for(let [name,id] of Object.entries({position:'POSITION',normal:'NORMAL',uv:'TEXCOORD_0',color:'COLOR_0'}))g.setAttribute(name,attr(p.attributes[id]));
 g.setIndex(attr(p.indices));g.userData.fleet=true;g.computeBoundingSphere();return {g,key:doc.materials[p.material].name}
 })
 }return cache[lod]=result
 }
 const styles={paint:[.52,.295,'coat',.4],accent:[.35,.37,'coat',.2],frame:[.48,.54,'mill',.18],steel:[.86,.415,'mill',.28],chrome:[.94,.17,'mill',.07],rubber:[.02,.92,'tread',.74],hide:[.015,.67,'grain',.63],jacket:[.03,.81,'grain',.54],plastic:[.05,.55,'tread',.24],visor:[.1,.11],mirror:[1,.046]};
 function material(key,paint){
 let name=key+(key==='paint'||key==='accent'?paint:'');
 if(shared.has(name))return shared.get(name);
 if(!styles[key])return new T.MeshBasicMaterial({vertexColors:true,side:2,color:key==='light'?0xf5f8ff:key==='tail'?0xc30608:0x823805});
 let [metalness,roughness,map,bump]=styles[key],settings={vertexColors:true,metalness,roughness,side:2,envMap:env,envMapIntensity:1.08};
 if(map)Object.assign(settings,{normalMap:textures[map+'N'],normalScale:new T.Vector2(bump,bump),roughnessMap:textures[map+'M'],metalnessMap:textures[map+'M']});
 if(key==='paint'||key==='accent')settings.color=paint;
 if(key==='paint'){settings.metalness=.315;settings.roughness=.245}
 if(key==='visor')Object.assign(settings,{transparent:true,opacity:.29,depthWrite:false});
 let m=key==='paint'?new T.MeshPhysicalMaterial({...settings,clearcoat:.86,clearcoatRoughness:.094,clearcoatNormalMap:textures.coatN,clearcoatNormalScale:new T.Vector2(.13,.13)}):new T.MeshStandardMaterial(settings);
 m.name=name;
 // Mild toe and soft clipping on specular highlights, independent of the map and HUD.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>',`
 vec3 c = max(gl_FragColor.rgb,vec3(0.0));
 c *= 1.02;
 c = pow(c,vec3(1.135));
 gl_FragColor.rgb = c*(1.0+c*.17)/(1.0+c*.82);
 #include <colorspace_fragment>`)};
 winterFinish(m,key);shared.set(name,m);return m
 }
 function lights(power,sky){for(let m of shared.values()){m.envMap=sky||env;m.envMapIntensity=power*(m.metalness>.8?1.23:1)}}
 return {parse,material,lights,env}
})();
const haloTexture=canvasTex(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);for(let [p,k] of [[0,1],[.15,.55],[.4,.15],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+k+')');c.fillStyle=g;c.fillRect(0,0,128,128)
});
function lampSprite(group,x,y,z,size,col){
 let mat=new T.SpriteMaterial({map:haloTexture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:col,opacity:.22});mat.userData.perBike=true;
 let s=new T.Sprite(mat);s.position.set(x,y,z);s.scale.setScalar(size);group.add(s);return s
}
function sticker(group,text,w,h,x,y,z,ang=0,bg='#11171c',fg='#fff',border=false){
 let map=canvasTex(512,128,(c,u,v)=>{
 c.fillStyle=bg;c.fillRect(0,0,u,v);
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 83px Arial';c.fillText(text,256,68,459);
 if(border){c.strokeStyle=fg;c.lineWidth=7;c.strokeRect(7,7,u-14,v-14)}
 });
 let mat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.1,side:2});mat.userData.unique=true;
 let m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ang;group.add(m);return m
}
function buildExpedition(id,rider,player,lod){
 let model=new T.Group(),paint=list[id].paint,led={},branches={},pivot={},root=new T.Group();model.add(root);
 const attach=(tag,parent,x=0,y=0,z=0)=>{
 let a=new T.Group(),local=new T.Group();parent.add(a);a.position.set(x,y,z);local.position.set(-x,-y,-z);a.add(local);pivot[tag]=a;branches[tag]=local;return local
 };
 let body=attach('chassis',root),steer=attach('steer',body,0,.967,-.466),fork=attach('fork',steer),arm=attach('arm',body,0,.429,.144);
 const make=list[id].make,classic=['Royal Enfield','Yezdi','Husqvarna','Brixton'].includes(make),rally=['KTM','Hero','Kove','TVS','CFMOTO'].includes(make);
 branches[classic?'classic':rally?'rally':'twin']=body;
 attach('frontSpin',fork,0,.345,-.76);attach('rearSpin',arm,0,.325,.75);attach('engine',body);
 if(rider){attach('pilot',body,0,.838,.151);attach('legs',body)}
 for(let [node,surfaces] of Object.entries(motoDepot.parse(lod))){
 if(!branches[node])continue;
 for(let {g,key} of surfaces){
 let mat=motoDepot.material(key,node==='pilot'&&player?colors[player]:paint);
 if(mat.isMeshBasicMaterial){led[key]=mat;mat.userData.perBike=true}
 let mesh=new T.Mesh(g,mat);mesh.name=node+'/'+key;
 mesh.receiveShadow=key!=='visor';mesh.castShadow=key!=='visor'&&lod<2;
 branches[node].add(mesh)
 }}
 if(!rider)instrument(body);
 for(let s of [-1,1]){
 if(!rally)sticker(body,list[id].make.toUpperCase(),.129,.029,s*.219,.847,-.266,s*piHalf,'#101418','#ffe9bf',true);
 else sticker(body,make.toUpperCase(),.094,.022,s*.23,.895,-.4,s*piHalf,'#14181d','#f2eee9',true);
 sticker(body,'R A A H',.18,.038,s*.472,.763,.708,s*piHalf,'#202629','#dfdccf',true);
 sticker(body,list[id].name.toUpperCase(),.156,.032,s*.168,.751,.025,s*piHalf,'#212325','#f6d9a4');
 }
 sticker(body,'DL  '+String(1046+id*133),.205,.086,0,.626,1.046,0,'#f5f2e7','#15171b',true);
 let halo=lampSprite(body,0,.973,-.803,.43,0xb2dbff),stop=lampSprite(body,0,.815,.956,.236,0xff3217);
 let turns=[-1,1].map(s=>[lampSprite(body,.215*s,.965,-.736,.144,0xff8811),lampSprite(body,.166*s,.745,.974,.13,0xff7d08)]);
 for(let z of [-.76,.75]){let q=blob(.34,.48);q.position.set(0,.018,z);q.renderOrder=-2;model.add(q)}
 let shade=blob(.83,2.14);shade.position.y=.014;shade.renderOrder=-2;model.add(shade);
 if(rider)sticker(branches.pilot,'RAAH',.105,.025,0,1.514,.148,0,'#1a1b1e','#ffebca');
 model.userData={pivot,led,halo,stop,turns};return model
}
const piHalf=PI*.5;
function instrument(body){
 let map=canvasTex(512,512,c=>{
 c.fillStyle='#0c151b';c.fillRect(0,0,512,512);c.translate(256,256);
 for(let i=0;i<=50;i++){c.save();c.rotate(2.4+i*.092);c.fillStyle=i<41?'#e4edf0':'#ff6733';c.fillRect(189,-3,i%5?14:25,6);c.restore()}
 c.textAlign='center';c.fillStyle='#e7f2f7';c.font='bold 42px Arial';c.fillText('RAAH',0,-98);
 c.font='bold 150px Arial';c.fillText('0',0,39);c.font='bold 34px Arial';c.fillText('km/h',0,83);
 c.fillStyle='#74efb2';c.font='bold 52px Arial';c.fillText('N',0,164);
 });
 let m=new T.MeshBasicMaterial({map});m.userData.unique=true;
 let dial=new T.Mesh(new T.CircleGeometry(.059,48),m);dial.position.set(0,1.154,-.521);dial.rotation.x=-.363;body.add(dial)
}
function bike(id,rider=true,player=0,kit=kitCode(id)){
 let root=new T.Group(),levels=[];
 function select(level){
 if(!levels[level]){levels[level]=buildExpedition(id,rider,player,level,kit);root.add(levels[level])}
 levels.forEach((v,i)=>v.visible=i===level);return levels[level].userData
 }
 root.userData={select,levels,driver:rider,kit};select(rider?(nLocal>1||player>0?2:1):0);return root
}
function animateBike(m,p,now,preview=false){
 let data=m.userData,dist=m.position.distanceTo(cam.position),riding=!preview;
 if(riding&&dist>92){m.visible=false;return}
 let low=save.quality==='Low';
 let level=preview?0:dist>13||low||nLocal>1?2:dist<3.9?0:1;
 let u=data.select(level),{pivot:q,led}=u,speed=Math.min(1,(p.v||0)/25),lean=p.lean||0;
 let freq=p.d||0,bump=(p.zone===4?.018:.0046)*speed;
 let surge=bump*(sin(freq*2.7)+.51*sin(freq*6.9)),pitchForce=(p.braking?-.036:p.firing?.018:0)*speed;
 let tilt=lean*.89;
 let frameStep=data.last===undefined?.016:clamp(now-data.last,0,.1);data.last=now;
 data.dive=lerp(data.dive||0,pitchForce,1-Math.exp(-frameStep*10));
 let dive=data.dive,lift=surge-.005*speed+.0013*sin(4*now)*Number(riding);
 q.chassis.position.y=lift;q.chassis.rotation.x=dive;
 q.engine.position.y=riding?.00099*sin(now*(48+speed*42)):0;
 q.arm.rotation.x=(lift-.75*dive)/.606;
 q.fork.position.y=-lift-.76*dive;q.fork.position.z=q.fork.position.y*.47;
 q.steer.rotation.order='YXZ';q.steer.rotation.y=clamp(-(p.lat||0)*.016+lean*.04,-.146,.146);
 q.frontSpin.rotation.x=-freq/.345;q.rearSpin.rotation.x=-freq/.325;
 if(q.pilot){q.pilot.rotation.x=-speed*.05-(p.firing?.11:0)+.004*sin(now*3.5);q.pilot.rotation.z=lean*.16}
 if(riding){
 m.rotation.z=tilt;m.position.y+=.057*(1-cos(tilt))+.013;
 }
 let night=lighting.night.value;
 led.tail.color.setHex(p.braking?0xff3620:0xb3080a);u.stop.material.opacity=p.braking?.9:.11+night*.21;
 u.halo.material.opacity=.17+night*.56;
 for(let i=0;i<2;i++){
 let on=(i?lean<-.095:lean>.095)&&now% .78<.39;
 led[i?'right':'left'].color.setHex(on?0xffa328:0x933704);
 for(let l of u.turns[i])l.visible=on
 }
}
