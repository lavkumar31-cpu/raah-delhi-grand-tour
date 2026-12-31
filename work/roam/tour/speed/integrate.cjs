module.exports=(src,page,{read,swap,between})=>{
 const put=(x,y)=>src=swap(src,x,y);
 put("let m=bike(id,true,seat);","let m=Pace.riderModel(id,seat);");
 // Reuse the bundled fflate decoder on older mobile WebViews and limit concurrent work.
 put('return gunzipSync})();','gunzipSync.unpack=unzlibSync;return gunzipSync})();');
 put('return {parse,material,lights,env}', 'return {parse,material,lights,env,unpack:s=>unzip.unpack(decode(s))}');
 src=between(src,'const unpack=async v=>','function xyz(lat,lon)',`const decodeText=new TextDecoder();
 const unpack=async v=>JSON.parse(decodeText.decode(motoDepot.unpack(v)));
 `);
 put('for(let n=0;n<e.blocks.length;n+=16){','for(let n=0;n<e.blocks.length;n+=16){if(n)await new Promise(resolve=>setTimeout(resolve,0));');
 put('let low=save.quality', 'let low=Pace.lite()||save.quality');
 put('select(rider?(nLocal>1||player>0?2:1):0)','select(rider?(Pace.lite()||nLocal>1||player>0?2:1):Pace.weak?1:0)');
 put('let level=preview?0:', 'let level=preview?(Pace.weak?1:0):');
 put('const gfx=new T.WebGLRenderer({antialias:true,','const gfx=new T.WebGLRenderer({antialias:!Pace.mobile&&!Pace.weak,');
 src=between(src,'const dim=()=>{let scale=','onresize=dim;dim();',`const dim=()=>{
  let w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),r=Pace.ratio(w,h),el=gfx.domElement;
  if(el.width===Math.floor(w*r)&&el.height===Math.floor(h*r)&&gfx.getPixelRatio()===r&&el.style.width===w+'px')return;
  gfx.setDrawingBufferSize(w,h,r);el.style.width=w+'px';el.style.height=h+'px';
 };
 `);
 put('sunlight.shadow.mapSize.set(1536,1536);','let shadowSize=Pace.weak?512:Pace.mobile?768:1024;sunlight.shadow.mapSize.set(shadowSize,shadowSize);');
 put("let shadows=save.quality!=='Low'&&","let shadows=!Pace.noShadows&&");
 put('gfx.shadowMap.enabled=shadows;',`gfx.shadowMap.enabled=shadows;
 gfx.shadowMap.autoUpdate=mode!=='ride';
 if(shadows&&Pace.shadows(t))gfx.shadowMap.needsUpdate=true;`);
 put("let post=gfx.capabilities.isWebGL2&&save.quality!=='Low'","let post=gfx.capabilities.isWebGL2&&!Pace.lite()");
 put("if(save.quality==='Low'||!canHDR","if(Pace.lite()||!canHDR");
 put("if(save.quality==='Low'||nLocal>1","if(Pace.lite()||nLocal>1");
 put("*(save.quality==='Low'||nLocal>1?.24","*(Pace.lite()||nLocal>1?.24");
 put('const qLevel=()=>({Low:0','const qLevel=()=>Pace.lite()?0:({Low:0');
 put('const gfx=new T.WebGLRenderer(',read('speed/pace.js')+'\nconst gfx=new T.WebGLRenderer(');
 src=between(src,'let lowTime=0,upTime=0,prior=0;','function quality(){level.value=', 'function adapt(ms){Pace.sample(ms)}\n');
 put('maps.tar.needsUpdate=true;lowTime=0;upTime=0;', 'maps.tar.needsUpdate=true;Pace.reset();');
 put("VISTA.controls()+'<hr>", "Pace.menu()+VISTA.controls()+'<hr>");
 put("Road lengths are estimates. Terrain, expressways and bike performance are stylised.</small>')","Road lengths are estimates. Terrain, expressways and bike performance are stylised.</small>');Pace.settings()");
 put('Trail.boot();Geo.boot();home();','Pace.mount();Trail.boot();Geo.boot();home();');
 put('function animate(ms){',`function animate(ms,deferred=false){
 if(!deferred&&isOn()){
  const wait=Pace.delay(ms);
  if(wait>0){setTimeout(()=>animate(performance.now(),true),wait);return}
 }`);
 put('let dt=Math.min((ms-prev)*.001,.14);prev=ms;frame++;VISTA.adapt(ms,dt);',`if(!Pace.begin(ms,isOn(),deferred))return;
 let dt=Math.max(0,Math.min((ms-prev)*.001,.14));prev=ms;frame++;VISTA.adapt(ms,dt);`);
 put("if(mode!='ride'&&frame%2==0)return;","");
 put("if(isOn())updateHud()", "if(isOn()&&Pace.updateHud(ms))updateHud()");
 put('if(vol){let p=state[0];vol.gain','if(vol&&Pace.updateAudio(ms)){let p=state[0];vol.gain');
 put('q.x=Trail.laneX(q,at);q.m.visible=at-p.d<187&&trafficActive(q,at);','q.m.visible=at-p.d<(Pace.lite()?143:187)&&trafficActive(q,at);if(!q.m.visible)continue;q.x=Trail.laneX(q,at);');
 put('let off=id*96-d,tall=', 'let off=id*(G?500:96)-d,tall=');
 put('gfx.shadowMap.enabled=save.quality', 'gfx.shadowMap.autoUpdate=true;gfx.shadowMap.enabled=save.quality');

 put('if(hud.innerHTML!==text&&frame%6===0||!hud.innerHTML)','if(hud.innerHTML!==text)');
 put('if(nLocal>1&&extended&&frame%6===0)','if(nLocal>1&&extended)');
 put('rp=position;','rp=(modelMatrix*vec4(position,1.0)).xyz;');
 put('function mesh(id){\n let start=id*500,end=Math.min(start+500,G.length)', 'function mesh(id,u){\n let start=u*100,end=Math.min(start+100,G.length)');
 put('for(let d=start+4;d<end;d+=12)', 'for(let d=4+Math.ceil((start-4)/12)*12;d<end;d+=12)');
 put('if(t>.34)o.plant', 'if(t>(Pace.lite()?.67:.34))o.plant');
 put('let dx=v[0]-f.x,dz=v[2]-f.z;',`if(v[1]<=f.y-1.5)continue;
   let dx=v[0]-f.x,dz=v[2]-f.z,lim=f.w+15+Math.max(0,(v[1]-f.y)*5);
   if(dx*dx+dz*dz>=lim*lim)continue;`);

 src=between(src,'function stream(d){\n if(G.center(d))','const brand=',read('speed/stream.js')+'\n');
 // Older WebViews may implement WebGL and still lack ES2022 Array.at.
 put('const T=THREE,', `if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{configurable:true,writable:true,value:function(i){i=Math.trunc(Number(i)||0);return this[i<0?this.length+i:i]}});
 const T=THREE,`);
 page=page.replace('</style>',read('speed/style.css')+'</style>');
 return {src,page}
}
