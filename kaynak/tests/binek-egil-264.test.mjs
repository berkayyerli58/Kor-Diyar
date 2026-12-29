import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
const S=p=>fs.readFileSync(new URL('../src/'+p,import.meta.url),'utf8'),B=S('game_binek_savas.js'),R=S('game_weapon_rig.js'),kes=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
const poz=new Function('THREE',kes(B,'const KD_BV_TEMAS=','const KD_BV_V=')+';return {poz:kdBvPoz,N:KD_BV_N,T:KD_BV_TEMAS}');
test('temas anında binici vurduğu yana eğilir, el omuzdan belirgin aşağıdadır; küçük hedefte daha derin',()=>{
 const {poz:f,N,T}=poz(THREE);for(const tur of ['tek','cift','can','hancer'])for(const adim of [0,1]){const v=d=>{const o=new Float32Array(N+9),s=tur==='hancer'?new Float32Array(9):null;f(tur,adim+T,{yon:0,egim:d},o,s);return {o,el:adim&&s?s:o}},{o,el}=v(0),yan=(o[11]+o[14]+o[17])/3,on=(o[10]+o[13]+o[16])/3;
  assert.ok((adim?-yan:yan)>.55&&(adim?-yan:yan)<.80,tur+' yana '+yan);assert.ok(on>.38&&on<.56,tur+' öne '+on);assert.ok(el[1]<-.45,tur+' el '+el[1]);
  const az=v(-1),cok=v(1);assert.ok(cok.el[1]<az.el[1]-.2);assert.ok(Math.abs(cok.o[11])>Math.abs(az.o[11]))}});
test('at kuyruğu hiçbir hızda yukarı kıvrılmaz, sırta girmez ve durunca sarkar',()=>{
 const rig=kes(R,'function kdRigQuat','// Analytic two-bone'),api=new Function('THREE','kdRigBone',rig+kes(R,'function kdRigLayer','function kdRigUndo')+kes(B,'const KD_SAC_V=','{const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(a,dt,m){const r=')+';return kdSacBinek')(THREE,(o,n)=>o.getObjectByName(n));
 const obj=new THREE.Group(),b=(p,n,x,y,z)=>{const q=new THREE.Bone();q.name=n;q.position.set(x,y,z);p.add(q);return q},hips=b(obj,'Hips',0,1.9,0),s1=b(hips,'Spine1',0,.2,0),neck=b(s1,'Neck',0,.3,0),head=b(neck,'Head',0,.1,0);let k=b(head,'ponytail_0',0,.25,-.04);const L=[k];for(const [y,z] of [[-.03,-.07],[-.1,-.02],[-.09,0],[-.09,-.01],[-.07,-.01]])L.push(k=b(k,'ponytail_'+L.length,0,y,z));
 const ilk=L.map(q=>q.quaternion.clone()),a={obj},P=i=>L[i].getWorldPosition(new THREE.Vector3());
 for(const hiz of [0,6,18,45]){for(let t=0;t<90;t++){L.forEach((q,i)=>q.quaternion.copy(ilk[i]));a.kdSeatLayer?.clear();obj.position.z+=hiz/60;obj.updateMatrixWorld(true);api(a,1/60);
   for(let i=1;i<5;i++)assert.ok(P(i+1).y<P(i).y+.005,hiz+' yukarı kıvrıldı '+i);assert.ok(P(5).z-neck.getWorldPosition(new THREE.Vector3()).z<-.08,'sırta girmez')}
  const uc=P(5),kok=P(1);if(hiz===0)assert.ok(kok.y-uc.y>.28);if(hiz===18)assert.ok(kok.z-uc.z>.08,'koşarken geriye açılır')}});
