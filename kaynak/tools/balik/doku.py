"""Olta dokusu: sekiz yatay şerit (bambu, ahşap, deri sargı, iplik sargı, metal, pul, cila, kabartma). Renk köşe renginden gelir."""
import numpy as np,cv2
from scipy.ndimage import gaussian_filter as gf
W,H=1024,64;r=np.random.default_rng(4);u,v=np.meshgrid(np.arange(W)/W,np.arange(H)/H)
def g(sx,sy): a=gf(r.normal(0,1,(H,W)),(sy,sx),mode='wrap');return a/a.std()
S=[]
def ekle(A,K,R,M): S.append((A,K,R,M))
n=g(60,.8);n2=g(20,3);bog=np.exp(-(((u*4)%1-.5)/.018)**2);cz=np.exp(-(((u*4)%1-.545)/.008)**2)
ekle(np.clip(.80+.10*n+.06*n2-.42*cz+.12*bog,0,1),.10*n+2.2*bog-1.4*cz,np.full((H,W),.52)-.06*n,0*u)
n=g(90,.7);d=np.sin((v*7+.35*g(70,5))*6.283);ekle(np.clip(.72+.17*d+.11*n,0,1),.25*d+.3*n,.60+.05*n,0*u)
s=(u*40+v)%1;k=np.clip(np.minimum(s,1-s)/.16,0,1);n=g(2,2);ekle(np.clip((.35+.62*k**.6)*(.93+.08*n),0,1),2.2*k**.5+.25*n,.78-.08*k,0*u)
s=(u*96+v)%1;k=np.sin(np.pi*s)**.7;f=.5+.5*np.sin((v*30+u*300)*6.283);ekle(np.clip((.45+.52*k)*(.92+.08*f),0,1),1.4*k+.3*f,np.full((H,W),.66),0*u)
n=g(1,30);n3=g(9,3);ekle(np.clip(.90+.05*n+.05*n3,0,1),.18*n,np.clip(.26+.05*n+.05*n3,.1,1),0*u+1)
a=u*48;b=v*6;c=np.floor(a);b2=b+.5*(c%2);fa=a-c;fb=b2-np.floor(b2)-.5;dd=np.hypot((fa-.1)*.9,fb*1.15);k=np.clip(1-dd/.62,0,1);ekle(np.clip(.38+.75*k,0,1),2.6*k**.7,.34-.08*k,0*u+.92)
n=g(30,20);ekle(np.clip(.94+.03*n+.10*(r.random((H,W))>.996),0,1),.05*n,np.full((H,W),.20),0*u+.12)
x=(u*16)%1-.5;y=v-.5;sp=np.sin(np.arctan2(y*1.3,x)*1+np.hypot(x,y*1.3)*24);k=np.clip(sp*2,-1,1)*.5+.5;ke=np.clip((np.abs(y)-.40)/.02,0,1);k=np.maximum(k*(1-ke),ke);ekle(.42+.55*k,2.*gf(k,.8),.42-.16*k,.55+.42*k)
A=np.concatenate([q[0] for q in S]);K=np.concatenate([gf(q[1],.6,mode='wrap') for q in S]);R=np.concatenate([q[2] for q in S]);M=np.concatenate([q[3] for q in S])
gx=(np.roll(K,-1,1)-np.roll(K,1,1))*.55;gy=(np.roll(K,-1,0)-np.roll(K,1,0))*.55;N=np.stack([-gx,gy,np.ones_like(gx)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
o='/home/claude/kor-diyar/oyun/assets/balik/'
w=lambda f,a,q:cv2.imwrite(o+f,(np.clip(a,0,1)*255).astype('u1')[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
w('olta_renk.webp',np.repeat(A[...,None],3,2),88);w('olta_kabar.webp',N*.5+.5,90);w('olta_yuzey.webp',np.stack([np.ones_like(R),R,M],-1),86)
