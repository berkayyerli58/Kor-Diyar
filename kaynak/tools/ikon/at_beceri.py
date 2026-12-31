"""At becerisi simgeleri (295): dört beceri, dört kademe → oyun/assets/ui/at_beceri.webp. Öteki simgelere dokunmaz.
Figür oyunun kendi atının siluetidir (figur/at_*.png, beyaz üstüne siyah değil: parlak yer figürdür); çevresindeki güç çizgileri burada çizilir, renkler kademe_renk.py ile aynıdır.
python3 at_beceri.py ../../../oyun/assets/ui/at_beceri.webp"""
import sys,os,numpy as np,types
from PIL import Image
K=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,K);cik=sys.argv[1]
sys.argv=['x','/tmp'];import yetenek as Y;import cairocffi as cr
kod=open(K+'/kademe_renk.py').read();a,b=kod.index('src=Image.open'),kod.index("for y in range(0,H,S):");R={}
exec(kod[:a].split('"""',2)[2]+"S=128;W=H=128;rs=np.random.RandomState(7)\n"+kod[kod.index('f=lambda i'):b],R)
def fig(g,ad,olc=1.,dx=0,dy=0):
    im=Image.open(f'{K}/figur/{ad}.png').convert('L');w=int(Y.Z*.9*olc);im=im.resize((w,w),Image.LANCZOS);q=np.zeros((Y.Z,Y.Z),np.uint8);x=int((Y.Z-w)/2+dx*Y.Z);y=int((Y.Z-w)/2+dy*Y.Z);A=np.asarray(im);y0,x0=max(0,y),max(0,x);y1,x1=min(Y.Z,y+w),min(Y.Z,x+w);q[y0:y1,x0:x1]=A[y0-y:y1-y,x0-x:x1-x]
    c=g.c;s=cr.ImageSurface(cr.FORMAT_A8,Y.Z,Y.Z);st=s.get_stride();buf=np.frombuffer(s.get_data(),np.uint8).reshape(Y.Z,st);buf[:,:Y.Z]=q;s.mark_dirty();c.save();c.identity_matrix();c.mask_surface(s,0,0);c.restore()
def athucum(g,k):
    fig(g,'at_kos',.95,.03,-.03)
    for y,x0,x1 in ((-.40,-1.12,-.62),(.02,-1.18,-.72),(.42,-1.10,-.50))[:2+(k>0)]: Y.akim(g,[(x0,y),((x0+x1)/2,y-.03),(x1,y+.02)],0,0,.055)
    Y.akim(g,[(-.95,.92),(-.1,.84),(.95,.92)],0,0,.05)
    if k>1: [g.shard(-.70+.45*i,.90,-112,.22,.05) for i in range(4)]
def atkasirga(g,k):
    fig(g,'at_bas',.80,.0,-.0)
    for q in (0,180): g.arc(0,0,.98,q-72,q+50,0,0,.13)
    if k: [g.arc(0,0,.80,q-40,q+50,0,0,.05) for q in (60,240)]
    if k>1: [g.arc(0,0,1.12,q-20,q+44,0,0,.05) for q in (90,270)]
def atsaha(g,k):
    fig(g,'at_saha',.90,.0,.0)
    for q in (-1,1): g.bolt([(q*.10,.86),(q*.42,.96-.05*k),(q*.60,.80),(q*1.0,.94)],.075)
    if k: [g.line((q*.55,.66),(q*.92,.34),.05,0) for q in (-1,1)]
    if k>1: [g.shard(q*.78,.72,-90+q*30,.34,.06) for q in (-1,1)]
def atruzgar(g,k):
    fig(g,'at_bas',.86,.10,-.02)
    A=lambda P,w:Y.akim(g,P,0,0,w)
    A([(-1.1,-.30),(-.55,-.42),(-.20,-.70),(-.42,-.90),(-.58,-.70)],.075);A([(-1.12,.12),(-.62,.02),(-.24,.10)],.085);A([(-1.05,.56),(-.46,.46),(.06,.66),(-.02,.94),(-.24,.86)],.085)
    if k: A([(-.96,-.66),(-.74,-.76),(-.60,-.96)],.05)
    if k>1: A([(.44,.94),(.76,.74),(1.02,.80)],.055)
out=Image.new('RGB',(512,512))
for y,f in enumerate((athucum,atkasirga,atsaha,atruzgar)):
    for i in range(4): out.paste(R['don'](Y.icon(f,i),i,True),(i*128,y*128))
out.save(cik,quality=92,method=6);print(out.size,os.path.getsize(cik)//1024,'KB')
