/* =================== SAVAŞ SESLERİ: insan nidası, tür tür canavar sesi (gerçek CC0 kayıtlar) =================== */
const kdKadin=()=>P.cls==='spi'||P.cls==='nin',kdNidaAcik=()=>P.opt?.nida!==false;
// Vuruşun kendisi duyulsun. Tekrarlayan çığlık yerine kısa nefes ve seyrek kuvvet sesi.
let kdSesSon=-Infinity;
function kdNida(buyuk,vol=buyuk?.22:.14){
 if(!kdNidaAcik()||dead||now-kdSesSon<(buyuk?.69:1.18))return false;
 const cat=kdKadin()?'effort_high':'effort_low';
 if(!SND.list[cat]?.length)return false;
 kdSesSon=now;return playSnd(cat,undefined,undefined,vol,buyuk?.96:1.02)
}
{const _b=basicAttack;basicAttack=function(){
 const old=ATK.start;_b();if(ATK.start===old||!ATK.on||ATK.ranged)return;
 const {actor,start,heavy,adim}=ATK;
 if(!heavy&&adim!==0)return;
 later(Math.max(.015,ATK.hitAt-now-.07),()=>{
  if(me===actor&&ATK.on&&ATK.start===start&&kdAttackable(ATK.t))kdNida(heavy)
 })
}}
// binek adımı: gerçek nal kaydı. Tırıs iki eşit vuruş, hızlı binekte üçlü dörtnal; ayı pençesi yumuşak basar.
const KD_NAL={donkey:[1.12,[.19,.21]],deer:[1.25,[.11,.12,.23]],buffalo:[.82,[.22,.25]],bear:[.86,[.15,.29],'pati']};let kdNalN=0;
{const _t=tickSteps;tickSteps=function(dt,mv){if(!mount)return _t(dt,mv);const q=KD_NAL[mount.id];if(!mv||dead||!q){stepT=0;return}stepT-=dt;if(stepT>0)return;const R_=q[1],k=kdNalN++%R_.length;stepT=R_[k];playSnd(q[2]||(inSafe()||znOn?'nal_tas':'nal_ot'),undefined,undefined,(k===0?.40:.31),q[0]*(k%2?1.05:.97))}}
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
 if(sert&&kdNidaAcik()&&!dead&&throttle('aci',3.4))kdNida(true,.15)
};
{const _o=optsHTML;optsHTML=function(){if(P.opt&&P.opt.nida===undefined)P.opt.nida=true;const h=_o.apply(this,arguments),i=h.indexOf('<h4>Savaş ve ekran</h4>'),n='<h4>Savaş ve ekran</h4>';return i<0?h:h.slice(0,i+n.length)+'<label class="chk"><input type="checkbox" data-opt="opt.nida" '+(kdNidaAcik()?'checked':'')+'> Karakterin vuruş ve acı sesleri</label>'+h.slice(i+n.length)}}
window.__ses={log:[],basla(){if(this.on)return;this.on=1;const p=playSnd;playSnd=function(c){const r=p.apply(this,arguments);window.__ses.log.push([+now.toFixed(2),c,r]);return r}},tur:()=>[...new Set(ents.filter(e=>e.kind!=='stone').map(e=>(cfgOf(e).name)+':'+kdSesTuru(e)))]};
