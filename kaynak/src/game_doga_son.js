// Sabit kamera: giriş sinematiği ve görüntü denetimi kullanır.
let kdKamSabit=null;
function kdKamUygula(){const k=kdKamSabit;if(!k)return;camera.position.copy(k.p);camera.up.set(0,1,0);camera.lookAt(k.t);if(k.f&&camera.fov!==k.f){camera.fov=k.f;camera.updateProjectionMatrix()}camera.updateMatrixWorld();csm?.update()}
window.__v={mat:()=>({waterMats,kdHdOut,kdGok,kdAir,scene,camera,renderer,THREE,COL,WF,Q,KD_KANAL}),kam:(p,t,f)=>{kdKamSabit=p?{p:new THREE.Vector3(...p),t:new THREE.Vector3(...t),f}:null},gY,H,waterY,riverX,sky:(w,h)=>{kdSetSky(w,h);for(let i=0;i<3;i++)kdTickSky(8)},git:(x,z)=>{P.x=x;P.z=z;P.y=gY(x,z)},ents:()=>ents,gizle:b=>{for(const e of document.querySelectorAll('body > *:not(canvas):not(script):not(style)'))if(!e.querySelector('canvas#c')&&!e.contains(renderer.domElement))e.style.visibility=b?'hidden':''},not:()=>renderer.info.render.calls+' '+renderer.info.render.triangles};

/* ---- gökyüzü kubbesi: son işlem kapalıyken (Düşük) aynı harita kubbeye çizilir ---- */
let kdKubbe=null;const kdPusRenk=new THREE.Color();
function kdKubbeKur(){const m=new THREE.ShaderMaterial({uniforms:{uGok:{value:null},s:{value:new THREE.Vector3()},gun:{value:new THREE.Color()},ge:{value:0},kap:{value:0},tm:{value:0},pus:{value:new THREE.Vector4()}},side:THREE.BackSide,depthWrite:false,depthTest:true,fog:false,toneMapped:false,
 vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:'varying vec3 d;uniform vec3 s,gun;uniform float ge,kap,tm;'+KD_GOK_SON+'uniform vec4 pus;void main(){vec3 n=normalize(d);gl_FragColor=vec4(mix(gokSon(n,s,gun,ge,kap,tm),pus.rgb,pus.a*(1.-smoothstep(.12,.34,n.y))),1.);}'});
 kdKubbe=new THREE.Mesh(new THREE.SphereGeometry(10,48,24),m);kdKubbe.frustumCulled=false;kdKubbe.renderOrder=-1000;kdKubbe.name='Gok Kubbesi';scene.add(kdKubbe)}
{const old=renderWorldFrame;renderWorldFrame=function(){kdKamUygula();const yel=started&&!KD_LAB&&kdHdYel(),kub=yel&&!kdHdOn();if(yel){kdGokTick();kdSuTick()}
 if(kub&&!kdKubbe)kdKubbeKur();if(kdKubbe){kdKubbe.visible=kub;if(kub){const U=kdKubbe.material.uniforms;U.uGok.value=kdGok.rt.texture;U.s.value.copy(sunOff).normalize();U.kap.value=Math.min(1,kdSky.now.c+kdSky.now.f*.6);U.tm.value=now%10000;kdGokGun(U);const F=kdPusRenk.copy(scene.fog.color).convertLinearToSRGB();U.pus.value.set(F.r,F.g,F.b,kdUfukVar()?1:0)}}
 return old()}}
