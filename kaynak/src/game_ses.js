/* =================== SAVAŞ SESLERİ: insan nidası, tür tür canavar sesi (lisanslı insan kayıtları) =================== */
const kdKadin=()=>P.cls==='spi'||P.cls==='nin',kdNidaAcik=()=>P.opt?.nida!==false;
// Saldırı başına tek nefes. Hasar gören düşman sayısı ses sayısını değiştirmez.
const kdNidaTon={war:1,mag:1,spi:1,nin:1};
function kdNida(buyuk,vol=buyuk?.30:.19,tur='skill',adim=0){
 if(!kdNidaAcik()||dead)return false;
 const id=P.cls;
 if((id==='nin'||id==='war')&&tur==='duz'&&!buyuk&&adim>=0&&adim<3)
  return playSnd('nida_'+id+'_'+(adim+1),undefined,undefined,vol,1);
 const bank=tur==='aci'?'aci_'+id:tur==='sessiz'?'effort_'+id:'nida_'+id+(buyuk?'_agir':'');
 const rate=(kdNidaTon[id]||1)*(tur==='aci'&&buyuk&&id==='spi'?.99:1);
 return playSnd(bank,undefined,undefined,vol,rate)
}
{const onceki=atkLand;atkLand=function(){
 if(!dead&&ATK.actor===me&&kdNidaAcik()){
  const son=!!ATK.heavy;
  const vol=P.cls==='war'&&!ATK.ranged?(son?.34:.26):(son?.265:ATK.ranged?.17:.20);
  kdNida(son,vol,'duz',ATK.adim||0)
 }
 return onceki.apply(this,arguments)
}}
// binek adımı: gerçek nal kaydı. Tırıs iki eşit vuruş, hızlı binekte üçlü dörtnal; ayı pençesi yumuşak basar.
const KD_NAL={donkey:[1.12,[.19,.21]],deer:[1.25,[.11,.12,.23]],buffalo:[.82,[.22,.25]],bear:[.86,[.15,.29],'pati']};let kdNalN=0;
{const _t=tickSteps;tickSteps=function(dt,mv){if(!mount)return _t(dt,mv);const q=KD_NAL[mount.id];if(!mv||dead||!q){stepT=0;return}stepT-=dt;if(stepT>0)return;const R_=q[1],k=kdNalN++%R_.length;stepT=R_[k];playSnd(q[2]||(inSafe()||znOn||kuOn?'nal_tas':'nal_ot'),undefined,undefined,(k===0?.40:.31),q[0]*(k%2?1.05:.97))}}
// tür: yırtıcı hırlar, otobur homurdanır, örümcek tıslar, ölü inler; kalanı yalnız darbe sesi verir
function kdSesTuru(e){const c=cfgOf(e)||{},s=(c.model||'')+' '+(c.name||'')+' '+(e.type||'');
 return e.kind==='stone'?'':/spider|örümcek|orumcek|^zn_|akrep| zn_/i.test(s)?'sv_orum':/zomb|skel|iskelet|kemik|lanet|ölü|undead/i.test(s)?'sv_olu':/geyi|karaca|keçi|teke|koyun|koç|boğa|domuz|manda|gergedan|stag|goat|sheep|buffalo/i.test(s)?'sv_ot':/wolf|hound|mastiff|lynx|leopard|lion|tiger|bear|kurt|köpek|kaplan|pars|vaşak|ayı|aslan|tilki/i.test(s)?'sv_kedi':e.quad||c.quad?'sv_ot':'sv_olu'}
let kdMobSesT=0;
function kdMobSes(e,oran=.3,vol=.34){
 if(!e||now<kdMobSesT||Math.random()>oran)return false;const t=kdSesTuru(e);if(!t||!throttle('ms'+(e.obj?.uuid||''),2.2))return false;
 kdMobSesT=now+.55;const boy=sizeOf(e)||1;return playSnd(t,e.x,e.z,vol,clamp(1.12-.10*(boy-1),.72,1.18)*R(.94,1.06))}
// Kalabalıkta da tek darbe. Aynı karede uzun bas ve tiz şaplak üst üste binmez.
monsterHitSnd=function(e,heavy=false){
 if(!e||!throttle('kdGelenDarbe',.18))return;
 const sert=heavy||e.kind==='boss'||e.elite||e.type==='zn_kralice';
 playSnd('sv_darbe',e.x,e.z,sert?.31:.20,sert?.79:.93);
 kdMobSes(e,sert?.23:.10,.18);
 };
function kdYaraSes(d,fatal){
 if(!kdNidaAcik()||!(d>0))return;
 const ratio=d/Math.max(1,S.hp),hard=ratio>=.15;
 if(fatal){
  const cat='olum_'+P.cls;
  playSnd(cat,undefined,undefined,.39,1);return
 }
 if(!throttle('aci',hard?1.5:.8))return;
 kdNida(hard,ratio<.05?.095:ratio<.15?.16:ratio<.30?.23:.31,ratio<.05?'sessiz':'aci')
};
{const _o=optsHTML;optsHTML=function(){if(P.opt&&P.opt.nida===undefined)P.opt.nida=true;const h=_o.apply(this,arguments),i=h.indexOf('<h4>Savaş ve ekran</h4>'),n='<h4>Savaş ve ekran</h4>';return i<0?h:h.slice(0,i+n.length)+'<label class="chk"><input type="checkbox" data-opt="opt.nida" '+(kdNidaAcik()?'checked':'')+'> Karakterin vuruş ve acı sesleri</label>'+h.slice(i+n.length)}}
window.__ses={log:[],basla(){if(this.on)return;this.on=1;const p=playSnd;playSnd=function(c){const r=p.apply(this,arguments);window.__ses.log.push([+now.toFixed(2),c,r]);return r}},tur:()=>[...new Set(ents.filter(e=>e.kind!=='stone').map(e=>(cfgOf(e).name)+':'+kdSesTuru(e)))]};
