const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.resolve(__dirname,'../',f),'utf8');
test('GM crest is visual only, obeys staffFx and clears on logout or role change',()=>{
 const src=read('src/game_admin.js');
 let role='admin',badge=null;
 const ctx={P:{ctl:{}},myRole:()=>role,ROLES:{tl:{n:'TL'}},MYNP:{querySelector:()=>badge,prepend:b=>badge=b},document:{createElement:()=>({dataset:{},remove(){badge=null}})}};
 vm.runInNewContext(src.slice(src.indexOf('function updStaffBadge()'),src.indexOf('{const _ew=enterWorld')),ctx);
 for(role of ['admin','gm']){
  ctx.updStaffBadge();assert.match(badge.innerHTML,/<span>GM<\/span>/);assert.equal(badge.className,'k-staff kd-gm');
 }
 role='tl';ctx.updStaffBadge();assert.match(badge.innerHTML,/>TL</);
 role='player';ctx.updStaffBadge();assert.equal(badge,null);
 role='admin';ctx.P.ctl.staffFx=false;ctx.updStaffBadge();assert.equal(badge,null);
});
test('only the crest moves and reduced motion disables both effects',()=>{
 const css=read('../oyun/ui.css');
 assert.match(css,/\.k-np\.me \.kd-gm\{[^}]*animation:kdGmFloat/);
 assert.match(css,/prefers-reduced-motion:reduce[^}]+kd-gm\.k-staff span\{animation:none/);
 assert.ok(read('src/game_hud.js').includes("textContent='Lv. '+P.lvl"));
});
