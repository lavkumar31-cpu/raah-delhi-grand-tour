const fs=require('fs'),path=require('path'),source=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r/g,'');
function code(){
 let cad=source('../moto/cad.js').replace('nose=[0,0,-1]','forwardAxis=[0,0,-1]')
 .replace('let pts=[],indices=', 'if(lod&&n>6)n=Math.max(5,Math.floor(n*(lod===2?.39:.72)));let pts=[],indices=')
 .replace('let shape=new T.Shape','if(tier<lod)return;if(lod)bevel=0;let shape=new T.Shape')
 .replace('let path=new T.Catmull','if(tier<lod)return;if(lod===2)res=1;let path=new T.Catmull')
 .replace('let [u,v,w]=basis','if(tier<lod)return;let [u,v,w]=basis')
 .replace('grid(n,(rows.length-1)*sub','grid(n,(rows.length-1)*(lod===2?1:sub)');
 return [source('designs.js'),'function bespoke(T,D,lod){',cad,source('structure.js'),source('panels.js'),source('faces.js'),source('identity.js'),'return parts}',source('assemble.js')].join('\n')
}
function fetchParts(lod){
 const T=require('three'),b=fs.readFileSync(path.join(__dirname,'library'+lod+'.glb')),n=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+n)),lib={};
 function attr(i){
 let a=doc.accessors[i],view=doc.bufferViews[a.bufferView],size={VEC3:3,VEC2:2,VEC4:4,SCALAR:1}[a.type],type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
 return new T.BufferAttribute(new type(b.buffer,b.byteOffset+28+n+view.byteOffset,a.count*size),size,!!a.normalized)
 }
 for(let mesh of doc.meshes)lib[mesh.name]=mesh.primitives.map(p=>{
 let g=new T.BufferGeometry();
 for(let [name,id] of Object.entries({position:'POSITION',normal:'NORMAL',uv:'TEXCOORD_0',color:'COLOR_0'}))g.setAttribute(name,attr(p.attributes[id]));
 g.setIndex(attr(p.indices));return {g,key:doc.materials[p.material].name}
 });
 return lib;
}
module.exports={source,code,fetchParts};
if(require.main===module){
 let T=require('three'),{fleetBook,assembleFleet}=new Function(code()+';return {fleetBook,assembleFleet}')();
 for(let j of [0,1,2]){
 let lib=fetchParts(j),st=performance.now(),variants=new Set(),totals=[];
 for(let id of [9,0,18,35,34,...fleetBook.map(d=>d.id).filter(i=>![9,0,18,35,34].includes(i))]){
 let assembly=assembleFleet(T,fleetBook[id],j,lib,true),meshes=Object.values(assembly.parts).flat(),sum=meshes.reduce((a,b)=>a+b.g.index.count/3,0);
 for(let v of ['left','right','tail','light'])if(!meshes.some(x=>x.key===v))throw Error('missing '+id+' '+v);
 let body=assembly.parts.chassis.find(o=>o.key==='paint');
 if(!body)throw Error('no tank '+id);
 variants.add(body.g.attributes.position.array.slice(3,240).join()+body.g.index.count+sum);
 totals.push(sum);
 }
 console.log(j,variants.size,Math.min(...totals),Math.max(...totals),Math.round(performance.now()-st),'ms')
 }
}
