function buildExpedition(id,rider,player,lod,kit){
 let d=fleetBook[id],info=list[id],model=new T.Group(),paint=paintOf(id,kit),led={},branches={},pivot={},root=new T.Group();model.add(root);
 const attach=(tag,parent,x=0,y=0,z=0)=>{
 let a=new T.Group(),local=new T.Group();parent.add(a);a.position.set(x,y,z);local.position.set(-x,-y,-z);a.add(local);pivot[tag]=a;branches[tag]=local;return local
 };
 let assembly=assembleFleet(T,d,lod,motoDepot.parse(lod),rider);
 let {parts,rearLift,tipZ,lensY,lampZ,barLift,classic}=assembly;
 let dz=d.front+760;
 let body=attach('chassis',root),steer=attach('steer',body,0,.967+barLift*.001,(dz-466)*.001),fork=attach('fork',steer),arm=attach('arm',body,0,.429,.144);
 attach('frontSpin',fork,0,d.F*.001,d.front*.001);attach('rearSpin',arm,0,d.B*.001,d.rear*.001);attach('engine',body);
 if(rider){attach('pilot',body,0,(d.h+13)*.001,.151);attach('legs',body)}
 for(let [node,surfaces] of Object.entries(parts)){
 for(let {g,key} of surfaces){
 let mat=motoDepot.material(key,node==='pilot'&&player?colors[player]:paint);
 if(mat.isMeshBasicMaterial){led[key]=mat;mat.userData.perBike=true}
 let mesh=new T.Mesh(g,mat);mesh.name=node+'/'+key;
 mesh.receiveShadow=key!=='visor';mesh.castShadow=key!=='visor'&&lod<2;
 branches[node].add(mesh)
 }}
 if(!rider&&classic){let a=new T.Group();a.position.set(0,barLift*.001,dz*.001);body.add(a);instrument(a)}
 for(let s of [-1,1]){
 if(id===0)sticker(body,info.make.toUpperCase(),.129,.029,s*.219,.847,-.266,s*piHalf,'#101418','#ffe9bf',true);
 else{
 let x=d.tank[0],y=d.tank[1]-109,z=d.tank[4];
 let ktm=info.make==='KTM',bmw=info.make==='BMW';
 if(ktm){z=d.tank[4]-73;y=d.wing[1]-55}
 if(id===18){z=-246;y=857}
 if(bmw){z=d.tank[4]+13;y=d.wing[1]-26}
 let ray=new T.Raycaster(V(s*.82,y*.001,z*.001),V(-s,0,0));
 let hits=ray.intersectObjects(body.children.filter(o=>o.isMesh&&o.name!=='chassis/visor'&&o.name!=='chassis/steel'),false);
 if(hits.length){
 let at=hits[0].point;
 if(bmw){
 let map=canvasTex(256,256,c=>{
 for(let [r,col] of [[127,'#d2d3d0'],[118,'#0c1115'],[79,'#e9ecee']]){c.fillStyle=col;c.beginPath();c.arc(128,128,r,0,2*PI);c.fill()}
 for(let a of [PI*.5,PI*1.5]){c.beginPath();c.moveTo(128,128);c.arc(128,128,78,a,a+PI*.5);c.fillStyle='#3075be';c.fill()}
 c.font='bold 32px Arial';c.fillStyle='white';c.textAlign='center';c.fillText('BMW',128,46)
 });
 let mat=new T.MeshBasicMaterial({map,side:2});mat.userData.unique=1;
 let q=new T.Mesh(new T.CircleGeometry(.044,36),mat);q.position.copy(at);q.position.x+=s*.007;q.rotation.y=s*piHalf;body.add(q)
 }else{
 let str=ktm?'KTM':info.make.toUpperCase();
 let q=sticker(body,str,ktm?.141:.131,ktm?.054:.028,at.x+s*(id===18?.023:.012),at.y,at.z,s*piHalf,ktm?'#14181f':'#161d25','#f4f3e7',!ktm);
 q.rotateZ(s*(ktm?.132:.035))
 }
 }
 }
 if(d.bags)sticker(body,'R A A H',.18,.038,s*(d.bags===2?.51:.472),.765+rearLift*.001,.708+tipZ*.001,s*piHalf,'#202629','#dfdccf',true);
 sticker(body,info.name.toUpperCase(),.137,.027,s*(id===0?.168:.17),(d.h-91)*.001,id===0?.025:.113,s*piHalf,'#212325','#f6d9a4');
 }
 sticker(body,'DL  '+String(1046+id*133),.205,.086,0,.626+rearLift*.001,1.046+tipZ*.001,0,'#f5f2e7','#15171b',true);
 let halo=lampSprite(body,0,lensY*.001,lampZ*.001,.43,0xb2dbff),stop=lampSprite(body,0,.815+rearLift*.001,.956+tipZ*.001,.236,0xff3217);
 let turns=[-1,1].map(s=>[lampSprite(body,.215*s*(d.motor.startsWith('box')?1.29:1),(lensY-9)*.001,(-736+dz-(classic?0:34))*.001,.144,0xff8811),lampSprite(body,.166*s,.745+rearLift*.001,.974+tipZ*.001,.13,0xff7d08)]);
 for(let z of [d.front,d.rear]){let q=blob(.34,.48);q.position.set(0,.018,z*.001);q.renderOrder=-2;model.add(q)}
 let shade=blob(.83,2.14);shade.position.y=.014;shade.renderOrder=-2;model.add(shade);
 if(rider)sticker(branches.pilot,'RAAH',.105,.025,0,1.514+(d.h-825)*.001,.148,0,'#1a1b1e','#ffebca');
 installKit(kit,d,branches,assembly,lod,paint);
 model.userData={pivot,led,halo,stop,turns,d,kit};return model
}
