import * as THREE from "three";
import { MeshBVH, acceleratedRaycast } from "three-mesh-bvh";
import { performance } from "node:perf_hooks";

const geometry = new THREE.PlaneGeometry(100, 100, 180, 180).rotateX(-Math.PI / 2);
const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({side: THREE.DoubleSide}));
mesh.updateMatrixWorld(true);
const ray = new THREE.Raycaster();
ray.firstHitOnly = true;
const points = Array.from({length: 400}, (_, i) => {
  const x = ((i * 19.179) % 98) - 49;
  const z = ((i * 31.753) % 98) - 49;
  return new THREE.Vector3(x, 10, z);
});
function run() {
  const start = performance.now();
  let hits = 0, totalDistance = 0;
  for (const p of points) {
    ray.set(p, new THREE.Vector3(0, -1, 0));
    const hit = ray.intersectObject(mesh, false)[0];
    if (hit) { hits++; totalDistance += hit.distance; }
  }
  return {ms: +(performance.now() - start).toFixed(2), hits, totalDistance};
}
const baseline = run();
const start = performance.now();
geometry.boundsTree = new MeshBVH(geometry);
const buildMs = +(performance.now() - start).toFixed(2);
mesh.raycast = acceleratedRaycast;
const accelerated = run();
if (baseline.hits !== points.length || baseline.hits !== accelerated.hits ||
    Math.abs(baseline.totalDistance - accelerated.totalDistance) > 1e-5) throw Error("Hit parity failed");
console.log(JSON.stringify({scope:"synthetic static terrain; not game FPS", triangles: geometry.index.count/3,
  rays:points.length, buildMs, baseline, accelerated, hitParity:true}, null, 2));
geometry.dispose(); mesh.material.dispose();
