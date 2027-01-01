const test=require('node:test'),assert=require('node:assert/strict');
const {makeRoom,KD_LON,kdLonTemiz,kdLonBirles,kdLonXp,kdLonAkce}=require('../../oyun/sohbet.js');
const GUN=86400000*20000;
function oda(t0=GUN){let t=t0;const {handle}=makeRoom(()=>t),kisi=(ad,lvl=50,uid=ad.toLowerCase()+'-0123456789abcdef')=>{const o={uid,kayit:null,ben:{kat:0,yat:0,gk:[0,0,0,0,0]}};let j=handle({op:'join',name:ad,pose:{x:0,z:0,face:0,cls:'war',lvl}});
  Object.assign(o,{id:j.id,git(op='poll',ek={}){t+=2600;let kop;for(let i=0;i<3;i++){const r=handle({...(i?{}:ek),op:i?'poll':op,token:j.token,pose:{x:0,z:0,face:0,cls:'war',lvl,...ek.pose},lon:{uid,id:o.kayit?.id,r:o.kayit?.r,ben:o.ben,kop}});if(!i)o.son=r;const l=r.lonca;o.l=l;kop=undefined;if(l?.G)o.kayit=l.G;if(l?.atildi)o.kayit=null;if(l?.iste)kop=o.kayit;else break}return o.son},kapat(){handle({op:'leave',token:j.token})}});return o};
 return {kisi,ileri:ms=>t+=ms,saat:()=>t}}
const MUH={x:-82,z:37};
const kur=(o,ad='Kurtlar')=>{const a=o.kisi('Ay'),b=o.kisi('Bora');assert.equal(a.git('guild',{name:ad,amb:[1,2,3],pose:MUH}).error,null);b.git();assert.equal(a.git('invite',{kind:'guild',to:b.id}).error,null);assert.equal(b.git('answer',{kind:'guild',to:a.id,accept:true}).error,null);a.git();b.git();return {a,b}};
test('lonca 45. seviyede kurulur, davetle üye alınır, kayıt iki üyede de aynıdır',()=>{const o=oda(),c=o.kisi('Can',44);assert.match(c.git('guild',{name:'X',pose:MUH}).error,/45/);const {a,b}=kur(o);assert.equal(a.kayit.id,b.kayit.id);assert.deepEqual(Object.values(b.kayit.u).map(u=>u.rt[0]).sort(),[0,3]);assert.match(b.git('invite',{kind:'guild',to:c.id}).error,/subay/)});
test('oda kapanınca lonca üyelerin kaydından geri gelir, sayaçlar kaybolmaz ve çoğalmaz',()=>{const o=oda(),{a,b}=kur(o);a.ben.kat=500;a.ben.yat=90000;a.git();b.ben.kat=40;b.git();o.ileri(9000);a.git();b.git();assert.equal(kdLonAkce(a.kayit),90000);
 const y=oda(o.saat()),a2=y.kisi('Ay'),b2=y.kisi('Bora');a2.kayit=a.kayit;a2.ben=a.ben;b2.kayit=b.kayit;b2.ben=b.ben;a2.git();b2.git();a2.git();assert.equal(a2.kayit.ad,'Kurtlar');assert.equal(kdLonAkce(a2.kayit),90000);assert.equal(kdLonXp(a2.kayit),540);assert.equal(Object.keys(a2.kayit.u).length,2)});
test('depo: yetki, günlük sınır, eşya bir kez alınır',()=>{const o=oda(),{a,b}=kur(o);a.ben.yat=300000;a.git();assert.equal(a.git('lon',{a:'esy',id:'esya-0001',d:'{"m":"upstone","n":3}',ad:'Taş'}).error,null);b.git();assert.match(b.git('lon',{a:'al',id:'esya-0001'}).error,/rütben/);assert.match(b.git('lon',{a:'cek',v:10}).error,/sınır/);
 const h=b.l.ben;assert.equal(a.git('lon',{a:'rut',h,v:2}).error,null);assert.equal(b.git('lon',{a:'cek',v:60000}).error,null);assert.match(b.git('lon',{a:'cek',v:60000}).error,/sınır/);assert.equal(b.git('lon',{a:'al',id:'esya-0001'}).error,null);assert.match(a.git('lon',{a:'al',id:'esya-0001'}).error,/artık/);assert.equal(b.kayit.e['esya-0001'].al[0],h);assert.equal(kdLonAkce(b.kayit),240000);o.ileri(86400000);const c=b.git('lon',{a:'cek',v:60000});assert.ok(c.error===null||c.expired)});
