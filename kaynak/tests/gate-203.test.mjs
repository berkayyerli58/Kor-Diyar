import * as THREE from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const src=read('../src/game_cls.js'),shell=read('../shell.html');
const views=src.slice(src.indexOf('const kdViews='),src.indexOf('async function accSubmit'));
test('regional preview controls change only menu and preview accents',()=>{
 const document={body:{dataset:{}}},light=new THREE.DirectionalLight(),inlay=new THREE.MeshBasicMaterial(),colors=[],buttons=[0,1,2].map(i=>({dataset:{view:String(i)},setAttribute(k,v){this[k]=v}}));
 const menu={querySelectorAll:()=>buttons};
 const api=Function('document','MENU','previewLights','previewPlinth','let previewDirty=false;'+views+';return {set:kdSetView,strip:kdViewStrip}')(document,menu,[0,0,light],{userData:{inlay}});
 for(const [i,k] of ['yelkor','sakura','ayaz'].entries()){
  api.set(i);assert.equal(document.body.dataset.kdview,k);
  assert.equal(buttons.filter(b=>b['aria-pressed']==='true').length,1);
  assert.equal(buttons[i]['aria-pressed'],'true');
  colors.push(inlay.color.getHex());assert.equal(light.color.getHex(),inlay.color.getHex());assert.ok(shell.includes('id="kd-'+k+'"'));
 }
 api.set(9);assert.equal(document.body.dataset.kdview,'ayaz');
 assert.equal(new Set(colors).size,3);
 assert.ok(shell.includes('assets/ui/anqa-gate.webp'));
 assert.ok(readFileSync(new URL('../../oyun/assets/ui/anqa-gate.webp',import.meta.url)).subarray(8,12).toString()==='WEBP');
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
