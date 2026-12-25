/* =================== YENİ GÖRÜNÜM ===================
   Alçak ve yakın omuz kamerası, sade arayüz, temiz renk. Ayarlar > Grafik'ten "Klasik"e dönülebilir.
   Yalnız görüntüdür: savaş, menzil ve kayıt değişmez. */
const KD_YENI=(()=>{try{return localStorage.getItem('kut_gorunum')!=='klasik'}catch(_){return true}})();
document.body.classList.toggle('kd-yeni',KD_YENI);
if(KD_YENI){
 CAMP.omuz={n:'Omuz',d:6.4,p:.27};
 // Bir kez: eski tepeden kamera seçimi yeni varsayılana geçer, sonraki seçim oyuncunundur.
 try{if(localStorage.getItem('kut_kam170')!=='1'){localStorage.setItem('kut_kam170','1');CAMS.k='omuz';camSave()}}catch(_){}
 if(CAMP[CAMS.k])applyCameraPreset(CAMS.k,true);
 camera.fov=54;camera.updateProjectionMatrix();
}
{const o=renderEsc;renderEsc=function(){o();if(escView!=='gfx')return;const f=ESC.querySelector('.k-form');if(!f)return;const d=document.createElement('div');
 d.innerHTML=`<p class="k-note">Görünüm (oyun yeniden açılır)</p><div class="k-seg"><button class="k-btn ${KD_YENI?'on':''}" data-gorunum="yeni">Yeni</button><button class="k-btn ${KD_YENI?'':'on'}" data-gorunum="klasik">Klasik</button></div>`;f.prepend(d)}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-gorunum]');if(!b)return;const v=b.dataset.gorunum;if((v==='yeni')===KD_YENI)return;try{localStorage.setItem('kut_gorunum',v);if(v==='klasik'&&CAMS.k==='omuz'){CAMS.k='normal';camSave()}if(v==='yeni')localStorage.removeItem('kut_kam170');save()}catch(_){}location.reload()});
