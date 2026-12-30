// Merkezî denge: sayılar denge_veri.js'ten okunur; burada yalnız verilen hedefler denetlenir.
const O=require('./denge-ortak.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),D=O.kdDn(),LV=O.KD_KADEME,gear=oku('src/game_gear.js'),pre=oku('base_pre.js');
const base=t=>eval(gear.match(new RegExp(t+':\\{n[^\\n]*?base:(\\[[^\\]]+\\])'))[1]),B=Object.fromEntries(['kask','kalkan','kolye','bilezik','ayak'].map(t=>[t,base(t)]));
const SINIF={war:[1.1,.53,5],warcift:[1.1,.62,5],hancer:[1.02,.44,9],yay:[1.02,.75,9],mag:[1.25,.59,5],spi:[.95,.54,5]};// saldırı katı, aralık, kritik
const vurus=(l,t,p,c)=>O.kdDengeVerilen(D,(9+3.2*(l-1)+O.kdDengeGuc(D,'silah',t,p))*SINIF[c][0]*D.vurus.duz*D.sinif[c],O.kdDengeDef(D,l));
const mobAtk=l=>16+7*l+.2*l*l;
test('silah, zırh ve can tabloları her kademede ve her artıda yükselir',()=>{
 for(const k of ['silah','zirh','zirhCan']){assert.equal(D[k].length,14);D[k].forEach((r,t)=>{assert.equal(r.length,10);for(let i=1;i<10;i++)assert.ok(r[i]>r[i-1],k+t+i);if(t)assert.ok(r[0]>D[k][t-1][0]&&r[9]>D[k][t-1][9],k+t)})}
 assert.deepEqual(D.silah[0],[9,11,13,16,19,23,28,34,41,50]);assert.deepEqual(D.zirh[0],[8,10,12,15,18,22,27,33,40,48]);assert.deepEqual(D.zirhCan[0],[30,40,50,65,80,100,130,160,200,250]);
 for(const [t,r] of [[1,[34,43,57,66,77,90]],[5,[152,185,235,267,305,350]],[13,[640,795,1020,1180,1370,1580]]])assert.deepEqual([0,3,6,7,8,9].map(p=>D.silah[t][p]),r);
 for(const [k,a] of Object.entries(B))for(let t=0;t<a.length;t++)assert.ok(O.kdDengeGuc(D,k,t,9,a[t])>a[t]*1.5);
 assert.ok(O.kdDengeGuc(D,'silah',0,10)>50,'eski +10 eşya güçsüzleşmez');
});
test('1. seviye savaşçının 1. seviye yaratığa vuruş sayısı hedefte',()=>{
 const n=p=>Math.ceil(O.kdDengeCan(D,1)/Math.round(vurus(1,0,p,'war')));for(const [p,a,b] of [[0,6,7],[3,5,5],[5,4,4],[6,3,4],[7,3,3],[8,2,3],[9,2,2]])assert.ok(n(p)>=a&&n(p)<=b,'+'+p+' '+n(p));
});
test('sınıfların saniyelik hasarı yakın; savunma kimseyi işlevsiz ya da ölümsüz yapmaz',()=>{
 for(let t=0;t<14;t++)for(const p of [0,6,9]){const l=LV[t],d=Object.keys(SINIF).map(c=>vurus(l,t,p,c)*(1+SINIF[c][2]/100)/SINIF[c][1]);assert.ok(Math.max(...d)/Math.min(...d)<1.15,'Sv.'+l+' +'+p+' '+d.map(x=>x|0))}
 for(let t=0;t<14;t++)for(const k of [.75,1,1.35]){const l=LV[t],al=p=>O.kdDengeAlinan(D,mobAtk(l),(4+2*(l-1)+D.zirh[t][p]+B.kask[Math.min(t,9)])*k)/mobAtk(l);for(let p=1;p<10;p++)assert.ok(al(p)<=al(p-1));assert.ok(al(9)>=.15&&al(0)<.95&&al(0)>.2,l+' '+al(0))}
});
test('binekte vuruş arası 0,42 sn, büyücüde 0,60 sn; hız etkileri değiştirmez',()=>{
 const c=oku('src/game_combat.js'),f=new Function('P','S','mount','WPN_ARCH','kdDn','kdWeaponWeight',c.slice(c.indexOf('const kdBinekSure='),c.indexOf('function kdAttackable('))+'return atkInterval()');
 for(const cls of ['war','nin','mag','spi'])for(const aspd of [-50,0,60,500])assert.equal(f({cls},{aspd},{},{war:{iv:.53},nin:{iv:.44},mag:{iv:.59},spi:{iv:.54}},O.kdDn,()=>1.03),cls==='mag'?.6:.42);
 assert.ok(f({cls:'war'},{aspd:0},null,{war:{iv:.53}},O.kdDn,()=>1)<.54);assert.ok(!/\.954:1\)/.test(c));assert.match(c,/iv0\*\(mount\?1:KM\.pay/);
});
test('demirci: +6 dahil malzeme yok; tarifler elde edilebilen malzemeden ve türe özel',()=>{
 const elde=new Set(['upstone','saf_kor','buzul_cekirdek']);for(const L of Object.values(O.KD_BOLGE_MALZ))for(const [k] of L)elde.add(k);for(const [k] of O.kdMalzVars('zn_x'))elde.add(k);
 const yel=new Set(['upstone',...Object.values(O.KD_MALZ_YELKOR).flat().map(x=>x[0])]);
 for(const tur of O.KD_TARIF_TUR)for(let t=0;t<14;t++){for(let p=0;p<6;p++)assert.deepEqual(O.kdDengeTarif(D,tur,t,p),{});for(let p=6;p<9;p++){const r=O.kdDengeTarif(D,tur,t,p),k=Object.keys(r);assert.ok(k.length>=2);for(const x of k){assert.ok(elde.has(x),x);assert.ok(Number.isInteger(r[x])&&r[x]>0);if(t<4)assert.ok(yel.has(x),'Yelkor dışı '+x)}}}
 assert.deepEqual(O.kdDengeTarif(D,'silah',0,6),{mz_tavsan:2,mz_tilki:1});assert.deepEqual(O.kdDengeTarif(D,'zirh',0,8),{mz_ayi:2,mz_geyik:1,upstone:1});
 assert.equal(new Set(O.KD_TARIF_TUR.map(t=>JSON.stringify(D.tarif[t][0]))).size,7);
 // düşüren yaratığı olmayan malzeme yok
 const mob=[...Object.keys(O.KD_MALZ_YELKOR),...Object.keys(O.KD_MALZ_GULCAN).map(k=>'sk_'+k),...Object.keys(O.KD_MALZ_AYAZ).map(k=>'ay_'+k),'zn_yavru'],dus=new Set(mob.flatMap(m=>O.kdMalzVars(m).map(x=>x[0])));for(const k of Object.keys(O.KD_MALZ))assert.ok(dus.has(k),k);
});
test('Efsun Ekleme ve Değiştirme hiçbir tabloda yok; tabloya yazılsa da düşmez',()=>{
 assert.ok(!/"(change|add)"/.test(JSON.stringify([D.ganimet,D.sandik,D.tarif])));
 const kotu=O.kdGanimetCek(D,[{k:'mat',id:'change',ch:100},{k:'mat',id:'add',ch:100}],{bonus:900,kat:9});assert.equal(kotu.length,0);
 const veren=/(mats:\{[^}]*\b(change|add):[1-9])|(id:'(change|add)',ch)/;for(const f of fs.readdirSync(path.join(__dirname,'../src')).filter(f=>f!=='main.js').map(f=>'src/'+f).concat('base_pre.js')){if(/game_(loot|sys|mid|end)\.js$/.test(f))continue;assert.ok(!veren.test(oku(f)),f)}
});
test('sandıklar: Yelkor ve Gülçan’dan Yüce Ruh Taşı çıkmaz, Ayaz’dan en çok bir tane; tek ekipman çekilişi',()=>{
 let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(const id of Object.keys(O.KD_SANDIK)){const T=D.sandik[O.kdSandikTablo(id)],[,bolge]=O.KD_SANDIK[id];let tas=0,kitap=0;const n=2500;for(let i=0;i<n;i++){const o=O.kdGanimetCek(D,T,{bolge,sabit:true,bonus:500,r}),q=o.filter(x=>x.id==='grandstone');tas+=q.length;assert.ok(q.length<2&&q.every(x=>x.q===1));const k=o.filter(x=>x.tur==='kitap');kitap+=k.length;assert.ok(k.length<2);assert.ok(o.filter(x=>x.tur==='esya').length<2)}
  if(bolge==='ayaz')assert.ok(tas>n*.03&&tas<n*.14,id+tas);else assert.equal(tas,0,id);const h=T.find(x=>x.k==='kitap').ch/100*n;assert.ok(Math.abs(kitap-h)<4.5*Math.sqrt(h)+3,id+' kitap '+kitap+' '+h)}
});
test('sıradan yaratık: oranlar tabloyla aynı, +4 ve üstü ile yasaklı ödüller düşmez',()=>{
 let s=11;const r=()=>(s=s*16807%2147483647)/2147483647,n=60000,o={};for(let i=0;i<n;i++)for(const x of O.kdGanimetCek(D,D.ganimet,{r})){const k=x.tur+(x.r??'');o[k]=(o[k]||0)+1;assert.ok(!(x.plus>3));assert.ok(['iksir','buyuk','esya'].includes(x.tur))}
 for(const [k,p] of [['iksir',7],['buyuk',1.5],['esya0',1.6],['esya1',.3],['esya2',.04]])assert.ok(Math.abs(o[k]/n*100-p)<.35,k+o[k]/n);
});
test('efsun değerleri eşya seviyesinin sınırında kalır; en yüksek değer nadirdir',()=>{
 let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(const k of Object.keys(D.efsun))for(let t=0;t<14;t++){const [a,b]=O.kdEfSinir(D,k,t);assert.ok(a<b);let top=0;for(let i=0;i<600;i++){const v=O.kdEfZar(D,k,t,null,r);assert.ok(Number.isInteger(v)&&v>=a&&v<=b);if(v===b)top++}assert.ok(top<40,k+t+' '+top)}
 assert.deepEqual(O.kdEfSinir(D,'atkv',0),[1,5]);assert.deepEqual(O.kdEfSinir(D,'hp',13),[400,2000]);assert.equal(O.kdEfGecerli(D,{k:'atkv',v:60},0),5,'eski yüksek değer silinmez, sınırlı uygulanır');
});
test('beceri toplamı hedef aralıkta; seviye farkı tecrübesi istenen kademelerde',()=>{
 for(const [l,a,b] of [[1,1.5,2],[10,2,2.5],[15,2.5,3],[16,2.5,3.5],[24,2.5,3.5],[25,3.5,4.5],[33,3.5,4.5],[34,4.5,6]]){const v=O.kdDengeBeceri(D,l);assert.ok(v>=a&&v<=b,l+' '+v)}
 for(const [f,v] of [[0,100],[1,105],[3,105],[4,115],[6,115],[7,120],[10,120],[-1,100],[-3,100],[-4,85],[-5,85],[-6,55],[-8,55],[-9,25],[-12,25],[-13,5],[-40,5]])assert.equal(O.kdDengeFark(D,f),v,'fark '+f);
});
test('elit zarı iki tarafta aynı, yaklaşık %2 ve patronlara uğramaz',()=>{
 const c=fs.readFileSync(path.join(__dirname,'../../oyun/sohbet.js'),'utf8'),oda=new Function(c.match(/const KD_ELIT=[\s\S]*?\nfunction kdElitMi[^\n]*\n/)[0]+'return kdElitMi')();let n=0;
 for(let i=0;i<20000;i++){const k='hunt_'+i%7+'_'+i%40+'_'+i%16,t=1.7e12+i*37e3,a=O.kdElitZar(D,k,t);assert.equal(a,oda(k,t));n+=a}assert.ok(n>280&&n<520,n);
 for(const k of ['chief0','skr_1','ayr_2','zrq','zr1_2','ay46bh_9','sk25f_1','kg_kor1_1_0'])assert.equal(O.kdElitOlur(k),false,k);for(const k of ['hunt_0_1_2','sk26b_4','ay46_12'])assert.ok(O.kdElitOlur(k),k);
});
test('ayar geçişi: eski ganimet, demirci ve yaratık kayıtları geri gelmez, oyuncu ayarları kalır',()=>{
 const f=new Function(pre.slice(pre.indexOf('function kdDengeGoc(c){'),pre.indexOf('let CFG=(()=>'))+'return kdDengeGoc')(),y=f({player:{walk:7},loot:{pickRange:5,tables:{mob:{rolls:[{cat:'mat',id:'change',ch:3}]}}},upgrade:{chance:[1]},monsters:{a:1},efsun:{max:5,pool:[1]},shop234:{x:1}});
 assert.deepEqual(y,{player:{walk:7},loot:{pickRange:5},efsun:{max:5},shop234:{x:1},dengeGoc:266});assert.equal(f(y),y);assert.match(pre,/kut_cfg_yedek_265/);
});
