// Partition the first-generation CAD components into mechanical subassemblies.
// Run only when rebuilding the wheel/controls/accessory library.
const fs=require('fs');process.chdir(__dirname);
const read=f=>fs.readFileSync('../moto/'+f,'utf8').replace(/\r/g,'');
const patch=(text,pairs)=>{for(let [a,b] of pairs){if(!text.includes(a))throw Error(a);text=text.replace(a,b)}return text};
let rolling=patch(read('rolling.js'),[
 ['// Angled interlocking',"at(front?'frontKnob':'rearKnob');\n // Angled interlocking"],
 ['turned([0,y,z],[1,y,z],[[-61',"at(front?'frontSpin':'rearSpin');turned([0,y,z],[1,y,z],[[-61"],
 ['ringX(s*l,y,z,r+5',"at(front?'frontSpin':'rearSpin');ringX(s*l,y,z,r+5"],
 ['for(let i=0;i<18;i++){',"at(front?'frontWire':'rearWire');for(let i=0;i<18;i++){"],
 ['// Waterjet rotor',"at(front?'frontRotor':'rearRotor');\n // Waterjet rotor"],
 ['if(!front){',"if(!front){ at('sprocket');"],
 ['let t=front?1.19',"at(front?'frontCaliper':'rearCaliper');let t=front?1.19"],
 ['at(\'fork\');\nfor(let s of sides)',"at('mudguard');\nfor(let s of sides)"],
 ['edge([[106,468]',"at(s<0?'leftArm':'rightArm');edge([[106,468]"],
 ['for(let j of sides){\n let a=[-88',"at('chain');for(let j of sides){\n let a=[-88"],
 ["at('chassis');","at('shock');"]
]);
let motor=patch(read('motor.js'),[
 ['// Tapered head pipe',"at('factoryPipe');\n// Tapered head pipe"],
 ['let joint=',"at('factoryFrame');let joint="],
 ['edge([[62,368]',"at('footrests');edge([[62,368]"]
]);
let rear=patch(read('coach.js'),[
 ["at('chassis');","at('enfieldTank');"],
 ['skin([[-22,786',"at('enfieldSeat');skin([[-22,786"],
 ['// Pressed luggage',"at('rack');\n// Pressed luggage"],
 ['skin([[717,768',"at('brakeUnit');skin([[717,768"],
 ['pipe([s*40,743',"at('brakeUnit');pipe([s*40,743"],
 ['// Removable',"at('pannier');\n // Removable"]
]);
let head=patch(read('face.js'),[
 ["at('chassis');","at('headstock');"],
 ['skin([[-1024,839',"at('beak');skin([[-1024,839"],
 ['routePipe([[s*102,876',"at('oldCage');routePipe([[s*102,876"],
 ['pipe([s*105,958',"at('signals');pipe([s*105,958"],
 ['let screen=',"at('shield');let screen="],
 ['turned([0,1137,-565]',"at('clock');turned([0,1137,-565]"],
 ["at('steer');","at('handle');"]
]);
let source=read('bake.cjs').replace("process.chdir(__dirname);","").replace(/let files=[\s\S]*?let size=/,'let parts=build();let size=').replace("fs.writeFileSync('expedition'","fs.writeFileSync('library'").replace('RAAH / Himalayan Expedition','RAAH / Workshop');
const build=new Function('T',[read('cad.js'),rolling,motor,rear,head,read('pilot.js')].join('\n')+';return parts');
new Function('require','build',source)(require('module').createRequire(require.resolve('../moto/bake.cjs')),()=>build(require('three')));
