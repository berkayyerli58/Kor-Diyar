/* =================== BİNEK VE SİLAH KURALLARI =================== */
// Binekte: yürürken vurulmaz (başlamış vuruş serisinde yön tuşu yalnız döndürür), silahsız vurulmaz, yetenek kullanılmaz. Savaşçı silahsız yetenek kullanamaz.
const kdUyar=(k,t)=>{if(throttle('uyar'+k,1.6))log(t,'#ffbd84')};
{const _b=basicAttack;basicAttack=function(){if(mount){if(!P.eq?.silah){kdUyar('bs','Binek üzerinde silahsız vuramazsın. Önce silah kuşan.');return}if(moving||isMoveKey()&&!kdVurusSeri())return}return _b.apply(this,arguments)}}
function isMoveKey(){for(const k of MOVE_KEYS)if(keys[k])return true;return false}
{const _s=skill;skill=function(i){if(!dead&&!PAUSED&&SKILLS()[i]){if(mount){kdUyar('by','Binek üzerinde yetenek kullanılamaz. Ctrl+G ile in.');return}if(P.cls==='war'&&!P.eq?.silah){kdUyar('ss','Yetenek için önce silahını kuşan.');return}}return _s.apply(this,arguments)}}
{const _c=castAim;castAim=function(){if(mount){AIM=null;aoe.visible=false;return}return _c.apply(this,arguments)}}
// Ctrl+G: kuşanılı bineğe bin, yeniden basınca in. Binek inince de kuşanılı kalır.
function kdBinekTusu(){
 if(!started||dead||PAUSED)return;if(mount){ringFx(P.x,P.y+.2,P.z,2.4,0xffd27a,.5);rideMount(null);return}
 const id=P.binek,D=MOUNTS[id];if(!D){kdUyar('by0','Önce bir binek kuşanmalısın.');return}
 if(P.lvl<D.lvl){kdUyar('bys',D.n+' için seviye '+D.lvl+' gerekir.');return}P.mnt=id;kdPetPuff(P.x,P.y,P.z,0xffc56a,1,1.5);rideMount(id)}
mountSoon=kdBinekTusu;
addEventListener('keydown',e=>{if(e.code!=='KeyG'||!(e.ctrlKey||e.metaKey))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!typing(e))kdBinekTusu()},true);
