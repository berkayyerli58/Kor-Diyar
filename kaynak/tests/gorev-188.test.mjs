import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../shell.html',import.meta.url),'utf8');
const css=html.split('/* 190 ·')[1].split('</style>')[0];
test('Görev kartı · kompakt siyah dikdörtgen ve sarı seri başlığı ve yönlendirme',()=>{
 assert.match(css,/\.k-track\.k-tut,body #qtrack\{[^}]*width:184px[^}]*background:linear-gradient\(90deg,[^}]*\)!important[^}]*border:0[^}]*border-radius:0[^}]*KSans/);
 assert.match(css,/--kd-quest-ink:#fff;--kd-quest-accent:#ffda4d/);
 assert.doesNotMatch(css,/\bopacity:|text-shadow:(?!none)/);
 assert.ok(css.includes('rgba(0,0,0,.86),rgba(0,0,0,.96) 14px,rgba(0,0,0,.96) calc(100% - 14px),rgba(0,0,0,.86)'));
 const accent=[...css.matchAll(/([^{}]+)\{[^{}]*color:var\(--kd-quest-accent\)!important/g)].map(m=>m[1].trim());
 assert.deepEqual(accent,['body .k-track.k-tut .k-tt','body .k-track.k-tut [data-hunt-walk]','body .k-track.k-tut [data-hunt-walk]:is(:hover,:focus-visible)']);
 assert.match(css,/\.k-tt\{[^}]*text-transform:none!important/);
 assert.match(css,/\[data-hunt-walk\] span\{[^}]*color:var\(--kd-quest-ink\)!important/);
 assert.match(css,/\.kd-hunt-pay\{[^}]*color:var\(--kd-quest-ink\)!important/);
});
test('Görev yönlendirmesi · fare ve klavye ile erişilebilir kalır',()=>{
 assert.match(css,/\[data-hunt-walk\]\{[^}]*pointer-events:auto/);
 assert.match(css,/\[data-hunt-walk\]:is\(:hover,:focus-visible\)/);
 assert.match(css,/min-height:28px/);
 assert.match(css,/:focus-visible\{outline:1px solid currentColor/);
 assert.doesNotMatch(css,/display:\s*none|visibility:\s*hidden/)
});
