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
test('remote badge needs a server grant and visibility, ordinary clients cannot impersonate GM',()=>{
 const {handle}=require('../../oyun/sohbet.js').makeRoom();
 const pose={x:0,z:0,face:0,cls:'spi',lvl:25,showGM:true,gm:true};
 const enter=host=>handle({op:'join',name:'Ada',role:'admin',canShowGM:true,pose},host);
 const a=enter(true),b=enter(false),c=enter(false);
 assert.equal(b.world.peers[0].gm,true);
 const poll=()=>handle({op:'poll',token:c.token,pose}).world.peers;
 assert.equal(poll().find(v=>v.id===b.id).gm,false);
 assert.equal(poll().find(v=>v.id===a.id).lvl,25);
 handle({op:'poll',token:a.token,pose:{...pose,showGM:false}});
 assert.ok(poll().every(v=>!v.gm));
});
test('remote GM label keeps animation stable and inserts untrusted names as plain text',()=>{
 const src=read('src/game_chat.js'),ctx={};
 vm.runInNewContext(src.slice(src.indexOf('function kdPeerName'),src.indexOf('async function kdAddPeer')),ctx);
 let changes=0,html;const name={style:{}},lv={},label={dataset:{},set innerHTML(s){html=s;changes++},querySelector:s=>s==='b'?name:lv};
 const v={name:'<b>A</b>',gm:true,lvl:25};ctx.kdPeerName(label,v);ctx.kdPeerName(label,v);
 assert.equal(changes,1);assert.match(html,/kd-gm/);assert.ok(!html.includes(v.name));assert.equal(name.textContent,v.name);assert.equal(lv.textContent,'Lv. 25');
 ctx.kdPeerName(label,{...v,gm:false});assert.doesNotMatch(html,/kd-gm/);
});
