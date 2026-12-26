/* =================== NİNJA EKİPMAN AİLELERİ (222) ===================
   Aynı kademenin hançeri, yayı ve zırhı tek görsel tanımı paylaşır (tools/ekipman/nin_set.py boyar). Yalnız görünüştür:
   set bonusu, hasar ya da savunma eklemez; her parça başka kademeyle giyildiğinde kendi görünüşünü korur. */
const KD_NIN_AILE=[
 {id:'golge_ciragi',ad:'Gölge Çırağı',ener:0xc9d2da},{id:'kurt_disi',ad:'Kurt Dişi',ener:0xd8d2c0},{id:'akrep',ad:'Akrep',ener:0x35c06a},{id:'ay_hilali',ad:'Ay Hilali',ener:0x9fd0ff},
 {id:'zehirli_dis',ad:'Zehirli Diş',ener:0x28e070},{id:'golge_kanadi',ad:'Gölge Kanadı',ener:0x9a4dff},{id:'kanli_hilal',ad:'Kanlı Hilal',ener:0xe8242c},{id:'firtina',ad:'Fırtına Pençesi',ener:0x3aa4ff},
 {id:'altin_muhafiz',ad:'Altın Muhafız',ener:0xff9a30},{id:'cehennem',ad:'Cehennem Dişi',ener:0xff5a14},{id:'karanlik',ad:'Karanlık Hükümdar',ener:0x9a34ff},{id:'goksel',ad:'Göksel Pençe',ener:0x30e0e0},
 {id:'ejderha',ad:'Ejderha İmparatoru',ener:0xff4a20},{id:'kadim_kor',ad:'Kadim Kor Hükümdarı',ener:0xa24dff}];
// +0'dan +9'a: taş ve yiv ışığı, akan dalga, kenarda gezen ince enerji.
const KD_NIN_ISIK={baz:[.30,.33,.36,.46,.55,.72,.84,.98,1.12,1.30],dal:[0,0,0,0,0,.35,.55,.85,1.15,1.5],kenar:[0,0,0,0,0,0,.10,.17,.26,.36],zirh:[0,0,0,0,0,0,.04,.08,.12,.17]};
 // giyili zırhların kumaş salınımı
