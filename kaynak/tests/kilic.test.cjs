const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const flow=fs.readFileSync(path.join(__dirname,'../src/game_flow.js'),'utf8');
const {M,motion,REST}=Function(flow.slice(flow.indexOf('const KD_WSK_REST='),flow.indexOf('function kdWarriorSkillClips'))+'return {M:KD_WSK_MOVES,motion:kdWskMotion,REST:KD_WSK_REST}')();
test('dört darbe birbirinin bittiği duruştan başlar',()=>{
 for(const [a,b] of [['k1','k2'],['k2','k3'],['k3','k4']]){const e=motion(a,M[a].d),s=motion(b,0);e.forEach((v,i)=>assert.ok(Math.abs(v-s[i])<1e-9,a+'>'+b+' '+i))}
});
test('hareket alanları tam ve darbe anı klibin içinde; Kılıç Çevirme tam bir tur döner',()=>{
 for(const [k,m] of Object.entries(M)){assert.ok(m.hit>0&&m.hit<m.d,k);for(let t=0;t<=m.d;t+=.02){const f=motion(k,t);assert.equal(f.length,REST.length);assert.ok(f.every(Number.isFinite),k)}}
 assert.ok(Math.abs(motion('spin',M.spin.d)[15]-Math.PI*2)<1e-3);assert.equal(motion('k1',.3)[15],0);
});
