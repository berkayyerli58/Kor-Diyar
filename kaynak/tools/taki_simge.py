# Miğfer, kalkan, kolye, çizme: oyunun kendi eşya atlasındaki resimlerden kademe kademe hazırlanır.
# Bilezikler: oyma kabartmalı metal, ışın yürütmeyle çizilir. Dış görsel yoktur.
import numpy as np,os
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.abspath(__file__));U=D+'/../../oyun/assets/ui/';A=Image.open(U+'items-atlas.webp').convert('RGBA');B=Image.open(U+'items-atlas2.webp').convert('RGBA')
def acik(im): # siyah zemini kenardan başlayarak saydamlaştır
    from scipy import ndimage as nd
    a=np.asarray(im).astype(np.float32)/255;m=a[...,:3].max(-1);lab,_=nd.label(m<.115);e=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));bg=np.isin(lab,e[e>0]);bg=nd.binary_opening(bg,iterations=1)|(bg&(m<.06));al=1-nd.gaussian_filter(bg.astype(np.float32),.7);a[...,3]=np.clip((al-.25)/.6,0,1)*a[...,3];return Image.fromarray((a*255).astype('uint8'))
cell0=lambda n:A.crop((n%6*128,n//6*128,n%6*128+128,n//6*128+128)) if n<36 else B.crop(((n-36)%4*128,(n-36)//4*128,(n-36)%4*128+128,(n-36)//4*128+128))
def grade(im,tint,k=.7,gain=1.,con=1.15,keep=None):
    a=np.asarray(im).astype(np.float32)/255;c=a[...,:3];l=(c@np.array([.3,.59,.11]))[...,None];t=np.array(tint)/255;q=np.clip(((l-.3)*con+.3)*gain,0,1);m=np.where(q<.5,2*q*t,1-2*(1-q)*(1-t*.75-.25*q));o=c*(1-k)+m*k
    if keep is not None:
        s=np.clip((c.max(-1)-c.min(-1)-.42)/.2,0,1)[...,None]*(c[...,0:1]>c[...,1:2]*1.7);o=o*(1-s)+(l*1.25*np.array(keep)/255*1.6+.05)*s
    a[...,:3]=np.clip(o,0,1);return Image.fromarray((a*255).astype('uint8'))
def glow(im,col,k=.55):
    p=Image.new('RGBA',im.size);g=im.split()[3].filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*k));p.paste(Image.new('RGBA',im.size,col+(255,)),(0,0),g);p.alpha_composite(im);return p
cell=lambda n:acik(cell0(n))
out={}
out['kask']=[cell(42),cell(25),cell(43),glow(grade(cell(43),(122,92,190),.72,1.05,1.3),(150,80,255))]
out['ayak']=[cell(44),cell(26),cell(45),glow(grade(cell(45),(120,84,170),.55,1.35,1.3),(150,80,255),.45)]
out['kolye']=[cell(46),cell(27),cell(47),glow(grade(cell(47),(150,120,205),.60,1.05,1.2,keep=(176,70,255)),(170,80,255))]
out['kalkan']=[grade(cell(29),(126,84,50),.74,1.0,1.1),cell(29),grade(cell(29),(196,146,66),.72,1.12,1.25),glow(grade(cell(29),(112,84,180),.72,1.05,1.3),(150,80,255))]
# ---------------- bilezik ----------------
R_=np.random.default_rng(3);G=R_.random((64,64)).astype(np.float32)
def n2(x,y):
    i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);g=lambda a,b:G[a%64,b%64];return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
