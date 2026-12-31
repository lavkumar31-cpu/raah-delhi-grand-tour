// Route 04. The map, bends, tunnel spans and altitude strip all read the same
// live, unsimplified road vertices as the motorcycle. Viewing a pass never moves the rider.
function atlasControls(g,player,c,refresh){
 const sel=document.createElement('select'),views=g.views;
 sel.id='atlasView';sel.setAttribute('aria-label','Route 04 road close-ups');
 sel.add(new Option('04   Delhi → Leh   /   946 km','0'));
 for(let [i,[title]] of views.entries())sel.add(new Option('0'+(i+1)+'   '+title,String(i+1)));
 const heading=$('geoFull').querySelector('h3');
 heading.replaceWith(sel);
 sel.onchange=()=>{g.atlasIndex=sel.selectedIndex;refresh()};
 sel.selectedIndex=g.atlasIndex||0;
 const a=g.a,orange='#ff7142',ink='#0c222c',cream='#fff8e8',gold='#ffc44c',aqua='#74e1d0';
 const labels=['Inner Circle','Chandigarh','Kiratpur Sahib','Pandoh Dam','Atal Tunnel south','Baralacha La','Gata Loops','Tanglang La','Old Fort Road'].map(n=>g.towns.find(m=>m.name===n));
 function text(s,x,y,size,tint=cream,align='left',weight=650){
  c.font=weight+' '+size+'px Arial';c.fillStyle=tint;c.textAlign=align;c.fillText(s,x,y)
 }
 function line(pts,color,width,dash=[]){
  if(pts.length<2)return;
  c.setLineDash(dash);c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([])
 }
 function dot([x,y],rad,color,border=ink){
  c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fillStyle=color;c.fill();c.lineWidth=3;c.strokeStyle=border;c.stroke()
 }
 return function paint(){
  const ix=sel.selectedIndex,whole=ix===0;
  const [name,l,h]=whole?['Delhi → Leh',0,g.length/1000]:views[ix-1];
  const lo=l*1000,hi=Math.min(g.length,h*1000),w=whole?465:994;
  const samples=a.slice(g.locate(lo),g.locate(hi)+2);
  const mid=samples[Math.floor(samples.length/2)],east=cos(mid.lat*rad/1e6);
  // Local equirectangular map with meridian convergence for India's zone 43.
  const angle=(mid.lon/1e6-75)*rad*sin(mid.lat*rad/1e6);
  function xy(p){let x=(p.lon-mid.lon)*east,y=mid.lat-p.lat;return [x+angle*y,y-angle*x]}
  let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;
  const pts=samples.map(q=>{let [x,y]=xy(q);xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);return [x,y]});
  const scale=Math.min((w-115)/(xmax-xmin),352/(ymax-ymin));
  const pos=([x,y])=>[w/2+(x-(xmax+xmin)/2)*scale,255+(y-(ymax+ymin)/2)*scale];
  const routePoints=pts.map(pos);
  c.save();c.fillStyle=ink;c.fillRect(0,0,994,545);c.lineCap='round';c.lineJoin='round';
  for(let x=20;x<w;x+=35)for(let y=66;y<445;y+=35){c.fillStyle='#244650';c.fillRect(x,y,2,2)}
  text(whole?'DELHI   /   LEH':'0'+ix+'   '+name.toUpperCase(),26,39,29,gold);
  if(!whole)text(l+' – '+Math.round(hi/1000)+' km',962,39,25,cream,'right');
  line(routePoints,'#ffdfb7',whole?7:10);line(routePoints,orange,whole?4:6);
  for(let j=0;j<samples.length-1;j++)if(samples[j].f[5]){
   let k=j;while(j<samples.length-1&&samples[j].f[5])j++;
   const piece=routePoints.slice(k,j+1);line(piece,ink,10);line(piece,cream,4,[7,6])
  }
  const taken=[];
  if(whole){
   text('ROAD CLOSE-UPS',502,37,22,aqua);
   labels.forEach((m,j)=>{
    const y=79+42*j,pt=pos(xy(a[m.i])),km=Math.round(m.d/1000);
    dot(pt,13,gold);text(String(j+1),pt[0],pt[1]+6,18,ink,'center',800);
    text('0'+(j+1),502,y,23,gold);text(views[j][0],553,y,24);
    text(km+' km',964,y,22,aqua,'right')
   })
  }else{
   const marks=g.towns.filter(m=>m.d>=lo&&m.d<=hi).sort((a,b)=>Number(b===labels[ix-1])-Number(a===labels[ix-1]));
   for(let m of marks){
    const [x,y]=pos(xy(a[m.i]));dot([x,y],7,gold);c.font='650 24px Arial';
    const width=c.measureText(m.name).width+16;
    // Inside a hairpin, keep labels clear of the winding centreline.
    for(let dy of [0,-36,36,-72,72,-108,108]){
     let found=false;
     for(let offset of [19,70,130,195])for(let side of [1,-1]){
      if(found)continue;
      const left=side===1?x+offset:x-offset-width,top=y+dy-16;
      if(left<9||left+width>985||top<46||top+32>457||routePoints.some(([u,v])=>u>left-3&&u<left+width+3&&v>top-2&&v<top+34)||taken.some(([l,t,r])=>left+width>l&&left<r&&Math.abs(top-t)<34))continue;
      taken.push([left,top,left+width]);
      line([[x,y],[x+side*offset,y+dy]],gold,2);
      c.fillStyle='#102d38f2';c.fillRect(left,top,width,32);text(m.name,left+8,y+dy+8,24);
      found=true;break
     }
     if(found)break
    }
   }
  }
  if(player.d>=lo&&player.d<=hi){
   let v=g.at(player.d),p=a[v.i],q=a[v.i+1];
   dot(pos(xy({lat:lerp(p.lat,q.lat,v.frac),lon:lerp(p.lon,q.lon,v.frac)})),8,aqua,cream)
  }
  let top=-Infinity,base=Infinity;
  for(let q of samples){top=Math.max(top,q.h);base=Math.min(base,q.h)}
  const elev=samples.map(q=>[28+cl((q.d-lo)/(hi-lo),0,1)*703,522-56*(q.h-base)/Math.max(5,top-base)]);
  c.beginPath();c.moveTo(28,524);for(let [x,y] of elev)c.lineTo(x,y);c.lineTo(731,524);c.fillStyle='#245a5c';c.fill();line(elev,aqua,3);
  text(Math.round(top).toLocaleString('en-IN')+' m',962,492,29,aqua,'right');
  text('PEAK ELEVATION',962,521,19,cream,'right');
  c.restore()
 }
}
