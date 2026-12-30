/* Her yeteneğin kendi darbe izi. Vurulan her hedefte tek, kısa ömürlü bir düzlem çizilir;
   şekil yeteneğe, büyüklük ve parlaklık yeteneğin aşamasına bağlıdır. Hasarı etkilemez. */
// Shapes and dimensions only. Colour, intensity and lifetime come from the shared rank.
const KD_MAGE_MARK=Object.freeze({
 karakure:[7,0,0,2.5,.34],buzmizrak:[9,0,0,2.6,.40],golgepence:[2,0,0,2.25,.28],
 alevdarbe:[4,0,0,1.9,.36],ateshayalet_mermi:[4,0,0,1.35,.23],
 ruhpatl:[10,0,0,2.3,.37],golgezincir:[6,0,0,2.1,.28],bosluk:[7,0,0,3.2,.43],
 mageStaff:[8,0,0,1.65,.27]
});
const KD_HIT_FX=Object.freeze({// tür, koyu, açık, boy (m), süre (sn)
 kiyamet:[0,0x9a5a24,0xffc27a,3.5,.46],yeryuzu:[0,0x8a4a20,0xffa860,3.2,.44],
 celik:[1,0x3f86b8,0xcdf0ff,2.7,.30],hilal:[1,0x3f86b8,0xd9f2ff,3.0,.32],
 ofke:[2,0xb8321c,0xffb48a,3.3,.30],olumdansi:[2,0x9aa8c8,0xffffff,2.8,.24],ruhkesen:[2,0x3a90c0,0xbff0ff,3.2,.30],
 devkiran:[3,0xb87a1c,0xffe79a,4.3,.44],
 atesfirt:[4,0xc23a08,0xffb347,2.3,.38],buzmizrak:[9,0x3a3ab4,0xccdcff,2.6,.40],yildirim:[6,0x3b5fd8,0xdcefff,3.0,.26],golgepence:[2,0x4a1a8c,0xd6a0ff,2.0,.26],alevdarbe:[4,0xb02c06,0xffa63e,1.8,.40],meteor:[7,0xb02c06,0xffa63e,4.6,.55],
 ilahidarbe:[8,0x9a8adf,0xfff3c4,3.3,.46],ruhmizrak:[9,0x2a9a94,0xc2fff0,3.2,.38],ejderyankisi:[10,0x2f8a5a,0xffd272,3.6,.44],
 ejderalev:[4,0xb0381a,0xffa24a,2.4,.36],ruhpence:[10,0xa03a2a,0xffb070,3.0,.36]
});
const KD_HIT_FS=`
 varying vec2 vUv;uniform float uAge,uKind,uSeed,uPower;uniform vec3 uBase,uHi,uHitCore;
 float h1(float n){return fract(sin(n*91.7)*43758.5);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+i.y*57.+57.),d=h1(i.x+i.y*57.+58.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
 float cut(vec2 p,float a,float len,float w){float c=cos(a),s=sin(a);p=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);p.y+=.16*p.x*p.x;float t=1.-smoothstep(len*.35,len,abs(p.x));return exp(-pow(p.y/max(.004,w*t),2.))*t;}
 void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x),t=uAge,e=1.-pow(1.-t,3.),v=0.,k=0.;float s=uSeed*6.283;
 if(uKind<.5){float q=a*9./6.2832+uSeed*4.;float id=floor(q),m=abs(fract(q)-.5)*2.;float L=(.45+.5*h1(id+uSeed*9.))*e;float jag=.14*(n2(vec2(r*9.,id*3.))-.5);k=exp(-pow((1.-m+jag)*r*1.7/(.05*(1.-r*.8)),2.))*step(r,L)*1.2;float d=exp(-pow((r-.72*e)/.16,2.))*n2(p*5.+s)*smoothstep(.25,-.5,p.y);v=k+d*.95+exp(-r*r*16.)*(1.-t);}
 else if(uKind<1.5){for(int i=0;i<2;i++){float A=mod(a+s+t*7.+float(i)*3.1416,6.2832)/6.2832;float R=.44+.32*e;v+=exp(-pow((r-R)/(.012+.075*A),2.))*A*A*smoothstep(1.,.93,A);}k=v*v*.7;v+=exp(-r*r*30.)*(1.-t)*.6;}
 else if(uKind<2.5){float g=s;float c=cut(p,g,.35+.65*e,.075*(1.-t*.7));k=cut(p,g,.35+.62*e,.022);v=c+k;v+=cut(p-.05,g+.07,.7*e,.02)*.6;float sp=pow(n2(vec2(a*14.,r*5.-t*7.)),7.)*3.;v+=sp*(1.-r)*.9;}
 else if(uKind<3.5){float g=1.42+.3*(uSeed-.5);k=cut(p,g,.3+.7*e,.028);v=cut(p,g,.35+.65*e,.10*(1.-t*.6))+k*1.3;v+=cut(p,g+1.57,.42*e,.018)*.8;float q=a*16./6.2832;float id=floor(q);float R=(.35+.6*h1(id+s))*e;v+=exp(-pow((r-R)/.05,2.))*exp(-pow((fract(q)-.5)*5.,2.))*.9;}
 else if(uKind<4.5){float y=p.y*.5+.5;float f=n2(vec2(p.x*4.+s,p.y*3.-t*5.))*.6+n2(vec2(p.x*9.,p.y*6.-t*9.+s))*.4;float w=(1.-y)*.62+.06;float b=1.-smoothstep(w*.35,w,abs(p.x+(f-.5)*.35));v=b*smoothstep(.22,.72,f+.35*(1.-y))*(1.-smoothstep(.55,1.,y));k=v*(1.-y)*b*.7;}
 else if(uKind<5.5){float q=a*8./6.2832+uSeed*3.;float id=floor(q),m=abs(fract(q)-.5)*2.;float L=(.5+.48*h1(id*1.7+uSeed*5.))*min(1.,e*1.35);float w=.52*(1.-r/max(.05,L));float sh=step(1.-m,0.)*0.+smoothstep(0.,.05,w-(m))*step(r,L);float fac=mix(.45,1.,step(.5,fract(q)));v=sh*fac*.85;k=exp(-pow((m)/.10,2.))*sh*.8;v+=exp(-pow((r-.8*e)/.03,2.))*.55*n2(p*9.+s);}
 else if(uKind<6.5){float fl=.55+.45*step(.35,h1(floor(t*16.)+s));for(int i=0;i<5;i++){float g=s+float(i)*1.2566+.5*h1(float(i)+s);float c=cos(g),q=sin(g);vec2 z=vec2(c*p.x+q*p.y,-q*p.x+c*p.y);float J=(n2(vec2(z.x*9.+s*3.,float(i)*7.+floor(t*12.)))-.5)*.30*smoothstep(0.,.25,z.x);float on=step(0.,z.x)*(1.-smoothstep(.55,.95,z.x));k+=exp(-pow((z.y-J)/.016,2.))*on;v+=exp(-pow((z.y-J)/.065,2.))*on*.45;}v=(v+k)*fl+exp(-r*r*22.)*(1.-t);}
 else if(uKind<7.5){float f=n2(p*3.4+s)*.55+n2(p*8.-t*3.)*.45;float R=.30+.58*e;float b=1.-smoothstep(R*.55,R,r+(f-.5)*.42);v=b*(.45+f)*(1.-t*.55)+exp(-pow((r-.90*e)/.035,2.))*.5;k=exp(-r*r*9.)*(1.-t)*1.3+b*pow(f,3.);}
 else if(uKind<8.5){float R=.62*e;float pet=abs(cos(a*4.+.4*t));float pr=R*(.45+.55*pet);v=exp(-pow((r-pr)/.030,2.))*.9+(1.-smoothstep(pr*.3,pr,r))*.28;float pet2=abs(sin(a*4.));v+=exp(-pow((r-R*1.35*(.6+.4*pet2))/.02,2.))*.5;k=exp(-pow(p.x/.045,2.))*(1.-abs(p.y))*(1.-t)*1.2+exp(-r*r*26.);}
 else if(uKind<9.5){for(int i=0;i<3;i++){float A=mod(a*-1.+s+t*5.+float(i)*2.094+r*2.6,6.2832)/6.2832;v+=exp(-pow((r-(.22+.62*e)*(.55+.45*A))/(.016+.05*A),2.))*A*smoothstep(1.,.9,A);}k=v*v*.45;}
 else{for(int i=0;i<3;i++){float o=(float(i)-1.)*.27;vec2 z=p+vec2(o*.8,-o*.35);float c=cut(z,-.95+.12*(uSeed-.5),.25+.62*e,.055*(1.-t*.55));v+=c;k+=cut(z,-.95+.12*(uSeed-.5),.25+.6*e,.016);}v+=exp(-pow((r-.82*e)/.05,2.))*.35*n2(p*6.+s);}
 float f=smoothstep(0.,.05,t)*(1.-smoothstep(.45,1.,t))*(1.-smoothstep(.86,1.,r));
 vec3 c=mix(uBase,uHi,clamp(v*.85,0.,1.));c=mix(c,uHitCore,clamp(k*.75,0.,.9));
 gl_FragColor=vec4(c,min(.96,(v+k*.6)*f*uPower));}
`;
let kdHitGate=0,kdHitCount=0,kdHitSeq=0;
function kdHitFx(id,lv,x,y,z,dir=0,k=1){
 const mage=Object.hasOwn(KD_MAGE_MARK,id),d=mage?KD_MAGE_MARK[id]:KD_HIT_FX[id];if(!d||![x,y,z].every(Number.isFinite))return;
 if(now-kdHitGate>.12||now<kdHitGate){kdHitGate=now;kdHitCount=0}if(++kdHitCount>7)return;
 const kd_=kdSkillRank(lv||1),asa=id==='mageStaff'?KD_ASA_RENK[kd_.index]:null,rank=asa?{...kd_,base:asa[0],hi:asa[1],core:asa[2]}:kd_,seed=d[0]===2?[.40,.87,.03][kdHitSeq++%3]:(kdHitSeq++*.618)%1,size=d[3]*(.86+.13*rank.index)*k;
 const spin=mage||id==='celik'&&rank.index>0;
 const m=new THREE.Mesh(KD_MAGIC_ORB_GEO,kdFxMaterial({base:new THREE.Color(spin?rank.base:d[1]),hi:new THREE.Color(spin?rank.hi:d[2])},KD_FX_VS,KD_HIT_FS,{uHitCore:{value:new THREE.Color(mage?rank.core:0xffffff)},uKind:{value:d[0]},uSeed:{value:seed},uPower:{value:mage?rank.power:.92+.10*rank.index}}));
 m.name='kd_hit_'+id;m.position.set(x,d[0]===4?y+.35:y,z);m.renderOrder=9;
 // Kameraya biraz yaklaşır; yaratığın gövdesi izi kapatmaz.
 const c=camera.position,L=Math.hypot(c.x-x,c.y-y,c.z-z)||1,o=Math.min(1.1,L*.2);m.position.x+=(c.x-x)/L*o;m.position.y+=(c.y-y)/L*o;m.position.z+=(c.z-z)/L*o;
 kdFxAdd(m,d[4]*rank.life,false,q=>q.quaternion.copy(camera.quaternion),{priority:1});m.scale.setScalar(size);m.quaternion.copy(camera.quaternion);
}
