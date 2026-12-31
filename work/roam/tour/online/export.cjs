const fs=require('node:fs'), path=require('node:path');
const source=path.resolve(__dirname,'../../../../outputs/RideIndia/Ride-India.html');
const folder=path.resolve(__dirname,'../../../raah-online/game');
fs.mkdirSync(folder,{recursive:true});
let write=(f,s)=>fs.writeFileSync(path.join(folder,f),s);
let html=fs.readFileSync(source,'utf8'),index=0;
const files=['fallback','three','qr','game'];
html=html.replace(/<script>([\s\S]*?)<\/script>/g,(_,js)=>{
 const file=files[index++];
 if(file==='fallback')return _;
 let addons='';
 if(file==='game'){
   let chunks=[],bucket=[],size=0;
   const flush=()=>{if(!bucket.length)return;let name='parts-'+chunks.length;write(name+'.js',bucket.join('\n'));chunks.push(name);bucket=[];size=0};
   let n=0;
   js=js.replace(/(["'])([+/a-zA-Z0-9=]{12000,})\1/g,(all)=>{
      if(size+all.length>2700000)flush();
      size+=all.length;bucket.push('window.raahParts['+n+']='+all+';');return 'window.raahParts['+(n++)+']';
   });
   flush();
   addons='<script>window.raahParts=[];</script>'+chunks.map(f=>'<script src="/'+f+'.js"></script>').join('');
 }
 new Function(js);
 write(file+'.js',js);
 return addons+'<script src="/'+file+'.js"></script>';
});
if(index!==4)throw Error('Unexpected game build');
write('index.html',html);
console.log(fs.readdirSync(folder).map(f=>f+': '+fs.statSync(path.join(folder,f)).size).join(', '));
