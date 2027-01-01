const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),rpg=read('src/game_rpg.js'),pet=read('src/game_pet.js');
const gem=Function('MATDEF',rpg.slice(rpg.indexOf('const KD_GEM='),rpg.indexOf('function kdGemPut'))+rpg.slice(rpg.indexOf('const KD_GEM_DROP='),rpg.indexOf('{const old=kill'))+'return {KD_GEM,kdGemOf,kdSocketAdd,kdGemRoll,MATDEF}')({});
test('spirit stones: ten kinds, five grades, each grade stronger, only the matching gear counts',()=>{
 assert.equal(Object.keys(gem.MATDEF).length,50);for(const g of Object.values(gem.KD_GEM))for(let i=1;i<5;i++)assert.ok(g.v[i]>g.v[i-1]);
 const s={crit:5};gem.kdSocketAdd({type:'silah',s:['gem_keskin_4','gem_avci_0','gem_yasam_4','sahte']},s);assert.deepEqual(s,{crit:12,vsmon:2});assert.equal(gem.kdGemOf('gem_keskin_9'),null);
});
test('higher Kor stones drop better spirit stones',()=>{
 const avg=l=>{let n=0,q=7;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<4000;i++){const id=gem.kdGemRoll(l,r);assert.ok(gem.kdGemOf(id),id);n+=+id.at(-1)}return n/4000};
 const a=[3,10,18,25].map(avg);for(let i=1;i<4;i++)assert.ok(a[i]>a[i-1]+.1,a.join());
});
const pets=Function('PETS','MATDEF','need','P',pet.slice(pet.indexOf('for(const k of Object.keys(PETS))'),pet.indexOf('/* ---- model'))+'return {PETS,kdPetNeed,kdPetScale,kdPetStage,kdPetVal,kdPetBas,MATDEF}')({fox:{}},{},l=>100*l*l,{});
test('twenty-six pets grow with level, stay slower than the owner and get stronger bonuses',()=>{
 assert.equal(Object.keys(pets.PETS).length,26);assert.ok(pets.kdPetScale(100)/pets.kdPetScale(1)>2.4);assert.ok(pets.kdPetBas(1)>1.3&&pets.kdPetBas(100)<1.1);
 for(let l=2;l<=100;l++){assert.ok(pets.kdPetScale(l)>pets.kdPetScale(l-1));for(const p of Object.values(pets.PETS))for(const b of p.b)assert.ok(pets.kdPetVal(b,l)>=pets.kdPetVal(b,l-1))}
 assert.ok(pets.kdPetNeed(10)>=15000);assert.deepEqual([1,9,10,25,50].map(pets.kdPetStage),[0,0,1,2,3]);
 for(const id of Object.keys(pets.PETS)){assert.ok(fs.existsSync(path.join(__dirname,'../../oyun/assets/binek',id+'.glb')));assert.ok(fs.existsSync(path.join(__dirname,'../../oyun/assets/ui/ic_pet_'+id+'.webp')))}
});
