/* Görünüm Stili: 'yeni' seçiliyse Yelkor Yeni Nesil takımıyla kurulur. Varsayılan Klasik'tir; bu dosya diğer modüllerden önce yüklenir. */
const KD_YN=(()=>{try{return localStorage.getItem('kut_stil')==='yeni'&&!sessionStorage.getItem('kd_yn_hata')}catch(_){return false}})();
// Yeni Nesil kurulamazsa oyun siyah ekranda kalmaz: bu oturumda Klasik görünümle yeniden açılır.
function ynDus(e){console.error('Yeni Nesil görünüm açılamadı, Klasik görünüme dönülüyor',e);try{sessionStorage.setItem('kd_yn_hata',String(e?.message||e).slice(0,200))}catch(_){}location.reload();return new Promise(()=>{})}
// Işık çarpanları: Klasik'te hepsi 1'dir.
const KD_ISIK=KD_YN?{env:1.62,hemi:2.6,gun:1.10,poz:.03,sis:.55}:{env:1,hemi:1,gun:1,poz:0,sis:1};
