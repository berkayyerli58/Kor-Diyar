/* =================== GERÇEK SES KÜTÜPHANESİ (Kenney, CC0) =================== */
(async()=>{try{const r=await cachedFetch('assets/sfx/index.json');const idx=await r.json();for(const [cat,files] of Object.entries(idx))loadSnd(cat,files)}catch(e){}})();
{const t0={...sfx};
 sfx.hit=()=>{playSnd('hit',undefined,undefined,.7)||t0.hit()};
 sfx.crit=()=>{playSnd('metal',undefined,undefined,.8)||t0.crit();playSnd('hit',undefined,undefined,.6)};
 sfx.drop=()=>{playSnd('loot',undefined,undefined,.6)||t0.drop()}}
let stepT=0;function tickSteps(dt,mv){if(!mv||dead){stepT=0;return}stepT-=dt;if(stepT<=0){const walk=keys.ShiftLeft||keys.ShiftRight;stepT=walk?.55:.34;playSnd(inSafe()?'step_stone':'step_grass',undefined,undefined,.28)}}
