const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const assert = require('node:assert/strict');
process.chdir(path.join(__dirname, '..'));

const geo = 'work/roam/tour/geo/data/';
const pack = JSON.parse(fs.readFileSync(geo+'pack.json'));
const atlas = pack.catalog['8'];
assert.equal(atlas.views.length, 9);
assert.equal(Math.round(atlas.stats.km), 946);
assert.ok(pack.catalog['8_legacy'] && pack.catalog['8_alt']);
assert.equal(Object.keys(pack.catalog).filter(k=>/^\d+$/.test(k)).length,12);
const [_, markers] = JSON.parse(zlib.inflateSync(Buffer.from(atlas.data, 'base64')));
const points = atlas.blocks.flatMap(k=>JSON.parse(zlib.inflateSync(Buffer.from(pack.blocks[k], 'base64'))));
assert.equal(points.length, atlas.stats.samples);
let last = -1;
for(const name of ['Inner Circle','Shivaji Flyover','Chandigarh','Manali','Atal Tunnel south','Atal Tunnel north','Keylong','Gata Loops','Tanglang La','Thiksey','Old Fort Road']){
  const m = markers.find(([i,place])=>place===name && i>last);
  assert(m, 'Missing or out of order: '+name);
  last=m[0];
}
assert.equal(last,points.length-1);
const dist='work/raah-online/dist/client/';
const page=fs.readFileSync(dist+'index.html','utf8');
const scripts=[...page.matchAll(/src="\/(\w[\w-]*\.js)"/g)];
assert(scripts.length>=5);
for(const [,name] of scripts)assert(fs.statSync(dist+name).size>0,name);
assert(fs.readFileSync('outputs/RideIndia/Ride-India.html','utf8').includes('atlasControls'));
console.log('PASS web assets, 12 GPS routes, 9 Leh close-ups and '+points.length+' road vertices');
