import {test} from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import {mkdtemp,writeFile,rm} from "node:fs/promises";
import * as THREE from "three";
import { MeshBVH, acceleratedRaycast } from "three-mesh-bvh";
import { EffectComposer } from "postprocessing";
import { N8AOPostPass } from "n8ao";
import { chromium } from "playwright";
import {validateModel} from "../scripts/validate-model.mjs";

test("validator accepts minimal glTF and detects invalid version",async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),"kor-validate-"));
  try{
    const file=path.join(dir,"test.gltf");
    await writeFile(file,JSON.stringify({asset:{version:"2.0"},scene:0,scenes:[{}]}));
    assert.equal((await validateModel(file)).issues.numErrors,0);
    await writeFile(file,JSON.stringify({asset:{version:"1.0"}}));
    const bad=await validateModel(file).catch(()=>null);
    assert.ok(bad===null || bad.issues.numErrors>0);
  }finally{await rm(dir,{recursive:true,force:true})}
});
test("BVH raycast matches plain Three.js hit on static mesh",()=>{
  assert.equal(THREE.REVISION,"170");
  const g=new THREE.BoxGeometry(2,2,2);
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial());
  mesh.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(new THREE.Vector3(0,0,5),new THREE.Vector3(0,0,-1));
  const expected=ray.intersectObject(mesh)[0].distance;
  g.boundsTree=new MeshBVH(g);
  mesh.raycast=acceleratedRaycast;
  assert.equal(ray.intersectObject(mesh)[0].distance,expected);
  g.dispose();mesh.material.dispose();
});
test("AO, postprocessing and browser tool imports work",()=>{
  assert.equal(typeof N8AOPostPass,"function");
  assert.equal(typeof EffectComposer,"function");
  assert.equal(typeof chromium.launch,"function");
});
