"""Kor Diyar arayüzü · dövme metal boyacısı.
Şekiller önce yükseklik haritasına dönüşür, sonra tek bir ışıkla (sol üst) boyanır.
Bütün parçalar aynı ışığı, aynı pası ve aynı aşınmayı paylaşır. Dışarıdan resim kullanılmaz."""
import numpy as np, subprocess, io
from PIL import Image, ImageDraw
from scipy import ndimage as nd
SS=4
BRONZ=[(0,(12,9,7)),(.18,(34,26,20)),(.38,(72,56,41)),(.58,(120,97,72)),(.76,(164,140,106)),(.90,(208,188,152)),(1,(242,228,198))]
CELIK=[(0,(9,8,8)),(.2,(26,24,23)),(.42,(56,51,47)),(.62,(96,89,81)),(.8,(144,135,122)),(1,(224,214,196))]
KEMIK=[(0,(30,24,18)),(.25,(84,70,53)),(.5,(142,122,94)),(.72,(186,167,134)),(.88,(216,201,170)),(1,(244,235,212))]
BORDO=[(0,(12,5,4)),(.25,(36,14,11)),(.5,(72,27,22)),(.72,(108,44,34)),(.9,(158,84,64)),(1,(216,150,120))]
KOYU=[(0,(5,4,4)),(.3,(18,14,12)),(.6,(38,30,25)),(.82,(70,57,46)),(1,(130,108,82))]
def rampa(R,v):
 v=np.clip(v,0,1);x=[a for a,_ in R];return np.stack([np.interp(v,x,[c[k] for _,c in R]) for k in range(3)],-1)
def gurultu(h,w,olcek,tohum=1,esnek=(1,1)):
 r=np.random.default_rng(tohum).random((h,w));g=nd.gaussian_filter(r,(olcek*esnek[0],olcek*esnek[1]),mode='wrap');g-=g.mean();return g/(g.std()+1e-9)
def cokgen(w,h,P):
 im=Image.new('L',(int(w*SS),int(h*SS)));d=ImageDraw.Draw(im)
 for p in P:d.polygon([(x*SS,y*SS) for x,y in p],fill=255)
 return np.asarray(im,float)/255
def svgmaske(w,h,ic,vb=None):
 """SVG içeriğini maskeye çevirir (beyaz dolu)."""
 vb=vb or f'0 0 {w} {h}';s=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{vb}" width="{w*SS}" height="{h*SS}">{ic}</svg>'
 b=subprocess.run(['rsvg-convert','-w',str(int(w*SS)),'-h',str(int(h*SS))],input=s.encode(),capture_output=True,check=True).stdout
 return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'),float)[...,3]/255
def dil(x,y,aci,boy,en,kivrim=0,n=40,uc=1.0,kok=.35):
 """Dövülmüş alev dili: kökten çıkar, şişer, sivri uçta biter."""
 L,R=[],[];a=np.radians(aci);px,py=x,y
 for i in range(n+1):
  t=i/n;g=en*(kok+(1-kok)*np.sin(np.pi*min(1,t*1.55)*.5)) if t<.32 else en*max(0,1-((t-.32)/.68)**(1.55*uc))
  aa=a+np.radians(kivrim)*t;nx,ny=-np.sin(aa),np.cos(aa);L.append((px+nx*g/2,py+ny*g/2));R.append((px-nx*g/2,py-ny*g/2))
  px+=np.cos(aa)*boy/n;py+=np.sin(aa)*boy/n
 return L+R[::-1]
def serit(P,en,uc=None):
 """Çok noktalı bant; uc=(baş,son) kalınlık çarpanı."""
 P=[np.array(p,float) for p in P];L,R=[],[];n=len(P)
 for i,p in enumerate(P):
  d=(P[min(n-1,i+1)]-P[max(0,i-1)]);d/=np.hypot(*d)+1e-9;k=en if uc is None else en*np.interp(i/(n-1),[0,1],uc)
  L.append(tuple(p+np.array([-d[1],d[0]])*k/2));R.append(tuple(p-np.array([-d[1],d[0]])*k/2))
 return L+R[::-1]
def egri(*N,n=36):
 t=np.linspace(0,1,n)[:,None];N=[np.array(p,float) for p in N]
 if len(N)==3:return list(map(tuple,(1-t)**2*N[0]+2*t*(1-t)*N[1]+t*t*N[2]))
 return list(map(tuple,(1-t)**3*N[0]+3*t*(1-t)**2*N[1]+3*t*t*(1-t)*N[2]+t**3*N[3]))
