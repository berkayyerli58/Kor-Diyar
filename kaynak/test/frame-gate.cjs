// Run from kaynak with: node test/frame-gate.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/game_perf.js'), 'utf8');
const start = source.indexOf('function makeFrameGate()');
const end = source.indexOf('const PF=', start);
assert(start >= 0 && end > start);
const makeGate = new Function(source.slice(start,end)+';return makeFrameGate;')();
for (const hz of [60,75,90,120,144,165,240]) {
  const allow = makeGate();
  let frames=0;
  for(let i=0;i<hz*10;i++) if(allow(i*1000/hz,60)) frames++;
  assert(Math.abs(frames-600)<=2, hz+' Hz: '+frames/10+' fps');
  console.log(hz+' Hz → '+frames/10+' FPS (simulated)');
}
for(const cap of [30,60,120]){
  const allow=makeGate();let frames=0;
  for(let i=0;i<2400;i++) if(allow(i*1000/240,cap)) frames++;
  assert(Math.abs(frames-cap*10)<=2);
}
const allow=makeGate();
assert(allow(0,60));assert(!allow(3,60));
assert(allow(1000,60));assert(!allow(1003,60));assert(allow(1004,30));
console.log('Frame scheduler checks passed.');
