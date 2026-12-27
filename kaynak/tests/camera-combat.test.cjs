const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const fix=read('src/game_fix.js'),perf=read('src/game_perf.js'),pre=read('base_pre.js'),combat=read('src/game_combat.js');
const ctx=vm.createContext({Math,P:{ctl:{sens:1}},clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),ents:[],moveOk:(x,z,nx,nz)=>nx<1});
vm.runInContext('let yaw=0,pitch=.66;'+perf.slice(perf.indexOf('let MDX='),perf.indexOf('\n',perf.indexOf('function tickCameraInput')))+'\n'+fix.slice(fix.indexOf('const CAMP='),fix.indexOf('const CAMS='))+'\n'+combat.slice(combat.indexOf('function tickKnock'),combat.indexOf('// hareket tuşuna')),ctx);
assert.equal(vm.runInContext("readCameraSettings('{\u0022free\u0022:false}').free",ctx),true);
assert.equal(vm.runInContext("readCameraSettings('{\u0022v\u0022:2,\u0022free\u0022:false}').free",ctx),false);
assert.equal(vm.runInContext('CAMP.normal.p',ctx),.66);
assert.ok(pre.includes('PerspectiveCamera(45,')&&pre.includes('drag.moved>5&&drag.b===2')&&pre.includes('),6,24)'));
const rotation=vm.runInContext('MDX=100;MDY=20;tickCameraInput(1/60);const first=yaw;for(let i=0;i<90;i++)tickCameraInput(1/60);[first,yaw,pitch]',ctx);
assert.ok(rotation[0]<0&&rotation[0]>-.6&&Math.abs(rotation[1]+.6)<.001&&Math.abs(rotation[2]-.76)<.001,rotation);
vm.runInContext('ents.push({x:0,z:0,kx:2,kz:0,kt:.18},{x:.95,z:0,kx:2,kz:0,kt:.18},{x:0,z:0,kx:2,kz:0,kt:.18,dead:true});tickKnock(.1);tickKnock(.1)',ctx);
assert.ok(Math.abs(ctx.ents[0].x-.36)<.00001);assert.equal(ctx.ents[1].x,.95);assert.equal(ctx.ents[2].x,0);assert.equal(ctx.ents[2].kt,0);
// Physical contact now uses the target line and model reach at the hit marker.
const contact=pre.slice(pre.indexOf('function kdRushContact('),pre.indexOf('function kdRushImpact('));
assert.ok(contact.includes('kdRushLive(e,a)')&&contact.includes('moveOk(e.x,e.z,P.x,P.z)'));
assert.ok(contact.includes('Math.hypot(dx,dz)<=a.stop')&&pre.includes('canBeHit()&&!inSafe()'));
assert.match(pre,/later\(impact,[^]*?if\(!kdRushContact\(e,a\)\)return;\s*const damage=hurtMe/);
console.log('PASS: camera migration, FOV, right-drag damping, bounded collision-safe recoil and monster impact guards');
