import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const S=p=>fs.readFileSync(new URL('../src/'+p,import.meta.url),'utf8'),cls=S('game_cls.js'),flow=S('game_flow.js'),har=S('game_bs_hareket.js');
// Uzun hareket hızlandırılırsa karakter, etki açılmadan serbest kalıyor ve beceri boşa gidiyordu.
test('Büyülü Silah Ustası hareketleri kendi hızında oynar; etki açılmadan yeni emir hareketi kesemez',()=>{
 const satir=cls.match(/an\.once=\(n,ts=1,fade=\.1\)=>\{.*\}/)[0],bak=(d,u)=>{let hiz;const once=(n,ts)=>{hiz=ts},an={},ch={acts:{x:{getClip:()=>({duration:d,userData:u})}}};new Function('an','ch','once',satir)(an,ch,once);an.once('x',1);return hiz};
 assert.equal(bak(1.55,{kdBsCast:true}),1);assert.ok(bak(1.55,{})>1.2);
 const pay=+flow.match(/after:(\.\d+)/)[1],B=new Function('return {'+[...har.matchAll(/^ (keskin|dehset|zirh|parmak|donus|cozme):\{d:([\d.]+),hit:([\d.]+)/gm)].map(m=>m[1]+':['+m[2]+','+m[3]+']').join()+'}')();
 for(const k of ['keskin','dehset','zirh']){const [d,h]=B[k];assert.ok(d*h+pay>d*h+.1,k)}assert.equal(Object.keys(B).length,6)});
