const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const src=read('src/game_npc_identity.js'),models=read('src/game_city2.js'),pre=read('base_pre.js');
const ctx=vm.createContext({});vm.runInContext(src.slice(src.indexOf('const NPC_ROLES='),src.indexOf('const NPC_VARIANTS=')),ctx);
const roles=vm.runInContext('NPC_ROLES',ctx);
const required=['muhtar','demirci','tuccar','depocu','simyaci','silahci','zirhci','seyis0','ustasi','guard','terbiye','bekci'];
assert.ok(required.every(id=>roles[id]&&roles[id].h>1.5&&roles[id].h<1.9));
assert.equal(new Set(required.map(id=>roles[id].model)).size,5);
assert.equal(roles.demirci.hammer,true);assert.equal(roles.demirci.apron,true);assert.equal(roles.silahci.sword,true);
assert.equal(roles.simyaci.bottle,true);assert.equal(roles.muhtar.cape,true);
assert.equal(new Set(required.map(id=>JSON.stringify(roles[id]))).size,required.length);
const assetIds=['npc_man','npc_woman','cls_warrior','cls_mage','cls_spirit'];
for(const id of assetIds){const d=JSON.parse(read('../oyun/assets/chars/'+id+'.json'));assert.ok(d.skins.length&&d.animations.some(a=>a.name==='idle'),id);assert.ok(models.includes(id),id);assert.ok(read('../ASSET_LICENSES.json').includes(id+'.json'),id)}
assert.ok(pre.includes('const ch=npcAppearance(n)')&&pre.includes('n.lookHeight||2.35'));
assert.ok(src.includes('k.map=npcRoleTexture(k.map,role)')&&src.includes('bone.attach(mesh)'));
assert.ok(read('src/game_city.js').includes("n.an.loop('walk',n.identity==='npc_dark_knight'?1:.8)"));
assert.ok(!fs.existsSync(path.join(__dirname,'../../oyun/assets/chars/npc_guard.json'))&&!models.includes('npc_guard'),'eski muhafız modeli kaldırıldı');
console.log('PASS: 12 role-specific identities, five licensed rigged bodies, fitted clothing and equipment, idle and patrol preservation.');
