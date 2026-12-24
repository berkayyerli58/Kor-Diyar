// Eşya dengesi: kendi seviyesindeki eşyayla av kolay da imkânsız da olmamalı; basma fark ettirmeli ama iki katını geçmemeli.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),pre=oku('base_pre.js'),gear=oku('src/game_gear.js');
const LV=eval(pre.match(/KD_TIER_LV=(\[[^\]]+\])/)[1]),N=+pre.match(/KD_GEAR_TIERS=(\d+)/)[1],PER=+pre.match(/statPer:(\d+)/)[1];
const base=t=>eval((gear.match(new RegExp('TYPES\\.'+t+'\\.base=(\\[[^\\]]+\\])'))||gear.match(new RegExp(t+':\\{n[^\\n]*?base:(\\[[^\\]]+\\])')))[1]),HP=eval(gear.match(/KD_ARMOR_HP=(\[[^\]]+\])/)[1]);
const B=Object.fromEntries(['silah','zirh','kask','kalkan','kolye','bilezik','ayak'].map(t=>[t,base(t)]));
const mob=l=>({hp:120+44*l+5.2*l*l,atk:16+7*l+.2*l*l,def:.85*l});
function durum(l,t,p){const k=1+p*PER/100,S=x=>B[x][Math.min(t,B[x].length-1)]*k,m=mob(l),atk=9+3.2*(l-1)+S('silah')+S('bilezik'),def=4+2*(l-1)+S('zirh')+S('kask'),hp=260+46*(l-1)+90+Math.min(29,l-1)*30+HP[t]*k;
 return {vur:m.hp/((atk-m.def)*(1+.05+S('kolye')/100)),dayan:hp/(Math.max(m.atk*.15,m.atk-def*.6)*(1-S('kalkan')/100))}}
test('her kademe bir öncekinden güçlü ve tablolar tam',()=>{for(const [k,a] of Object.entries(B)){assert.ok(a.length>=(k==='silah'||k==='zirh'?N:10),k);for(let i=1;i<a.length;i++)assert.ok(a[i]>a[i-1],k+i)}assert.ok(HP.length>=N)});
test('kendi seviyesinde vuruş ve dayanma sayısı',()=>{for(let t=0;t<N;t++){const l=LV[t],a=durum(l,t,0),b=durum(l,t,9);console.log('Sv.'+l,'+0',a.vur.toFixed(1),'vuruş',a.dayan.toFixed(0),'dayanma · +9',b.vur.toFixed(1),b.dayan.toFixed(0));
  assert.ok(a.vur>6&&a.vur<32,'+0 '+l+' '+a.vur);assert.ok(a.vur/b.vur>1.15&&a.vur/b.vur<2,'basma '+l);assert.ok(a.dayan>12&&a.dayan<45,'dayanma '+l+' '+a.dayan)}});
