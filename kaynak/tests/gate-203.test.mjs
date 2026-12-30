import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const src=read('../src/game_cls.js'),shell=read('../shell.html');
const views=src.slice(src.indexOf('function kdPassword('),src.indexOf('async function accSubmit'));
test('one animated torch courtyard replaces the regional background switch',()=>{
 const sahne=read('../src/game_sahne.js'),css=read('../../oyun/ui.css'),build=read('../build2.py');
 for(const t of [src,shell])assert.doesNotMatch(t,/kdViews|kdview|kdAir|kdSetView/);
 assert.ok(build.includes("'src/game_sahne.js'"));
 for(const u of ['assets/ui/anqa-gate.webp','assets/ui/login-cinematic.webp']){assert.ok(shell.includes(u)&&sahne.includes(u));assert.equal(readFileSync(new URL('../../oyun/'+u,import.meta.url)).subarray(8,12).toString(),'WEBP')}
 // durağan resim, sahne hazır olana kadar görünür kalır
 assert.ok(css.includes('body:not(.kd-sahne):is([data-kmenu=login]'));assert.match(sahne,/classList\.toggle\('kd-sahne',!!im\)/);
 const f=Function(sahne.slice(sahne.indexOf('function kdMsTitre'),sahne.indexOf('function kdMsTick'))+';return kdMsTitre')();
 const v=Array.from({length:600},(_,i)=>f(i/60,1));assert.ok(Math.min(...v)>.55&&Math.max(...v)<1.25);assert.ok(Math.max(...v)-Math.min(...v)>.12);
 for(let i=1;i<v.length;i++)assert.ok(Math.abs(v[i]-v[i-1])<.08);
});
test('login and registration retain account controls and reject mismatches and double submit',async()=>{
 for(const mode of ['login','register']){
  const menu={},msg={},button={},form={getAttribute(){return this.busy},setAttribute(k,v){this.busy=v},removeAttribute(){delete this.busy},querySelectorAll(){return [button]},querySelector(k){return fields[k]}};
  const fields={'#aMsg':msg,'#accF':form,'#aU':{value:'test'},'#aP':{value:'abcd'},'#aP2':{value:'other',focus(){}}};
  let calls=0;
  Function('menuMode','MENU','$','accSubmit','const GAME_BUILD="test",accDB=()=>({last:"user"}),esc=x=>x;'+views+';renderMenu()')(mode,menu,k=>fields[k],async()=>{calls++});
  assert.match(menu.innerHTML,/class="note local-note"/);
  assert.equal(menu.innerHTML.includes('id="aP2"'),mode==='register');assert.ok(!menu.innerHTML.includes('id="aR"'));assert.match(menu.innerHTML,/id="aU"[^>]*value=""/);
  const e={preventDefault(){}};
  if(mode==='register'){await form.onsubmit(e);assert.equal(calls,0);assert.ok(msg.textContent);fields['#aP2'].value='abcd'}
  await Promise.all([form.onsubmit(e),form.onsubmit(e)]);
  assert.equal(calls,1);assert.equal(button.disabled,false);
 }
});
