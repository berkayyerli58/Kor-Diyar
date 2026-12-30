"""Yelkor Yeni Nesil dokuları: tamamı bu dosyada üretilir, dışarıdan görsel kullanılmaz.
   python3 dokular.py [ad ...]  ->  oyun/assets/yelkor-nextgen/textures/<ad>_{diff,nor,arm}.webp  (arm: R gölge, G pürüz, B metal)"""
import os,sys
import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter,sobel
from PIL import Image,ImageDraw
OUT=os.path.join(os.path.dirname(__file__),'..','..','..','oyun','assets','yelkor-nextgen','textures')
R=np.random.default_rng(286)
def gur(h,w,fy,fx,us=1.0,se=None):
    """Döşenebilir gürültü: fy,fx görüntü başına baskın dalga sayısı; 0..1 arası"""
    r=np.random.default_rng(se) if se is not None else R
    F=np.fft.fft2(r.standard_normal((h,w)));ky=np.fft.fftfreq(h)*h;kx=np.fft.fftfreq(w)*w
    k=np.sqrt((ky[:,None]/fy)**2+(kx[None,:]/fx)**2);A=1/(1+k**2)**(us+.5);A[0,0]=0
    n=np.real(np.fft.ifft2(F*A));n=(n-n.mean())/n.std();return np.clip(.5+n*.2,0,1)
def bur(a,dy,dx):
    h,w=a.shape;y,x=np.mgrid[0:h,0:w].astype(float);return map_coordinates(a,[y+dy,x+dx],order=1,mode='wrap')
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def nor(H,k):
    dx=(np.roll(H,1,1)-np.roll(H,-1,1))*k;dy=(np.roll(H,1,0)-np.roll(H,-1,0))*k
    l=np.sqrt(dx*dx+dy*dy+1);return np.stack([dx/l*.5+.5,-dy/l*.5+.5,1/l*.5+.5],-1)
def oluk(H,s=6,k=1.6):return np.clip(1-np.clip(gaussian_filter(H,s,mode='wrap')-H,0,1)*k*4,.25,1)
def yaz(ad,D,H,k,P,ao=None,q=88,met=None):
    os.makedirs(OUT,exist_ok=True);A=oluk(H) if ao is None else ao
    im=lambda a:Image.fromarray(np.uint8(np.clip(a,0,1)*255+.5))
    im(D).save(f'{OUT}/{ad}_diff.webp',quality=q,method=6);im(nor(H,k)).save(f'{OUT}/{ad}_nor.webp',quality=q,method=6)
    im(np.stack([A,P,np.zeros_like(P) if met is None else met],-1)).save(f'{OUT}/{ad}_arm.webp',quality=82,method=6);print(ad,D.shape)
ren=lambda c:np.array([int(c[i:i+2],16)/255 for i in (1,3,5)])
def kar(a,b,t):return a*(1-t[...,None])+b*t[...,None]
def damar(N):
    """Uzun damar U ekseninde (yatay). Döner: yükseklik, damar, çatlak"""
    w=gur(N,N,3,1.2,1.2)*46+gur(N,N,9,2,1)*12;g=bur(gur(N,N,62,1.6,.6),w,0);g2=bur(gur(N,N,190,4,.45),w,0);k=bur(gur(N,N,26,2.2,1.5),w*.9,0)
    c=ss(.035,.0,np.abs(k-.5))*ss(.52,.70,gur(N,N,7,2.4,1));return .55*g+.25*g2-.5*c,g*.6+g2*.4,c
def ahsap(N=1024):# boyasız eski kiriş: gri kahve, güneşte açılmış
    H,g,c=damar(N);b=gur(N,N,4,3,1.3);D=kar(ren('#8a6f55'),ren('#c3a688'),ss(.25,.75,g));D=kar(D,ren('#a39a8c'),ss(.45,.8,b)*.55);D=kar(D,ren('#2c1f16'),np.clip(c*.92+ss(.42,.2,g)*.25,0,1))
    yaz('ahsap',D,H,3.4,np.clip(.80+.16*(1-g)+.08*c-.06*b,0,1))
