/* =================== SAVAŞ SESLERİ: insan nidası, tür tür canavar sesi (gerçek CC0 kayıtlar) =================== */
const kdKadin=()=>P.cls==='spi'||P.cls==='nin',kdNidaAcik=()=>P.opt?.nida!==false;
// nida: her vuruşta bir kez. Aynı kayıt art arda çalmaz; serinin son vuruşu ve yetenekler uzun nidadır.
let kdNidaSon='';
function kdSirali(cat,vol,rate){const L=SND.list[cat];if(!L?.length)return false;for(let i=0;i<L.length;i++)SND.list[cat+'#'+i]??=[L[i]];let i=RI(0,L.length-1);if(L.length>1&&cat+i===kdNidaSon)i=(i+1)%L.length;kdNidaSon=cat+i;return playSnd(cat+'#'+i,undefined,undefined,vol,rate)}
function kdNida(buyuk,vol=buyuk?.42:.32){if(!kdNidaAcik()||dead)return false;return kdSirali('nida_'+(kdKadin()?'k':'e')+(buyuk?'b':''),vol,P.cls==='mag'?1.06:1)}
{const _b=basicAttack;basicAttack=function(){const t=ATK.start;_b();if(ATK.start===t||!ATK.on)return;const son=ATK.clip==='kd_wsk_k4'||/atk3$|volley3$/.test(ATK.clip||''),s=ATK.start;later(Math.max(.02,ATK.hitAt-now-.10),()=>{if(ATK.start===s||now-s<.45)kdNida(son)})}}
// başka oyuncudan gelen sıralı ses adı burada da açılır
{const _p=playSnd;playSnd=function(cat,...a){const m=/^(nida_\w+)#(\d)$/.exec(cat||'');if(m&&!SND.list[cat]&&SND.list[m[1]]?.[m[2]])SND.list[cat]=[SND.list[m[1]][m[2]]];return _p.call(this,cat,...a)}}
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
// canavarın vuruşu: kısa bir gövde darbesi, üç vuruştan birinde kendi sesi, ara sıra karakterin acı sesi
monsterHitSnd=function(e){playSnd('sv_darbe',undefined,undefined,e.kind==='boss'||e.type==='zn_kralice'?.42:.24,R(.9,1.1));kdMobSes(e);
 if(kdNidaAcik()&&Math.random()<.3&&throttle('aci',2.4))playSnd(kdKadin()?'aci_k':'aci_e',undefined,undefined,.34,P.cls==='mag'?1.05:1)};
{const _o=optsHTML;optsHTML=function(){if(P.opt&&P.opt.nida===undefined)P.opt.nida=true;const h=_o.apply(this,arguments),i=h.indexOf('<h4>Savaş ve ekran</h4>'),n='<h4>Savaş ve ekran</h4>';return i<0?h:h.slice(0,i+n.length)+'<label class="chk"><input type="checkbox" data-opt="opt.nida" '+(kdNidaAcik()?'checked':'')+'> Karakterin vuruş ve acı sesleri</label>'+h.slice(i+n.length)}}
window.__ses={log:[],basla(){if(this.on)return;this.on=1;const p=playSnd;playSnd=function(c){const r=p.apply(this,arguments);window.__ses.log.push([+now.toFixed(2),c,r]);return r}},tur:()=>[...new Set(ents.filter(e=>e.kind!=='stone').map(e=>(cfgOf(e).name)+':'+kdSesTuru(e)))]};
