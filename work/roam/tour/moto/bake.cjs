const fs=require('fs'),T=require('three'),{MeshoptSimplifier:M}=require('meshoptimizer');
process.chdir(__dirname);
let files=['cad','rolling','motor','coach','face','pilot'].filter(s=>fs.existsSync(s+'.js'));
let parts=new Function('T',files.map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+';return parts')(T);
let size=5.5,dx=202,dy=371,dz=424,dd=dx*dy;
let voxels=new Uint8Array(dx*dy*dz);
function mark(a,b,c){voxels[Math.floor(a/size+101)+dx*Math.floor(b/size+3)+dd*Math.floor(c/size+215)]=1}
for(let {node,mat,g} of parts){
 if(mat==='visor'||['rally','twin','pilot','legs'].includes(node))continue;
 let a=g.attributes.position.array,ids=g.index.array;
 for(let i=0;i<ids.length;i+=3){
 let f=3*ids[i],h=3*ids[i+1],j=3*ids[i+2],x=a[f],y=a[f+1],z=a[f+2],u=a[h]-x,v=a[h+1]-y,w=a[h+2]-z,s=a[j]-x,t=a[j+1]-y,q=a[j+2]-z;
 let n=Math.min(50,Math.ceil(Math.sqrt(Math.max(u*u+v*v+w*w,s*s+t*t+q*q))/size)+1);
 for(let l=0;l<=n;l++)for(let k=0;k<=n-l;k++)mark(x+(l*u+k*s)/n,y+(l*v+k*t)/n,z+(l*w+k*q)/n)
 }}
