const fs=require('fs'),z=require('zlib');
const load=f=>fs.readFileSync('moto/'+f),old=f=>fs.readFileSync('../../../node_modules/three/examples/jsm/'+f,'utf8');
module.exports=function(){
 let fflate=old('libs/fflate.module.js').replace(/^export \{.*$/gm,'').replace(/^export /gm,'');
 let rgbe=old('loaders/RGBELoader.js').replace(/import \{([\s\S]*?)\} from 'three';/,'const {$1}=T;').replace('export { RGBELoader };','');
 let images=Object.fromEntries(['coat','mill','grain','tread'].flatMap(k=>['N','M'].map(v=>[k+v,load(k+v+'.webp').toString('base64')])));
 let glbs=[0,1,2].map(i=>z.gzipSync(load('expedition'+i+'.glb'),{level:7}).toString('base64'));
 return load('runtime.js').toString().replace('/*INFLATE*/',()=>fflate).replace('/*RGBE*/',()=>rgbe).replace('/*SKY*/',()=>load('rosendal.hdr').toString('base64')).replace('/*TEXTURES*/{}',()=>JSON.stringify(images)).replace('/*GEOMETRY*/[]',()=>JSON.stringify(glbs))
}