GOLD=(.95,.66,.27);BRZ=(.62,.38,.19);SIL=(.80,.80,.80);IRN=(.23,.21,.27)
def bil(t,N=720):
    M=rot('z',.20)@rot('x',.62)@rot('y',.25);H=[.0,.20,.25,.29][t];R0=.66
    def relief(a,y): # kabartma yüksekliği ve süs maskesi
        if t==1:
            n=9;u=(a*n/6.2832)%1-.5;v=y/H;s=np.exp(-((np.abs(u)*1.9+np.abs(v)*1.25-.62)/.07)**2);w=np.exp(-((np.hypot(u*1.9,v*1.2)-.20)/.08)**2);l=np.exp(-((np.abs(v)-.60-.10*np.cos(u*12.57))/.07)**2);return np.clip(s+w+l*.8,0,1)
        n=[1,1,7,8][t];u=(a*n/6.2832)%1-.5;v=y/H;r=np.hypot(u*2.0,v*1.15);th=np.arctan2(v*1.15,u*2);star=np.exp(-((r-.30-.26*np.abs(np.cos(th*4))**3)/.06)**2)+(r<.17)*.8;w=np.exp(-((v-.55*np.sin(u*6.2832+1.57))/.10)**2)+np.exp(-((v+.55*np.sin(u*6.2832+1.57))/.10)**2);leaf=np.exp(-((np.abs(v)-.72+.10*np.abs(np.sin(u*25)))/.06)**2);return np.clip(star+w*.8*(r>.42)+leaf*.7,0,1)
    gems=[[],[],[0,1.05,-1.05],[0,.78,-.78,1.55,-1.55]][t];GR=[0,0,.115,.125][t]
    gc=[np.array([np.sin(a)*(R0+.055),0,np.cos(a)*(R0+.055)]) for a in gems]
    def f(p):
        a=np.arctan2(p[:,0],p[:,2]);r=np.hypot(p[:,0],p[:,2]);y=p[:,1];mat=np.zeros(len(p),int);hv=np.zeros(len(p))
        if t==0:
            q=r-R0;k=a*13;d=np.full(len(p),9.)
            for s in range(3):
                x=q-.075*np.cos(k+s*2.094);z=y-.075*np.sin(k+s*2.094);d=np.minimum(d,np.hypot(x,z)-.072)
            gap=np.abs(np.abs(a)-0)<.0
            for sx in(-1,1):
                c=np.array([np.sin(sx*.20)*R0,0,np.cos(sx*.20)*R0]);e=np.linalg.norm((p-c)/np.array([.95,1,1]),axis=1)-.155;e2=np.abs(np.linalg.norm(p-np.array([np.sin(sx*.42)*R0,0,np.cos(sx*.42)*R0]),axis=1)-.0)-.118;m=e<d;d=np.where(np.abs(a)<.22,np.maximum(d,.03),d);d=np.minimum(d,np.minimum(e,e2));mat=np.where(e<=d+1e-6,1,mat)
            return d*.8,mat,np.where(mat==1,.5,.5+.5*np.cos(k*1.5))
        hv=relief(a,y);th=.030+.028*np.cos(np.clip(y/H,-1,1)*1.4)+.022*hv;d=np.maximum(np.abs(r-R0)-th,np.abs(y)-H)
        for s in(-1,1):
            q=np.hypot(r-R0,y-s*H)-.048;b=np.abs(((a*[1,44,40,46][t]/6.2832)%1)-.5)*2;bd=np.sqrt((r-R0-.055)**2+(y-s*(H-.075))**2+(b*R0*6.2832/[1,44,40,46][t]/2)**2)-.030;m=q<d;d=np.minimum(d,q);mat=np.where(m,1,mat);m=bd<d;d=np.minimum(d,bd);mat=np.where(m,1,mat);hv=np.where(mat==1,.8,hv)
        for g in gc:
            n=g/np.linalg.norm(g);q=p-g;h=q@n;u=np.linalg.norm(q-h[:,None]*n,axis=1);s=np.hypot(u-GR*1.12,h-.02)-.030;d1=np.maximum(np.linalg.norm(q/1.0,axis=1)-GR*1.08,-h-.05)
            cr=np.arctan2(q[:,1],q@np.array([n[2],0,-n[0]]));fc=np.maximum(u*np.cos((cr*8/6.2832%1-.5)*6.2832/8)-GR*.96,(h-.105)*.75+u*.62-.030);d1=np.maximum(np.maximum(fc,h-.085),-h-.03);m=s<d;d=np.minimum(d,s);mat=np.where(m,1,mat);hv=np.where(m,.7,hv);m=d1<d;d=np.minimum(d,d1);mat=np.where(m,2,mat);d=np.where(np.abs(h)<9,d,d)
        return d*.72,mat,hv
    y,x=np.mgrid[1:-1:N*1j,-1:1:N*1j];o=np.stack([x*.98,y*.98,np.full_like(x,2.)],-1).reshape(-1,3)@M;d=np.array([0,0,-1.])@M;tt=np.zeros(len(o));act=np.arange(len(o))
    for _ in range(150):
        e=f(o[act]+d*tt[act,None])[0];tt[act]+=e*.8;act=act[(np.abs(e)>.0008)&(tt[act]<4)]
        if not len(act):break
    hit=tt<3.9;p=o[hit]+d*tt[hit,None];dd,mat,hv=f(p);h=.0022;n=np.stack([f(p+np.eye(3)[i]*h)[0]-f(p-np.eye(3)[i]*h)[0] for i in range(3)],-1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    a=np.arctan2(p[:,0],p[:,2]);sc=n2(a*38+90,p[:,1]*160+80)*.5+n2(a*90+90,p[:,1]*70+80)*.5;pit=n2(a*14+50,p[:,1]*22+40)
    n=n+(np.stack([n2(a*60+i*9+80,p[:,1]*70+60) for i in range(3)],-1)-.5)*np.where(mat==2,0,.16)[:,None];n/=np.linalg.norm(n,axis=1)[:,None]
    ao=np.ones(len(p))
    for q,w in((.03,.5),(.08,.4),(.2,.3)):ao-=w*np.clip(1-f(p+n*q)[0]/.72/q,0,1)
    ao=np.clip(ao,.06,1);nv=n@M.T;v=np.array([0,0,1.]);r=2*(nv@v)[:,None]*nv-v;ndv=np.clip(nv@v,0,1)
    body=[BRZ,SIL,GOLD,IRN][t];trim=[BRZ,SIL,GOLD,GOLD][t];C=np.where((mat==1)[:,None],trim,body)
    if t==3:C=np.where(((mat==0)&(hv>.45))[:,None],GOLD,C)
    cav=np.where(mat==0,sm(.05,.75,hv),1) if t else sm(-.1,.9,hv);C=C*(.30+.70*cav[:,None])*(.70+.45*pit[:,None])
    def env(q,g):
        u=q[:,1];b=.05+.40*np.clip(u,0,1)**1.5+.10*np.clip(-u,0,1);return (b[:,None]*np.array([.85,.92,1.]))+(np.exp(-((q[:,0]+.45)**2+(u-.60)**2)*g)*3.4)[:,None]*np.array([1.,.94,.82])+(np.exp(-((q[:,0]-.75)**2+(u-.05)**2)*g*1.4)*1.3)[:,None]*np.array([.6,.75,1.])+(np.exp(-((u+.35)**2)*18)*.22)[:,None]*np.array([1.,.6,.35])
    g=3.2+4.5*(1-sc);col=env(r,g)*(C+(1-C)*((1-ndv)**5)[:,None]*.7)*1.15;L=np.array([-.5,.72,.55]);L=L/np.linalg.norm(L);col+=C*(np.clip(nv@L,0,1)*.42+.06)[:,None]
    gm=mat==2;gcC=np.array([[0,0,0],[0,0,0],[.80,.03,.05],[.46,.08,.95]][t]);
    if gm.any():
        q=nv[gm];ref=r[gm];inn=.18+.9*np.clip(-q@L,0,1)+.75*np.clip((q[:,1]*-.6+q[:,0]*.4)+.35,0,1);sp=env(ref,16.)*.55;col[gm]=gcC*inn[:,None]*1.5+sp*(.12+.88*((1-ndv[gm])**4)[:,None]+.18);ao[gm]=np.maximum(ao[gm],.75)
    col*=ao[:,None]*.72;col=col*(1+col/6)/(1+col*.7);col=np.clip(col*1.22,0,1)**(1/2.05);l=(col@np.array([.3,.59,.11]))[:,None];col=np.clip(l+(col-l)*1.10,0,1);z=np.zeros((N*N,4));z[hit,:3]=col;z[hit,3]=1;im=Image.fromarray((z.reshape(N,N,4)*255).astype('uint8'));im=im.crop(im.getbbox());S=int(max(im.size)*1.05);q=Image.new('RGBA',(S,S));q.paste(im,((S-im.width)//2,(S-im.height)//2))
    a=np.asarray(q).astype(np.float32)/255;a[...,:3]*=a[...,3:];z=np.stack([np.asarray(Image.fromarray(a[...,i]).resize((128,128),Image.LANCZOS)) for i in range(4)],-1).clip(0,1);z[...,:3]=np.divide(z[...,:3],np.maximum(z[...,3:],1e-3));im=Image.fromarray((z.clip(0,1)*255).astype('uint8')).filter(ImageFilter.UnsharpMask(1,70,0));return glow(im,(150,80,255)) if t==3 else im
out['bilezik']=[bil(t) for t in range(4)]
S=Image.new('RGB',(640,800),(74,60,46))
for j,(k,v) in enumerate(out.items()):
    for t,im in enumerate(v):im.save(f'{U}ic_{k}_t{t}.webp',quality=92);b=im.resize((160,160),Image.LANCZOS);S.paste(b,(t*160,j*160),b)
S.save('/tmp/taki.jpg',quality=92)
