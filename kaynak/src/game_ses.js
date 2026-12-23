/* =================== SAVAŞ SESLERİ: insan nidası, tür tür canavar sesi (gerçek CC0 kayıtlar) =================== */
const kdKadin=()=>P.cls==='spi',kdNidaAcik=()=>P.opt?.nida!==false;
// nida: her vuruşta değil; serinin son vuruşunda ve yeteneklerde uzun, arada kısa
const KD_NIDA={ara:.95,oran:.42};let kdNidaT=0,kdNidaSon='';
function kdNida(buyuk,vol=buyuk?.46:.36){
 if(!kdNidaAcik()||dead||now<kdNidaT&&!buyuk||buyuk&&now<kdNidaT-KD_NIDA.ara*.5)return false;kdNidaT=now+KD_NIDA.ara*R(.85,1.4);
 return playSnd('nida_'+(kdKadin()?'k':'e')+(buyuk?'b':''),undefined,undefined,vol,P.cls==='mag'?1.06:1)}
{const _b=basicAttack;basicAttack=function(){const t=ATK.start;_b();if(ATK.start===t||!ATK.on)return;const son=ATK.clip==='kd_wsk_k4'||/atk3$/.test(ATK.clip||'');if(Math.random()<(son?.8:KD_NIDA.oran)){const s=ATK.start;later(Math.max(.02,ATK.hitAt-now-.11),()=>{if(ATK.start===s||now-s<.4)kdNida(son)})}}}
// tür: yırtıcı hırlar, otobur homurdanır, örümcek tıslar, ölü inler; kalanı yalnız darbe sesi verir
function kdSesTuru(e){const c=cfgOf(e)||{},s=(c.model||'')+' '+(c.name||'')+' '+(e.type||'');
 return e.kind==='stone'?'':/spider|örümcek|orumcek|^zn_|akrep| zn_/i.test(s)?'sv_orum':/zomb|skel|iskelet|kemik|lanet|ölü|undead/i.test(s)?'sv_olu':/geyi|karaca|keçi|teke|koyun|koç|boğa|domuz|manda|gergedan|stag|goat|sheep|buffalo/i.test(s)?'sv_ot':/wolf|hound|mastiff|lynx|leopard|lion|tiger|bear|kurt|köpek|kaplan|pars|vaşak|ayı|aslan|tilki/i.test(s)?'sv_kedi':e.quad||c.quad?'sv_ot':'sv_olu'}
let kdMobSesT=0;
function kdMobSes(e,oran=.3,vol=.34){
 if(!e||now<kdMobSesT||Math.random()>oran)return false;const t=kdSesTuru(e);if(!t||!throttle('ms'+(e.obj?.uuid||''),2.2))return false;
 kdMobSesT=now+.55;const boy=sizeOf(e)||1;return playSnd(t,e.x,e.z,vol,clamp(1.12-.10*(boy-1),.72,1.18)*R(.94,1.06))}
// canavarın vuruşu: kısa bir gövde darbesi, üç vuruştan birinde kendi sesi, ara sıra karakterin acı sesi
monsterHitSnd=function(e){playSnd('sv_darbe',undefined,undefined,e.kind==='boss'||e.type==='zn_kralice'?.42:.24,R(.9,1.1));kdMobSes(e);
 if(kdNidaAcik()&&Math.random()<.3&&throttle('aci',2.4))playSnd(kdKadin()?'aci_k':'aci_e',undefined,undefined,.34,P.cls==='mag'?1.05:1)};
{const _o=optsHTML;optsHTML=function(){if(P.opt&&P.opt.nida===undefined)P.opt.nida=true;const h=_o.apply(this,arguments),i=h.indexOf('<h4>Savaş ve ekran</h4>'),n='<h4>Savaş ve ekran</h4>';return i<0?h:h.slice(0,i+n.length)+'<label class="chk"><input type="checkbox" data-opt="opt.nida" '+(kdNidaAcik()?'checked':'')+'> Karakterin vuruş ve acı sesleri</label>'+h.slice(i+n.length)}}
window.__ses={log:[],basla(){if(this.on)return;this.on=1;const p=playSnd;playSnd=function(c){const r=p.apply(this,arguments);window.__ses.log.push([+now.toFixed(2),c,r]);return r}},tur:()=>[...new Set(ents.filter(e=>e.kind!=='stone').map(e=>(cfgOf(e).name)+':'+kdSesTuru(e)))]};
