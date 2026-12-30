import './denge-ortak.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const hud=read('src/game_hud.js'),base=read('base_pre.js');
function preview(){
 const D=structuredClone(kdDn()),state={...KD_ORTAK,kdDn:()=>D,P:{cls:'war',q:{act:{}},lvl:10},QUEST_DEF:[{id:'ys3',ev:'collect',t:'hide'}],CFG:{monsters:{vadi_tilki:{name:'Kızıl Tilki',lvl:3}},stones:{}},cfgOf:e=>({lvl:3,name:'x',guard:'vadi_tilki',...e}),ZMAT:{vadi_ayi:'hide'},SKILLS:0,SPECS:{},KD_KITAP_DAL:[],kdElitMi:e=>!!e.kdElit,KD_AKCE_SIM:'',kdSprite:()=>'',kdMatIcon:id=>id,kdCryIcon:()=>'',kdHp:{art:()=>''},kdItemArt:()=>'',kdTierOf:()=>0,RAR:['Normal','Nadir','Epik'].map(n=>({n,c:'#fff'})),KD_GEM:{},KD_GEM_DROP:[],KD_HYD_TIP:new Map(),KD_OS_SANS:6,kdOzDusen:()=>[],MATDEF:Object.fromEntries([...Object.keys(KD_MALZ),'hide','upstone','protect','luck','grandstone',...Object.keys(KD_SANDIK).map(k=>'chest_'+k)].map(n=>[n,{n:KD_MALZ[n]?.[0]||KD_SANDIK[n.slice(6)]?.[0]||n,d:''}])),esc:x=>x,Math:Object.assign(Object.create(Math),{random:()=>assert.fail('zar atıldı')})};
 const g=read('src/game_ganimet.js'),src=base.slice(base.indexOf('const kdMalzOf='),base.indexOf('const kdKitaplar='))+g.slice(g.indexOf('const KD_SATIR_AD='),g.indexOf('function kdSandikIcHTML('))+hud.slice(hud.indexOf('function kdLootGroups('),hud.indexOf('const kdKaynakBolge='));
 const k=Object.keys(state).filter(n=>n!=='kdElitMi');return {render:new Function(...k,src.replace('const kdElitMi=e=>!!e?.kdElit;','const kdElitMi=e=>!!e?.kdElit;')+';return kdLootMarkup')(...k.map(n=>state[n])),D,state};
}
test('bilgi paneli gerçek tabloyu gösterir, yönetim değişikliği hemen yansır',()=>{
 const {render,D}=preview(),e={kind:'mob',type:'vadi_tilki'};
 assert.match(render(e),/Kızıl Tilki Kuyruğu<\/span><small>%3,6</);assert.match(render(e),/Küçük iksir<\/span><small>%7</);assert.match(render({...e,kdElit:true}),/Kızıl Tilki Kuyruğu<\/span><small>%7,2</);
 assert.doesNotMatch(render(e),/Efsun|kitab|grandstone/);
 D.malz.vadi_tilki=[['mz_ayi',47.5]];assert.match(render(e),/Ayı Pençesi<\/span><small>%47,5</);assert.doesNotMatch(render(e),/Kuyruğu/);D.ganimet[0].ch=0;assert.doesNotMatch(render(e),/Küçük iksir/);
});
test('görev malzemesi yalnız görev etkinken düşer; taş kendi sandığını ve içeriğini gösterir',()=>{
 const {render,state,D}=preview(),b={kind:'mob',type:'vadi_ayi'};assert.doesNotMatch(render(b),/hide/);state.P.q.act.ys3=0;assert.match(render(b),/hide \(görev\)/);
 const y=render({kind:'stone',type:'kor8a',korKey:'kor8a'});assert.match(y,/Yosun Sandığı<\/span><small>%100/);assert.match(y,/Yosun Sandığı içeriği/);assert.match(y,/Beceri kitabı<\/span><small>%2</);assert.doesNotMatch(y,/grandstone/);
 assert.match(render({kind:'stone',type:'aym55_3',korKey:'aym55_3'}),/Buzul Sandığı[\s\S]*grandstone<\/span><small>%5</);
 // Yelkor'daki 25. seviye Ayaz Kor Taşı buz haritası ödülü vermez
 const a=render({kind:'stone',type:'kor5',korKey:'kor5'});assert.match(a,/Ayaz Kor Sandığı/);assert.doesNotMatch(a,/grandstone/);
 D.sandikOzel.ks_yosun=[{k:'kitap',ch:33}];assert.match(render({kind:'stone',type:'kor8',korKey:'kor8'}),/Beceri kitabı<\/span><small>%33</);
});
