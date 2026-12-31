// Vehicle geometry is built lazily. Node builds the same meshes for the separate GLB exports.
function assembleFleet(T,D,lod,lib,driver){
 let {id,wb,h,f,r,F,B,front,rear,rubber:width,motor,frame,nose,tank,beak,rise,tail,exhaust,trim,bags,shaft,count}=D;
 let stock=id===0,flatTwin=['box','box13'].includes(motor),classic=['circle','round','split','halo'].includes(nose),light=count===1&&!stock;
 let dz=front+760,dr=rear-750,dy=h-825,fy=F-345,ry=B-325,barLift=dy*.68;
 let segments={};function deposit(node,key,g,scale,shift,tint){
 let stamp=node+'/'+key;
 (segments[stamp]??=[]).push({g,scale,shift,tint})
 }
 const add=(part,parent='chassis',scale=[1,1,1],origin=[0,0,0],delta=[0,0,0],paintOverride=null)=>{
 let shift=origin.map((x,i)=>(x*(1-scale[i])+delta[i])*.001);
 for(let {g,key} of lib[part]||[])deposit(parent,key,g,scale,shift,paintOverride&&key==='paint'?paintOverride:null)
 };
 let engineScale=flatTwin?.82:count===3?1.195:count===4?1.26:count===2?1.065:light?.88:1;
 add('engine','engine',[engineScale,flatTwin?.82:light?.918:1,flatTwin?1.25:light?.926:1],[0,382,0],[0,motor==='airTwin'?-14:0,0]);
 add('footrests','chassis',[1,1,1],[0,0,0],[0,dy*.2,0]);
 add('chassis','chassis',[light?.88:count>1?1.085:1,1,1]);
 if(stock){
 for(let p of ['factoryFrame','enfieldTank','enfieldSeat','beak','oldCage','classic','shield'])add(p);
 add('factoryPipe','engine')
 }
 let fSize=F/345,bSize=B/325;
 for(let fw of [true,false]){
 let k=fw?'front':'rear',spin=k+'Spin',support=fw?'fork':'arm',rim=fw?f:r,ty=fw?fSize:bSize,ax=fw?[0,345,-760]:[0,325,750],move=fw?[0,fy,dz]:[0,ry,dr];
 let x=fw?(Math.abs(f)===21?1:Math.abs(f)===19?1.215:1.29):width/140;
 if(rim<0&&motor!=='air')ty*=1.017;
 add(spin,spin,[x,ty,ty],ax,move);
 if(rim>0)add(k+'Wire',spin,[Math.min(1.2,x),ty,ty],ax,move);
 if(rim>0||motor==='air')add(k+'Knob',spin,[x,ty,ty],ax,move);
 let dual=fw&&count>1&&![8,12,13,15,41,45,51].includes(id);
 let brake=fw?(light&&!stock?.946:1):1;
 let left=fw?1:(shaft&&['super','guzzi'].includes(motor)?-1:1);
 for(let s of dual?[1,-1]:[left]){
 add(k+'Rotor',spin,[s,brake,brake],ax,move);
 add(k+'Caliper',support,[s,brake,brake],ax,move)
 }
 }
 const len=(rear-144)/606;
 if(!shaft){
 add('sprocket','rearSpin',[1,1,1],[0,325,750],[0,ry,dr]);
 add('chain','arm',[1,1,len],[0,325,144],[0,ry*.5,0]);
 for(let a of ['leftArm','rightArm'])add(a,'arm',[1,1,len],[0,325,144],[0,ry,0])
 }
 add('arm','arm',[1,bSize,bSize],[0,325,750],[0,ry,dr]);
 add('shock','chassis',[1,1+dy*.0011,1],[0,425,339]);
 let stretch=(1090+barLift-F)/745;
 add('fork','fork',[1,stretch,1],[0,345,-760],[0,fy,dz]);
 add('mudguard','fork',[Math.abs(f)===21?1:1.13,fSize,fSize],[0,345,-760],[0,fy,dz]);
 add('steer','steer',[1,stretch,1],[0,345,-760],[0,fy,dz]);
 add('headstock','chassis',[1,1,1],[0,0,0],[0,barLift,dz]);
 add('handle','steer',[flatTwin?1.054:light?.966:1,1,1],[0,0,0],[0,barLift,dz]);
 if(classic)add('clock','chassis',[1,1,1],[0,0,0],[0,barLift,dz]);
 let lensY=classic?973+dy*.55:1020+dy*.55+(beak?9:0),lampZ=stock?-776:front-(id===18?111:classic?39:114);
 let rearLift=stock?0:h+rise-922,tipZ=stock?0:tail-838;
 add('signals','chassis',[flatTwin?1.29:1,1,1],[0,0,0],[0,lensY-974,dz-(classic?0:34)]);
 if(stock||classic||id===18)add('brakeUnit','chassis',[1,1,1],[0,0,0],[0,rearLift,tipZ]);
 if(bags||classic||[24,28,29,36,48].includes(id))add('rack','chassis',[1,1,1],[0,0,0],[0,rearLift,tipZ]);
 if(bags)add('pannier','chassis',[bags===2?1.08:1,bags===2?1.083:1,1],[0,861,645],[0,rearLift,tipZ]);
 if(driver){
 add('legs','legs',[1,(823+dy-355-dy*.2)/468,1],[0,355,0],[0,dy*.2,0]);
 add('pilot','pilot',[flatTwin?1.053:light?.967:1,1,1+(760+front)*-.001],[0,838,95],[0,dy,0])
 }
 for(let item of bespoke(T,D,lod)){
 if(item.tier<lod)continue;
 deposit(item.node,item.mat,item.g,[.001,.001,.001],[0,0,0],item.col)
 }
 // Consolidate submeshes with identical finishes. Only rigidly connected parts share a buffer.
 let parts={};
 for(let [tag,sources] of Object.entries(segments)){
 let [node,key]=tag.split('/'),N=0,I=0;
 for(let s of sources){N+=s.g.attributes.position.count;I+=s.g.index.count}
 let P=new Float32Array(N*3),A=new Float32Array(N*3),UV=new Float32Array(N*2),C=new Uint16Array(N*4),IX=N>65535?new Uint32Array(I):new Uint16Array(I);
 let j=0,ii=0;
 for(let {g,scale:S,shift:M,tint:c} of sources){
 let attrs=g.attributes,p=attrs.position.array,n=attrs.normal.array,colors=attrs.color?.array,idx=g.index.array,flip=S[0]<0;
 UV.set(attrs.uv.array,j*2);
 for(let k=0;k<idx.length;k+=3){
 IX[ii++]=idx[k]+j;IX[ii++]=idx[k+(flip?2:1)]+j;IX[ii++]=idx[k+(flip?1:2)]+j
 }
 if(colors)C.set(colors,j*4);
 for(let k=0;k<p.length;k+=3){
 let v=j*3;
 P[v]=p[k]*S[0]+M[0];P[v+1]=p[k+1]*S[1]+M[1];P[v+2]=p[k+2]*S[2]+M[2];
 let x=n[k]/S[0],y=n[k+1]/S[1],z=n[k+2]/S[2],inv=1/(Math.sqrt(x*x+y*y+z*z)||1);
 A[v]=x*inv;A[v+1]=y*inv;A[v+2]=z*inv;
 if(!colors){
 let local=.75+.25*Math.min(1,Math.abs(P[v])*7+Math.max(0,P[v+1]-.68)*2.4);
 C[j*4]=Math.round(c.r*65535*local);C[j*4+1]=Math.round(c.g*65535*local);C[j*4+2]=Math.round(c.b*65535*local);C[j*4+3]=65535
 }
 j++
 }}
 let g=new T.BufferGeometry();for(let [attr,values,n] of [['position',P,3],['normal',A,3],['uv',UV,2],['color',C,4]])g.setAttribute(attr,new T.BufferAttribute(values,n,attr==='color'));
 g.setIndex(new T.BufferAttribute(IX,1));g.computeBoundingSphere();
 if(!isFinite(g.boundingSphere.radius))throw Error('Invalid '+tag+' on bike '+id);
 (parts[node]??=[]).push({g,key})
 }
 return {parts,rearLift,tipZ,lensY,lampZ,barLift,classic}
}
