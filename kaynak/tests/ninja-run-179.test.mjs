import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ninja=readFileSync(new URL('../src/game_ninja.js',import.meta.url),'utf8');
const fn=ninja.match(/function kdNinLocomotionLean\(run,dagger\)\{[^}]+\}/)?.[0];
test('Ninja dagger run uses a controlled forward lean, preserving walking and bow profiles',()=>{
 assert.ok(fn,'expected a standalone movement profile');
 const lean=new Function(fn+';return kdNinLocomotionLean')();
 assert.ok(lean(true,true)>=.27&&lean(true,true)<=.40,'dagger sprint should not fold the torso');
 assert.equal(lean(false,true),.215,'existing dagger walk pose');
 assert.equal(lean(true,false),.345,'existing unarmed/bow sprint profile');
 assert.equal(lean(false,false),.150,'existing unarmed/bow walking profile');
 assert.match(ninja,/const lean=kdNinLocomotionLean\(run,dagger\)\+\.009\*Math\.sin/);
 assert.match(ninja,/const KD_NIN_SAP=\.62,KD_NIN_SAP_T=\.30/,'298: handle runs along the knuckles inside the fist');
 assert.match(ninja,/const o=e\.s<0\?sol:-sol/,'preserve counter-phase arms');
});
