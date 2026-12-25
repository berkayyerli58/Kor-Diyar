import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../shell.html',import.meta.url),'utf8');
const css=html.split('/* 196 ·')[1].split('</style>')[0];
test('Yelkor · gold frame, left aligned heading, readable distance and action',()=>{
 assert.match(css,/width:min\(244px,48vw\)/);
 assert.match(css,/border:1px solid #b68d48!important/);
 assert.match(css,/\.k-tt\{[^}]*color:#b9e590!important[^}]*text-align:left/);
 assert.match(css,/\.kd-objective strong\{color:#ffc577/);
 assert.match(css,/\[data-hunt-walk\] span\{[^}]*font-variant-numeric:tabular-nums/);
 assert.match(css,/\.kd-hunt-pay\{[^}]*color:#e2cda4/);
});
test('Yelkor · full card hit area and visible keyboard focus',()=>{
 assert.match(css,/\[data-hunt-walk\]\{[^}]*position:static!important[^}]*pointer-events:auto/);
 assert.match(css,/\[data-hunt-walk\]::after\{[^}]*position:absolute;inset:0;[^}]*pointer-events:auto/);
 assert.match(css,/\[data-hunt-walk\]:is\(:hover,:focus-visible\)/);
 assert.match(css,/min-height:32px/);
 assert.match(css,/:focus-visible\{outline:2px solid/);
});
