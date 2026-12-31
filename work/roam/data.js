const T=THREE,$=id=>document.getElementById(id),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t, PI=Math.PI,sin=Math.sin,cos=Math.cos,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),fmt=v=>Math.floor(v).toLocaleString('en-IN'),clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
const routes=[
['Leh','Pangong Tso','Ladakh','Cold desert','Pass','Karu','Chang La','Lake shore',3250,0xf0c692,0x956f67,0x276eae,0x23b9c7],
['Panaji','Palolem','Goa','Konkan coast','Coast','Margao','Western Ghats','Beach road',2650,0x87aa55,0x457859,0x2b92cc,0x21c8bf],
['Jaipur','Amer Fort','Rajasthan','Pink city','Palace','Johari Bazaar','Aravalli Hills','Amber Road',2400,0xe1b77c,0xb87354,0x468bac,0x569db3],
['Manali','Rohtang Pass','Himachal Pradesh','Snow line','Snow','Palchan','Gulaba','Glacier road',3850,0x61935e,0x476178,0x366aab,0x53b1c6],
['Kochi','Munnar','Kerala','Tea country','Tea','Muvattupuzha','Tea gardens','Misty ridge',3100,0x72a845,0x326456,0x4b9dba,0x489894],
['Jaisalmer','Sam Dunes','Rajasthan','Thar desert','Dunes','Sadar Bazaar','Desert trail','Sand hills',2800,0xf1b85c,0xd88543,0xb66b66,0x5898b0],
['Srinagar','Gulmarg','Kashmir','Alpine valley','Pine','Tangmarg','Fir forest','Meadow road',3450,0x98b964,0x456c75,0x487cbb,0x28a6bb],
['Rishikesh','Badrinath','Uttarakhand','River gorge','Gorge','Devprayag','Garhwal valley','Temple road',4150,0x91a66c,0x56666d,0x478abd,0x55cfc6]
].map(([from,to,state,land,type,market,hill,end,len,ground,rock,sky,water],i)=>({from,to,state,land,type,market,hill,end,len,ground,rock,sky,water,i}));
const list=[
['Royal Enfield','Himalayan 450',0,0xf1b537,147,76,87],
['Hero','Xpulse 200 4V',1100,0xf14932,125,86,94],
['Hero','Xpulse 210',1400,0xf4f3e9,135,89,95],
['Suzuki','V-Strom SX',1600,0xffcc1b,146,82,79],
['KTM','250 Adventure',1800,0xff6020,150,85,84],
['Royal Enfield','Himalayan 411',1350,0x9baf8b,130,77,93],
['Yezdi','Adventure',1900,0x80babf,151,80,86],
['BMW','G 310 GS',2200,0x2887fd,155,84,82],
['Kawasaki','Versys-X 300',2350,0x81d638,163,81,80],
['KTM','390 Adventure',2650,0xff5500,175,91,89],
['KTM','390 Adventure X',2450,0xebedf5,171,89,82],
['Royal Enfield','Himalayan 440',2100,0x19816c,146,83,87],
['CFMOTO','450MT',2700,0x26b9bf,165,90,93],
['BMW','F 450 GS',2900,0xf1f2ff,173,90,87],
['Benelli','TRK 502 X',3000,0xde3c41,174,80,85],
['Honda','NX500',3200,0xe13c2e,180,88,84],
['Moto Morini','X-Cape 650',3650,0xe72424,187,84,82],
['Kawasaki','Versys 650',3700,0x86c93d,190,86,80],
['Royal Enfield','Himalayan 750',3950,0xb8b8ac,186,87,94],
['Yamaha','Ténéré 700',4250,0x1b64e4,190,92,98],
['Aprilia','Tuareg 660',4300,0xf1edeb,193,92,97],
['Suzuki','V-Strom 800DE',4400,0xffce24,195,88,93],
['Honda','XL750 Transalp',4620,0xeeeae2,201,91,90],
['KTM','790 Adventure',4750,0xf7720e,203,92,93],
['Triumph','Tiger 900 Rally Pro',5250,0x80974c,211,93,94],
['BMW','F 900 GS',5350,0x2a83ed,214,92,95],
['Husqvarna','Norden 901',5400,0x525774,210,90,96],
['Moto Guzzi','V85 TT',5450,0xc3422e,196,86,89],
['KTM','890 Adventure R',5500,0xff6315,214,96,98],
['Honda','Africa Twin',5900,0xe64842,218,91,97],
['Ducati','DesertX',6150,0xede9df,220,94,97],
['Suzuki','V-Strom 1050DE',6400,0x2c55ab,224,91,92],
['Harley-Davidson','Pan America 1250',6950,0xd1662c,230,89,89],
['Triumph','Tiger 1200 Rally',7100,0x6b9685,232,91,94],
['BMW','R 1250 GS Adventure',7300,0x3f86cd,228,91,95],
['BMW','R 1300 GS Adventure',8200,0xf0f3ff,242,94,96],
['KTM','1290 Super Adventure R',8600,0xf7610d,248,93,97],
['Ducati','Multistrada V4',9000,0xee2a26,252,97,88],
['Kove','450 Rally',3100,0xef5442,169,94,99],
['Voge','DS900X',5650,0xeeb918,209,91,92],
['MV Agusta','Enduro Veloce',7900,0xe93528,238,95,87],
['Brixton','Storr 500',3100,0xe1d7aa,173,85,89],
['Zontes','350T ADV',2400,0xf0a739,160,84,83],
['Benelli','TRK 702 X',4170,0x8fb4a1,190,86,87],
['QJMotor','SRT 800 SX',4750,0xec6952,197,86,90],
['Rieju','Aventura 500',3270,0xf65745,172,88,94],
['BMW','F 850 GS',4880,0x2979c1,202,89,95],
['Yamaha','Super Ténéré 1200',6650,0x3576bf,214,86,91],
['Kawasaki','KLR650',3220,0x90967a,158,88,95],
['KTM','390 Adventure R',3050,0xf96d23,177,94,97],
['TVS','Apache RTX 300',2100,0xcf2634,157,87,85],
['Honda','CB500X',3030,0xb23a30,175,86,84],
['Ducati','Multistrada V2',6450,0xd52324,225,94,88],
['Triumph','Tiger Sport 660',3990,0x4f92d6,197,93,80],
['BMW','G 650 GS',3150,0xfbce31,171,85,90],
['Royal Enfield','Himalayan 450 Rally',2350,0xf14b38,154,89,96]
].map(([make,name,price,paint,top,handling,grip],id)=>({make,name,price,paint,top,handling,grip,id}));
const colors=['#ffaf36','#4bd5ed','#ee627e','#abeb66'];
let save={cash:1500,owned:[0],pick:0,route:0,records:{},name:'',sound:true,quality:'Auto'};
try{Object.assign(save,JSON.parse(localStorage.getItem('raah4')||'{}'))}catch{}
function persist(){try{localStorage.setItem('raah4',JSON.stringify(save))}catch{}}
let route=routes[save.route],mode='home',bikeId=save.pick;
const segment=d=>d<route.len*.13?0:d<route.len*.26?1:d<route.len*.51?2:d<route.len*.71?3:d<route.len*.88?4:5;
const zone=i=>[route.from+' City',route.market+' Market','National highway',route.hill,'Gravel trail',route.end][i];
const sandy=()=>[0,2,5].includes(route.i),snow=()=>[0,3,6,7].includes(route.i),coast=()=>[0,1,7].includes(route.i);
const roads=[
 [1,1,0,1,1],[.77,.62,1.63,.87,.57],[1.18,.67,2.1,.86,.63],[1.32,1.02,3.7,1.14,1.21],
 [.97,.96,2.5,1.07,.88],[.67,.61,4.2,.82,.58],[.88,.84,5.2,1.16,.99],[1.23,.92,1.1,1.22,1.07]];
function road(d){
 let [town,amp,phase,rate]=roads[route.i],u=clamp((d/route.len-.2)*3),f=d*rate;
 u=u*u*(3-2*u);
 return 6*sin(d*.021*town+phase)+4*sin(d*.034-.8*phase)+u*amp*(18*sin(f*.024+route.i)+6*sin(f*.046)+21*sin(f*.011))
}
function slope(d){return Math.atan((road(d+1)-road(d-1))/2)}
function height(d){let t=d/route.len,f=roads[route.i];return 1.6*sin(.021*d+f[2])+.7*sin(.04*d)+clamp((t-.34)*4)*5.7*f[4]*(sin(.027*d+f[2])+.7*sin(.012*d))}
function pitch(d){return Math.atan((height(d+1)-height(d-1))/2)}
function width(d){let p=d/route.len;return 5.6-1.4*clamp((p-.11)*50)+2.3*clamp((p-.248)*50)-2.1*clamp((p-.501)*50)-.85*clamp((p-.70)*50)+1.15*clamp((p-.87)*50)}
function rand(i){let s=sin(i*12.9898+route.i*91.04+1.243)*43758.5453;return s-Math.floor(s)}
