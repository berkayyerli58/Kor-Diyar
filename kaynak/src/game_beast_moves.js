/* Dört ayaklıların saldırı kitaplığı. Her hareket: süre, vuruş anı (0-1), anahtar duruşlar.
   Uzunluklar gövde ölçüsünde, ayak değerleri bacak boyu oranındadır. rear: arka ayaklar üstünde şaha kalkma açısı.
   sag/sol: ön ayaklar, ark: arka ayaklar → [ileri, yukarı, bilek açısı, bacak toplama]. Bir tür en az dört hareket kullanır. */
const KD_MOVES={
 // --- köpekgiller
 isirSilkele:[1.15,.34,[[.18,{z:-.07,rx:-.05,nx:-.14,ty:.2}],[.34,{z:.11,nx:.30,hx:-.10,rx:.03,ty:-.2}],[.46,{z:.07,nx:.22,ny:.34,hz:.32,cy:.06}],[.58,{z:.05,nx:.22,ny:-.34,hz:-.32,cy:-.06}],[.70,{z:.03,nx:.16,ny:.22,hz:.18}]]],
 yandanKap:[.92,.44,[[.24,{z:-.03,ny:-.50,cy:-.16,hz:-.16,ty:.35}],[.44,{z:.08,ny:.40,cy:.20,hz:.34,nx:.14,ty:-.4,sag:[.35,0,0,0]}],[.62,{z:.05,ny:.26,cy:.12,hz:.14,nx:.08,sag:[.35,0,0,0]}]]],
 ciftIsir:[1.10,.28,[[.14,{z:-.05,nx:-.12,hx:.06}],[.28,{z:.09,nx:.26,hx:-.12,ny:.16}],[.42,{z:-.02,nx:-.12,hx:.08,ny:.05}],[.56,{z:.11,nx:.28,hx:-.12,ny:-.20,hz:-.18}],[.70,{z:.05,nx:.08}]]],
 atil:[1.25,.46,[[.22,{z:-.12,rx:-.05,y:0,nx:.10,tx:-.1}],[.34,{rear:.44,z:.05,y:.07,nx:.02,tx:.3,sag:[.55,.55,-.2,.28],sol:[.45,.45,-.2,.28],ark:[-.10,0,.2]}],[.46,{rear:.10,z:.24,y:.09,nx:.22,hx:-.14,tx:.3,sag:[.75,.30,-.4,.02],sol:[.60,.22,-.4,.02],ark:[-.30,.16,.5]}],[.58,{z:.20,rx:.05,nx:.20,hx:-.05}],[.74,{z:.10,nx:.04}]]],
 omuzVur:[1.05,.42,[[.24,{z:-.08,ry:.16,cy:.16,ny:-.34,nx:.12}],[.42,{z:.15,ry:-.20,cy:-.20,cz:.10,rz:.06,ny:.42,nx:.16,sol:[.35,0,0,0]}],[.58,{z:.11,ry:-.14,cy:-.10,ny:.26,sol:[.35,0,0,0]}]]],
 isirCek:[1.35,.28,[[.14,{z:-.05,nx:-.10}],[.28,{z:.12,nx:.32,hx:-.12}],[.42,{z:.01,nx:.26,hx:-.20,rx:-.05,ny:.12}],[.52,{z:.05,nx:.30,ny:-.10}],[.66,{z:-.07,nx:.22,hx:-.22,rx:-.06,ny:-.14}],[.80,{z:-.04,nx:.05}]]],
 ustuneCik:[1.30,.42,[[.18,{z:-.05,rx:-.04,nx:.08}],[.34,{rear:.74,z:.03,nx:.36,sag:[.55,.95,.1,.40],sol:[.55,.85,.1,.40]}],[.42,{rear:.62,z:.10,nx:.52,hx:-.12,sag:[.95,.80,-.5,.06],sol:[.95,.70,-.5,.06]}],[.56,{rear:.52,z:.09,nx:.40,ny:.24,sag:[.85,.60,-.4,.10],sol:[.85,.52,-.4,.10]}],[.76,{rear:.06,z:.02,nx:.05}]]],
 // --- kediler
 pence:[.95,.42,[[.24,{rx:-.05,cy:.26,cz:.05,ny:-.14,ty:.3,sag:[-.05,.62,.6,.50]}],[.42,{z:.06,cy:-.30,ny:.18,nx:.06,ty:-.3,sag:[.90,.52,-.5,.02]}],[.54,{z:.05,cy:-.36,ny:.20,sag:[.62,.14,-.3,.10]}],[.72,{cy:-.10,sag:[.20,.06,0,.06]}]]],
 ciftPence:[1.30,.28,[[.14,{cy:.24,ny:-.14,sag:[0,.60,.6,.48]}],[.28,{z:.05,cy:-.28,ny:.16,ty:.3,sag:[.90,.50,-.5,.02]}],[.42,{cy:-.26,ny:.14,sol:[0,.60,.6,.48],sag:[.2,0,0,0]}],[.58,{z:.08,cy:.30,ny:-.18,ty:-.3,sol:[.92,.50,-.5,.02]}],[.72,{z:.04,cy:.18,sol:[.45,.08,-.2,.08]}]]],
 sahPence:[1.45,.46,[[.20,{z:-.04,rx:-.04}],[.36,{rear:.82,nx:.36,hx:-.05,tx:.2,sag:[.40,1.15,.5,.50],sol:[.35,1.05,.5,.50]}],[.46,{rear:.46,z:.10,nx:.48,hx:-.14,sag:[1.0,.75,-.5,.02],sol:[.95,.62,-.5,.02]}],[.58,{rear:.08,z:.12,nx:.26,sag:[.5,.06,-.2,.06],sol:[.4,.04,-.2,.06]}],[.74,{z:.05,nx:.06}]]],
 pusuAtil:[1.45,.52,[[.20,{z:-.10,rx:.02,nx:.16,hx:-.14,ty:.35}],[.30,{z:-.12,rx:.02,nx:.16,hx:-.14,ty:-.35}],[.42,{rear:.52,z:.08,y:.11,nx:.02,tx:.35,sag:[.70,.75,.1,.30],sol:[.70,.70,.1,.30],ark:[-.20,.10,.4]}],[.52,{rear:.06,z:.27,y:.10,nx:.24,hx:-.16,tx:.3,sag:[1.0,.40,-.6,.02],sol:[1.0,.36,-.6,.02],ark:[-.40,.22,.6]}],[.64,{z:.22,rx:.05,nx:.22}],[.80,{z:.08,nx:.04}]]],
 bogazla:[1.40,.32,[[.16,{z:-.06,nx:-.10,ny:-.12}],[.32,{z:.12,nx:.28,hz:.55,ny:.16}],[.46,{z:.08,nx:.34,hz:.62,cz:.08,ny:.26}],[.58,{z:.05,nx:.36,hz:.50,ny:-.10}],[.70,{z:.00,nx:.30,hz:.60,ny:.14,rx:-.04}],[.84,{z:-.02,nx:.06,hz:.10}]]],
 // --- geyikler
 boynuzKanca:[1.15,.46,[[.26,{z:-.05,nx:.40,hx:.34,rx:.02}],[.38,{z:.07,nx:.46,hx:.32}],[.46,{z:.12,nx:.05,hx:.02,rx:-.04}],[.58,{z:.08,nx:-.36,hx:-.24,rx:-.05}],[.74,{nx:-.12,hx:-.06}]]],
 boynuzSavur:[1.25,.40,[[.22,{nx:.34,hx:.26,ny:-.50,cy:-.14}],[.40,{z:.07,nx:.38,hx:.26,ny:.48,cy:.18,hz:.12}],[.60,{z:.05,nx:.34,hx:.24,ny:-.40,cy:-.14,hz:-.12}],[.78,{nx:.14,ny:.08}]]],
 sahToynak:[1.60,.50,[[.18,{z:-.04,nx:-.10}],[.32,{rear:.74,nx:.22,sag:[.45,.95,.8,.55],sol:[.35,.85,.8,.55]}],[.41,{rear:.80,z:.02,nx:.26,sag:[.95,1.00,-.2,.06],sol:[.35,.90,.9,.58]}],[.50,{rear:.74,z:.06,nx:.28,sag:[.35,.85,.9,.55],sol:[1.0,.95,-.2,.06]}],[.64,{rear:.30,z:.07,nx:.18,sag:[.5,.40,.1,.20],sol:[.5,.35,.1,.20]}],[.74,{z:.03,nx:.05}]]],
 toynakVur:[1.10,.44,[[.24,{rx:-.05,nx:-.10,sag:[.20,.70,1.0,.62]}],[.36,{rx:-.04,z:.03,sag:[.60,.85,.1,.36]}],[.44,{z:.06,nx:.14,rx:.02,sag:[.72,.10,-.2,.02]}],[.60,{z:.04,sag:[.40,0,0,0]}]]],
 cifte:[1.55,.52,[[.14,{ry:.9,y:.02,ny:.3}],[.30,{ry:Math.PI,nx:.18}],[.42,{ry:Math.PI,kick:.26,nx:.30,ark:[.05,.55,-.3]}],[.52,{ry:Math.PI,kick:.40,nx:.34,tx:.4,ark:[-1.05,1.00,.9]}],[.62,{ry:Math.PI,kick:.16,nx:.16,ark:[-.2,.30,.2]}],[.72,{ry:Math.PI}],[.88,{ry:Math.PI*2-.7,y:.02}],[1,{ry:Math.PI*2}]]],
 // --- koç ve teke
 tos:[1.35,.48,[[.22,{z:-.14,nx:-.10,rx:-.03}],[.36,{z:-.12,nx:.42,hx:.34}],[.48,{z:.22,nx:.46,hx:.32,rx:.04}],[.56,{z:.12,nx:.30,hx:.20,rx:-.03}],[.72,{z:.03,nx:-.06}]]],
 ciftTos:[1.30,.30,[[.14,{z:-.07,nx:.10}],[.30,{z:.13,nx:.48,hx:.32}],[.44,{z:-.05,nx:.02,hx:.06}],[.60,{z:.15,nx:.50,hx:.34,ny:.14}],[.76,{z:.04,nx:.06}]]],
 dikTos:[1.60,.54,[[.18,{z:-.05,nx:-.06}],[.38,{rear:.86,nx:.30,hx:.12,sag:[.30,.80,.9,.58],sol:[.30,.75,.9,.58]}],[.46,{rear:.84,nx:.56,hx:.30,sag:[.30,.80,.9,.58],sol:[.30,.75,.9,.58]}],[.54,{rear:.18,z:.16,nx:.62,hx:.38,sag:[.45,.18,.1,.10],sol:[.45,.16,.1,.10]}],[.66,{z:.12,nx:.34,hx:.18}],[.80,{z:.04}]]],
 // --- sığırlar ve gergedan
 eseleTos:[1.85,.60,[[.10,{nx:.24,hx:.14,sag:[.30,.22,.4,.20]}],[.20,{nx:.28,hx:.16,sag:[-.45,.02,.6,.02]}],[.30,{nx:.28,hx:.16,sag:[.30,.22,.4,.20]}],[.40,{z:-.06,nx:.30,hx:.18,sag:[-.45,.02,.6,.02]}],[.49,{z:-.07,nx:.38,hx:.24}],[.60,{z:.20,nx:.34,hx:.14,rx:.03}],[.70,{z:.13,nx:-.16,hx:-.16,rx:-.04}],[.84,{z:.03,nx:-.04}]]],
 agirSavur:[1.40,.42,[[.24,{nx:.28,hx:.16,ny:-.42,cy:-.12,rz:-.03}],[.42,{z:.08,nx:.26,hx:.10,ny:.46,cy:.18,hz:.16,rz:.04,sol:[.3,0,0,0]}],[.58,{z:.06,nx:.10,ny:.36,cy:.12,hz:.10,sol:[.3,0,0,0]}],[.76,{ny:.06}]]],
 ez:[1.55,.48,[[.18,{z:-.04,nx:.06}],[.36,{rear:.46,nx:.16,sag:[.35,.72,.7,.42],sol:[.30,.66,.7,.42]}],[.48,{z:.07,rx:.04,nx:.22,sag:[.35,0,0,0],sol:[.30,0,0,0]}],[.54,{z:.07,y:.012,rx:.02,nx:.14,sag:[.35,0,0,0],sol:[.30,0,0,0]}],[.72,{z:.03}]]],
 kaldir:[1.35,.46,[[.26,{z:-.06,nx:.26,hx:.26}],[.38,{z:.10,nx:.32,hx:.24}],[.46,{z:.16,nx:-.02,hx:-.06,rx:-.03}],[.58,{z:.12,nx:-.32,hx:-.30,rx:-.06}],[.76,{z:.02,nx:-.08}]]],
 // --- ayı, tilki, domuz
 ayiSah:[1.90,.52,[[.16,{z:-.04}],[.34,{rear:.86,nx:.44,sag:[.40,1.25,.4,.45],sol:[.35,1.20,.4,.45],ark:[0,0,.16]}],[.43,{rear:.90,nx:.42,cy:.14,hx:-.10,sag:[.20,1.40,.6,.40],sol:[.40,1.20,.4,.45],ark:[0,0,.16]}],[.52,{rear:.70,z:.10,nx:.50,cy:-.24,sag:[1.05,.80,-.5,.02],sol:[.45,.95,.3,.40],ark:[0,0,.10]}],[.64,{rear:.16,z:.12,nx:.22,cy:-.10,sag:[.5,.10,-.2,.05],sol:[.4,.12,0,.10]}],[.78,{z:.05}]]],
 tilkiDal:[1.40,.56,[[.20,{z:-.08,nx:-.06,hx:.10,ty:.3}],[.36,{rear:.60,z:.04,y:.22,nx:.10,tx:.2,sag:[.40,.90,.6,.50],sol:[.40,.85,.6,.50],ark:[-.10,.40,.5]}],[.46,{z:.16,y:.30,rx:.10,nx:.30,hx:.10,tx:.3,sag:[.50,.95,.2,.35],sol:[.50,.90,.2,.35],ark:[-.35,.95,.6]}],[.56,{z:.25,y:.05,rx:.14,nx:.42,hx:.10,tx:.4,sag:[.75,.12,-.2,.10],sol:[.65,.10,-.2,.10],ark:[-.30,.40,.6]}],[.68,{z:.20,nx:.30,hx:.06}],[.84,{z:.06}]]],
 disSavur:[1.00,.42,[[.22,{z:-.05,nx:.20,hx:.16,ny:-.24}],[.34,{z:.07,nx:.24,hx:.14,ny:-.10}],[.42,{z:.11,nx:-.04,hx:-.08,ny:.26,hz:.24}],[.56,{z:.08,nx:-.20,hx:-.16,ny:.34,hz:.26}],[.74,{ny:.05}]]]
};
// Her türün kendi sırası. İlk ikisi atk1/atk2, sonuncusu güçlü vuruş (atk3); aradakiler atk4 ve sonrası.
const KD_STYLES={
 grey_wolf:['isirSilkele','yandanKap','ciftIsir','atil'],white_hound:['ciftIsir','isirCek','ustuneCik','atil'],mastiff:['omuzVur','isirCek','ustuneCik','isirSilkele','atil'],fox:['ciftIsir','yandanKap','tilkiDal'],
 lynx:['ciftPence','yandanKap','sahPence','pusuAtil'],lioness:['pence','bogazla','ciftPence','sahPence'],spotted_leopard:['pence','yandanKap','bogazla','pusuAtil'],snow_leopard:['bogazla','yandanKap','isirSilkele','sahPence'],tiger:['ciftPence','bogazla','pence','pusuAtil','sahPence'],
 red_stag:['boynuzKanca','boynuzSavur','toynakVur','sahToynak'],mane_stag:['boynuzSavur','tos','boynuzKanca','sahToynak'],white_stag:['boynuzKanca','sahToynak','boynuzSavur','cifte'],fawn:['toynakVur','sahToynak','cifte'],
 ibex:['ciftTos','boynuzSavur','toynakVur','dikTos'],black_goat:['tos','boynuzKanca','cifte','dikTos'],curl_ram:['tos','ciftTos','cifte','dikTos'],black_sheep:['ciftTos','toynakVur','tos'],
 aurochs:['agirSavur','kaldir','ez','eseleTos'],longhorn:['agirSavur','boynuzSavur','cifte','eseleTos'],buffalo:['kaldir','agirSavur','ez','eseleTos'],red_bull:['eseleTos','kaldir','cifte','ez'],rhino:['kaldir','agirSavur','ez','eseleTos'],
 forest_bear:['pence','isirCek','ciftPence','ayiSah'],pig:['disSavur','tos','yandanKap','eseleTos']
};
const kdMoveName=(i,n)=>i===n-1?'atk3':i<2?'atk'+(i+1):'atk'+(i+2);
function kdMoveSample(keys,u){
 let a=[0,{}],b=null;for(const k of keys){if(k[0]>=u){b=k;break}a=k}if(!b)b=[1,keys.at(-1)[0]>=1?keys.at(-1)[1]:{}];
 const t=THREE.MathUtils.smoothstep(u,a[0],b[0]),o={};
 for(const k of new Set([...Object.keys(a[1]),...Object.keys(b[1])])){const p=a[1][k],q=b[1][k];if(Array.isArray(p||q)){const P=p||[0,0,0,0],Q=q||[0,0,0,0];o[k]=[0,1,2,3].map(i=>(P[i]||0)+((Q[i]||0)-(P[i]||0))*t)}else o[k]=(p||0)+((q||0)-(p||0))*t}
 return o;
}
