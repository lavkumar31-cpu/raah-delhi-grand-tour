// A separate short-range camera keeps the instruments stable as the rider leans.
let dashScene,dashCam,dash;
function cockpit(){
 discard(dash);dashScene=new T.Scene();dashCam=new T.PerspectiveCamera(58,1,.01,8);
 dash=new T.Group();let b=new Batch(),accent=list[bikeId].paint;
 for(let s of [-1,1]){
 b.bar([s*.16,-.61,-1],[s*.45,-.45,-1],.044,metal);
 b.bar([s*.44,-.45,-1],[s*.838,-.44,-1],.057,rubber);
 b.bar([s*.44,-.45,-1],[s*.589,-.216,-1],.018,dark);
 b.bar([s*.589,-.216,-1],[s*.70,-.178,-1],.02,dark);
 b.ball(s*.774,-.153,-1,.31,.157,.09,dark,0,0,s*.13);
 b.ball(s*.774,-.15,-.985,.272,.121,.09,0x92c3d4,0,0,s*.13);
 b.box(s*.579,-.449,-1,.109,.103,.077,0x1e2b34);
 b.box(s*.583,-.433,-.953,.054,.044,.037,0xf85230);
 b.ball(s*.716,-.455,-.946,.21,.155,.239,0x283640);
 b.box(s*.712,-.404,-.896,.142,.062,.114,accent,.28);
 b.bar([s*.723,-.499,-.925],[s*.833,-.638,-.82],.169,dark)
 }
 b.box(0,-.484,-1.09,.54,.274,.177,dark);
 b.box(0,-.48,-.981,.474,.22,.071,0x3a4853);
 b.box(0,-.474,-.934,.449,.199,.032,0x0b1e25);
 for(let i=-4;i<=4;i++)b.box(i*.041,-.399,-.91,.032,.008,.006,i>2?0xf06b34:0x36bcd0);
 let glass=new T.Mesh(new T.BoxGeometry(.684,.5,.017),new T.MeshBasicMaterial({color:0x84bbca,opacity:.2,transparent:true,depthWrite:false}));glass.material.userData.unique=true;
 glass.position.set(0,-.482,-1.24);glass.rotation.x=-.27;dash.add(b.mesh(flat),glass);dashScene.add(dash)
}
function drawDash(p,w,h,now){
 let aspect=w/h;dashCam.aspect=aspect;dashCam.updateProjectionMatrix();
 dash.scale.x=Math.min(1,aspect/.99);dash.rotation.z=p.lean*.069;dash.position.y=sin(now*24)*.0014*Math.min(1,p.v*.17);
 gfx.clearDepth();gfx.render(dashScene,dashCam)
}
