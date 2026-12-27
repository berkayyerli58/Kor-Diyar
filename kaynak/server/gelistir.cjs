// Development only. Never use this database for the public server.
const {homedir}=require('node:os'),path=require('node:path'),fs=require('node:fs');
const {randomBytes}=require('node:crypto');
const names=process.argv.slice(2).map(n=>n.normalize('NFC'));
if(names.length<1||names.length>8||names.some(n=>!/^[\p{L}\p{N}_-]{1,16}$/u.test(n)))throw Error('Bir ile sekiz karakter adı gerekli.');
const dir=path.join(homedir(),'.kor-diyar-test');
fs.mkdirSync(dir,{recursive:true,mode:0o700});
const file=path.join(dir,'gelistirme.sqlite'),room=randomBytes(24).toString('hex');
const db=require('./han.cjs').openHan(file);
console.log('Yalnız yerel geliştirme • Kişisel davetleri paylaşma.');
for(const [i,name] of [...new Set(names)].entries()){
 const f=path.join(dir,Buffer.from(name).toString('hex')+'.key');
 let key;
 if(fs.existsSync(f)){key=fs.readFileSync(f,'utf8').trim();if(!db.login(name,key))throw Error('Anahtar ve veritabanı eşleşmiyor.')}
 else{key=db.issue(name,1000,i%4);fs.writeFileSync(f,key,{flag:'wx',mode:0o600})}
 console.log(name+' → http://127.0.0.1:8766/#'+room+'|'+key)
}
db.close();
const child=require('node:child_process').spawn(process.execPath,[path.resolve(__dirname,'../../oyun/sohbet.js')],{
 env:{...process.env,KD_TEST_BAZAAR:"1",KD_LEDGER:file,KD_CHAT_KEY:room,PORT:'8766',HOST:'127.0.0.1'},stdio:['ignore','ignore','inherit']});
child.on('exit',code=>{process.exitCode=code||0});
