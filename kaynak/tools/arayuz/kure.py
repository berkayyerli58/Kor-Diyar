"""Tecrübe küreleri: çubuğa gömülü dövme yuva, sıvı altın, cam ve halka. Bütün parçalar kodla boyanır (3x: 1440p'de de keskin)."""
from ortak import *
K=3;W,H,CAP,ARA=132,42,27,5  # css pikseli: levha, küre dış çapı, küreler arası
CX=[(W-(4*CAP+3*ARA))/2+CAP/2+i*(CAP+ARA) for i in range(4)];CY=H/2
def daire(n,c,r,yum=1.2):
 y,x=np.mgrid[0:n,0:n]+.5;return x-c,y-c,np.clip((r-np.hypot(x-c,y-c))/yum+.5,0,1)
# ---- levha: karartılmış demir yatak, bronz kenar, küreleri kavrayan pençeler ----
w,h=W*K,H*K;t=Tuval(w,h);P=lambda a:[(24+a,7+a*.6),(w-24-a,7+a*.6),(w-5-a,h/2),(w-24-a,h-7-a*.6),(24+a,h-7-a*.6),(5+a,h/2)]
t.kat([P(0)],6,1,KOYU,golge=.4,tohum=701,ton=-.05);t.kat(np.clip(cokgen(w,h,[P(3.5)])-cokgen(w,h,[P(9)]),0,1),2.6,1.1,BRONZ,tohum=702,ton=-.12,pas=1.4)
for i in range(3):
 x=(CX[i]+CX[i+1])/2*K
 for s in (-1,1):t.kat([[(x-7,CY*K+s*50),(x+7,CY*K+s*50),(x+2.4,CY*K+s*15),(x-2.4,CY*K+s*15)]],3.2,1.1,BRONZ,sirt=True,tohum=705+i,ton=-.05)
 t.kat([[(x,CY*K-13),(x+6.5,CY*K),(x,CY*K+13),(x-6.5,CY*K)]],3.4,1.1,BORDO,sirt=True,tohum=709+i,ton=.10)
for s in (-1,1):
 x=(CX[0] if s<0 else CX[3])*K+s*(CAP*K/2+1)
 t.kat([dil(x-s*6,CY*K-16,180 if s<0 else 0,34,15,20*s)],4,1.1,CELIK,sirt=True,tohum=712+s,ton=-.02);t.kat([dil(x-s*6,CY*K+16,180 if s<0 else 0,34,15,-20*s)],4,1.1,BRONZ,sirt=True,tohum=715+s,ton=-.04)
for x in CX:# karanlık göz: dumanlı bordo cam
 t.kat(cember(w,h,x*K,CY*K,CAP*K/2+2.4),3,1,KOYU,golge=.5,tohum=720,ton=-.10)
im=t.boya(.5,3);A=np.asarray(im).astype(float).copy();Y,X=np.mgrid[0:h,0:w]+.5
for i,x in enumerate(CX):
 dx,dy=(X-x*K)/(CAP*K/2-7),(Y-CY*K)/(CAP*K/2-7);r=np.hypot(dx,dy);m=np.clip((1.02-r)*34,0,1);n=gurultu(h,w,6,730+i)*.5+gurultu(h,w,2.4,740+i)*.3
 c=np.stack([13+7*n,6.5+3*n,6.5+3*n],-1)+np.array([64,14,14])*(np.exp(-((r-.84)/.16)**2)*np.clip(dy*.75+.25,0,1)*(.8+.3*n))[...,None];c*=(1-.62*np.clip(r-.1,0,1)**1.4*np.clip(.75-dy*.6,0,1))[...,None];A[...,:3]=A[...,:3]*(1-m[...,None])+np.clip(c,0,255)*m[...,None]