let dirs=Array.from({length:30},(_,i)=>{let y=1-(i+.5)/15,v=Math.sqrt(1-y*y);return [v*Math.cos(i*2.39996),y,v*Math.sin(i*2.39996)]});
function occlusion(x,y,z,nx,ny,nz){
 let total=0,a=x/size+101,b=y/size+3,c=z/size+215;
 for(let j=0;j<dirs.length;j++){
 let [p,q,r]=dirs[j],d=p*nx+q*ny+r*nz;if(d<.07)continue;
 let u=a+nx*1.25,v=b+ny*1.25,w=c+nz*1.25;
 for(let l=1;l<=24;l++){u+=p;v+=q;w+=r;if(voxels[(u|0)+dx*(v|0)+dd*(w|0)]){total+=d*(1-l/32);break}}
 }return Math.max(.23,1-total*.113)
}
let groups=new Map(),geoCount=0;
for(let {g,node,mat,tier,col} of parts){
 let tag=node+'/'+mat;if(!groups.has(tag))groups.set(tag,{v:[],ix:[],weld:new Map(),tiers:[]});
 let {v,ix,weld,tiers}=groups.get(tag),{position,normal,uv}=g.attributes,ids=[];
 for(let j=0;j<position.count;j++){
 let x=position.getX(j),y=position.getY(j),z=position.getZ(j),nx=normal.getX(j),ny=normal.getY(j),nz=normal.getZ(j);
 let tag=[Math.round(x*20),Math.round(y*20),Math.round(z*20),Math.round(nx*50),Math.round(ny*50),Math.round(nz*50),col.getHex()].join();
 let id=weld.get(tag);
 if(id===undefined){
 id=v.length;weld.set(tag,id);
 let ao=['visor','light','right','left','tail','mirror'].includes(mat)?1:occlusion(x,y,z,nx,ny,nz);
 let k=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
 v.push([+[x/1000][0].toFixed(5),+(y/1000).toFixed(5),+(z/1000).toFixed(5),nx/k,ny/k,nz/k,Math.round(uv.getX(j)*1024)/1024,Math.round(uv.getY(j)*1024)/1024,...col.toArray().map(v=>Math.round(v*ao*65535))])
 }ids.push(id)
 }
 for(let k of g.index.array)ix.push(ids[k]);for(let j=0;j<g.index.count/3;j++)tiers.push(tier);
 geoCount+=g.index.count/3
}
console.log(geoCount,'source triangles',parts.length,'machined/formed surfaces');
function glb(lod){
 let doc={asset:{version:'2.0',generator:'RAAH / Himalayan Expedition'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[]},bytes=[],offset=0,total=0;
 function block(data,n,c,type,attrs={}){
 let b=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
 doc.bufferViews.push({buffer:0,byteLength:b.length,byteOffset:offset});bytes.push(b);offset+=b.length;
 if(offset%4){bytes.push(Buffer.alloc(4-offset%4));offset+=4-offset%4}
 return doc.accessors.push({bufferView:doc.bufferViews.length-1,componentType:c,count:data.length/n,type,...attrs})-1
 }
 for(let [name,{v,ix,tiers}] of groups){
 let [node,mat]=name.split('/');
 let indices=new Uint32Array(ix.filter((i,j)=>{let t=tiers[(j/3)|0];return t<0?lod===2:t>=lod}));
 if(!indices.length)continue;
 if(lod&&indices.length>300){
 let xyz=new Float32Array(v.flatMap(a=>a.slice(0,3)));
 let [simp]=M.simplify(indices,xyz,3,Math.floor(indices.length*(lod===1?.41:.14)/3)*3,lod===1?.004:.028,['Prune']);
 if(simp.length>=12)indices=simp
 }
 let [map,n]=M.compactMesh(indices),buf=new Array(n);
 map.forEach((ni,k)=>{if(ni<n)buf[ni]=v[k]});
 let attr=(a,k)=>buf.flatMap(q=>q.slice(a,a+k)),xyz=attr(0,3),min=[100,100,100],max=[-100,-100,-100];
 xyz.forEach((x,i)=>{min[i%3]=Math.min(x,min[i%3]);max[i%3]=Math.max(x,max[i%3])});
 let a={POSITION:block(new Float32Array(xyz),3,5126,'VEC3',{min,max}),NORMAL:block(new Float32Array(attr(3,3)),3,5126,'VEC3'),TEXCOORD_0:block(new Float32Array(attr(6,2)),2,5126,'VEC2'),COLOR_0:block(new Uint16Array(buf.flatMap(q=>[...q.slice(8),65535])),4,5123,'VEC4',{normalized:true})};
 let mid=doc.materials.findIndex(q=>q.name===mat);
 if(mid<0)mid=doc.materials.push({name:mat,doubleSided:true,pbrMetallicRoughness:{metallicFactor:['chrome','steel'].includes(mat)?.93:.3,roughnessFactor:mat==='hide'?.74:.34,baseColorFactor:['paint','accent'].includes(mat)?[1,.122,.008,1]:[1,1,1,mat==='visor'?.31:1]},alphaMode:mat==='visor'?'BLEND':'OPAQUE'})-1;
 let prim={attributes:a,indices:block(n<=65535?new Uint16Array(indices):indices,1,n<=65535?5123:5125,'SCALAR'),material:mid};
 let mesh=doc.meshes.find(q=>q.name===node);if(!mesh){mesh={name:node,primitives:[]};doc.nodes.push({name:node,mesh:doc.meshes.length});if(!['pilot','legs','twin','rally'].includes(node))doc.scenes[0].nodes.push(doc.nodes.length-1);doc.meshes.push(mesh)}
 mesh.primitives.push(prim);total+=indices.length/3
 }
 doc.buffers=[{byteLength:offset}];
 let json=JSON.stringify(doc);json+=' '.repeat((4-json.length%4)%4);
 let b=Buffer.alloc(28+json.length+offset);b.write('glTF');b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(json.length,12);b.write('JSON',16);b.write(json,20);b.writeUInt32LE(offset,json.length+20);b.write('BIN',json.length+24);Buffer.concat(bytes).copy(b,json.length+28);
 fs.writeFileSync('expedition'+lod+'.glb',b);
 console.log('LOD',lod,total,'tris',b.length,'bytes')
}
M.ready.then(()=>{for(let k=0;k<=2;k++)glb(k)})
