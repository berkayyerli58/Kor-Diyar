require('./denge-ortak.cjs');const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const O=KD_ORTAK,D=O.kdDn(),oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),b=oku('src/game_baslangic.js');
test('sıradan yaratık vuruşu +3 takımlı oyuncunun canından hedef yüzdeyi götürür; iyi zırh azaltır',()=>{
 for(const [l,hp,def,p] of O.KD_VURUS_REF){const v=O.kdVurusHamOf(D,l),y=100*O.kdDengeAlinan(D,v,def)/hp;assert.ok(Math.abs(y-p)<.15,l+' '+y);assert.ok(O.kdDengeAlinan(D,v,def*1.2)<O.kdDengeAlinan(D,v,def))}
 assert.ok(D.mobVurus.enCok<=1.3);
});
test('ganimet azaldı: ekipman yüz avda ikiyi geçmez',()=>{assert.ok(D.ganimet.filter(r=>r.k==='esya').reduce((n,r)=>n+r.ch,0)<=2)});
// Beceri açılışı
function kur(P){
 const SPECS={war_yikim:{cls:'war',act:[1,2,3,4,5]},war_zihin:{cls:'war',act:[1,2,3,4,5]}};
 const c={P,SPECS,KD_KEYS:['1','2','3','4','5','6','7','8','Q'],SPEC_LV:5,kdQuickSlots:()=>P.quickSlots,kdAyTus:()=>null,kdAyDalSec:()=>false,kdMagDalSec:()=>false,kdNinDalSec:()=>false,
  kdWarDalSec:k=>{if(P.ayni===k)return false;P.ayni=k;P.specInit=1;P.ss=P.ss||{};for(const d of ['war_yikim','war_zihin'])P.ss[d]??={a:[1,1,1,1,1]};P.quickSlots=null;return true},kdDalOf:()=>'war_yikim',kdLesson:()=>true,calc(){},renderHot(){},refreshWins(){},save(){},log(){},window:{}};
 return Function(...Object.keys(c),b.slice(0,b.indexOf('window.__bec='))+';return {dal:k=>kdWarDalSec(k),tus:()=>kdQuickSlots()}')(...Object.values(c));
}
test('yeni karakter: beceriler kapalı, 5 puan bir kez, iksir 1. yuvada, beceri çubuğa kendiliğinden gelmez',()=>{
 const P={cls:'war',lvl:5,sp:4},a=kur(P);assert.deepEqual(a.tus()[0],{kind:'pot',id:'hp'});assert.ok(a.tus().slice(1).every(q=>q===null));
 assert.ok(a.dal('war_yikim'));assert.deepEqual(P.ss,{war_yikim:{a:[0,0,0,0,0]}});assert.equal(P.sp,9);assert.ok(!a.tus().some(q=>q?.kind==='skill'));
 P.ss.war_yikim.a[2]=3;assert.ok(!a.dal('war_yikim'));assert.equal(P.sp,9);assert.ok(a.dal('war_zihin'));assert.deepEqual(P.ss.war_zihin.a,[0,0,0,0,0]);assert.equal(P.sp,14);assert.ok(a.dal('war_yikim'));assert.equal(P.sp,14);assert.deepEqual(P.ss.war_yikim.a,[0,0,3,0,0]);
});
test('eski karakterin açılmış becerileri ve çubuğu değişmez',()=>{
 const q=[{kind:'skill',id:0},{kind:'skill',id:3},null,null,null,null,null,null,{kind:'pot',id:'hp'}],P={cls:'war',lvl:30,sp:2,specInit:1,ayni:'war_yikim',ss:{war_yikim:{a:[9,4,2,1,1]}},quickSlots:q},a=kur(P);
 assert.equal(a.tus(),q);a.dal('war_zihin');assert.deepEqual(P.ss.war_yikim.a,[9,4,2,1,1]);assert.equal(P.sp,2);assert.deepEqual(P.ss.war_zihin.a,[1,1,1,1,1]);
});
test('at görevi düğmesi eski pazar dinleyicisiyle çakışmaz; ufuk mesafesi başlangıç köprülerini kapsar',()=>{
 assert.doesNotMatch(oku('src/game_at.js'),/data-at="/);const R=Function('return '+/KD_UFUK_R=(\{[^}]+\})/.exec(oku('src/game_ufuk.js'))[1])();assert.ok(Object.values(R).every(r=>r>=190));
});
