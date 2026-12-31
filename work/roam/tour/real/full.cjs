module.exports=(src,{swap,between})=>{
 const edit=(a,b)=>{src=swap(src,a,b)};
 edit('quality,shot,riding,extras,draw,adapt,controls};','quality,shot,riding,extras,draw,adapt,controls,bank,finishMaterial,wet};');
 edit('if(s===-1&&k<6&&pitDist(a)<32)','if(block&&k>2&&!water)yy=VISTA.bank(a,offset-ww,s);if(s===-1&&k<6&&pitDist(a)<32)');
 edit('if(k>0){\n let col=k==1?', 'if(k>0){\n let col=water&&k>3?0x468c9a:k==1?');
 edit('let marks=[w,w+.82,w+3.9,w+10,w+20,w+36,w+60,w+93,w+150,w+235];','let marks=block&&st>1?[w,w+.82,w+3.9,w+6.4,w+10,w+15,w+21,w+29,w+39,w+54,w+77,w+122,w+207]:[w,w+.82,w+3.9,w+10,w+20,w+36,w+60,w+93,w+150,w+235];');
 edit('prev.call(this,s,r);winterShader(s);','prev.call(this,s,r);winterShader(s);if(!pine)VISTA.finishMaterial(s,key);');
 edit("save.quality!=='Low'&&frost.amount.value&&hdrProbe?", "save.quality!=='Low'&&hdrProbe?");
 edit("let epoch=route.i+'_'","let epoch=(frost.amount.value?'ice':'dry')+route.i+'_'");
 edit("if(brake)acc=-25;if(use)acc+=6;", "let traction=alpine(p.d)?.84:1-.117*VISTA.wet.value;if(brake)acc=-25*traction;else if(go)acc*=traction;if(use)acc+=6;");
 edit('(-dt*(gravel?4.1:7.4))','(-dt*traction*(gravel?4.1:7.4))');
 edit('if(!frost.amount.value){if(film)film.last=null;gfx.clear();gfx.render(scene,cam);return}',`if(!frost.amount.value&&!(racing&&nLocal===1&&['Ultra','High'].includes(save.quality)&&gfx.capabilities.isWebGL2)){if(film)film.last=null;gfx.clear();gfx.render(scene,cam);return}`);
 edit('let contacts=racing?wheelContacts(d):[];stampWheels(slot,d,contacts);','if(frost.amount.value){let contacts=racing?wheelContacts(d):[];stampWheels(slot,d,contacts);');
 edit('lakePass(vw,vh,d);','lakePass(vw,vh,d);}');
 edit('c+=bloom*.017;',`c+=bloom*.017;
 if(metres<36.){
 float oc=0.;
 for(int i=0;i<8;i++){
 float a=float(i)*2.4;vec2 sampleUV=st+vec2(cos(a),sin(a))*px*(2.+float(i)*1.39);
 float z=texture2D(depthField,sampleUV).r;
 vec4 other=unprojectView*vec4(sampleUV*2.-1.,z*2.-1.,1.);
 float diff=metres-length(other.xyz/other.w);
 oc+=smoothstep(.026,.15,diff)*(1.-smoothstep(.17,1.06,diff));
 }
 c*=1.-.028*oc;
 }`);

 edit("let j=5,wy=route.i===10?-3:i===1?-5:-10;", "let j=5,wy=route.i===10?-3:i===1?-5:-10;if(block){block.ocean??=new Batch();block.ocean.quad([x+j,wy,-d],[x+j+262,wy,-d],[road(e)+j+262,wy,-e],[road(e)+j,wy,-e],route.water);continue}");
 edit('k*96<d+220&&k*96+96>d-15','k*96<d+Math.min(220,scene.fog.far+4)&&k*96+96>d-11');
 edit('if(sea)ridge*=ang>-.08?.008:1;','if(sea)ridge*=.013+.37*smooth((-ang-.015)*2);if(des)ridge*=.44;if(i===2)ridge*=.61;');
 edit('float ridge=(a-.5)*.5+', 'float ridge=(a-.5)*.41+');
 edit('let f= k>2?(.82+.17*rand','let f= k>2?(.944+.056*rand');
 src=between(src,'if(bus||tuk){','let last;\n function ring(y,h,z,back,k)','if(bus||tuk)return VISTA.coach(b,w,d,c,tuk);\n ');
 edit('b.cyl(s*w*.475,.352,j*d*.338,.698,.207,.698,rubber,0,0,PI/2);','if(tuk&&j<0){if(s===1)b.cyl(0,.311,-d*.368,.591,.168,.591,rubber,0,0,PI/2);continue} b.cyl(s*w*.475,.352,j*d*.338,.698,.207,.698,rubber,0,0,PI/2);');
 edit('x:dir*(i%4<2?-1.82:-2.62),type,dir,at:d','x:dir*(i%4<2?-1.82:-2.62),center:dir*(i%4<2?-1.82:-2.62),type,dir,at:d');
 edit('let at=q.at=lane(q,p.d);q.m.visible','let at=q.at=lane(q,p.d);q.x=q.center+.139*sin(at*.077+q.d)+.076*cos(at*.117);q.m.visible');
 edit('bank,finishMaterial,wet};','bank,finishMaterial,wet,coach};');
 edit('let level=preview?0:dist>13||low||nLocal>1?2:dist<3.9?0:1;', "let level=preview?0:dist>13||low||nLocal>1?2:dist<3.9||save.quality==='Ultra'?0:1;");
 edit("settings.metalness=.315;settings.roughness=.245","settings.metalness=.41;settings.roughness=.219");
 edit("clearcoat:.86,clearcoatRoughness:.094","clearcoat:.96,clearcoatRoughness:.112");
 edit("let low=save.quality==='Low';","let low=save.quality==='Low'||(save.quality==='Auto'&&window.raahScale<.77);");
 edit('let u=x+s*(w+.76);b.box','if(block&&!alpine(d)){}else{let u=x+s*(w+.76);b.box');
 edit('.175,.206,.197,0xff5624)', '.175,.206,.197,0xff5624)}');
 return src
}
