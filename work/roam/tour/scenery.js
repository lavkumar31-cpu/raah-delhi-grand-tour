function restart(){
 if(snowPreview)return previewWinter();
 if(nLocal==1){delete save.trips[route.i];persist()}
 start(nLocal)
}
gfx.shadowMap.enabled=true;gfx.shadowMap.type=T.PCFSoftShadowMap;
sunlight.castShadow=true;
sunlight.shadow.mapSize.set(1536,1536);
Object.assign(sunlight.shadow.camera,{left:-29,right:29,top:30,bottom:-30,near:1,far:141});
sunlight.shadow.camera.updateProjectionMatrix();
sunlight.shadow.bias=-.00034;sunlight.shadow.normalBias=.034;
scene.add(sunlight.target);
function sunShadows(d,x,y,t){
 let shadows=save.quality!=='Low'&&(mode!=='ride'||nLocal===1);
 gfx.shadowMap.enabled=shadows;
 sunlight.target.position.set(x,y,-d-8);sunlight.position.multiplyScalar(1.8).add(sunlight.target.position);
 sunlight.target.updateMatrixWorld()
}
function grit(){
 let s=160,bytes=new Uint8Array(s*s*4);
 let seed=14;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 for(let j=0;j<bytes.length;j+=4){
 bytes[j]=random()*255;bytes[j+1]=random()*255;bytes[j+2]=random()*255;bytes[j+3]=255
 }
 let t=new T.DataTexture(bytes,s,s);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
const grainMap=grit();
const plug=streetMat.onBeforeCompile;
streetMat.onBeforeCompile=s=>{
 plug(s);s.uniforms.grit={value:grainMap};
 s.fragmentShader='uniform sampler2D grit;\n'+s.fragmentShader.replace('vec3 tar=diffuseColor.rgb;',`
 vec2 uvp=wPos.xz;
 float gravel1=texture2D(grit, uvp*.42).r;
 float gravel2=texture2D(grit, uvp*.096).g;
 float gravel3=texture2D(grit, uvp*.009).b;
 float cracks=smoothstep(.905,1.,texture2D(grit,uvp*.052).r);
 float stone=gravel1*.65+gravel2*.35;
 diffuseColor.rgb *= max(.26,.99+.79*(stone-.5)+.28*(gravel3-.5)-.32*cracks);
 vec3 tar=diffuseColor.rgb;`)
}
function terrainPass(){
 // Use the same world-space aggregate texture for each streamed road tile.
 let mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x04070a});
 mat.onBeforeCompile=function(s){
 streetMat.onBeforeCompile(s);
 s.fragmentShader=s.fragmentShader.replace('vec3 outgoingLight = reflectedLight.directDiffuse', 'vec3 outgoingLight = reflectedLight.directDiffuse')
 .replace('#include <opaque_fragment>',`
 float directBeam=beam*night;
 outgoingLight += directBeam * vec3(.425,.359,.272)+vec3(.015,.021,.031)*night;
 #include <opaque_fragment>`)
 };
 return mat
}
const shadedStreet=terrainPass();