class Tuval:
 """Katman katman yükseklik toplar. boya() RGBA döndürür."""
 def __init__(s,w,h):
  s.w,s.h=w,h;s.H=np.zeros((int(h*SS),int(w*SS)));s.A=np.zeros_like(s.H);s.R=np.zeros(s.H.shape+(3,));s.G=[]
 def kat(s,m,pah=3,yuk=1,ramp=BRONZ,sirt=False,taban=0,parlak=1,pas=1,golge=.55,oyuk=False,tohum=3,ton=0):
  """m: maske · pah: kenar pahı (px) · sirt: ortası keskin sırtlı (alev dili)"""
  if isinstance(m,list):m=cokgen(s.w,s.h,m)
  d=nd.distance_transform_edt(m>.5)/SS
  h=np.minimum(d,pah)/pah if not sirt else d/max(1e-6,min(pah,d.max()))
  h=np.clip(h,0,1);h=h if sirt else np.sin(h*np.pi/2)
  h=nd.gaussian_filter(h,.55*SS*.5)
  if oyuk:h=1-h
  hh=h*yuk*pah*SS*(1.25 if sirt else .85)
  n=gurultu(*m.shape,1.6*SS,tohum)*.07*SS+gurultu(*m.shape,.45*SS,tohum+1)*.012*SS;hh=hh+n*pas
  gy,gx=np.gradient(hh);nz=1/np.sqrt(gx*gx+gy*gy+1);nx,ny=-gx*nz,-gy*nz
  L=np.array([-.50,-.66,.56]);L/=np.hypot(*L[:2]) and np.sqrt((L**2).sum());dif=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1)
  V=np.array([0,0,1]);Hv=(L+V);Hv/=np.sqrt((Hv**2).sum());sp=np.clip(nx*Hv[0]+ny*Hv[1]+nz*Hv[2],0,1)**26
  kenar=np.exp(-((d-pah*.9)/(.55+pah*.12))**2) if not sirt else np.exp(-((d.max()-d)/1.2)**2)*.5
  kir=np.clip(.5+gurultu(*m.shape,3.2*SS,tohum+2)*.22,0,1)
  v=.07+.72*dif**1.35+.42*sp*parlak+.12*kenar-.10*kir*pas+ton
  if oyuk:v-=.16*np.clip(d/pah,0,1)
  c=rampa(ramp,v)
  # alt katmanlara temas gölgesi
  if golge:
   g=nd.gaussian_filter(m,1.6*SS);g=nd.shift(g,(1.3*SS,1.0*SS),order=1);s.R*=(1-golge*g*(1-m))[...,None];s.G.append((g*golge).copy())
  a=m[...,None];s.R=s.R*(1-a)+c*a;s.A=s.A*(1-m)+m;s.H=np.where(m>.5,hh,s.H);return s
 def cizgi(s,m,renk,opak=1):
  a=(m*opak)[...,None];s.R=s.R*(1-a)+np.array(renk,float)*a;s.A=s.A*(1-m*opak)+m*opak;return s
 def isik(s,m,renk,guc=1):s.R=np.clip(s.R+np.array(renk,float)*(m*guc)[...,None],0,255);return s
 def boya(s,dis=.6,yay=2.2):
  """dis: parçanın dışına düşen yumuşak gölge"""
  a=s.A;R=s.R
  if dis:
   g=nd.gaussian_filter(a,yay*SS);g=nd.shift(g,(1.2*SS,.6*SS),order=1)*dis;A=a+(1-a)*g;R=R*(a/np.maximum(A,1e-6))[...,None]
  else:A=a
  k=SS;h,w=A.shape;P=(R*A[...,None]).reshape(h//k,k,w//k,k,3).mean((1,3));Q=A.reshape(h//k,k,w//k,k).mean((1,3))
  o=np.dstack([np.clip(P/np.maximum(Q,1e-6)[...,None],0,255),Q*255]);return Image.fromarray(np.round(o).astype('uint8'),'RGBA')
def ayna(im,yatay=True):return im.transpose(Image.FLIP_LEFT_RIGHT if yatay else Image.FLIP_TOP_BOTTOM)