def boya(N=1024):# bordo boyalı sütun: ince çatlak, köşelerde dökülmüş boya, altından ahşap
    H,g,c=damar(N);w=gur(N,N,40,14,.8);dok=ss(.665,.715,gur(N,N,14,5,.9)*.62+w*.38+c*.18);ker=np.clip(gaussian_filter(dok,1.2,mode='wrap')-dok,0,1)
    ton=gur(N,N,5,2,1.1);B=kar(ren('#581a16'),ren('#7d2b21'),ss(.2,.8,ton));B=B*(.86+.24*g)[...,None];W=kar(ren('#7d6550'),ren('#b0957a'),ss(.25,.75,g));D=kar(B,W,dok*.9);D=kar(D,ren('#24100c'),np.clip(c*.8+ker*.9,0,1))
    yaz('boya',D,H*.45+(1-dok)*.30,3.6,np.clip(.52+.30*dok+.10*w+.12*c,0,1))
def siva(N=1024):# kireç sıva: mala izi, kılcal çatlak, dökük yama
    a=gur(N,N,5,5,1.1);m=bur(gur(N,N,34,9,.9),gur(N,N,3,3,1.2)*60,gur(N,N,3,3,1.2)*60);f=gur(N,N,150,150,.4);k=bur(gur(N,N,7,7,1.0),(gur(N,N,30,30,.7)-.5)*26,(gur(N,N,30,30,.7)-.5)*26);c=ss(.0075,.0,np.abs(k-.5))*ss(.50,.62,gur(N,N,3,3,1.2))
    y=ss(.80,.82,gur(N,N,6,6,.75));D=kar(ren('#cfc4ae'),ren('#efe7d6'),ss(.2,.8,a*.6+m*.4));D=D*(.94+.12*f)[...,None];D=kar(D,ren('#a48b69'),y*.75);D=kar(D,ren('#6f6352'),c*.75)
    yaz('siva',D,m*.35+f*.10+(1-y)*.35-c*.4,2.6,np.clip(.90+.06*f-.05*m,0,1))
def kiremit(N=1024,C=8,S=6):# oluklu kiremit: C sütun, S sıra (u yönü saçak boyunca, v yönü eğim)
    y,x=np.mgrid[0:N,0:N]/N;u=(x*C)%1;v=(y*S)%1;ci=(x*C).astype(int);si=(y*S).astype(int);t=np.random.default_rng(5).random((S,C));t2=np.random.default_rng(9).random((S,C));T=t[si,ci];T2=t2[si,ci]
    kub=np.clip(1-((u-.5)/.30)**2,0,None)**.5;cukur=.30*(np.abs(u-.5)*2)**2;H=np.where(np.abs(u-.5)<.30,.32+.52*kub,.22+cukur*.4);bin=ss(.0,.08,v)*(1-v*.22);H=H*.86+bin*.22+(T-.5)*.05
    n=gur(N,N,8,8,.9);f=gur(N,N,120,120,.45);akma=gur(N,N,5,46,.8);D=kar(ren('#33393b'),ren('#5e6563'),np.clip(T*.75+f*.35-.1,0,1));D=kar(D,ren('#6d5a4c'),ss(.80,.92,T2)*.55);D=D*(.72+.42*np.clip(H,0,1))[...,None]
    D=D*(1-.55*ss(.10,.0,v)-.18*ss(.6,1,akma))[...,None];lik=ss(.63,.72,n*.55+f*.25+gur(N,N,30,30,.7)*.25);D=kar(D,ren('#7f8565'),lik*.50);yos=ss(.60,.74,gur(N,N,4,5,.9))*ss(.55,.1,kub);D=kar(D,ren('#3f4a2a'),yos*.65)
    yaz('kiremit',D,H,5.5,np.clip(.66+.18*f+.14*lik-.08*T,0,1))
