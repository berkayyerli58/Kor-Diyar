// Shared by the browser sandbox and the opt-in SQLite development room.
// All money is integer akçe. An actor has one outstanding command at a time.
const KD_PAZAR_VERGI=3;// satış gerçekleşince satıcının kazancından düşülen yüzde
function kdBazaar(db,actor,name,m,now){
 db.people??={};db.list??=[];db.seq??=0;
 if(!/^[a-z0-9-]{1,64}$/i.test(actor)||actor in Object.prototype)throw Error('Karakter doğrulanamadı.');
 const p=db.people[actor]??={cash:0,last:null};
 for(const l of db.list)if(l.end<=now)l.closed=true;
 const snapshot=()=>({now,last:p.last,cash:p.cash,list:db.list.filter(l=>!l.closed||l.owner===actor).map(({owner,...l})=>({...l,mine:owner===actor}))});
 if(m.op==='view')return snapshot();
 const fail=msg=>{throw Error(msg)};
 if(!/^[a-f0-9-]{32,36}$/i.test(m.key))fail('İşlem kodu geçersiz.');
 if(p.last===m.key)return {...snapshot(),result:p.result};
 if(m.prev!==p.last)fail('Başka bir oturum işlem yaptı. Pazarı yenile.');
 const int=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max;
 function change(){
  const own=db.list.filter(l=>l.owner===actor),stall=own.find(l=>!l.closed);
  if(m.op==='sell'){
   const {x,z,cargo,price,title,hours}=m;
   if(!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x+70,z-30)>15.15)fail('Yelkor meydanına git.');
   if(own.length>=12||db.list.length>=240)fail('Pazar dolu. Süresi dolanları geri al.');
   if(!stall&&db.list.some(l=>!l.closed&&Math.hypot(l.x-x,l.z-z)<2.5))fail('Diğer tezgâhtan biraz uzaklaş.');
   if(!stall&&!m.pack)fail('Pazar Paketi gerekiyor.');
   if(!int(price,1e9)||![6,12,24,48,72].includes(hours)||typeof title!=='string'||!/^[-\p{L}\p{N} .]{1,24}$/u.test(title))fail('Adı, süreyi ve fiyatı kontrol et.');
   if(!cargo||JSON.stringify(cargo).length>2000||!int(cargo.qty,99999))fail('Eşya kabul edilmedi.');
   if(cargo.it){
    const i=cargo.it;
    if(cargo.qty!==1||i.bound||i.locked||i.rod||!/^[a-z]{2,16}$/.test(i.type)||!int(i.tier+1,128)||!int((i.plus??0)+1,11))fail('Bu ekipman satılamaz.');
   }else if(typeof cargo.id!=='string'||!/^(cry:)?[a-zA-Z0-9_]{1,50}$/.test(cargo.id)||['pazar','constructor','__proto__','prototype'].includes(cargo.id))fail('Bu malzeme satılamaz.');
   const id=++db.seq;
   db.list.push({id,owner:actor,name,title:stall?.title||title,stall:stall?.stall||id,x:stall?.x??x,z:stall?.z??z,end:stall?.end??now+hours*3600000,cargo,price});
   return {pack:!stall};
  }
  if(m.op==='collect'){
   if(!p.cash)fail('Henüz kazanç yok.');
   const amount=p.cash;p.cash=0;return {amount};
  }
  const i=db.list.findIndex(l=>l.id===m.id),l=db.list[i];
  if(!l)fail('İlan artık yok.');
  if(m.op==='cancel'){
   if(l.owner!==actor)fail('Bu ilan sana ait değil.');
  }else if(m.op==='buy'){
   if(l.owner===actor||l.closed||m.price!==l.price)fail('İlanı ve fiyatı kontrol et.');
   db.people[l.owner].cash+=l.price-Math.floor(l.price*KD_PAZAR_VERGI/100);
  }else fail('Geçersiz istek.');
  db.list.splice(i,1);return {cargo:l.cargo};
 }
 try{p.result=change()}catch(e){p.result={error:e.message}}
 p.last=m.key;
 return {...snapshot(),result:p.result};
}
module.exports=kdBazaar;