Image.fromarray(np.round(A).astype('uint8'),'RGBA').save(KOK+'kure_yuva.webp',lossless=True,method=6)
# ---- sıvı altın: dipte koyu ve yoğun, üstte aydınlık, kenarda gölge ----
n=CAP*K;c=n/2;R=c-6;x,y,m=daire(n,c,R);u,v=x/R,y/R;r=np.hypot(u,v);z=np.sqrt(np.clip(1-r*r,0,1));g=gurultu(n,n,6,751,(.9,1.5))*.022+gurultu(n,n,1.6,752,(.8,1.6))*.012
L=np.array([-.42,-.60,.68]);d=np.clip(u*L[0]+v*L[1]+z*L[2],0,1);val=.10+.60*d**1.1-.24*np.clip(v,0,1)-.20*r**5+.10*np.exp(-((v+.35)/.22)**2)*(1-r)+g+.10*np.exp(-((r-.80)/.09)**2)*np.clip(v,0,1)
al=rampa([(0,(48,20,3)),(.20,(140,80,11)),(.42,(213,138,18)),(.62,(244,189,50)),(.80,(255,219,104)),(1,(255,241,176))],val);Image.fromarray(np.dstack([al,m*255]).round().astype('uint8'),'RGBA').save(KOK+'kure_altin.webp',lossless=True,method=6)
# ---- halka + cam: işlenmiş bronz çember, kertikler, iç gölge, sol üstte yansıma ----
t=Tuval(n,n);t.kat(cember(n,n,c,c,c-.6,c-8.4),3.6,1.2,BRONZ,golge=0,tohum=761,ton=-.03,pas=1.5);t.kat(cember(n,n,c,c,c-6.0,c-8.8),1.5,1.1,CELIK,golge=0,tohum=762,ton=-.10)
for i in range(16):
 a=np.radians(i*22.5+11);p=lambda r,q:(c+r*np.cos(a+q),c+r*np.sin(a+q));t.kat([[p(c-4.8,-.035),p(c-1.6,-.045),p(c-1.6,.045),p(c-4.8,.035)]],1.1,1,KOYU,golge=.2,tohum=770+i%4,ton=-.10)
for a in (45,135,225,315):
 q=np.radians(a);O=np.array([c+(c-4.4)*np.cos(q),c+(c-4.4)*np.sin(q)]);U=np.array([np.cos(q),np.sin(q)]);V=np.array([-U[1],U[0]]);t.kat([[tuple(O+U*4),tuple(O+V*5.4),tuple(O-U*5.6),tuple(O-V*5.4)]],3,1.1,BRONZ,sirt=True,tohum=780+a,ton=.05)
halka=np.asarray(t.boya(0)).astype(float);x,y,m=daire(n,c,c-8);u,v=x/(c-8),y/(c-8);r=np.hypot(u,v)
ic=np.clip((r-.60)/.40,0,1)**2*.62*(.6+.4*np.clip(-v+.4,0,1));cam=np.zeros((n,n,4));cam[...,3]=ic*m*255
par=np.exp(-(((u+.36)*.8+(v+.46)*.6)/.34)**2-(((v+.46)*.8-(u+.36)*.6)/.13)**2)*.78+np.exp(-((u+.50)/.09)**2-((v+.20)/.12)**2)*.32;alt=np.exp(-((r-.86)/.055)**2)*np.clip(v*.9+u*.35,0,1)*.30
q=np.clip(par+alt,0,1)*m;a0=cam[...,3]/255;A1=a0+q*(1-a0*0);A1=np.clip(q+a0*(1-q),0,1);rgb=(np.array([255,240,214])[None,None]*(q/np.maximum(A1,1e-6))[...,None])
c1=Image.fromarray(np.dstack([rgb,A1*255]).round().clip(0,255).astype('uint8'),'RGBA');c1.alpha_composite(Image.fromarray(halka.round().astype('uint8'),'RGBA'));c1.save(KOK+'kure_ust.webp',lossless=True,method=6)
# ---- yumuşak ışık lekesi ----
n=64;x,y,_=daire(n,32,32);r=np.hypot(x,y)/32;a=np.clip(1-r,0,1)**2.2;Image.fromarray(np.dstack([np.full((n,n),255.),186+58*a,78+130*a,a*255]).round().astype('uint8'),'RGBA').save(KOK+'kure_isik.webp',lossless=True,method=6)
print([(k,os.path.getsize(KOK+k+'.webp')) for k in ('kure_yuva','kure_altin','kure_ust','kure_isik')])