def blok(N=1024):# kesme taş örgü: 5 sıra, değişen boy, pahlı kenar
    rr=np.random.default_rng(77);L=[];S=5;hs=np.array([1.05,.92,1.1,.9,1.03]);hs=hs/hs.sum();y0=0;H=np.zeros((N,N));I=np.zeros((N,N));yy,xx=np.mgrid[0:N,0:N].astype(float);wy=(gur(N,N,9,9,.9)-.5)*9;wx=(gur(N,N,9,9,.9)-.5)*9;yy=(yy+wy)%N;xx=(xx+wx)%N
    for s in range(S):
        y1=y0+hs[s]*N;k=int(rr.integers(3,6));e=np.cumsum(rr.uniform(.7,1.4,k));e=e/e[-1]*N;of=rr.random()*N;a=0
        for b in e:
            X=(xx-of-a)%N;w=b-a;d=np.minimum(np.minimum(X,w-X),np.minimum(yy-y0,y1-yy));m=(X<w)&(yy>=y0)&(yy<y1);H=np.where(m,ss(2.2,13,d),H);I=np.where(m,rr.random(),I);a=b
        y0=y1
    f=gur(N,N,90,90,.5);m=gur(N,N,14,14,.8);p=ss(.66,.80,gur(N,N,60,60,.5));D=kar(ren('#6b6c69'),ren('#a5a298'),np.clip(I*.7+m*.45-.1,0,1));D=kar(D,ren('#8f8270'),ss(.75,.95,I)*.5);D=D*(.86+.26*f)[...,None];D=kar(D,ren('#3b382f'),(1-H)*.85);D=D*(1-.22*p)[...,None]
    leke=ss(.55,.8,gur(N,N,3,9,1));D=kar(D,ren('#5a5c49'),leke*.35);yaz('blok',D,H*.62+m*.20+f*.10-p*.12+I*.05,5.0,np.clip(.86+.10*f-.05*H,0,1))
def tas(N=512):# derzsiz taş yüz: basamak, harpuşta, kaide
    f=gur(N,N,70,70,.45);m=gur(N,N,8,8,.9);g=gur(N,N,180,180,.3);p=ss(.68,.82,gur(N,N,40,40,.55));D=kar(ren('#77766f'),ren('#aeaaa0'),ss(.2,.8,m*.6+f*.4));D=D*(.88+.22*g)[...,None];D=D*(1-.25*p)[...,None];D=kar(D,ren('#5f6349'),ss(.62,.8,gur(N,N,5,5,.9))*.45)
    yaz('tas',D,m*.35+f*.25+g*.10-p*.25,4.0,np.clip(.84+.12*f,0,1))
def kumas(N=256):# sade dokuma, renk köşe renginden gelir
    y,x=np.mgrid[0:N,0:N]/N*64;o=(np.floor(x)+np.floor(y))%2;u=x%1-.5;v=y%1-.5;H=np.where(o==0,np.cos(u*3.1)*(1-v*v*2),np.cos(v*3.1)*(1-u*u*2));f=gur(N,N,6,4,1);D=np.ones((N,N,3))*(.70+.20*H+.16*(f-.5))[...,None];yaz('kumas',D,H*.5,1.6,np.full((N,N),.93))
