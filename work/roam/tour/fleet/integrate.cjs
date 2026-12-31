const {source,code}=require('./core.cjs');
module.exports=function(){
 let fn=source('../moto/integrate.cjs').replace("load('expedition'+i","load('../fleet/library'+i");
 let v=new Function('require','module',fn+';return module.exports()')(require,{});
 let a=v.indexOf('function buildExpedition('),b=v.indexOf('const piHalf=',a);
 if(a<0||b<0)throw Error('assembly hook');
 return v.slice(0,a)+code()+'\n'+source('bike.js')+'\n'+v.slice(b)
 .replace('q.frontSpin.rotation.x=-freq/.345;q.rearSpin.rotation.x=-freq/.325','q.frontSpin.rotation.x=-freq/(u.d.F*.001);q.rearSpin.rotation.x=-freq/(u.d.B*.001)')
 .replace('(lift-.75*dive)/.606','(lift-u.d.rear*.001*dive)/((u.d.rear-144)*.001)')
 .replace('-lift-.76*dive','-lift+u.d.front*.001*dive')
 .replace('if(riding&&dist>92){m.visible=false;return}','if(riding&&dist>92){m.visible=false;return}if(riding&&!(firstPerson&&nLocal===1&&m===rideModels[0]&&!p.serv))m.visible=true')
}
