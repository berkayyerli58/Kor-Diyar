// Merkezî denge verisini sınama ortamına koyar: kaynak dilimlerini çalıştıran testler aynı tabloyu okur.
const fs=require('node:fs'),path=require('node:path');
const veri=fs.readFileSync(path.join(__dirname,'../src/denge_veri.js'),'utf8');
const ad=[...veri.matchAll(/^(?:const|function) (kd\w+|KD_\w+)|,((?:kd|KD_)\w+)=[(\w[]/gm)].map(m=>m[1]||m[2]).filter((v,i,a)=>v&&a.indexOf(v)===i);
const D=new Function(veri+';return {'+ad.filter(n=>new RegExp('(?:const|function|,)\\s*'+n+'\\b').test(veri)).join(',')+'}')();
const vars=D.KD_DENGE_VARS();
module.exports={...D,kdDn:()=>vars,kdElitYenile(){},kdElitMi:()=>false,kdElitBitir(){},veri};
module.exports.kdMobDef=l=>D.kdDengeDef(vars,l);
Object.assign(globalThis,module.exports);globalThis.KD_ORTAK=module.exports;
