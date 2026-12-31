const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
process.chdir(__dirname);
const sdk=process.env.ANDROID_HOME||path.join(process.env.LOCALAPPDATA,'Android/Sdk');
const tools=path.join(sdk,'build-tools/36.0.0');
const platform=path.join(sdk,'platforms/android-37.0/android.jar');
const bin=path.join(process.env.JAVA_HOME||'C:/Android Studio/jbr','bin');
const apk=path.resolve('../../outputs/RAAH-Android.apk');
const run=(name,...args)=>cp.execFileSync(name,args,{stdio:'inherit',windowsHide:true});
const java=(...args)=>run(path.join(bin,'java.exe'),...args);
const aapt=(...args)=>run(path.join(tools,'aapt2.exe'),...args);
const sign=(...args)=>java('-jar',path.join(tools,'lib/apksigner.jar'),...args);
require('./mobile.cjs');
for(let d of ['out','out/javac','out/dex','.private'])fs.mkdirSync(d,{recursive:true});
java('-Djava.awt.headless=true','Icon.java');
aapt('compile','--dir','android/res','-o','out/res.zip');
aapt('link','-o','out/base.apk','-I',platform,'--manifest','android/AndroidManifest.xml','-A','ios/RAAH/Game','out/res.zip');
run(path.join(bin,'javac.exe'),'-encoding','UTF-8','--release','8','-Xlint:-options','-classpath',platform,'-d','out/javac','android/RideActivity.java');
run(path.join(bin,'jar.exe'),'cf','out/classes.jar','-C','out/javac','.');
java('-cp',path.join(tools,'lib/d8.jar'),'com.android.tools.r8.D8','--release','--min-api','26','--lib',platform,'--output','out/dex','out/classes.jar');
run(path.join(bin,'jar.exe'),'uf','out/base.apk','-C','out/dex','classes.dex');
run(path.join(tools,'zipalign.exe'),'-f','4','out/base.apk','out/unsigned.apk');
const ks='.private/raah.p12',pwd='.private/key-password';
if(!fs.existsSync(ks)){
 if(!fs.existsSync(pwd))fs.writeFileSync(pwd,crypto.randomBytes(32).toString('hex'),{flag:'wx'});
 run(path.join(bin,'keytool.exe'),'-genkeypair','-keystore',ks,'-alias','raah','-storetype','PKCS12','-storepass:file',pwd,'-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=RAAH Delhi Grand Tour, O=RAAH, C=IN')
}
sign('sign','--ks',ks,'--ks-pass','file:'+pwd,'--ks-key-alias','raah','--v4-signing-enabled','false','--out',apk,'out/unsigned.apk');
sign('verify','--verbose','--print-certs',apk);
run(path.join(tools,'zipalign.exe'),'-c','4',apk);
console.log(fs.statSync(apk).size,'bytes',crypto.createHash('sha256').update(fs.readFileSync(apk)).digest('hex'));