def yaprak(N=1024):# 4x4 bitki atlası (saydam): sarmaşık, ot demeti, eğrelti, çiçek, saz
    rr=np.random.default_rng(31);K=N//4*2;W=Image.new('RGBA',(N,N))
    def yap(d,x,y,a,b,e,r,dal=True):# uçları sivri yaprak; a yön, b boy, e en
        c,s=np.cos(a),np.sin(a);n=9;L=[(x+c*b*t-s*e*np.sin(np.pi*t**.8)*k,y+s*b*t+c*e*np.sin(np.pi*t**.8)*k) for k,T in ((1,np.linspace(0,1,n)),(-1,np.linspace(1,0,n))) for t in T];d.polygon(L,fill=r)
        if dal:d.line([(x,y),(x+c*b*.9,y+s*b*.9)],fill=tuple(int(v*.72) for v in r[:3])+(255,),width=2)
    ton=lambda c,k=.22:tuple(int(np.clip(v*(1+rr.uniform(-k,k)),0,255)) for v in c)+(255,)
    def hucre(i,f):
        im=Image.new('RGBA',(K,K));f(ImageDraw.Draw(im));im=im.resize((N//4,N//4),Image.LANCZOS);W.paste(im,(i%4*N//4,i//4*N//4))
    def sar(yog,c):
        def f(d):
            for _ in range(5):
                x=rr.uniform(.2,.8)*K;y=0;P=[(x,y)]
                while y<K*rr.uniform(.8,1):y+=K*.05;x+=rr.uniform(-.045,.045)*K;P.append((x,y))
                d.line(P,fill=(70,56,38,255),width=5)
                for (px,py) in P:
                    for _ in range(yog):
                        a=rr.uniform(0,6.28);r=K*rr.uniform(.035,.062);cx=px+rr.uniform(-.09,.09)*K;cy=py+rr.uniform(-.04,.04)*K;cc=ton(c)
                        for k in (-1.0,-.45,0,.45,1.0):yap(d,cx,cy,a+k,r*(1-.22*abs(k)),r*.26,cc,k==0)
        return f
    def dem(c,cic=None):# aşağı sarkan kurutulmuş demet
        def f(d):
            for i in range(46):
                a=1.57+rr.uniform(-.42,.42);b=K*rr.uniform(.55,.92);x,y=K*.5+rr.uniform(-.03,.03)*K,K*.04;ex,ey=x+np.cos(a)*b,y+np.sin(a)*b;d.line([(x,y),(ex,ey)],fill=ton(c),width=4)
                for t in np.linspace(.45,1,6):yap(d,x+(ex-x)*t,y+(ey-y)*t,a+rr.uniform(-.9,.9),K*rr.uniform(.05,.09),K*.012,ton(cic if cic and t>.7 else c),False)
            d.rectangle([K*.43,K*.10,K*.57,K*.15],fill=(120,92,58,255))
        return f
    def egr(c):
        def f(d):
            for i in range(9):
                a=-1.57+(i-4)*.30+rr.uniform(-.08,.08);b=K*rr.uniform(.62,.92);x,y=K*.5,K*.97
                for t in np.linspace(.06,1,30):
                    q=a+(i-4)*.10*t*t*2;X=x+np.cos(q)*b*t;Y=y+np.sin(q)*b*t;s=K*.105*(1-t)**.7*min(1,t*5)+4
                    for k in (-1,1):yap(d,X,Y,q+k*1.15,s,s*.17,ton(c,.16),False)
        return f
    def cic(c,s):
        def f(d):
            for i in range(26):
                x=K*rr.uniform(.36,.64);a=-1.57+rr.uniform(-.55,.55);b=K*rr.uniform(.35,.88);X=x+np.cos(a)*b;Y=K*.99+np.sin(a)*b;d.line([(x,K),(X,Y)],fill=ton(s),width=4)
                for _ in range(3):yap(d,x+(X-x)*rr.uniform(.1,.7),K+(Y-K)*rr.uniform(.1,.7),a+rr.uniform(-1,1),K*.10,K*.014,ton(s),False)
                if i<13:
                    r=K*rr.uniform(.026,.046)
                    for q in range(6):yap(d,X,Y,q*1.047,r*1.25,r*.42,ton(c,.12),False)
                    d.ellipse([X-r*.3,Y-r*.3,X+r*.3,Y+r*.3],fill=(214,170,70,255))
        return f
    def saz(c,bas):
        def f(d):
            for i in range(34):
                x=K*rr.uniform(.2,.8);b=K*rr.uniform(.5,.97);e=rr.uniform(-.16,.16)*K;P=[(x+e*t*t,K-b*t) for t in np.linspace(0,1,9)];cc=ton(c)
                for q in range(8):d.line([P[q],P[q+1]],fill=cc,width=max(2,int(9*(1-q/8))))
                if bas and i%4==0:X,Y=P[-1];d.rounded_rectangle([X-9,Y,X+9,Y+K*.10],8,fill=(92,60,36,255))
        return f
    G=(74,96,46);L=[sar(5,G),sar(3,(92,104,52)),sar(6,(58,84,44)),sar(4,(120,84,40)),dem((132,122,74)),dem((104,116,70),(150,96,120)),dem((150,128,70),(178,120,58)),dem((96,112,82),(196,190,170)),egr((70,104,46)),egr((92,112,54)),cic((214,206,226),(82,104,54)),cic((226,190,96),(88,106,50)),cic((186,84,72),(80,102,50)),saz((112,128,64),True),saz((140,134,78),False),egr((108,98,52))]
    for i,f in enumerate(L):hucre(i,f)
    A=np.asarray(W).astype(float)/255;a=A[...,3];C=A[...,:3].copy();m=a>.5
    # kenar rengi dışa taşınır, uzakta beyaz çizgi oluşmaz
    for _ in range(24):
        s=np.stack([gaussian_filter(C[...,i]*m,1.5) for i in range(3)],-1);w=gaussian_filter(m*1.0,1.5);y=(w>.02)&~m;C[y]=(s/np.maximum(w,1e-4)[...,None])[y];m=m|y
    os.makedirs(OUT,exist_ok=True);Image.fromarray(np.uint8(np.dstack([C,a])*255)).save(f'{OUT}/yaprak_diff.webp',quality=90,method=6);print('yaprak')
H_=dict(ahsap=ahsap,boya=boya,siva=siva,kiremit=kiremit,blok=blok,tas=tas,kumas=kumas,yaprak=yaprak)
for a in (sys.argv[1:] or H_):H_[a]()