function kdNinSetMalz(m,tier,tur){
 if(m.userData.kdSet?.kdSe?.value?.isColor)return m.userData.kdSet;
 const u=m.userData.kdSet={kdSe:{value:new THREE.Color(KD_NIN_AILE[tier]?.ener??0xffffff)},kdSb:{value:.3},kdSd:{value:0},kdSk:{value:0},kdSp:{value:0},kdSh:{value:0},kdSt:kdGearClock},prev=m.onBeforeCompile,key=m.customProgramCacheKey?.call(m)||'',em=!!m.emissiveMap;
 delete m.userData.kdGear;
 m.onBeforeCompile=function(sh,r){prev?.call(this,sh,r);Object.assign(sh.uniforms,u);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kdYer;'+(tur==='zirh'?'attribute float _kumas;uniform float kdSt,kdSh;':''))
   .replace('#include <begin_vertex>','#include <begin_vertex>\nkdYer=position;'+(tur==='zirh'?`
 {float k=_kumas*_kumas,w=sin(kdSt*2.3+position.x*9.+position.y*5.)*.55+sin(kdSt*3.7-position.y*8.)*.45,on=step(0.,position.z);
 // Arka kumaş hızla geri savrulur; ön kumaş bacağa girmesin diye yalnız öne açılır.
 transformed.z+=k*(on*(.010+.010*w)-(1.-on)*(.012-.016*w+.17*kdSh));transformed.y+=k*(1.-on)*.05*kdSh;transformed.x+=k*w*.008;}`:''));
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 kdYer;uniform vec3 kdSe;uniform float kdSb,kdSd,kdSk,kdSp,kdSt;')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float yol=${tur==='yay'?'abs(kdYer.y)*1.7+kdSt*.55':tur==='zirh'?'-kdYer.y*.95+kdSt*.26+abs(kdYer.x)*.6':'-kdYer.y*2.1+kdSt*.62'};
 float dal=exp(-pow((fract(yol)-.5)/.17,2.)),nab=.88+.12*sin(kdSt*2.2+kdYer.y*7.);
 float merkez=${tur==='yay'?'kdSp*exp(-pow(kdYer.y/.24,2.))*1.5':'0.'};
 ${em?'vec3 iz=texture2D(emissiveMap,vEmissiveMapUv).rgb;totalEmissiveRadiance=iz*(kdSb*nab+kdSd*dal+merkez);':'totalEmissiveRadiance=vec3(0.);'}
 float yan=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),3.2);
 totalEmissiveRadiance+=kdSe*yan*kdSk*(.35+1.1*dal+merkez);}`)};
 m.customProgramCacheKey=()=>key+'|kd-nin-set-1'+tur+(em?1:0);m.needsUpdate=true;return u}
// Set renkleri artıya göre solmaz: +0'da doğal malzeme, yükseldikçe canlanır.
{const o=kdGearLook;kdGearLook=function(root,plus,armor=false){
 const p=Math.max(0,Math.min(9,plus|0));let var_=false;
 const kademe=n=>{const a=/^kd_silah_nin([hy])(\d+)$/.exec(n),b=/^KDArmor_nin_(\d+)$/.exec(n);return a?[+a[2],a[1]==='y'?'yay':'hancer']:b?[+b[1],'zirh']:null};
 const L=[];root?.traverse(q=>{if(!q.isMesh)return;let k=null;for(let a=q;a&&!k;a=a.parent)k=kademe(a.name)||(a===root?null:null);k=k||(q.userData.kdNinSet??null);if(!k)return;for(const m of Array.isArray(q.material)?q.material:[q.material])if(m?.isMeshStandardMaterial&&!m.transparent){L.push([m,k]);kdNinSetMalz(m,k[0],k[1]);var_=true}});
 o(root,plus,armor);if(!var_)return;
 for(const [m,k] of L){const g=m.userData.kdGear,u=m.userData.kdSet;if(!u)continue;if(g){g.kdSat.value=.96+.018*p;g.kdGain.value=.94+.014*p;g.kdRough.value=1.12-.028*p;g.kdRim.value=0;g.kdFlow.value=0;g.kdVein.value=0;g.kdMetal.value=0}
  m.envMapIntensity=(m.userData.kdEnv??1)*(1.15+.05*p);u.kdSb.value=Math.max(KD_NIN_ISIK.baz[p],k[0]>=9?.56:k[0]>=5?.42:0);u.kdSd.value=KD_NIN_ISIK.dal[p];u.kdSk.value=(k[1]==='zirh'?KD_NIN_ISIK.zirh:KD_NIN_ISIK.kenar)[p];if(m.emissiveMap){m.emissive.setHex(0xffffff);m.emissiveIntensity=1}}}}
// Yıldız ve kıvılcımlar da setin enerji rengini taşır.
{const o=kdGearGlintTone;kdGearGlintTone=function(root,L){let c=null;root?.traverse?.(q=>{const u=q.isMesh&&!Array.isArray(q.material)&&q.material?.userData?.kdSet;if(u&&!c)c=u.kdSe.value});if(!c)return o(root,L);return {...L,c:c.getHex(),h:c.clone().lerp(new THREE.Color(0xffffff),.72).getHex()}}}
// Zırh takılınca malzeme hemen set görünümüne geçer; +değeri sonraki karede kendi yolundan gelir.
{const o=kdArmorAttach;kdArmorAttach=function(actor,src,d,isPreview){o(actor,src,d,isPreview);const a=actor.kdArmor;if(!a||d.cls!=='nin')return;a.skin.name='KDArmor_nin';a.skin.userData.kdNinSet=[d.tier,'zirh'];kdGearLook(a.skin,0,true);a.look=undefined}}
// Kiriş gerildikçe ışık yayın ortasında toplanır, bırakınca söner.
{const o=kdNinKiris;kdNinKiris=function(r,cek){o(r,cek);r.holders[0]?.children[0]?.traverse(q=>{const u=q.isMesh&&q.material?.userData?.kdSet;if(u?.kdSp)u.kdSp.value=cek})}}
{const o=kdNinKusak;kdNinKusak=function(actor){o(actor);const u=actor?.kdArmor?.skin?.material?.userData?.kdSet,L=actor?.kdKusak;if(!u?.kdSh||!L)return;const h=Math.max(0,Math.min(1,(L.hiz||0)/7));u.kdSh.value+=(h-u.kdSh.value)*.08}}
