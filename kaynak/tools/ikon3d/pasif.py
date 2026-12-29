# Pasif beceri madalyonları: mevcut sembol, renkli mine üstüne dökme metal kabartma olur
from lib import *
import json,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt,zoom
UI=os.path.join(KOK,'../../oyun/assets/ui/') if os.path.exists(os.path.join(KOK,'../../oyun')) else os.path.join(KOK,'../../../oyun/assets/ui/')
J=json.load(open(os.path.join(KOK,'pasif_kaynak.json')));R=Image.open(os.path.join(KOK,'pasif_kaynak.png')).convert('RGBA')
def madalya(i):
    x,y=i%8*64,i//8*64;a=np.asarray(R.crop((x,y,x+64,y+64))).astype(float)/255;c=a[...,:3];l=c.min(2);yy,xx=np.mgrid[:64,:64];rr=np.hypot(xx-31.5,yy-31.5);m=(l*(rr<25));m=gf(zoom(m,5,order=3),1.5);es=.34*m.max()+.02;M=m>es;arka=c[(rr<24)&(l<.24)];ren=np.median(arka,0) if len(arka) else np.array([.3,.1,.1]);ren=ren/max(.001,ren.max())
    hx='#%02x%02x%02x'%tuple(int(255*min(1,v**1.6*.42)) for v in ren);d=np.minimum(edt(M),13)/13;h=(1-(1-d)**2)*.085;h=gf(h,1.0);n=M.shape[0];s=2/(n*.98)
    a_=GUMUS(pur=.25,kir=.6,aod=.08);K=BRONZ(kir=.8,aod=.08);E=mat('mine',hx,.45,**dict(pur=.30,coat=1,coatr=.06,leke=(kar(hx,'#ffffff',.10),kar(hx,'#000000',.55),2.5),bump=.25,bolcek=7,kir=.5))
    levha(daire(.93,96),.10,E,.02);id_=-np.ones(M.shape,int);vs=[];fs=[];G=gf(M.astype(float),1.2)>.18
    for r in range(0,n):
        for q in range(0,n):
            if G[r,q]:id_[r,q]=len(vs);vs.append(((q-n/2)*s*1.04,-.052-h[r,q],-(r-n/2)*s*1.04))
    for r in range(n-1):
        for q in range(n-1):
            k=(id_[r,q],id_[r,q+1],id_[r+1,q+1],id_[r+1,q])
            if min(k)>=0:fs.append(k)
    ag(vs,fs,a_)
    tup([(p,-.05,z) for p,z in daire(.95,96)],.085,K,16,kapali=True);tup([(p,-.10,z) for p,z in daire(.845,96)],.018,K,8,kapali=True)
    for j in range(28):t=j/28*2*pi;kure((cos(t)*.95,-.13,sin(t)*.95),.028,K,alt=2)
    for j in range(16):t=(j+.5)/16*2*pi;tup([(cos(t)*.62,-.052,sin(t)*.62),(cos(t)*.83,-.052,sin(t)*.83)],lambda u:.010*sin(pi*u)+.002,K,5)
IS={k:((lambda i=i:madalya(i)),(-.10,-1,.12)) for k,i in J.items() if i>=32}
ISIK=(.25,150)
