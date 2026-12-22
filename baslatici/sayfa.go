package main

const loading = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Kor Diyar</title><style>
html,body{height:100%;margin:0;background:#0d0a08;color:#e9dcc3;font:16px/1.5 Georgia,"Times New Roman",serif}
body{display:grid;place-items:center;background:radial-gradient(90% 70% at 50% 100%,#4a1c10 0,#1b0f0a 45%,#0d0a08 100%)}
main{width:min(460px,86vw);text-align:center}h1{font-weight:400;letter-spacing:.24em;margin:0 0 26px;font-size:34px;color:#f0c98a}
.b{height:6px;background:#2b1c14;border:1px solid #6b4a2c}.b i{display:block;height:100%;width:0;background:#d98a3d;transition:width .3s}p{min-height:3em;margin:14px 0;color:#c9b594}button{font:inherit;color:#1b0f0a;background:#e0a35a;border:0;padding:9px 22px;cursor:pointer}</style>
<main><h1>KOR DİYAR</h1><div class="b"><i></i></div><p role="status">Sürüm kontrol ediliyor</p><button hidden>Yeniden dene</button></main><script>
const p=document.querySelector('p'),i=document.querySelector('i'),b=document.querySelector('button');let t0=Date.now();b.onclick=()=>{b.hidden=true;fetch('/__kor_kontrol__')};
async function f(){try{const s=await(await fetch('/__kor_status__',{cache:'no-store'})).json();
if(s.ready&&s.checked){i.style.width='100%';p.textContent='Oyun açılıyor';location.replace('/');return}
if(s.total>0){const m=n=>(n/1048576).toFixed(0);i.style.width=Math.min(100,s.done/s.total*100)+'%';p.textContent='Oyun indiriliyor: '+m(s.done)+' / '+m(s.total)+' MB. İlk indirme bir kez yapılır.'}
if(s.phase==='hata'&&!s.ready){p.textContent='İndirme tamamlanamadı. İnternet bağlantını kontrol et. ('+s.error+')';b.hidden=false}}catch(e){p.textContent='Başlatıcı kapandı. KorDiyar.exe dosyasını yeniden aç.'}setTimeout(f,400)}f()</script></html>`
