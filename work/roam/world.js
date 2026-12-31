const scene=new T.Scene(),cam=new T.PerspectiveCamera(61,1,.07,1500);
const sunlight=new T.DirectionalLight(0xffebd0,2.15),ambient=new T.HemisphereLight(0xfffaff,0x999ab4,1.95);
sunlight.position.set(-23,43,18);scene.add(sunlight,ambient);
const gfx=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
gfx.autoClear=false;gfx.outputColorSpace=T.SRGBColorSpace;$('view').appendChild(gfx.domElement);
const dim=()=>{let scale=save.quality=='High'?1.45:save.quality=='Low'?.69:1;gfx.setPixelRatio(Math.min(window.devicePixelRatio||1,scale,Math.sqrt(2050000/(innerWidth*innerHeight))));gfx.setSize(innerWidth,innerHeight)};
onresize=dim;dim();
let backdrop,flags,whitecaps,birds,chunks=new Map(),signs=new Map(),traffic=[],treasure=[],rideModels=[];
function discard(obj){
 if(!obj)return;obj.removeFromParent();obj.traverse(a=>{if(a.geometry)a.geometry.dispose();if(a.material?.userData.unique){a.material.map?.dispose();a.material.dispose()}})
}
function landscape(){
 let a=new T.Group(),b=new Batch(),i=route.i,coastal=coast(),snowy=snow(),sea=i==1,des=i==5;
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{blue:{value:color(route.sky)},base:{value:color(des?0xffdb94:0xffedcf)},tt:{value:0}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir; uniform vec3 blue;uniform vec3 base;uniform float tt;
 void main(){vec3 d=normalize(dir);float h=clamp(d.y*1.8,0.,1.);vec3 col=mix(base,blue,pow(h,.54));vec3 sun=normalize(vec3(.41,.37,-1.));float k=distance(d,sun);col+=vec3(1.,.62,.21)*(.12/(.15+k*k*34.)+.29*exp(-k*18.));col=mix(col,vec3(1.,.984,.82),1.-smoothstep(.052,.054,k));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});sky.userData.unique=1;a.add(new T.Mesh(new T.SphereGeometry(1000,38,24),sky));
 for(let l=0;l<3;l++){
 let count=107,baseR=480-l*95,rows=8,last;
 for(let j=-count;j<=count;j++){
 let ang=PI*j/count;
 let ridge=.37+.11*sin(ang*9+3*l)+.07*sin(ang*16+2*l)+.045*cos(ang*35)+.067*rand(j+51*l);
 ridge*=snowy?.82:des?.45:i==2?.52:.69;
 if(sea)ridge*=ang>-.08?.008:1;
 if(i==0&&ang>0)ridge*=.64;
 let cur=[];
 for(let k=0;k<=rows;k++){
 let f=k/rows,r=baseR*(1-.49*f)+18*sin(ang*19+l+k*.72)*f;
 let h=baseR*ridge*(1-f)**1.4-27*f+f*(1-f)*71*rand(k*7+j+l);
 let p=[sin(ang)*r,h,-cos(ang)*r];
 cur.push(p);
 if(last&&k){
 let peak=snowy&&k<(i==3?4.35:2.45)+rand(j*3+l)&&ridge>.305;
 let shade=new T.Color(peak?0xf7fcff:route.rock);
 if(l==2&&!peak&&k>4)shade.lerp(color(route.ground),.32);
 shade.multiplyScalar(.57+.45*rand(j*6+k)+.23*cos(ang*17+l*3.7));
 shade.lerp(color(peak?0xdcf4ff:sea?0x9ed4df:des?0xffdfaf:0xb0cee3),(.66-.24*l)*(peak?.55:1));
 let z=shade.getHex();b.tri(last[k-1],last[k],p,z);b.tri(last[k-1],p,cur[k-1],shade.multiplyScalar(.78+rand(k+j)*.33).getHex())
 }}
 last=cur
 }}
 let ridgeMesh=b.mesh(flat);ridgeMesh.material=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:2});ridgeMesh.material.userData.unique=1;a.add(ridgeMesh);
 let clouds=new Batch();
 for(let k=0;k<38;k++){
 let x=rand(k+600)*1120-560,y=73+rand(k+771)*180,z=-365-rand(k+311)*80;
 for(let m=0;m<4;m++)clouds.geo('stone',x+m*17,y+rand(k*m)*7,z,40+rand(k+m)*50,5+rand(m*k)*10,27,des?0xffe2c7:0xfffcf4)}
 let cl=clouds.mesh(flat);cl.name='clouds';cl.material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.57,fog:false,depthWrite:false});cl.material.userData.unique=1;a.add(cl);
 birds=new T.Group();for(let k=0;k<7;k++){let p=new Batch();p.tri([-1,.25,0],[0,0,0],[-.4,.02,.25],0x334452);p.tri([1,.25,0],[0,0,0],[.4,.02,.25],0x334452);let m=p.mesh(flat);m.position.set(k*4,0,Math.abs(3-k)*4);birds.add(m)}a.add(birds);
 return a
}
function trees(b,x,y,z,h,palm=false){
 if(palm){
 let dx=h*.155;b.bar([x,y-.51,z],[x+dx,y+h,z],.28,0x906038);
 for(let i=0;i<9;i++){
 let a=i*.698,r=sin(a),s=cos(a),p=[x+dx,y+h,z],q=[x+dx+r*1.98,y+h+.54,z+s*1.98],u=[x+dx+r*3.45,y+h-1.06,z+s*3.45];
 for(let f of [-1,1]){let m=[q[0]+f*s*.58,q[1]-.28,q[2]-f*r*.58];b.tri(p,q,m,0x469442);b.tri(m,q,u,0x277545)}
 }}else{
 if(sandy()){
 b.bar([x,y-.6,z],[x,y+h*.65,z],.23,0x6a4a33);
 for(let f of [-1,0,1])b.geo('stone',x+f*h*.18,y+h*(.69-.08*Math.abs(f)),z+f*.47,h*.68,h*.46,h*.63,f?0x738144:0x879448)
 }else{
 b.box(x,y+h*.28-.4,z,h*.069,h*.62+.8,h*.069,0x76493b);
 for(let m=0;m<3;m++)b.geo('cone',x,y+h*(.39+.23*m),z,h*(.63-m*.114),h*.645,h*(.59-m*.1),[0x1d584b,0x246e57,0x458751][m]);
 if(route.i===3)b.geo('cone',x,y+h*.998,z,h*.242,h*.393,h*.228,0xf8fbff);
 }}
}
const shopNames=['CHAI  •  चाय','HILL DHABA','FRESH FRUIT','BIKE REPAIR','HOT MOMOS','INDIA TOURS','बस स्टॉप','NAMASTE','MASALA CAFE','HOTEL SHIV','FUEL POINT','TRAVEL GEAR'];
function board(root,txt,x,y,z,w,h,bg='#11645a',fg='white',angle=0){
 const key=txt+bg+fg;
 if(!signs.has(key)){
 let mat=new T.MeshBasicMaterial({map:canvasTex(512,128,(c,u,v)=>{c.fillStyle=bg;c.fillRect(0,0,u,v);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(7,7,u-14,v-14);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 63px Arial, Nirmala UI';c.fillText(txt,256,69,470)}),side:T.DoubleSide});signs.set(key,mat)}
 let m=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(key));m.position.set(x,y,z);m.rotation.y=angle;root.add(m);return m
}
function building(root,b,x,y,z,s,j,market){
 let f=rand(j*23+s),h=(market?3:5)+Math.floor(f*(market?3:6))*2.78,w=market?5.8:8;
 let c=(route.i==2?[0xe29476,0xf4b688,0xe7aa76]:[0xeec689,0xf3ddbc,0xe19b7d,0x84b5bd,0xdbc2a3,0xefdfb2])[Math.floor(f*(route.i==2?3:6))];
 b.box(x+s*3.1,y+h/2-.55,z,6.2,h+1.1,w,c);b.box(x+s*3,y+h,z,6.82,.28,w+.18,cream);
 for(let n=4.8;n<h;n+=2.78){
 for(let m of [-1,1])b.box(x-s*.042,y+n,z+m*1.46,.119,1.55,1.63,0x3c5367);
 b.box(x-s*.19,y+n-1.03,z,.62,.18,w,0xf8ead0)}
 b.box(x-s*.022,y+1.2,z,.11,2.5,w*.76,market?0x43363c:0x687281);
 if(!market){
 b.cyl(x+s*2.44,y+h+.755,z,1.58,1.42,1.58,0x3b4959);
 b.box(x-s*.54,y+2.85,z,1.6,.26,w*.88,0xdaa665)
 }else{
 let awn=[0xd14c27,0x367c92,0x238468,0xe69826][Math.floor(rand(j+s)*4)];
 for(let m=-3;m<=3;m++)b.box(x-s*1.05,y+2.633,z+m*.78,2.25,.143,.8,m%2?awn:cream,0,0,s*.19);
 b.box(x-s*.998,y+.562,z,1.436,1.04,w*.68,0xa66b40);
 for(let m=-2;m<=2;m++)b.geo('stone',x-s*1.12,y+1.252,z+m*.731,.77,.51,.79,[0xffac17,0xe8461d,0x779c36][Math.abs(m)]);
 board(root,shopNames[Math.floor(rand(j*12+s)*shopNames.length)],x-s*.22,y+3.357,z,5.34,1.11,'#'+awn.toString(16),'#fff7db',-s*1.18);
 if(f>.34){
 let u=x-s*1.92;b.box(u,y+.48,z,.31,.94,.361,dark);
 b.box(u,y+1.12,z,.465,.786,.486,awn);
 b.geo('stone',u,y+1.69,z,.385,.457,.401,0xbf744b)}
 }}
function bunting(b,x,y,z,w){
 for(let s of [-1,1])b.box(x+s*w,y+2.45,z,.12,5.95,.13,0x775442);
 for(let n=0;n<22;n++){
 let a=n/11-1,d=a+.092,v=y+4.13+1.15*a*a,u=y+4.13+1.15*d*d;
 b.bar([x+w*a,v,z],[x+w*d,u,z],.023,0x534c43);
 b.quad([x+w*a,v,z],[x+w*d,u,z],[x+w*d-.075,u-.56,z+.15],[x+w*a+.04,v-.49,z+.17],[0x296ed0,0xffffe6,0xe34027,0x189469,0xffd638][n%5])
 }}
function monument(b,x,y,z,k){
 if(k==2||k==5){
 for(let m=-2;m<=2;m++){
 let h=m%2==0?12:8,w=7;
 b.box(x+m*w,y+h*.5,z,w,h,6,0xd58c5a);
 for(let p=-1;p<=1;p++){b.box(x+m*w+p*1.87,y+h+.6,z,1.35,1.54,6.12,0xe6a46a);b.box(x+m*w+p*1.87,y+h-2,z+3.05,.88,1.86,.21,0x6c453a)}
 if(m%2==0){b.cyl(x+m*w,y+h+2,z,4.5,3.35,4.5,0xf2b276);b.ball(x+m*w,y+h+3.58,z,5,3.79,5,0xdb7041);b.geo('cone',x+m*w,y+h+6,z,.7,3,.7,amber)}
 }}else if(k==1){
 b.cyl(x,y+7,z,4.43,14,4.43,cream);for(let n of [5,10,14])b.cyl(x,y+n,z,4.56,2,4.56,0xd33a29);
 b.cyl(x,y+16,z,3.5,2,3.5,amber);b.geo('cone',x,y+18,z,5.6,2.1,5.6,0xca311d)
 }else if(k==7){
 b.box(x,y+4,z,15,8,9,0xe08837);b.box(x,y+4,z+4.55,5,8,.3,0x3369a8);b.box(x,y+2.5,z+4.86,2.7,5,.4,0x4a2521);
 for(let m=-1;m<=1;m++){b.geo('cone',x+m*5,y+10,z,7,m?5:9,7,0xae3728);b.ball(x+m*5,y+(m?12.4:14.5),z,1.5,2,1.5,amber)}
 }else{
 for(let m=0;m<3;m++){b.box(x,y+m*2.55+1,z,12-m*2.4,2.69,9-m*2,cream);b.box(x,y+m*2.55+2.27,z,12.55-m*2.4,.55,9.4-m*2,0x9a3025);
 for(let j=-2;j<=2;j++)b.box(x+j*1.5,y+m*2.55+1.1,z+4.55-m,.54,1.1,.14,dark)}
 b.geo('cone',x,y+9,z,8,4,7,0xdd8b28);b.cyl(x,y+11,z,.23,2,.23,amber)
 }}
function chunk(id){
 let root=new T.Group(),b=new Batch(),roadbed=new Batch(),start=id*96,end=start+96;
 function strip(d,e,l1,r1,l2,r2,c,up=.015){
 let x=road(d),u=road(e),h=height(d)+up,v=height(e)+up;
 roadbed.quad([x+l1,h,-d],[x+r1,h,-d],[u+r2,v,-e],[u+l2,v,-e],c)}
 for(let d=start;d<end;d+=3){
 const e=d+3,w=width(d),v=width(e),st=segment(d),trail=st==4,n=rand(d),i=route.i,x=road(d),y=height(d);
 let ground=i==3&&st>=3?0xdbe7ed:route.ground;
 if(i==0&&st<2)ground=0xd8b28b;
 let wet=coast()&&st>=2&&(i!=0||st>=4);
 strip(d,e,-w-.05,w+.05,-v-.05,v+.05,trail?[0xbf936a,0xb78863,0xba8961][Math.floor(n*3)]:st==2?0x48515a:0x53575c);
 for(let s of [-1,1]){
 let water=wet&&s==1;
 let marks=[w,w+.82,w+3.9,w+10,w+20,w+36,w+60,w+93,w+150,w+235];
 let prev;
 for(let k=0;k<marks.length;k++){
 let j=marks[k],dy=k<2?0:k<3?-.16:0;
 const pt=(a,ww)=>{
 let offset=j+ww-w,yy=height(a)+dy;
 if(k>=3)yy=water?-14:height(a)+(k-2)*(st<2?.36:1.57)*(1+sin(a*.055+s*5+k*.53))+(k-2)*rand(a+k*43+s*61)*1.3;
 if(k>=6)yy=water?-14:yy+(k-6)*(i===1?1:3.5);
 return [road(a)+offset*s,yy,-a]};
 let next=[pt(d,w),pt(e,v)];
 if(k>0){
 let col=k==1?(trail?0xad7852:0xaf9d83):k==2&&st<=1?0xc5b496:water&&k==3?0xdec297:ground;
 let f= k>2?(.82+.17*rand(k*31+Math.floor(d/8)+s)):.96;
 roadbed.quad(prev[0],prev[1],next[1],next[0],new T.Color(col).multiplyScalar(f).getHex())}
 prev=next
 }
 if(!trail){
 strip(d,e,s*(w-.31),s*(w-.195),s*(v-.31),s*(v-.195),0xffedc7,.048);
 if(st==2&&d%9==0)strip(d,e,s*w*.5,s*w*.5+.118,s*v*.5,s*v*.5+.118,0xe5e6dc,.045)
 }else{
 let u=s*(.65+rand(d*s+9)*2.35);strip(d,e,u,u+.14,u+.37,u+.43,0xc9a576,.052)}
 if(st<2){
 if((st===0&&d%9==0)||(st==1&&d%6==0))building(root,b,x+s*(w+(st==1?3.9:3.15)),y,-d,s,d,st==1);
 let ty=d%6==0?0xf6be28:0x30353c;
 b.box(x+s*(w+.24),y+.073,-d-1.5,.362,.26,3.23,ty,0,-slope(d));
 if(d%24===0){let pos=x+s*(w+1.36);b.box(pos,y+2.91,-d,.108,6.32,.132,dark);
 b.box(pos-s*.702,y+6.06,-d,1.485,.13,.22,dark);b.box(pos-s*1.28,y+5.99,-d,.664,.09,.277,cream)}
 }else{
 if((st==2||s==1&&st!==4)&&d%6==0){
 let u=x+s*(w+.76);b.box(u,y+.413,-d,.155,1.08,.17,metal);
 b.bar([u,y+.731,-d],[road(d+6)+s*(width(d+6)+.76),height(d+6)+.731,-d-6],.164,0xd0caba);
 b.box(u,y+.82,-d,.175,.206,.197,0xff5624)
 }else if(d%12==0){b.box(x+s*(w+.61),y+.34,-d,.27,.96,.27,cream);b.box(x+s*(w+.61),y+.69,-d,.284,.23,.287,dark)}
 if(!water){
 let f=rand(s*351+d),u=x+s*(w+2.65+f*4.2);
 if(f<(sandy()?.13:.58)&&!(i==0&&st>=3))trees(b,u,y-.164,-d,3.5+4.27*rand(d+56*s),i==1);
 else if(f<.65)b.geo('stone',u,y+.03,-d,1+f*4,.56+f*2,1+f*2,route.rock);
 if((!sandy()&&d%6==0)&&i!=1)trees(b,x+s*(w+11+f*8),y+1,-d,6+7*rand(d*s+3));
 if(i==4||i==6){for(let k=0;k<3;k++)b.geo('stone',x+s*(w+2+k*2.4),y+.32+k*.38,-d,2.48,1.34,3.31,k%2?0x509239:0x609a31)}
 }else if(i==1&&d%15==0)trees(b,x+s*(w+2.8),y,-d,6.43,true);
 if(d%36===0&&Math.abs(slope(d+7)-slope(d-7))>.12){
 let u=x+s*(w+1.27);b.box(u,y+1.08,-d,.093,2.16,.092,metal);
 const side=slope(d+8)>slope(d-8)?1:-1;
 b.box(u,y+2.09,-d,1.06,1.18,.12,0xffbf26);
 for(let l of [-1,1])b.box(u,y+2.09+l*.174,-d+.091,.52,.154,.04,0x212a34,0,0,-l*side*.78)
 }
 }
 }
 if(!trail){
 if(st==2||d%9===0)strip(d,e,-.09,.09,-.09,.09,st==2?0xf4b543:0xf8f4df,.045);
 if(st==0&&d%144==39){
 for(let k=-5;k<=5;k++){
 let q=k*.88;strip(d,e,q-.228,q+.228,q-.228,q+.228,0xe6e0cc,.062)
 }}
 if(st==2&&d%96===0){
 for(let k=0;k<3;k++){
 let q=d+k*.6;
 strip(q,q+.178,-w+.42,w-.42,-w+.42,w-.42,0xf9e8c9,.055)
 }}
 }
 if(d==24||d===Math.ceil(route.len*.263/3)*3||d===Math.ceil(route.len*.716/3)*3){
 let tag=d===24?route.from.toUpperCase()+'  •  CITY':st==4?'TRAIL  /  '+route.to.toUpperCase():'NH   ↑   '+route.to.toUpperCase();
 for(let s of [-1,1])b.box(x+s*(w+.55),y+2.99,-d,.18,6.67,.18,0x80909b);
 b.box(x,y+6,-d,2*w+1.31,.32,.2,0x748693);
 board(root,tag,x,y+5.96,-d+.17,7.4,1.625,st==4?'#a84720':'#13654d');
 }
 if(d%60===0&&(route.i==0||st==1||route.i==3&&st>=3))bunting(b,x,y,-d,w+.43);
 if(d%192===24&&d<route.len-115){
 let u=x-w-1.58;b.box(u,y+1.45,-d,.105,3.14,.105,metal);
 board(root,route.to.toUpperCase()+' ↑',u,y+2.78,-d,4.09,1.053,st===2?'#186351':'#235376')
 }
 if(wet){
 let j=5,wy=i===1?-5:-10;
 roadbed.quad([x+j,wy,-d],[x+j+262,wy,-d],[road(e)+j+262,wy,-e],[road(e)+j,wy,-e],route.water);
 for(let k=0;k<6;k++){
 let ax=x+14+rand(d*12+k)*73,zz=-d-rand(d+k)*2.99,l=.9+rand(d*k+43)*3.6;
 roadbed.tri([ax,wy+.066,zz],[ax+l,wy+.066,zz-.13],[ax+l*1.51,wy+.066,zz+.06],k%2?0x9de8e4:0x71d7d0)}
 }
 }
 root.add(b.mesh(),roadbed.mesh(flat));return root
}
