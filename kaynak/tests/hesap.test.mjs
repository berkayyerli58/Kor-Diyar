import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const M=readFileSync(new URL('../src/game_hesap.js',import.meta.url),'utf8'),parca=(a,b)=>M.slice(M.indexOf(a),M.indexOf(b));
test('gelen hesap yalnız geçerliyse yazılır, eski hal yedeklenir, eksik yuva silinmez',()=>{
 const D={},localStorage={getItem:k=>D[k]??null,setItem:(k,v)=>{D[k]=String(v)}};let db={users:{ali:{salt:'a',hash:'b'}}};
 const uy=new Function('localStorage','ls','charKey','accDB','accSave','CLASSES','MAXLV',parca('function kdHesPaket','const kdHesSatir')+';return kdHesUygula')(localStorage,k=>JSON.parse(D[k]||'null'),(u,s)=>`kut_char_${u}_${s}`,()=>db,d=>{db=d},{war:{}},100);
 D.kut_char_ali_0=JSON.stringify({cls:'war',lvl:5});D.kut_char_ali_1=JSON.stringify({cls:'war',lvl:9});const p=(c,h={salt:'x',hash:'y'})=>({u:'ali',hesap:h,c});
 assert.equal(uy(p({0:JSON.stringify({cls:'yok',lvl:3})})),false);assert.equal(uy(p({0:JSON.stringify({cls:'war',lvl:900})})),false);assert.equal(uy(p({})),false);assert.equal(uy(p({0:'{}'},{})),false);assert.equal(JSON.parse(D.kut_char_ali_0).lvl,5);
 assert.equal(uy(p({0:JSON.stringify({cls:'war',lvl:6})})),true);assert.equal(JSON.parse(D.kut_char_ali_0).lvl,6);assert.equal(JSON.parse(D.kut_char_ali_1).lvl,9);assert.match(D.kut_hesap_yedek,/lvl/)});
test('taşıma anahtarı oda, ad ve şifreden türetilir; yönetici anahtarı pakete girmez',()=>{assert.match(M,/'kd-hesap\|'\+u\+'\|'\+c\.key,600000/);assert.doesNotMatch(M,/kdAuth|cfg\.admin/)});
test('hesap yalnız açık olan kullanıcı için verilir',()=>assert.match(M,/if\(ACC\.user!==u\|\|!accDB\(\)\.users\[u\]\)return/));
test('ekranlarda hesap getirme, dosyaya kaydetme ve dosyadan yükleme yoktur',()=>assert.doesNotMatch(M,/data-hes|dataset\.hes|createObjectURL|type='file'|Dosyaya kaydet|dosyadan yükle|Hesabı getir|Hesabımı taşı/i));
