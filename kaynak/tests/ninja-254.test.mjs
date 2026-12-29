import './denge-ortak.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const read=n=>readFileSync(new URL('../src/game_'+n+'.js',import.meta.url),'utf8');
const combat=read('combat'),nin=read('ninja');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
function setup(){
 const calls=[],P={cls:'nin',ctl:{}},ATK={on:true,clip:'kd_nin_d_atk4',end:.21},an={cur:{getClip:()=>({name:ATK.clip})}};
 const holders=[0,1].map(x=>({parent:{},userData:{bladeEnd:.8},localToWorld:v=>v.setX(x)}));
 const me={an,kdNin:{holders}};
 const api=new Function('P','ATK','me','THREE','calls',`
 const now=0,isRanged=()=>me.kdNin.yay,mount=false,sizeOf=()=>1,H=()=>0,kdAySakin=()=>false,kdStrikeSparks=()=>{},lightBurst=()=>{};
 const kdKombo=()=>({dur:[.024,.046]}),flash=(...a)=>calls.push(a),kdAyFx=(...a)=>calls.push(a);
 ${part(nin,'function kdNinBladeContact','function kdNinIz(')}
 ${part(combat,'function kdContactTime','function kdFanAttackRequested')}
 ${part(combat,'function kdContactVisual','function landImpact')}
 return {tick:kdContactTime,hit:kdContactVisual,mark:kdMarkContact}`)(P,ATK,me,THREE,calls);
 return {calls,me,an,ATK,P,...api}
}
test('Dagger hit pause is repaid within recovery at 30/60/120 FPS',()=>{
 for(const fps of [30,60,120])for(const iv of [.308,.40,.50])for(const [i,pay] of [.86,.82,1.02,1.30].entries()){
  const {ATK,an,me,mark,tick}=setup();ATK.clip='kd_nin_d_atk'+(i+1);
  ATK.end=iv*pay*(.92-[.42,.42,.52,.50][i]);mark(me,i===3,false);
  const hold=an.kdContactPause.hold;
  assert.ok(i===3?hold>.041&&hold<=.052:hold<=.026);
  let simulated=0,elapsed=0;
  while(elapsed<ATK.end){const dt=Math.min(1/fps,ATK.end-elapsed);simulated+=tick(an,dt);elapsed+=dt}
  assert.ok(Math.abs(elapsed-simulated)<1e-6)
 }
});
test('Only the primary dagger hit emits the bell echo, at the active hand',()=>{
 const {hit,calls,me,P,an}=setup(),e={x:3,z:2};
 hit(e,true,true,{step:1},false);
 assert.equal(calls[0][0],1);assert.equal(calls[0][1],.8);
 assert.deepEqual(calls.filter(a=>a[0]==='echo'),[['echo',1,3,1.2,2,0,1.04]]);
 calls.length=0;an.kdContactPause=null;hit(e,false,true,{step:0,secondary:true},false);
 me.kdNin.yay=true;hit(e,false,false,{step:0},false);
 assert.equal(calls.length,0);assert.equal(an.kdContactPause,null);
 me.kdNin.yay=false;P.ctl.impactShake=false;hit(e,false,true,{step:0},false);
 assert.equal(an.kdContactPause,null)
});
