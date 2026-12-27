import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const hud=read('src/game_hud.js'),base=read('base_pre.js');
function preview(){
 const tables={mob:{rolls:[{cat:'potion',ch:15,min:1,max:3}]},elite:{rolls:[{cat:'mat',id:'hide',ch:12}]},seal:{rolls:[{cat:'book',ch:32}]},boss:{rolls:[{cat:'chest',ch:100}]}};
 const state={P:{cls:'war',spec:'war_yikim'},loot:()=>({tables,pity:{on:false}}),cfgOf:e=>e,ZMAT:{},kdHp:{name:'Can',art:()=>''},kdMatIcon:id=>id,bookId:i=>'book'+i,SPECS:{war_yikim:{act:[1,2]}},KD_GRAND_DROP:.3,KD_GRAND_STONE:'grandstone',kdOzDusen:(e,r)=>r()===0?[]:assert.fail(),MATDEF:Object.fromEntries(['hide','pot_mp_l','pot_mp_s','book0','book1','grandstone','chest_alkarisi','change'].map(n=>[n,{n}])),esc:x=>x,Math:{...Math,random:()=>assert.fail('random roll')}};
 const render=new Function(...Object.keys(state),base.slice(base.indexOf('function srcOf('),base.indexOf('function dropLoot('))+hud.slice(hud.indexOf('function kdLootGroups('),hud.indexOf('const kdTargetLoot='))+';return kdLootMarkup')(...Object.values(state));
 return {render,tables,state};
}
test('Target preview follows live admin values without rolling loot',()=>{
 const {render,tables}=preview(),e={kind:'mob',lvl:20};
 assert.match(render(e),/pot_mp_l/);
 const r=tables.mob.rolls[0];r.ch=47.5;r.max=4;r.n=2;
 assert.match(render(e),/2 deneme · %47,5 ×1–4/);
 r.ch=0;assert.doesNotMatch(render(e),/pot_mp_l/);
 assert.match(render({...e,elite:true}),/hide/);
 assert.match(base,/tb\('elite','Elit yaratıklar'\)/);
});
test('Seal books follow specialization and boss chests follow source',()=>{
 const {render,state}=preview(),stone={kind:'stone',lvl:5};
 assert.match(render(stone),/grandstone/);assert.match(render(stone),/book1/);
 state.P.spec=null;assert.match(render(stone),/change/);
 assert.match(render({kind:'boss',type:'alkarisi'}),/chest_alkarisi/);
});
