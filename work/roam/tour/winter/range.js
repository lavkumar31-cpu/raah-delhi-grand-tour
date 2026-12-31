// Several overlapping radial height fields. The sun, atmosphere and the mirror
// all see this same mesh. Coordinates are local to the distant landscape.
function buildCirque(){
 let points=[],uv=[],indices=[],facets=save.quality==='Low'?287:642,steps=save.quality==='Low'?17:31;
 for(let layer=0;layer<3;layer++){
 let rad=[560,383,217][layer],amp=[.365,.235,.107][layer];
 for(let i=0;i<=facets;i++){
 let a=i*PI*2/facets,xx=cos(a),zz=sin(a),valley=1-.48*Math.exp(-9*((zz-.29)**2+(xx-.97)**2));
 let offset=route.i*6+layer*46;
 let noise=(f,t)=>driftNoise(37+offset+zz*f+t,xx*f+offset-t*.52);
 let top=(.27+.67*noise(5,.0)+.37*noise(13,.6)+.112*noise(43,.5)+.055*noise(113,.05))*amp*valley;
 for(let j=0;j<=steps;j++){
 let k=j/steps,y=top*(1-k)**1.87;
 let ridge=Math.abs(noise(15,k*2)-.48)*.27+Math.abs(noise(34,k*5)-.5)*.125+.04*noise(71,k*10);
 let radius=rad*(1.0-.355*k-ridge*(.48+.73*k));
 y=y-.06*k+Math.sin(k*PI)*(.047*noise(20,k*2.3)+.019*noise(85,k*11)-.026);
 let v=points.length/3;points.push(zz*radius,y*rad,-xx*radius);uv.push(y/amp,layer*.5);
 if(i&&j)indices.push(v-steps-2,v-steps-1,v-1,v-1,v-steps-1,v);
 }}
 }
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...frost,horizonTint:{value:scene.fog.color}},vertexShader:`
 varying vec3 land,slopeN;varying vec2 elevation;
 void main(){land=position;slopeN=normal;elevation=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 land,slopeN;varying vec2 elevation;
 uniform vec3 sunDir,horizonTint;uniform float midnight,twilight;uniform sampler2D grains;
 float crag(vec2 q){
 float f=.486*texture2D(grains,q).r+.27*texture2D(grains,q*2.187).g+.147*texture2D(grains,q*4.39).b+.097*texture2D(grains,q*10.5).g;
 return 1.-abs(2.*f-1.);
 }
 void main(){
 vec3 N=normalize(slopeN);
 if(dot(N,-land)<0.)N=-N;
 float altitude=elevation.x,nearLayer=elevation.y;
 vec2 q=vec2(atan(land.x,-land.z)*2.371,land.y*.0024);
 float strata=crag(q*.64);
 q+=vec2(.047*strata+.054*q.y,.048*strata);
 float chutes=crag(q*vec2(1.5,.72));
 float flakes=crag(q*3.2+.013*chutes),slab=crag(q*6.3);
 float fissure=2.*(chutes-.69)+.49*(flakes-.72)+.4*(slab-.7);
 float slope=clamp(N.y+.31*fissure,0.,1.);
 float coating=smoothstep(.774,1.12,.63*slope+.724*altitude+.12*fissure+.14*strata-.13*nearLayer);
 float key=smoothstep(-.54,.65,dot(N,sunDir)+.49*fissure);
 vec3 pale=mix(vec3(.962,.969,1.12),vec3(1.47,.671,.533),twilight);
 vec3 litRock=mix(vec3(.286,.321,.384),vec3(.511,.242,.194),twilight);
 vec3 rock=mix(vec3(.066,.091,.151),litRock,key)*(.58+.37*slab+.36*chutes);
 vec3 snow=mix(vec3(.398,.539,.814),pale,key)*(.68+.39*flakes);
 vec3 color=mix(rock,snow,coating);
 color*=1.-.79*midnight;
 float atmosphere=.20*(1.-nearLayer)+.053+.59*exp(-max(altitude,0.)*7.);
 color=mix(color,horizonTint,clamp(atmosphere,0.,.976));
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`});
 m.userData.unique=true;
 let mountains=new T.Mesh(g,m);mountains.name='Cirque';mountains.frustumCulled=false;return mountains
}
