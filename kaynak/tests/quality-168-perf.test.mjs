import assert from 'node:assert/strict';import test from 'node:test';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../src/game_perf.js',import.meta.url),'utf8'),post=fs.readFileSync(new URL('../base_post.js',import.meta.url),'utf8');
const Timer=new Function(s.slice(s.indexOf('class KDGpuTimer'),s.indexOf('let kdGpuMeasure'))+';return KDGpuTimer')();
function fake(){
 const e={GPU_DISJOINT_EXT:'disjoint',TIME_ELAPSED_EXT:'elapsed'},log=[],g={QUERY_RESULT_AVAILABLE:'ready',QUERY_RESULT:'value',CURRENT_QUERY:'current',now:null,disjoint:false,ready:false,lost:false,
  getExtension:n=>n==='EXT_disjoint_timer_query_webgl2'?e:null,isContextLost(){return this.lost},
  getParameter(){return this.disjoint},getQuery(){return this.now},
  createQuery(){return{token:1}},beginQuery(_,q){this.now=q;log.push('begin')},endQuery(){this.now=null;log.push('end')},
  getQueryParameter(q,p){log.push(p);return p===this.QUERY_RESULT_AVAILABLE?this.ready:7200000},
  deleteQuery(){log.push('delete')}};
 return{g,log};
}
test('GPU timing is asynchronous, bounded, unavailable/disjoint-safe and never reads a pending result',()=>{
 const {g,log}=fake(),t=new Timer(g);
 assert.deepEqual(t.stats(),{supported:true,samples:0,ms:null});
 assert.equal(t.begin(),true);t.end();assert.equal(t.begin(),false);assert.ok(!log.includes('value'));g.ready=true;
 t.begin();assert.equal(t.stats().ms,7.2);assert.equal(t.stats().samples,1);
 for(let i=0;i<80;i++){if(t.begin())t.end()}assert.ok(t.samples.length<=30);
 g.disjoint=true;assert.equal(t.begin(),false);assert.equal(t.stats().ms,null);assert.equal(t.pending,null);
 assert.equal(new Timer({getExtension:()=>null}).begin(),false);
 assert.match(s,/kdGpuMeasure\|\|!!\(PERFUI&&!PERFUI.hidden\)/);
 assert.match(s,/finally\{if\(q\)kdGpuTimer.end\(\)\}/);
});
test('FPS counter uses unclamped real elapsed time, only simulation uses the timestep cap',()=>{
 assert.match(post,/const realDt=Math.max\(0,\(t-last\)\/1000\),dt=Math.min\(realDt,started\?\.05:\.12\)/);
 const code=post.slice(post.indexOf(' fpsAcc+=realDt;'),post.indexOf(' requestAnimationFrame(frame)',post.indexOf(' fpsAcc+=realDt;')));
 const sample=new Function('realDt','let fpsAcc=0,fpsN=0,fpsV=0,window={};'+code+';return window.__fps');
 assert.equal(sample(.8),1);assert.equal(sample(1.2),1);
});
