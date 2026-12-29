"""Ortak kalıplar."""
import os,sys,json
from metal import *
from cerceve import pencere,ayna
from simgeler import S
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../oyun/assets/ui/klasik/');os.makedirs(KOK,exist_ok=True)
def yaz(im,ad):im.save(KOK+ad+'.webp',lossless=True,quality=90,method=6,exact=False)
def kutu(w,h,a,k):  # a: içeri pay, k: kırık köşe
 return [(a+k,a),(w-a-k,a),(w-a,a+k),(w-a,h-a-k),(w-a-k,h-a),(a+k,h-a),(a,h-a-k),(a,a+k)]
def cember(w,h,cx,cy,r,ic=0):
 y,x=np.mgrid[0:h*SS,0:w*SS]/SS+.5/SS;d=np.hypot(x-cx,y-cy);m=np.clip((r-d)*SS+.5,0,1)
 return m*np.clip((d-ic)*SS+.5,0,1) if ic else m
def duz(w,h,ust,alt,tohum=1,guc=6,esnek=(1,1),olcek=1.2):
 g=np.linspace(0,1,h)[:,None,None];c=np.array(ust,float)*(1-g)+np.array(alt,float)*g;n=gurultu(h,w,olcek,tohum,esnek)[...,None]*guc*.5+gurultu(h,w,olcek*4,tohum+9,esnek)[...,None]*guc*.4
 return np.clip(c+n*c/ (c.mean()+12),0,255)
def rgba(c,a=None):
 h,w=c.shape[:2];a=np.full((h,w),255.) if a is None else a*255;return Image.fromarray(np.dstack([c,a]).round().astype('uint8'),'RGBA')
def kucult(m):return m.reshape(m.shape[0]//SS,SS,m.shape[1]//SS,SS).mean((1,3))
def ustune(alt,ust,xy=(0,0)):alt.alpha_composite(ust,xy);return alt
def maskeli(im,m):
 a=np.asarray(im).copy();a[...,3]=(a[...,3]*m).astype('uint8');return Image.fromarray(a,'RGBA')

