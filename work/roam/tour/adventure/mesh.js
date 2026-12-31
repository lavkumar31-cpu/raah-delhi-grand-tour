function tile(id){
 const start=id*96,e=loop(active(start)),end=start+96,root=new T.Group(),b=new Batch(),beds=new Batch(),lights=new Batch(),o=VISTA.makeBlock(root,b,start);
 o.custom=true;root.name='Road graph '+id;
 const baseY=-46-id%4*.012;
 beds.quad([-880,baseY,-start+640],[880,baseY,-start+640],[880,baseY,-end-640],[-880,baseY,-end-640],route.ground);
 let rock=route.rock,des=theme()===5,green=theme()===4,coastal=theme()===1;
 const boardAt=(d,x,h,str,w=5,col='#0a514c',k=0)=>{
  let a=at(d,k);let v=pos(a,x,h);
  board(root,str,...v,w,w*.23,col,'#ffffff',-a.angle);b.bar(pos(a,x,-.09),pos(a,x,h-.21),.088,metal)
 };
 for(let d=start;d<end;d++){
  let t=d-e.start,split=d>=e.gate&&d<e.join,deck=t>=138&&t<195,bore=t>=213&&t<261;
  for(let k of split?[-1,0,1]:[0]){
   let a=at(d,k,e),z=at(d+1,k,e);
   if(!split&&d+1===e.gate)z={...z,w:e.A?6.36:6.12};
   if(!split&&d===e.join)a={...a,w:e.A?6.36:6.12};
   const A=a.w,B=z.w,trail=k===1;
   function strip(batch,l,r,m,n,tint,h=.021){
    batch.quad(pos(a,l,h),pos(a,r,h),pos(z,n,h),pos(z,m,h),tint)
   }
   for(let s of [-1,1]){
    if(trail){
     o.gravel??=new Batch();strip(o.gravel,0,s*A,0,s*B,t>=40&&t<=47?0x4c91aa:0xb3885e);
     strip(o.gravel,s*.65,s*1.13,s*.65,s*1.13,0x7a5839,.031);
    }else{
     const C=new T.Color(A/24,1,1);
     strip(o.roadBatch,0,s*A,0,s*B,C);
     for(let [u,v] of [[0,d],[s*A,d],[s*B,d+1],[0,d],[s*B,d+1],[0,d+1]])o.uv.push(u/6,v/6);
     strip(o.lines,s*(A-.22),s*(A-.09),s*(B-.22),s*(B-.09),k?0xefe3c4:0xffeed2,.047);
    }
    let outer=!split||k===s;
    if(!deck&&outer){
     let base=pos(a,s*A,-.006),next=pos(z,s*B,-.006),cliff=!e.A&&t>461&&t<895&&s===-1;
     for(let j of [1.1,3,7,14,26,58,117]){
      const point=(r,n)=>{
       let boost=span(n-e.start,461,510)*span(895-(n-e.start),0,44);
       let relief=1.28+.42*sin(n*.14)+.35*sin(n*.31)+.18*sin(n*.85+j)+.27*cos(n*.42+j);
       let y=cliff&&j<=14?(j<7?j*.86:j<14?7:3.5)*relief*boost:j<7?-.16:-.68*(j-7);
       if(j>18&&e.A)y=-Math.min(23,j*.26);
       if(j===1.1)y=-.07;
       if(d>=462&&d<509&&e.A&&j<26)y=-.067;
       if(!e.A&&t>=270&&j>14)y-=22;
       if(j>40)y=-54-r.y;
       let q=pos({...r,bank:0,roll:0},s*(r.w+j),y+.17*Math.min(1,j/6)*sin(.24*n+j));
       if(j<=3)q[1]=pos(r,s*r.w,-.094-j*.032)[1];
       return !e.A&&t>300&&t<1090?protect(e,q,j):q
      };
      let u=point(a,d),v=point(z,d+1);
      beds.quad(base,u,v,next,j<2?0x9f8b73:cliff?rock:route.ground);base=u;next=v
     }
    }
    if((deck||(!split&&!bore&&!(e.A&&t>=75&&t<=123)&&!(t>=276&&t<=441)&&t%160<115))&&!trail){
     for(let h of [.47,.77])b.bar(pos(a,s*(A+.12),h),pos(z,s*(B+.12),h),deck?.115:.069,deck?0xd3e1df:0x9ca7a4);
     if(t%4===0){b.bar(pos(a,s*(A+.12),-.17),pos(a,s*(A+.12),.89),.102,0x67645c);b.bar(pos(a,s*(A+.1),.76),pos(a,s*(A+.1),.9),.141,s<0?0xffeb8a:0xf86938)}
    }
    if(deck){
     strip(beds,0,s*(A+.47),0,s*(B+.47),0x615f57,-.167);
     b.quad(pos(a,s*(A+.36),.048),pos(z,s*(B+.36),.048),pos(z,s*(B+.36),-.96),pos(a,s*(A+.36),-.96),0xbdb6a4);
     if(t%12===0)b.bar(pos(a,s*(A-1.25),-17),pos(a,s*(A-1.25),-.14),1.36,0x8f8c81);
     if(t>=144&&t<=188){
      let ht=2.78+6.1*Math.abs(cos((t-144)/44*PI)),ht2=2.78+6.1*Math.abs(cos((t+1-144)/44*PI));
      b.bar(pos(a,s*(A+.23),ht),pos(z,s*(B+.23),ht2),.166,0xd1b7a0);
      if(t%4===0)b.bar(pos(a,s*(A+.23),0),pos(a,s*(A+.23),ht),t%44===12?.466:.054,0xc2694c);
      if(t===144||t===188)b.bar(pos(a,s*(A+.23),0),pos(a,s*(A+.23),9.16),.55,0x9b4235)
     }
    }
    if(outer&&!deck&&!bore&&!(e.A&&t>=75&&t<=123)&&d%5===0){
     let u=pos(a,s*(A+2.6),-.36);
     if(k===-1&&d%10===0&&d>e.gate+8&&d<e.join-8){
      let v=pos(a,s*(A+4.85),-.21);VISTA.building(o,...v,s,d,true)
     }else if(!(t>268&&!e.A&&s<0)&&!(t>278&&!e.A&&t<417)&&!(t>940&&!e.A&&t<1027)){
      if(!des||d%15===0)VISTA.trees(o,...u,3.67+rand(d*s)*3.6,coastal);
      o.plant.push(['shrub',...u,1+rand(d)*.76])
     }else if(t>475&&t<872&&s<0&&rand(d)>.33){
      o.rock(...pos(a,-A-6.84,3.2),3+rand(d*7)*4.2)
     }
    }
   }
   if(!trail&&d%7<4)strip(o.lines,-.083,.083,-.083,.083,0xffcc76,.047);
   if(!split&&!k&&!deck&&!bore&&d%36===0&&!e.A&&t>262)boardAt(d,a.w+1,1.79,wrap(at(d+8).angle-a.angle)>.01?'›   ›':'‹   ‹',1.85,'#c68b24');
   if(k===0&&split){
    let left=at(d,-1,e),left2=at(d+1,-1,e),right=at(d,1,e),right2=at(d+1,1,e);
    beds.quad(pos(left,left.w,-.08),pos(a,-A,-.08),pos(z,-B,-.08),pos(left2,left2.w,-.08),route.ground);
    beds.quad(pos(a,A,-.08),pos(right,-right.w,-.08),pos(right2,-right2.w,-.08),pos(z,B,-.08),route.ground)
   }
   if(bore){
    let ring=(r,i,dh=0)=>{let v=Math.max(0,Math.min(PI,(i-1)*PI/12));return pos(r,(r.w+.38+dh)*cos(v),i===0||i===14?-.38:2.45+(4.98+dh)*sin(v))};
    for(let i=0;i<14;i++){
     let col=t%6===0?0x908b81:i===0||i===13?0x6a635a:0x4d4b49;
     b.quad(ring(a,i),ring(a,i+1),ring(z,i+1),ring(z,i),col);
     if(t===213||t===260){
      let m=t===213?a:z;
      b.quad(ring(m,i),ring(m,i+1),ring(m,i+1,.86),ring(m,i,.86),0x938878)
     }
    }
    for(let s of [-1,1]){
     b.bar(pos(a,s*(A+.24),1.06),pos(z,s*(B+.24),1.06),.143,0xf19b3f);
     if(t%6===0)lights.bar(pos(a,s*2.53,6.81),pos(z,s*2.53,6.81),.207,0xffecd6);
     if(t%6===0)o.rock(...pos(a,s*(A+4.6),3.2),8.9)
    }
   }
   if(deck)beds.quad([a.x-114,a.y-11,a.z],[a.x+114,a.y-11,a.z],[z.x+114,z.y-11,z.z],[z.x-114,z.y-11,z.z],0x44869c);
  }
  if(d===e.gate-7){
   let q=at(d);for(let s of [-1,1])b.bar(pos(q,s*(q.w+.4),-.12),pos(q,s*(q.w+.4),6.35),.18,metal);
   b.bar(pos(q,-q.w-.4,6.11),pos(q,q.w+.4,6.11),.237,metal);
   for(let k of [-1,0,1])board(root,['↖  VILLAGE','↑  HIGHWAY','DIRT  ↗'][k+1],...pos(q,4.65*k,5.57),4.54,1.13,k===1?'#94501d':'#095c53','#fff',-q.angle)
  }
  if(t===126)boardAt(d,-8,2.38,'RIVER BRIDGE',4.4);
  if(t===200)boardAt(d,-8,2.49,'TUNNEL   40',4.46,'#245c73');
  if(d===486){
   stopGeometry(root,b,lights,d,0);boardAt(d-12,-9.2,3.58,'FUEL + REPAIR',5.18,'#154d46')
  }
  if(extended){detail(e,t,d,o,beds,lights,boardAt);cutTile(e,d,t,o,beds)}
 }
 VISTA.finish(o,beds);
 for(let [batch,mat] of [[b,o.wall],[beds,o.land],[lights,flat]])if(batch.v.length){let m=batch.mesh(mat);m.name=batch===beds?'Pass terrain':batch===b?'Road furniture':'Tunnel lights';m.receiveShadow=mat!==flat;m.castShadow=batch===b;root.add(m)}
 return root
}
