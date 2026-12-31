const fs=require('fs');
module.exports=(src,{read,swap,between,pilot})=>{
 const edit=(a,b)=>{src=swap(src,a,b)},maps={};
 for(const n of Object.keys(JSON.parse(read('real/maps/sources.json'))))maps[n]=fs.readFileSync('real/maps/'+n+'.webp').toString('base64');
 let mods=['render','flora','streets','routes','rider','weather'].filter(n=>fs.existsSync('real/'+n+'.js')).map(n=>read('real/'+n+'.js')).join('\n');
 edit('const onlineGame=', 'const VISTA=(()=>{\nconst pilot='+pilot+', files='+JSON.stringify(maps)+';\n'+mods+'\nreturn {makeBlock,finish,building:facade,trees:seedTree,update,quality,shot,riding,extras,draw,adapt,controls};})();\nconst onlineGame=');
 edit('/*RELIEF*/',fs.readFileSync('real/maps/relief.bin').toString('base64'));
 edit('function strip(d,e,l1,r1,l2,r2,c,up=.015){','let block=VISTA.makeBlock(root,b,start);function strip(d,e,l1,r1,l2,r2,c,up=.015){');
 edit('if(alpine(d))return;roadbed.quad','if(alpine(d))return;if(block){block.strip(d,e,l1,r1,l2,r2,c,up);return}roadbed.quad');
 edit('function building(root,b,x,y,z,s,j,market){','function building(root,b,x,y,z,s,j,market){if(b.block)return VISTA.building(b.block,x,y,z,s,j,market);');
 edit('function trees(b,x,y,z,h,palm=false){','function trees(b,x,y,z,h,palm=false){if(b.block)return VISTA.trees(b.block,x,y,z,h,palm);');
 edit('else streetscape(root,b,eLight,start,end);','else if(!block)streetscape(root,b,eLight,start,end);if(block)VISTA.finish(block,roadbed);');
 edit('let city=b.mesh(),tarmac=roadbed.mesh(shadedStreet);','let city=b.mesh(block?block.wall:solid),tarmac=roadbed.mesh(block?block.land:shadedStreet);');
 edit('if(racing)journeyCamera(p,a,vw,vh,now);','if(racing){journeyCamera(p,a,vw,vh,now);VISTA.shot(p,now)}');
 edit('winterLight(d,now);sunShadows','winterLight(d,now);VISTA.update(d,p,racing,now);sunShadows');
 edit('animateSites(d);winterDraw(', 'animateSites(d);VISTA.draw(d,p,racing,now);winterDraw(');
 edit('frame++;','frame++;VISTA.adapt(ms,dt);');
 edit('function quality(s){save.quality=s;persist();dim();options()}','function quality(s){save.quality=s;persist();dim();VISTA.quality();options()}');
 src=between(src,'<div class="row"><span class="flex">Graphics</span>',"<hr><h4>Controls", "'+VISTA.controls()+'");
 edit('function poseRider(m,p,now){','function poseRider(m,p,now){VISTA.riding(m,p,now);');
 edit('positionActors(p,now);if(p.kit','positionActors(p,now);VISTA.extras(p,now);if(p.kit');
 edit('if(a.geometry&&!a.geometry.userData.fleet','if(a.userData.cleanup)a.userData.cleanup();if(a.geometry&&!a.geometry.userData.fleet');
 edit("let scale=save.quality=='High'?1.45:save.quality=='Low'?.69:1;","let scale=save.quality=='Ultra'?1.75:save.quality=='High'?1.32:save.quality=='Low'?.69:save.quality==='Medium'?.9:window.raahScale||1;");
 edit("let samples=save.quality==='High'&&canHDR?","let samples=['High','Ultra'].includes(save.quality)&&canHDR?");
 edit('if((i==4&&route.i!==10)||i==6){for(let k','if(!block&&((i==4&&route.i!==10)||i==6)){for(let k');
 edit("b.geo('stone',u,y+.03,-d,1+f*4,.56+f*2,1+f*2,route.rock)","block?block.rock(u,y-.08,-d,1+f*3):b.geo('stone',u,y+.03,-d,1+f*4,.56+f*2,1+f*2,route.rock)");
 if(fs.existsSync('real/full.cjs'))src=require('./full.cjs')(src,{swap,between});
 return src
}
