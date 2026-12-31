// The tyre carcass, tread, hub, spoke crossings and floating rotor move as one assembly.
// Front 90/90-21 and rear 140/80-17. Centres reflect the small loaded deflection.
for(let front of [true,false]){
 at(front?'frontSpin':'rearSpin');
 let y=front?345:325,z=front?-760:750,R=y+3,r=front?267:216,w=front?45:70,l=front?30:43;
 let profile=[[-l+6,r-7],[-l-3,r+3],[-w*.91,r+22],[-w,r+(R-r)*.48],[-w*.977,R-38],[-w*.82,R-24],[-w*.63,R-15],[-w*.37,R-10],[0,R-8]];
 turned([0,y,z],[1,y,z],profile.concat(profile.slice(0,-1).reverse().map(([a,b])=>[-a,b])),rubber,'rubber',96);
 let p=[[-l-3,r+5],[-l-4,r-4],[-l+1,r-9],[-l+8,r-13],[-8,r-14],[0,r-16]];
 turned([0,y,z],[1,y,z],p.concat(p.slice(0,-1).reverse().map(([a,b])=>[-a,b])),0x31343a,'steel',80);
 // Angled interlocking knobbies with bevelled shoulders conform to the rounded casing.
 let count=front?48:44;
 for(let i=0;i<count;i++)for(let j=-2;j<=2;j++){
 let mid=tau/count*(i+((abs(j)==1)?.5:0)),side=sign(j)||(i%2?1:-1);
 let pattern=[[-.91,-.66],[-.67,-.92],[.92,-.65],[1,.26],[.62,.81],[-.83,.91],[-.91,-.66]];
 grid(6,3,(_,v,h,k)=>{
 let [a,b]=pattern[h],f=[1,1,.88,.002][k],x=(j*.338+a*.156*f),t=mid+(b*.049*f+x*side*.030*(i%2?1:-1));
 return polar(x*w*1.08,y,z,R-18*x*x-[15,1.6,0,0][k],t)
 },i%4?0x202124:0x242526,'rubber',false,1)
 }
 turned([0,y,z],[1,y,z],[[-61,13],[-61,26],[-57,32],[-43,32],[-41,53],[-36,53],[-34,35],[-24,29],[23,29],[36,39],[37,53],[41,53],[44,33],[57,32],[61,22],[61,11]],iron,'steel',32);
 for(let s of sides){
 ringX(s*l,y,z,r+5,4,4,brass,'steel',76);
 for(let k of [-6,5])ringX(s*(w-.19),y,z,r+(R-r)*.48+k,1.65,1.2,0x393b3c,'rubber',96,0);
 for(let k=0;k<60;k++){
 let t=k*tau/60;
 pipe(polar(s*(w-2),y,z,r+(R-r)*.48+6,t),polar(s*(w*.976),y,z,r+(R-r)*.48+13,t+.042),1.2,0x373839,'rubber',4,0)
 }
 ringX(s*(w+.12),y,z,r+(R-r)*.48,1,1.6,0x353637,'rubber',72,1);
 ringX(s*(l+2),y,z,r-4,2,2,0xe48e2a,'steel',72,1);
 for(let i=0;i<18;i++){
 let theta=(i*2+(s>0?1:0))*tau/36;
 let a=polar(s*40,y,z,45,theta+(i%2?1:-1)*.49),b=polar(s*7,y,z,r-13,theta);
 pipe(a,b,1.95,chrome,'chrome',5);
 pipe(b,polar(s*8,y,z,r-29,theta),3.35,steel,'steel',6,1);
 if(i%3===0)bolt(polar(s*45,y,z,43,theta),[s,0,0],4.6,alloy)
 }
 }
 let s=front?-1:1,x=s*56,rr=front?160:135;
 // Waterjet rotor with open windows and drilled holes. No opaque disk behind it.
 let shape=[],holes=[];
 for(let i=0;i<120;i++){let a=tau*i/120;shape.push([z+(rr-1.43*cos(12*a))*sin(a),y+(rr-1.43*cos(12*a))*cos(a)])}
 for(let j=0;j<48;j++){let a=tau*j/48,rad=rr-(j%2?20:9);holes.push([z+sin(a)*rad,y+cos(a)*rad,3.35])}
 holes.push([z,y,rr-30]);
 edge(shape,s,56,4.6,0xd1cfc8,'steel',0,holes,1);
 ringX(x,y,z,rr-2,4,28,alloy,'steel',48,-1);
 ringX(x,y,z,rr-27,5.5,9,iron,'steel',64);ringX(x,y,z,66,6,26,iron,'steel',44);
 for(let i=0;i<8;i++){
 let t=i*tau/8;let arc=(r,a)=>[z+r*sin(t+a),y+r*cos(t+a)];
 edge([arc(53,-.12),arc(rr-31,.09),arc(rr-31,.24),arc(53,.15)],s,56,5,iron,'steel',0);
 bolt(polar(x+s*3,y,z,rr-31,t+.16),[s,0,0],6,brass);
 bolt(polar(x+s*3,y,z,53,t),[s,0,0],5.5,alloy)
 }
 if(!front){
 ringX(-88,y,z,114,7,21,0x848383,'steel',56);
 ringX(-88,y,z,61,8,22,steel,'steel',36);
 for(let j=0;j<45;j++){
 let a=tau*j/45;pipe(polar(-88,y,z,112,a),polar(-88,y,z,118,a),4,alloy,'steel',5,0);
 if(!(j%5)){pipe(polar(-88,y,z,53,a),polar(-88,y,z,98,a+.13),8.8,steel,'steel',7);bolt(polar(-93,y,z,55,a),[-1,0,0],7,alloy)}
 }
 }
 at(front?'fork':'arm');
 let ax=front?91:118;
 for(let t of sides){let a=[ax*t,y,z];turned(a,axle(a,t),[[-24,12],[3,14],[3,18],[7,18],[8,12],[8,8]],steel,'steel',18);bolt([t*(ax+6),y,z],[t,0,0],11,alloy,2)}
 let t=front?1.19:-1.1,cz=z+sin(t)*(rr-15),cy=y+cos(t)*(rr-15);
 edge(cham(cz,cy,62,84,14),s,68,36,0x34393b,'frame',4);
 for(let j of sides){let p=[s*84,cy+23*j,cz];turned(p,axle(p,s),[[0,18],[8,16],[11,11],[11,1]],0x494e52,'steel',16);bolt([s*95,cy+23*j,cz],[s,0,0],5)}
 if(front){
 edge([[z+5,y-9],[z+17,y+55],[cz-30,cy+44],[cz-14,cy+18],[cz-15,cy-9],[z+27,y-14]],s,82,8,steel,'steel',3);
 routePipe([[-78,cy+26,cz],[-89,578,-628],[-80,693,-623],[-59,870,-505],[-40,982,-440]],4,black,'rubber');
 }else edge([[z+7,y],[z+20,y+24],[cz+15,cy+29],[cz+12,cy-7]],s,90,12,iron,'steel',2)
}
// Leading axle fork with separate upper tubes, oil seals, fork guards, fender and ABS sensor.
for(let s of sides){
 let a=[s*87,345,-760],v=[s*87,1090,-408],xyz=t=>a.map((x,i)=>mix(x,v[i],t));
 at('fork');
 turned(a,v,[[4,28],[54,31],[65,24],[82,21.5],[526,21.5]],chrome,'chrome',32);
 edge([[-787,351],[-778,327],[-754,319],[-731,329],[-711,394],[-742,411]],s,88,42,0x54595e,'steel',4);
 edge([[-752,403],[-711,392],[-591,622],[-650,618]],s,102,11,carbon,'frame',3);
 edge([[-742,417],[-731,412],[-628,606],[-642,604]],s,109,1,white,'accent',0);
 for(let t of [.12,.29]){let [,y,z]=xyz(t);bolt([s*111,y,z],[s,0,0],5)}
 at('steer');
 turned(a,v,[[304,26],[314,28],[329,28],[332,26],[636,26],[663,28],[730,28],[736,26],[790,26],[797,23],[798,2]],0xb68b4e,'steel',28);
 for(let h of [307,329,588,615,732,764])turned(a,v,[[h,28.1],[h+4,28.2]],black,'frame',24);
 for(let t of [.738,.914]){let [x,y,z]=xyz(t);pipe([x,y,z],[0,y-9,z+29],23,iron,'frame',12);bolt([s*116,y,z],[s,0,0],6)}
}
at('fork');
for(let s of sides){
 edge([[-805,729],[-592,676],[-599,646],[-680,562],[-704,560],[-712,654]],s,68,6,black,'plastic',3);
 bolt([s*73,598,-680],[s,0,0],5);
}
function fender(z,y,r,w,a,b,c,f){
 grid(16,32,(u,v)=>{let x=2*u-1,t=mix(a,b,v)+.044*x*x*(1-2*v);return polar(x*w*(.86+.14*sin(pi*v)),y,z,r-27*x*x-8*x**8,t)},c,f)
}
fender(-760,345,393,75,-1.04,1.21,0x202429,'plastic');
fender(-760,345,397,72,-.97,.06,white,'paint');
at('arm');fender(750,325,382,92,-1.45,.41,black,'plastic');
for(let s of sides){
 edge([[106,468],[117,389],[275,345],[677,303],[781,302],[792,338],[742,361],[299,425]],s,118,39,0x45494e,'steel',4);
 edge([[183,422],[277,367],[665,320],[703,338],[319,407]],s,139,3,0x20242a,'frame',2);
 for(let j of [0,1])edge([[227,389+j*20],[241,383+j*20],[682,329+j*14],[672,334+j*14]],s,142,3,steel,'steel',.9);
 bolt([s*141,429,144],[s,0,0],18,steel,2);bolt([s*142,325,750],[s,0,0],14,chrome,2);
}
for(let j of sides){
 let a=[-88,426+j*42,140],b=[-88,325+j*115,750];
 pipe(a,b,5,0x8d7854,'steel',8);
 for(let k=0;k<39;k++){
 let point=t=>a.map((v,i)=>mix(v,b[i],t/39));
 let p=point(k),q=point(k+1);
 pipe([-94,p[1],p[2]],[-94,q[1],q[2]],6,0x967739,'steel',6,0);
 pipe([-96,p[1],p[2]],[-89,p[1],p[2]],3.8,chrome,'steel',7,0)
 }
}
at('chassis');
let start=[0,425,339],end=[0,756,169];
turned(start,end,[[0,28],[64,29],[66,42],[78,42],[83,17],[276,17],[277,41],[292,40],[325,35],[355,35]],steel,'chrome',26);
let coil=[];for(let j=0;j<=108;j++){let t=tau*j/13;coil.push([cos(t)*34,494+j*1.65+15*sin(t),303-j*.86+30*sin(t)])}
routePipe(coil,6.8,0xffb322,'frame',6,1);
