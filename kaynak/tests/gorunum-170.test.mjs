import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),g=read('../src/game_gorunum.js'),n=read('../src/game_ninja.js'),css=read('../../oyun/ui.css');
function kur(kayit={}){
 const L={...kayit},CAMP={normal:{d:12,p:.66}},CAMS={k:'normal'},uyg=[],camera={fov:45,updateProjectionMatrix(){}};let sinif=null;
 const document={body:{classList:{toggle:(a,b)=>{sinif=b&&a}}},addEventListener(){}},localStorage={getItem:k=>L[k]??null,setItem:(k,v)=>{L[k]=v},removeItem:k=>{delete L[k]}};
 new Function('document','localStorage','CAMP','CAMS','camSave','applyCameraPreset','camera','renderEsc','location','save','ESC','escView',g)(document,localStorage,CAMP,CAMS,()=>{L.kam=CAMS.k},k=>uyg.push(k),camera,()=>{},{},()=>{},{},'');
 return {L,CAMP,CAMS,uyg,camera,sinif};
}
test('the shoulder camera becomes the default once and later player choices are kept',()=>{
 const a=kur();assert.equal(a.sinif,'kd-yeni');assert.equal(a.CAMS.k,'omuz');assert.ok(a.CAMP.omuz.p<.4&&a.CAMP.omuz.d<8);assert.equal(a.camera.fov,54);
 const b=kur({kut_kam170:'1'});assert.equal(b.CAMS.k,'normal');assert.deepEqual(b.uyg,['normal']);
});
test('classic look leaves camera, field of view and interface untouched',()=>{
 const c=kur({kut_gorunum:'klasik'});assert.equal(c.sinif,false);assert.equal(c.CAMS.k,'normal');assert.equal(c.CAMP.omuz,undefined);assert.equal(c.camera.fov,45);
 const yeni=css.slice(css.indexOf('YENİ GÖRÜNÜM (170)')).replace(/\/\*[\s\S]*?\*\//g,'').split('}').map(x=>x.split('{').at(-2)?.trim()).filter(x=>x&&!x.startsWith('@')&&x.includes('.')||x?.includes('#'));
 for(const s of yeni)for(const p of s.split(','))assert.ok(p.includes('.kd-yeni'),'scoped '+p);
});
test('Ninja keeps the combat guard and staggers the relaxed dagger stance',()=>{
 const T=new Function(n.slice(n.indexOf('const KD_NIN_ORTAK'),n.indexOf('const KD_NIN_SINIR'))+';return KD_NIN_DURUS')();
 for(const k of 'rd'){const c=T[k];assert.ok(c.egim<=10&&c.diz<=26,'upright '+k);assert.ok(c.don<=-15&&c.don>=-30,'slightly turned');for(const s of 'RL')assert.ok(c['yan'+s]>=18&&c['yan'+s]<=32,'open arm '+k+s)}
 const {r,d}=T;
 for(const s of 'RL')assert.ok(Math.abs(d['on'+s])<=20&&d['dir'+s]<=36);
 assert.ok(r.onR>=-50&&r.onR<=-35&&r.dirR>=10&&r.dirR<=22);
 assert.ok(r.onL>=12&&r.onL<=21&&r.dirL>=40&&r.dirL<=55);
 const A=new Function(n.slice(n.indexOf('const KD_NIN_AGIZ='),n.indexOf('// Sap avuçta'))+';return [KD_NIN_AGIZ,KD_NIN_AGIZ_R]')();for(const v of Object.values(A[0]))assert.ok(v[2]<-.4&&v[1]<-.5,'guard down and back');
 const {R,L}=A[1];assert.ok(L[1]<-.93&&Math.abs(L[2])<.15,'left down');
 assert.ok(R[2]<-.88&&R[1]>0&&R[1]<.32,'right back with slight lift');
});
