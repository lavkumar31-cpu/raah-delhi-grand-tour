// Give snow a physical ledge on the bonnet, rear glass and roof of traffic.
function touringShell(b,type,w,d,c){
 const pane=0x23354b,trim=0x202933,bus=type===1,tuk=type===2;
 if(bus||tuk){
 b.box(0,.684,0,w,.83,d,c);
 b.box(0,1.258,0,w*.94,bus?1.02:.94,d*(bus?.985:.84),pane);
 b.box(0,bus?1.871:1.866,0,w*.985,bus?.28:.35,d*(bus?1:.94),tuk?0xffbe17:c);
 for(let s of [-1,1]){
 b.box(0,.32,d*.501*s,w*.985,.139,.14,trim);
 b.box(0,1.673,d*.471*s,w*.949,.055,.051,c);
 b.box(s*w*.469,1.415,d*.49,.078,.58,.066,trim)
 }
 if(bus)for(let s of [-1,1])b.box(0,.84,s*d*.501,1.3,.26,.042,0x181f2d);
 return
 }
 let last;
 function ring(y,h,z,back,k){
 let r=.112;
 let rim=[[-h+r,y,z],[h-r,y,z],[h,y,z+r],[h,y,back-r],[h-r,y,back],[-h+r,y,back],[-h,y,back-r],[-h,y,z+r]];
 if(last)for(let j=0;j<8;j++)b.quad(last[j],rim[j],rim[(j+1)%8],last[(j+1)%8],k);
 last=rim
 }
 ring(.23,.814,-1.78,1.77,trim);ring(.39,.91,-1.92,1.915,trim);
 ring(.69,.944,-1.91,1.921,c);ring(.81,.916,-1.85,1.86,c);
 ring(.955,.89,-1.14,1.612,c);ring(1.01,.881,-1.108,1.555,trim);
 ring(1.469,.754,-.506,1.22,pane);ring(1.513,.745,-.473,1.195,c);
 ring(1.552,.665,-.398,1.092,c);ring(1.569,.14,.198,.478,c);
 b.quad(last[0],last[1],last[4],last[5],c);
 for(let s of [-1,1]){
 b.bar([s*.822,.979,-1.14],[s*.699,1.487,-.468],.095,c);
 b.bar([s*.83,.979,1.56],[s*.706,1.491,1.197],.165,c);
 b.bar([s*.884,.989,.347],[s*.757,1.486,.347],.102,trim);
 b.bar([s*.585,1.59,-.295],[s*.585,1.59,1.066],.041,trim);
 b.box(s*.959,1.032,-.672,.27,.123,.136,c);
 for(let t of [-.03,.881])b.box(s*.911,.897,t,.039,.043,.191,trim);
 b.box(s*.671,.667,1.916,.444,.178,.058,0x6d0716);
 b.box(s*.668,.678,-1.911,.48,.185,.069,trim);
 for(let z of [-1.288,1.288]){
 let old;
 for(let j=0;j<=12;j++){
 let a=j*PI/12,pt=[s*.916,.364+.386*sin(a),z+.421*cos(a)];
 if(old)b.bar(old,pt,.079,trim);old=pt
 }}
 }
 b.box(0,.592,-1.92,.861,.315,.034,trim);
 for(let i=0;i<5;i++)b.box(0,.469+.056*i,-1.946,.811,.017,.03,0x80949f);
 b.box(0,.62,1.928,.501,.166,.037,0xffc74b);
 b.box(0,.423,1.932,1.48,.061,.038,trim);
 b.box(0,1.488,1.277,1.473,.067,.318,c);
 b.box(0,1.459,1.443,.56,.038,.022,0xdc1834)
}
// World-space winter surfaces. Distances use the same world metres as the simulation.
function previewPause(){
 if(!snowPreview||viewMap||mode!=='ride'||!$('dialog').hidden)return false;
 paused=true;keys={};pointer={};
 modal(heading('Snow ride','resume()')+'<p>Preview only • Your trip and credits are safe.</p><button class="main" onclick="resume()">Continue</button><button onclick="previewWinter()">Restart preview</button><button onclick="home()">Exit preview</button>');return true
}
function previewWinter(){
 snowPreview=true;if(!snow())route=routes[0];bikeId=save.pick;
 start(1);
 let d=route.len-6.6*SCALE,best=-Infinity;
 for(let i=Math.floor(route.len-7.1*SCALE);i<route.len-5.45*SCALE;i+=3){
 if(pitDist(i)<83||lakeWeight(i)<.999)continue;
 let s=-(Math.abs(slope(i)-.16)+Math.abs(pitch(i)+.014)*3)+.023*(road(i)+slope(i)*43-road(i+43));
 if(s>best){best=s;d=i}
 }
 let r=state[0];r.d=d;r.zone=segment(d);r.cool=2;
 runTime=-1;updateChunks([d]);updateHud();
 flash(r,'Snow ride • Preview only')
}
// Continuous seeded value noise, including across chunk joins.
function driftNoise(x,z){
 function h(i,j){let u=Math.imul(i,1597334677)^Math.imul(j,3812015801);u=Math.imul(u^(u>>>16),2246822519);return ((u^(u>>>13))>>>0)/4294967296}
 let a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b);
 return lerp(lerp(h(a,b),h(a+1,b),u),lerp(h(a,b+1),h(a+1,b+1),u),v)
}
function drift(x,z){return .57*driftNoise(.26*x,.22*z)+.28*driftNoise(.73*x,.67*z)+.15*driftNoise(x*2.1,z*1.963)}
const firLibrary=[];
function firMesh(v){
 if(firLibrary[v])return firLibrary[v];
 // Two linked branch fans per bough, irregular drooping tips and a broken snow edge.
 let b=new Batch(),rnd=i=>driftNoise(i*17+v*91,i+41);
 b.bar([0,-.105,0],[0,.94,0],.029,0x534442);
 let tiers=10+v;
 for(let j=0;j<tiers;j++){
 let f=j/tiers,h=.245+f*.755,R=(.203+.056*rnd(j))*Math.pow(1-f,.82);
 let n=9-j%3;
 for(let a=0;a<n;a++){
 let seed=71*j+5*a,t=(a+.29*rnd(seed))*2*PI/n+j*1.34,dx=sin(t),dz=cos(t);
 let g=.66+.5*rnd(seed+2),r=g*R,w=r*(.179+.21*rnd(seed+1)),k=h-.089*g-.072*(1-f);
 const pt=(along,across,y)=>[dx*along+dz*across,y,dz*along-dx*across];
 let p=pt(.002,0,h+.066),mid=pt(.53*r,0,h-.024),tip=pt(r,0,k+.032),q=pt(.095*r,0,h-.04);
 let ice=rnd(seed+23)>.34||j>tiers-3;
 for(let dir of [-1,1]){
 let left=pt(.48*r,w*dir,h-.072),o=pt(.83*r,w*.57*dir,k+.011),spike=pt(r*.96,dir*w*.43,k-.021);
 let pale=ice?(a%2?0xb4cce1:0xd8e6eb):0x254746;
 b.tri(p,left,mid,pale);b.tri(mid,left,o,pale);b.tri(mid,o,tip,pale);
 b.tri(q,left,o,0x193533);b.tri(q,o,tip,0x213b39);b.tri(o,tip,spike,0x2a4946);
 for(let k1=1;k1<4;k1++){
 let u=k1*.21,yy=lerp(h,k,u);
 let L=pt(u*r,0,yy+.01),M=pt(u*r,w*dir*.47,yy-.022),N=pt((u+.25)*r,w*dir*(1.26-.4*u),yy-.066);
 b.tri(L,M,N,k1%2?0x153733:0x315551);
 b.tri(L,pt(u*r,w*dir*.36,yy+.002),pt((u+.25)*r,w*dir*(1.17-.4*u),yy-.051),ice?0xf0f6f9:0x4e6763);
 b.tri(M,N,pt((u+.29)*r,w*dir*(1.62-.6*u),yy-.092),0x193836)
 }
 }
 }}
 let geo=b.mesh().geometry;geo.userData.fleet=true;firLibrary[v]=geo;return geo
}
function winterTile(root,b,start,end){
 let trees=[],rows=[],tris=[],pos=[],data=[],shape=[],lake=new Batch(),at=0;
 const base=start,idx=[-200,-105,-61,-35,-24,-18,-14,-11,-9,-7,-5.5,-4.2,-3.35,-2.7,-2.16,-1.78,-1.47,-1.19,-.96,-.74,-.55,-.37,-.19,0];
 const offsets=idx.concat([.25,.5,.75,1,1.25,1.5,1.75],idx.slice().reverse().map(x=>2-x)),stride=offsets.length;
 const shore=(e,z)=>width(z)+2.34+.59*drift(2,z*.4);
 function column(z){
 let w=width(z),x=road(z),h=height(z),l=lakeWeight(z),approach=smooth((z-snowStart())/66),station=smooth((pitDist(z)-23)/12),town=segment(z)===1;
 let row={x,h,w,z,l,station,approach};
 row.ground=(s,o)=>{
 let m=drift(s*o,z),u=drift(o*1.5+12*s,z*.26),open=(s<0?station:1)*approach*(town?.21:1);
 let top=1.19+.96*(u-.5),cut=Math.exp(-Math.pow((o-1.54+.34*(m-.5))/(.46+u*.69),2))*smooth((o-.12)/1.24);
 let bump=(.41+1.11*m)*top*cut;
 let outer=smooth((o-.72)/3)*(.15+.83*m)+smooth((o-3.6)/22)*(1.41+u*3.79)+smooth((o-14)/65)*(3.4+10.6*u);
 let bank=(bump+outer+.079*(m-.4)*smooth(o/.7))*open;
 let y=h+.016+bank;
 if(s===1&&l>0)y=lerp(y,lerp(h+.016+.34*bump,-1.6,smooth((o-1.4)/(2.9+u*3.1))),l);
 if(s===-1&&station<1)y=lerp(h-.06,y,Math.max(station,1-smooth(o/.94)));
 return [y,clamp(cut*open*(s===1?1-.66*l:1)),m]
 };
 return row
 }
 for(let z=start;z<=end;z+=1.5){
 let row=column(z);rows.push(row);
 let {w,h,x,l,station}=row;
 if(z===end)break;
 if(z%3===0){
 if(l>.001||lakeWeight(z+3)>.001){
 let r=shore(1,z),t=shore(1,z+3),u=road(z+3);
 lake.quad([x+r,0,-z],[x+230,0,-z],[u+230,0,-z-3],[u+t,0,-z-3],0xffffff)
 }
 for(let s of [-1,1]){
 if(s===1&&l>.15||s===-1&&station<1||segment(z)===1||z>route.len-39)continue;
 let seed=rand(s*z+181),sparse=theme()===0;
 for(let a=0;a<3;a++){
 let r=rand(s*z+33+a*97);
 if(r>(sparse?[.14,.37,.48]:[.42,.68,.72])[a])continue;
 let off=[3.88,9.68,19.7][a]+seed*[3.37,6.2,13.9][a];
 let u=x+s*(w+off),y=row.ground(s,off)[0];
 trees.push({x:u,y,z:-z,h:(4.34+rand(z*31+s+a*105)*6.7)*(a===2?1.37:1),v:Math.floor(r*9)%3,t:r*19})
 }
 if(z%12===0&&seed>.21){
 let u=x+s*(w+.93);
 b.bar([u,h+.25,-z],[u,h+1.72,-z],.074,0xee6c2d);
 b.bar([u,h+1.37,-z],[u,h+1.57,-z],.078,0xfff8d4)
 }
 }}
 }
 for(let row of rows){
 let {z,x,h,w,approach,l}=row,sec=segment(z),m=Math.sqrt(1+Math.tan(slope(z))**2);
 let nearby=trees.filter(t=>Math.abs(t.z+z)<4.5);
 for(let val of offsets){
 let off=Math.max(0,-val,val-2),s=val<1?-1:1;
 let dx=off?s*(w+off):(val-1)*w,xx=x+dx;
 let [y,crest,n]=off?row.ground(s,off):[h+.016,0,.5],ao=0;
 for(let tree of nearby)ao=Math.max(ao,Math.exp(-((xx-tree.x)**2+(z+tree.z)**2)/(tree.h*.31)));
 pos.push(xx,y,-z);
 data.push(dx,w,m,approach*(sec===1?.52:1));shape.push(crest,n,ao,z-base);
 if(at>=stride&&at%stride!==0)tris.push(at-stride-1,at-stride,at-1,at-1,at-stride,at);
 at++
 }}
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('winter',new T.Float32BufferAttribute(data,4));g.setAttribute('relief',new T.Float32BufferAttribute(shape,4));g.setIndex(tris);g.computeVertexNormals();
 let tile=new T.Mesh(g,snowMat);tile.receiveShadow=true;tile.name='Powder';root.add(tile);
 if(lake.v.length){
 let ice=lake.mesh(frozenMat);ice.name='Lake';ice.receiveShadow=true;root.add(ice);root.userData.ice=ice
 }
 let m=new T.Matrix4(),q=new T.Quaternion(),s=V(),p=V();
 for(let v=0;v<3;v++){
 let firs=trees.filter(t=>t.v===v);if(!firs.length)continue;
 let mesh=new T.InstancedMesh(firMesh(v),firMat,firs.length);mesh.name='Fir grove';mesh.castShadow=mesh.receiveShadow=true;
 firs.forEach((f,i)=>{q.setFromAxisAngle(V(0,1,0),f.t);mesh.setMatrixAt(i,m.compose(p.set(f.x,f.y-.08,f.z),q,s.setScalar(f.h)))});
 root.add(mesh)
 }
}
