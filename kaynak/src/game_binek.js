/* =================== BİNEK VE SİLAH KURALLARI =================== */
// Binekte: yürürken vurulmaz, silahsız vurulmaz, yetenek kullanılmaz. Savaşçı silahsız yetenek kullanamaz.
const kdUyar=(k,t)=>{if(throttle('uyar'+k,1.6))log(t,'#ffbd84')};
{const _b=basicAttack;basicAttack=function(){if(mount){if(!P.eq?.silah){kdUyar('bs','Binek üzerinde silahsız vuramazsın. Önce silah kuşan.');return}if(moving||isMoveKey())return}return _b.apply(this,arguments)}}
function isMoveKey(){for(const k of MOVE_KEYS)if(keys[k])return true;return false}
{const _s=skill;skill=function(i){if(!dead&&!PAUSED&&SKILLS()[i]){if(mount){kdUyar('by','Binek üzerinde yetenek kullanılamaz. Ctrl+G ile in.');return}if(P.cls==='war'&&!P.eq?.silah){kdUyar('ss','Yetenek için önce silahını kuşan.');return}}return _s.apply(this,arguments)}}
{const _c=castAim;castAim=function(){if(mount){AIM=null;aoe.visible=false;return}return _c.apply(this,arguments)}}
// Ctrl+G: son bineğe bin, yeniden basınca in. Seçili binek yoksa binebileceğin en iyisi seçilir.
function kdBinekTusu(){
 if(!started||dead||PAUSED)return;if(mount){rideMount(null);return}
 let id=P.mnt&&kdMountOwn(P.mnt)&&MOUNTS[P.mnt]?.lvl<=P.lvl?P.mnt:null;if(!id)id=Object.keys(MOUNTS).filter(k=>kdMountOwn(k)&&MOUNTS[k].lvl<=P.lvl).sort((a,b)=>MOUNTS[b].spd-MOUNTS[a].spd)[0];
 if(!id){kdUyar('by0','Binebileceğin bir binek yok. Tüccardan ya da seyisten alabilirsin.');return}kdMountCall(id)}
addEventListener('keydown',e=>{if(e.code!=='KeyG'||!(e.ctrlKey||e.metaKey))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!typing(e))kdBinekTusu()},true);