test('rütbe: üye yönetemez, lider devredilir, çıkarılan geri giremez',()=>{const o=oda(),{a,b}=kur(o),h=b.l.ben,ha=a.l.ben;for(const m of [{a:'duy',v:'x'},{a:'at',h:ha},{a:'rut',h:ha,v:3},{a:'amb',v:[1,1,1]}])assert.match(b.git('lon',m).error,/rütben/);a.git('lon',{a:'rut',h,v:0});b.git();assert.equal(b.kayit.u[h].rt[0],0);assert.equal(b.kayit.u[ha].rt[0],1);b.git('lon',{a:'at',h:ha});const eski=a.kayit;a.git();assert.equal(a.kayit,null);a.kayit=eski;a.git();assert.equal(a.kayit,null)});
test('lider ayrılınca liderlik geçer',()=>{const o=oda(),{a,b}=kur(o);a.git('quit',{kind:'guild'});assert.equal(a.kayit,null);b.git();assert.equal(b.kayit.u[b.l.ben].rt[0],0)});
test('birleştirme sırası sonucu değiştirmez; alınmış eşya geri gelmez',()=>{const o=oda(),{a}=kur(o);a.git('lon',{a:'esy',id:'esya-0002',d:'{}',ad:'Kılıç'});const X=JSON.parse(JSON.stringify(a.kayit)),Y=JSON.parse(JSON.stringify(a.kayit)),h=a.l.ben;X.u[h].kat=9;Y.u[h].yat=5;Y.e['esya-0002'].al=[h,'Ay',5];const s=G=>JSON.stringify([G.u,G.e['esya-0002'].al]);assert.equal(s(kdLonBirles(X,Y)),s(kdLonBirles(Y,X)));assert.equal(kdLonBirles(X,Y).e['esya-0002'].al[1],'Ay')});
test('lonca ve grup sohbeti yalnız üyelere gider',()=>{const o=oda(),{a,b}=kur(o),c=o.kisi('Cem');a.git('send',{to:'!lonca',body:'selam'});assert.ok(b.git().messages.some(m=>m.body==='selam'&&m.to==='!lonca'));assert.ok(!c.git().messages.some(m=>m.body==='selam'));assert.match(c.git('send',{to:'!grup',body:'x'}).error,/grupta/)});
test('bozuk kayıt kabul edilmez',()=>{assert.equal(kdLonTemiz({id:'x'}),null);assert.equal(kdLonTemiz({id:'aaaa-bbbb',ad:'A',u:{}}),null);const G=kdLonTemiz({id:'aaaa-bbbb',ad:'A',u:{abcd:{ad:'B',kat:-5,yat:NaN,rt:[9,1]}}});assert.equal(G.u.abcd.kat,0);assert.equal(G.u.abcd.rt[0],3)});
function meydan(){
 const o=oda(),{a,b}=kur(o),c=o.kisi('Cem');
 c.git('guild',{name:'Ayılar',pose:MUH});
 const teklif={a:'sav',v:'Ayılar',n:1};
 function basla(){
  c.git();assert.equal(a.git('lon',teklif).error,null);c.git();
  const {key,gelen}=c.l.sav;assert.equal(gelen,1);
  assert.match(c.git('lon',{a:'savY',v:1,key}).savHaber.body,/Kurtlar ile Ayılar/);
  assert.equal(a.git('lon',{a:'savGir',key}).error,null);
  return {key,pose:{x:0,z:-1800,ins:key}}
 }
 return {a,b,c,o,teklif,basla}
}
test('Üye davet edemez, yardımcı sadece üye alır, subay devredilen yetkiyi kullanır',()=>{
 const {a,b,c,o,teklif}=meydan(),d=o.kisi('Deniz');d.git();
 assert.ok(b.git('invite',{kind:'guild',to:d.id}).error);
 const rut=v=>assert.equal(a.git('lon',{a:'rut',h:b.l.ben,v}).error,null);
 rut(1);assert.equal(b.git('invite',{kind:'guild',to:d.id}).error,null);
 assert.ok(b.git('lon',teklif).error);assert.ok(b.git('lon',{a:'duy',v:'x'}).error);
 rut(2);a.git('lon',{a:'savYet',v:[0,1,1]});c.git();assert.ok(b.git('lon',teklif).error);
 assert.ok(b.git('lon',{a:'savYet',v:[1,1,1]}).error);
 a.git('lon',{a:'savYet',v:[1,0,0]});c.git();assert.equal(b.git('lon',teklif).error,null);
 c.git();assert.equal(c.l.sav.limit,1);assert.equal(c.git('lon',{a:'savY',key:c.l.sav.key,v:0}).error,null);
 a.git();assert.equal(a.l.sav,null)
});
test('Kül Geçidi 1v1, kadro, alan, ölüm tekrarı, ilk 100 ve kapanış',()=>{
 const {a,b,c,basla,teklif}=meydan();
 for(const n of [0,26,2.5])assert.ok(a.git('lon',{...teklif,n}).error);
 const {key,pose}=basla();
 assert.ok(b.git('lon',{a:'savGir',key}).error);
 assert.equal(c.git('lon',{a:'savGir',key}).error,null);
 const git=()=>a.git('poll',{pose}),dus=no=>c.git('lon',{a:'dus',pose:{...pose,hp:0},no,key,to:a.id});
 git();dus(1);git();assert.equal(a.l.sav.benim,0);
 for(let i=1;i<=100;i++){
  c.git('poll',{pose});git();dus(i);git();
  if(i<100){assert.equal(a.l.sav.benim,i);if(i===1){c.git('poll',{pose});git();dus(i);git();assert.equal(a.l.sav.benim,1)}}
 }
 assert.equal(a.l.sav,null);assert.match(a.son.savHaber.body,/Kurtlar 100 – 0 Ayılar/)
});
test('Rakip gelmezse üye bitiremez, lider kapatır ve oda duyar',()=>{
 const {a,b,c,basla}=meydan(),{key,pose}=basla();
 assert.ok(a.git('lon',{a:'savBit',key,pose}).error);
 for(let i=0;i<10;i++){b.git();c.git();a.git('poll',{pose})}
 assert.equal(a.l.sav.gelmedi,true);assert.ok(b.git('lon',{a:'savBit',key}).error);
 assert.equal(a.git('lon',{a:'savBit',key,pose}).error,null);assert.match(c.git().savHaber.body,/Ayılar savaştan kaçtı/)
});
test('25v25 davetinde yardımcı yanıtlayamaz, subayın yanıt yetkisi anında değişir',()=>{
 const {a,b,c}=meydan(),rut=v=>a.git('lon',{a:'rut',h:b.l.ben,v});
 rut(1);assert.equal(c.git('lon',{a:'sav',n:25,v:'Kurtlar'}).error,null);
 b.git();const yanit={a:'savY',key:b.l.sav.key,v:1};
 assert.ok(b.git('lon',yanit).error);rut(2);
 a.git('lon',{a:'savYet',v:[1,0,0]});assert.ok(b.git('lon',yanit).error);
 a.git('lon',{a:'savYet',v:[0,1,0]});assert.equal(b.git('lon',yanit).error,null);
 assert.equal(b.l.sav.limit,25);assert.equal(b.l.sav.taraf,'B')
});
test('Davet eden kişi üyeye indirilirse bekleyen üye alımı iptal edilir',()=>{
 const {a,b,o}=meydan(),d=o.kisi('Deniz');d.git();
 a.git('lon',{a:'rut',h:b.l.ben,v:1});assert.equal(b.git('invite',{kind:'guild',to:d.id}).error,null);
 a.git('lon',{a:'rut',h:b.l.ben,v:3});assert.ok(d.git('answer',{kind:'guild',to:b.id,accept:true}).error)
});
