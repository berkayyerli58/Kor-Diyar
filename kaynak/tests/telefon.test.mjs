import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const S=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),M=S('src/game_mobil.js');
const parca=(a,b)=>M.slice(M.indexOf(a),M.indexOf(b));
test('eşleşme kodu gidip gelir, bozuk kod kabul edilmez',()=>{const k=new Function(parca('const kdTelKod=','/* ---- karakter aktarımı')+';return kdTelKod')(),j='0123456789abcdef'.repeat(2),s=k.yaz('oda-anahtari-ornek+/=',j);
 assert.match(s,/^[\w-]+$/);assert.deepEqual(k.oku('#t='+s),{k:'oda-anahtari-ornek+/=',j});assert.deepEqual(k.oku('https://x/#t='+s),{k:'oda-anahtari-ornek+/=',j});assert.equal(k.oku('#t='+s.slice(3)),null);assert.equal(k.oku(''),null)});
test('gelen hesap yalnız geçerliyse yazılır, eski hal yedeklenir, eksik yuva silinmez',()=>{
 const D={},localStorage={getItem:k=>D[k]??null,setItem:(k,v)=>{D[k]=String(v)}};let db={users:{ali:{salt:'a',hash:'b'}}};
 const uy=new Function('localStorage','ls','charKey','accDB','accSave','CLASSES','MAXLV',parca('function kdTelPaket','const kdTelSatir')+';return kdTelUygula')(localStorage,k=>JSON.parse(D[k]||'null'),(u,s)=>`kut_char_${u}_${s}`,()=>db,d=>{db=d},{war:{}},100);
 D.kut_char_ali_0=JSON.stringify({cls:'war',lvl:5});D.kut_char_ali_1=JSON.stringify({cls:'war',lvl:9});const p=(c,h={salt:'x',hash:'y'})=>({u:'ali',hesap:h,c});
 assert.equal(uy(p({0:JSON.stringify({cls:'yok',lvl:3})})),false);assert.equal(uy(p({0:JSON.stringify({cls:'war',lvl:900})})),false);assert.equal(uy(p({})),false);assert.equal(uy(p({0:'{}'},{})),false);assert.equal(JSON.parse(D.kut_char_ali_0).lvl,5);
 assert.equal(uy(p({0:JSON.stringify({cls:'war',lvl:6})})),true);assert.equal(JSON.parse(D.kut_char_ali_0).lvl,6);assert.equal(JSON.parse(D.kut_char_ali_1).lvl,9);assert.match(D.kut_tel_yedek,/lvl/)});
test('oyundayken bilgisayar kaydının üstüne yazılmaz; yönetici anahtarı karekoda girmez',()=>{assert.match(M,/o\.t==='ver'\)\{if\(started\)return cev/);assert.doesNotMatch(M,/cfg\.admin|kdAuth\.key/);assert.match(S('src/game_rights.js'),/KD_TEL\)kdAuth\.managed=true/)});
