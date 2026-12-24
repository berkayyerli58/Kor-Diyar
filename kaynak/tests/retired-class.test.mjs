import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../src/game_cls.js',import.meta.url),'utf8');
const sections=[source.slice(source.indexOf('const KD_PLAYABLE_CLASSES='),source.indexOf('const cls=()=>')),source.slice(source.indexOf('const charKey='),source.indexOf('function migrateP(')),source.slice(source.indexOf('function slotsOf('),source.indexOf('const fmtTime='))].join('\n');
function setup(){
 const data=new Map(),flags={block:false};
 const ls=(k,v)=>{if(v===undefined)return data.has(k)?JSON.parse(data.get(k)):null;if(flags.block&&k.startsWith('kut_retired_'))return null;data.set(k,JSON.stringify(v))};
 const api=new Function('ls','newPlayer',sections+';return {kdClassAvailable,newChar,charKey,slotsOf,kdPutNewCharacter,KD_PLAYABLE_CLASSES}')(ls,()=>({lvl:1,eq:{},inv:[]}));
 return {...api,ls,flags};
}
test('only the four active classes appear and a retired character cannot be created or entered',()=>{
 const e=setup();assert.deepEqual(e.KD_PLAYABLE_CLASSES,['war','mag','spi','nin']);assert.equal(e.newChar('Retired','asn'),null);
 assert.equal(e.kdPutNewCharacter('u',0,'Retired','asn'),false);
 e.ls(e.charKey('u',1),{cls:'asn',name:'Old',lvl:50,eq:{silah:{tier:5}}});e.ls(e.charKey('u',2),{cls:'mag',name:'Mage',lvl:9});
 assert.deepEqual(e.slotsOf('u').map(p=>p?.name||null),[null,null,'Mage',null,null]);
 assert.equal(e.kdPutNewCharacter('u',2,'Overwrite','spi'),false);
 assert.ok(source.includes('filter(([k])=>kdClassAvailable(k))'));
 assert.ok(source.includes("if(!c||!kdClassAvailable(c.cls||'war')||enterBusy)return"));
 assert.ok(source.includes("if(!kdClassAvailable(c||'war'))return false"));
 assert.ok(!fs.readFileSync(new URL('../src/game_city2.js',import.meta.url),'utf8').includes("'cls_assassin','asn'"));
});
test('reusing a retired character slot archives the complete original save first, and never overwrites on archive failure',()=>{
 const e=setup(),key=e.charKey('u',0),old={cls:'asn',name:'Legacy',lvl:42,inv:[{tier:2}],eq:{silah:{plus:9}},sk:[1,2,3]};
 e.ls(key,old);e.flags.block=true;assert.equal(e.kdPutNewCharacter('u',0,'New','war'),false);assert.deepEqual(e.ls(key),old);
 e.flags.block=false;assert.equal(e.kdPutNewCharacter('u',0,'New','war'),true);assert.deepEqual(e.ls('kut_retired_u_0'),[old]);assert.equal(e.slotsOf('u')[0].cls,'war');
 assert.equal(e.kdPutNewCharacter('u',0,'Other','spi'),false);assert.deepEqual(e.ls('kut_retired_u_0'),[old]);
});
