"""Simge netleştirme (263). Kaynak dosyaların üstünde bir kez çalıştırılır: python3 netlestir.py KAYNAK_UI ÇIKTI_UI
1) yetenekler.webp: figür kare içinde büyür, zemin koyulaşır, figürün ışığı ve kenarı güçlenir; kademe çerçevesi olduğu gibi kalır.
2) ic_<takı>_tN.webp: saydam boşluk kırpılır, en boy oranı korunarak karenin %97'sini doldurur.
3) items-atlas*.webp: her hücrede çizim kendi sınırına göre büyütülür; komşu hücreye taşmaz."""
import sys,glob,os,numpy as np
from PIL import Image,ImageFilter,ImageDraw
K,O=sys.argv[1:3]
f=lambda i:np.asarray(i).astype(np.float32)/255
g=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- beceriler
src=Image.open(f'{K}/yetenekler.webp').convert('RGB');W,H=src.size;S=128;out=Image.new('RGB',(W,H))
hal=Image.new('L',(S*4,S*4),0);d=ImageDraw.Draw(hal);k=S*4*.262;i=6*4;d.polygon([(k+i*.4,i),(S*4-k-i*.4,i),(S*4-i,k+i*.4),(S*4-i,S*4-k-i*.4),(S*4-k-i*.4,S*4-i),(k+i*.4,S*4-i),(i,S*4-k-i*.4),(i,k+i*.4)],fill=255);ic=f(hal.resize((S,S),Image.LANCZOS))[...,None]
for y in range(0,H,S):
    for x in range(0,W,S):
        c=src.crop((x,y,x+S,y+S));m=11;b=c.crop((m,m,S-m,S-m)).resize((S,S),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,95,2));a=f(b);L=a@np.array([.3,.59,.11],np.float32);yum=f(g(np.repeat(L[...,None],3,2)).filter(ImageFilter.GaussianBlur(15)))[...,0]
        fig=ss(.10,.42,L-yum*.55)[...,None];a=a*(.62+.54*fig);l=a.mean(-1,keepdims=True);a=l+(a-l)*(1.06+.10*fig);a=np.where(a>.86,.86+(a-.86)*.45,a);out.paste(g(a*ic+f(c)*(1-ic)),(x,y))
out.save(f'{O}/yetenekler.webp',quality=92,method=6)
# ---- takılar
def oturt(im,S=128,d=.97):
    im=im.convert('RGBA');bb=im.split()[3].point(lambda v:255 if v>14 else 0).getbbox();im=im.crop(bb);k=S*d/max(im.size);a=np.asarray(im).astype(np.float32);a[...,:3]*=a[...,3:]/255;q=Image.fromarray(a.astype(np.uint8),'RGBA').resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
    a=np.asarray(q).astype(np.float32);al=a[...,3:];c=np.clip(a[...,:3]*255/np.maximum(al,1),0,255)/255;Y=c@np.array([.2126,.7152,.0722],np.float32);M=al[...,0]>150;med=float(np.percentile(Y[M],55));gam=float(np.clip(np.log(.34)/np.log(max(.05,min(.9,med))),.68,1.));c=np.clip(c*np.clip(np.where(Y>0,Y**gam,0)/np.maximum(Y,1e-3),.85,2.6)[...,None],0,1)
    q=Image.merge('RGBA',(*g(c).filter(ImageFilter.UnsharpMask(1.0,60,2)).split(),Image.fromarray(al[...,0].astype(np.uint8))));t=Image.new('RGBA',(S,S));t.paste(q,((S-q.width)//2,(S-q.height)//2));return t
for p in ('kask','kalkan','kolye','bilezik','ayak'):
    for q in glob.glob(f'{K}/ic_{p}_t*.webp'):oturt(Image.open(q)).save(f'{O}/{os.path.basename(q)}',quality=92,method=6)
# ---- iksir, malzeme, parşömen
for n,m in (('items-atlas.webp',6),('items-atlas2.webp',4)):
    a=Image.open(f'{K}/{n}').convert('RGB');s=a.width//m;o=Image.new('RGB',a.size)
    for j in range(m*m):
        c=a.crop((j%m*s,j//m*s,j%m*s+s,j//m*s+s));A=f(c);z=np.median(np.concatenate([A[:3].reshape(-1,3),A[-3:].reshape(-1,3),A[:,:3].reshape(-1,3),A[:,-3:].reshape(-1,3)]),0);M=np.abs(A-z).max(-1)>.13;M=np.asarray(Image.fromarray((M*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)))>0;ys,xs=np.where(M)
        if len(xs)>60:
            x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;e=min(s,max(x1-x0,y1-y0)*1.05);cx,cy=(x0+x1)/2,(y0+y1)/2;cx=min(max(cx,e/2),s-e/2);cy=min(max(cy,e/2),s-e/2);c=c.crop((round(cx-e/2),round(cy-e/2),round(cx+e/2),round(cy+e/2))).resize((s,s),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2))
        o.paste(c,(j%m*s,j//m*s))
    o.save(f'{O}/{n}',quality=92,method=6)
