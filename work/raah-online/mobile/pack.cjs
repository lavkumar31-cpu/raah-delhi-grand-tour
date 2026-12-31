const fs=require('node:fs'),hash=require('node:crypto');
module.exports=function(page,out){
 for(let name of ['manifest.webmanifest','get.html','icon-180.png','icon-192.png','icon-512.png','RAAH-Android.apk']){
   if(name.endsWith('.apk')&&!fs.existsSync('mobile/'+name))continue;
   if(name==='get.html' && !fs.existsSync('mobile/RAAH-Android.apk')){
     const download=fs.readFileSync('mobile/get.html','utf8').replace('href="/RAAH-Android.apk"','href="https://raah-delhi-grand-tour.prem-pandit-7550.chatgpt.site/RAAH-Android.apk"').replace('Download Android APK','Download official Android APK');
     fs.writeFileSync(out+name,download);continue
   }
   fs.copyFileSync('mobile/'+name,out+name)
 }
 page=page.replace('</head>',`<meta name="theme-color" content="#0c1e29">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="icon" href="/icon-192.png">
<meta name="apple-mobile-web-app-title" content="RAAH"><meta name="apple-mobile-web-app-capable" content="yes">
<style> @media(display-mode:standalone),(display-mode:fullscreen){
#touch{left:max(2%,env(safe-area-inset-left));right:max(2%,env(safe-area-inset-right));bottom:max(4%,env(safe-area-inset-bottom))}
.head{top:max(2.7vh,env(safe-area-inset-top));left:max(4%,env(safe-area-inset-left));right:max(4%,env(safe-area-inset-right))}
#homeActions{bottom:max(4vh,env(safe-area-inset-bottom))}}</style></head>`);
 page=page.replace('</body>',`<script>
 if('serviceWorker' in navigator && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone || /iPhone|iPad|iPod/.test(navigator.userAgent))){
   const showOffline=msg=>{if(typeof notify==='function'&&mode==='home')notify(msg)};
   navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(async reg=>{
     const initial=!navigator.serviceWorker.controller;
     if(initial)showOffline('Saving offline game…');
     const first=reg.installing;
     if(first)first.addEventListener('statechange',()=>{if(first.state==='redundant'&&initial)showOffline('Offline setup failed. Reopen online.')});
     await navigator.serviceWorker.ready;
     if(initial)showOffline('Offline solo ready')
   }).catch(()=>showOffline('Offline setup unavailable'));
 }
 </script></body>`);
 const files=['/','/icon-180.png','/icon-192.png','/icon-512.png','/manifest.webmanifest',...Array.from(page.matchAll(/src="(\/[\w-]+\.js)"/g),m=>m[1])];
 if(files.length<11)throw Error('Missing assets');
 const version=hash.createHash('sha256').update(page).digest('hex').slice(0,14);
 fs.writeFileSync(out+'sw.js',fs.readFileSync('mobile/sw.js','utf8').replace('__FILES__',JSON.stringify(files)).replace('__VERSION__',version));
 return page
};

