# Karanlık Ağ Zindanı dokuları. Taş düzeni, aşınma, çatlak ve oymalar yükseklik haritası olarak üretilir;
# taşın ince deseni Poly Haven (CC0) fotoğraflarından gelir. Çıktı: renk, normal, AO-pürüz-yükseklik (arm).
import numpy as np,cv2,os,sys
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));T=D+'/../../../oyun/assets/tex/';OUT=D+'/../../../oyun/assets/zindan/';os.makedirs(OUT,exist_ok=True)
S=2048
def fbm(b,seed,lo=1,hi=1e9,n=S,m=None): # döşenebilir gürültü, 0..1 ortası .5
    m=m or n;r=np.random.default_rng(seed);w=np.fft.rfft2(r.normal(size=(m,n)));fy=np.fft.fftfreq(m)[:,None]*n;fx=np.fft.rfftfreq(n)[None]*n;f=np.hypot(fx,fy);f[0,0]=1;a=f**(-b)*(f>=lo)*(f<=hi);a[0,0]=0
    x=np.fft.irfft2(w*a,s=(m,n));return (x/x.std()*.18+.5).astype('f4')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)).astype('f4')
def photo(n,size=S):return np.asarray(Image.open(T+n+'_diff_2k.webp').convert('RGB').resize((size,size),Image.LANCZOS)).astype('f4')/255
def blur(x,s):
    k=int(s*3)+1;y=cv2.GaussianBlur(np.pad(x,((k,k),(k,k))+((0,0),)*(x.ndim-2),mode='wrap'),(0,0),s);return y[k:-k,k:-k]
def warp(x,u,v):
    h,w=x.shape[:2];g=np.mgrid[0:h,0:w].astype('f4');return cv2.remap(x,(g[1]+u)%w,(g[0]+v)%h,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def stones(seed,rows,wmin,wmax,m,gap,jit=.0): # sıralı kesme taş; her piksel için kenara uzaklık (m) ve taş no
    r=np.random.default_rng(seed);h=np.array(rows,'f8');h=h/h.sum()*m;y0=0;px=m/S;yy=(np.arange(S)+.5)*px;d=np.full((S,S),9,'f4');idn=np.zeros((S,S),'i4');k=0;boxes=[]
    for hh in h:
        W=[]
        while sum(W)<m-wmin*.6:W.append(r.uniform(wmin,wmax)*(1.0 if hh>.6 else .9))
        W=np.array(W)/sum(W)*m;x0=r.uniform(0,m);ys=(yy>=y0)&(yy<y0+hh)
        for w in W:
            k+=1;x=((np.arange(S)+.5)*px-x0)%m;xs=x<w;dx=np.minimum(x[xs],w-x[xs])[None];dy=np.minimum(yy[ys]-y0,y0+hh-yy[ys])[:,None]
            q=np.minimum(dx,dy)-gap;rr=.05;c=np.maximum(rr-(dx-gap),0)**2+np.maximum(rr-(dy-gap),0)**2;q=np.where((dx-gap<rr)&(dy-gap<rr),rr-np.sqrt(c),q)
            ii=np.ix_(ys,xs);d[ii]=q;idn[ii]=k;x0=(x0+w)%m
        y0+=hh
    return d,idn,k
def cracks(seed,n,m,wid): # dallanan çatlaklar
    r=np.random.default_rng(seed);im=np.zeros((S,S),'u1')
    def run(x,y,a,L,t):
        while L>0:
            a+=r.normal()*.38;s=r.uniform(10,26);nx,ny=x+np.cos(a)*s,y+np.sin(a)*s
            for ox in(-S,0,S):
                for oy in(-S,0,S):cv2.line(im,(int(x+ox),int(y+oy)),(int(nx+ox),int(ny+oy)),255,t,cv2.LINE_AA)
            x,y=nx%S,ny%S;L-=s
            if r.random()<.10 and L>90:run(x,y,a+r.choice([-1,1])*r.uniform(.5,1.1),L*.5,max(1,t-1))
    for _ in range(n):run(r.uniform(0,S),r.uniform(0,S),r.uniform(0,6.28),r.uniform(260,900),int(r.integers(2,wid+1)))
    return blur(im.astype('f4')/255,.8)
def normal(h,px): # h metre
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px);gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px);n=np.stack([-gx,gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n*.5+.5
def ao(h,scales=((6,.010),(18,.022),(48,.04))):
    a=np.ones_like(h)
    for s,k in scales:a*=1-.62*np.clip((blur(h,s)-h)/k,0,1)
    return a
def save(n,alb,h,rough,px,extra=None,q=80,size=None):
    N=normal(h,px);A=ao(h) if extra is None else ao(h)*extra;H=(h-h.min())/(h.max()-h.min());arm=np.stack([A,np.clip(rough,0,1),H],-1)
    for k,x in(('diff',alb),('nor',N),('arm',arm)):
        im=Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1'));
        if k=='arm':im=im.resize((im.width//2,im.height//2),Image.LANCZOS)
        im.save(OUT+f'{n}_{k}.webp',quality=q if k!='nor' else 82,method=6)
    print(n,h.min(),h.max());return A
def stonecolor(idn,k,seed,base,var=.10,tint=.008):
    r=np.random.default_rng(seed);l=1+r.normal(size=k+1)*var;t=r.normal(size=(k+1,3))*tint;ph=photo('mossy_rock');g=ph@np.array([.3,.55,.15],'f4');g=g/blur(g,60);ph2=photo('japanese_stone_wall')@np.array([.33,.34,.33],'f4');ph2=ph2/blur(ph2,30)
    ox=r.integers(0,S,k+1);oy=r.integers(0,S,k+1);yy,xx=np.mgrid[0:S,0:S];a=g[(yy+oy[idn])%S,(xx+ox[idn])%S];b=photo('coast_sand_01') if os.path.exists(T+'coast_sand_01_diff_2k.webp') else np.asarray(Image.open(T+'coast_sand_01_diff_1k.webp').convert('RGB').resize((S,S))).astype('f4')/255
    d=np.clip(a,.45,1.75);col=np.array(base,'f4')*(l[idn]*(.62+.38*d))[...,None]*(1+t[idn]);return col.astype('f4'),d,b
def slab(name,seed,rows,wmin,wmax,m,gap,base,grout,depth,nc,var=.10,wall=False):
    px=m/S;wu=(fbm(1.7,seed+1,3,60)-.5)*30;wv=(fbm(1.7,seed+2,3,60)-.5)*30;d,idn,k=stones(seed,rows,wmin,wmax,m,gap);g=np.mgrid[0:S,0:S].astype('f4');mx=(g[1]+wu)%S;my=(g[0]+wv)%S
    d=cv2.remap(d,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);idn=idn[np.floor(my).astype(int)%S,np.floor(mx).astype(int)%S]
    r=np.random.default_rng(seed+9);col,det,sand=stonecolor(idn,k,seed+3,base,var)
    n1=fbm(1.25,seed+4,6);n2=fbm(.85,seed+5,40);n3=fbm(1.6,seed+6,2,30);chip=ss(.56,.72,fbm(1.35,seed+7,14,300))*(1-ss(.02,.13,d))
    lev=(r.uniform(-1,1,k+1)*.006)[idn];tx=(r.normal(size=k+1)*.006)[idn]*(g[1]/S-.5)*3
    broken=r.random(k+1)<(.10 if not wall else .05);cr=cracks(seed+8,nc,m,4)*ss(.0,.03,d);cr2=cracks(seed+18,nc*3,m,3)*broken[idn]
    edge=ss(-.004,.034,d-chip*.05);h=depth*(edge-1)+lev+tx+(n1-.5)*.016+(n2-.5)*.0055+(det-1)*.0042-chip*.012-np.clip(cr+cr2,0,1)*.012-(ss(.60,.74,n3)*.006)
    dirt=np.clip((1-ss(.0,.024,d))*1.0+chip*.35+np.clip(cr+cr2,0,1)*.85+ss(.55,.75,n3)*.30,0,1);wear=ss(.02,.05,d)*(1-ss(.05,.11,d))*ss(.45,.6,n1)
    sg=sand*np.array(grout,'f4')/sand.mean((0,1));a=col*(1+wear[...,None]*.16)*(.86+.28*n3[...,None]);a=a*(1-dirt[...,None]*.88)+sg*dirt[...,None]*.88
    rough=.78-.10*ss(.5,.7,n3)+.12*dirt-.10*wear+(det-1)*.06
    return a,h,rough,px,d,idn,dirt
def dose():
    a,h,r,px,d,i,dirt=slab('doseme',11,[1.0,.72,1.18,.80,1.10],.85,1.65,4.8,.011,[.300,.288,.268],[.105,.092,.074],.030,9,.085);save('doseme',a,h,r,px)
def duvar():
    a,h,r,px,d,i,dirt=slab('duvar',41,[.62,.50,.66,.54,.70,.58,.60,.60],.70,1.55,4.8,.010,[.285,.270,.248],[.095,.084,.070],.036,4,.12,True)
    run=ss(.52,.72,cv2.resize(fbm(1.2,77,3,90),(S,S)))*.0;a*=1-.0*run[...,None];save('duvar',a,h,r,px)
# --- oyma: ağ ve diş motifli kuşak (4,8 x 1,2 m)
def sdseg(p,a,b,w):
    pa=p-np.array(a,'f4');ba=np.array(b,'f4')-np.array(a,'f4');t=np.clip((pa@ba)/(ba@ba),0,1);return np.hypot(*(np.moveaxis(pa-t[...,None]*ba,-1,0)))-w
def relief_noise(n,m,seed):return (fbm(1.25,seed,6,n=n,m=m)-.5)*.018+(fbm(.85,seed+1,40,n=n,m=m)-.5)*.006
def kusak():
    global S;w,hh=2048,512;px=4.8/w;y,x=np.mgrid[0:hh,0:w].astype('f4');X=x*px;Y=y*px;H=np.zeros((hh,w),'f4');q=1.2;cx=(X%q)-q/2;cy=Y-.60
    band=lambda c,t:ss(-t,-t+.018,-(np.abs(Y-c)-0))*1.
    H+=.030*(np.abs(cy)>.44)                      # üst alt silme
    H+=.022*ss(.012,0,np.abs(np.abs(cy)-.40)-.012)
    R=np.hypot(cx,cy);A=np.arctan2(cy,cx);ins=(np.abs(cy)<.38)
    web=np.zeros_like(H)
    for k in range(8):
        a=k*np.pi/4+np.pi/8;web=np.maximum(web,ss(.014,.004,np.abs(cx*np.sin(a)-cy*np.cos(a)))*(cx*np.cos(a)+cy*np.sin(a)>0)*(R<.36))
    sec=((A+np.pi/8)%(np.pi/4))/(np.pi/4)-.5
    for rr in(.10,.17,.245,.32):web=np.maximum(web,ss(.012,.003,np.abs(R-rr*(1-.16*(1-4*sec*sec)))))
    H+=.020*web*ins*(R<.37);H+=.030*ss(.055,.030,R)+.016*ss(.014,.004,np.abs(R-.37))*ins
    fx=np.abs(((X+q/2)%q)-q/2);f=np.minimum(fx/.075+np.abs(cy)/.30-1,9);H+=.030*ss(.05,-.35,f)*ins
    # dişler
    tx=np.abs((X%.15)-.075);H+=.020*ss(.0,.012,.075*(1-np.clip((Y-1.045)/.12,0,1))-tx)*(Y>1.045)
    H=blur(H,1.6);er=fbm(1.3,501,8,n=w,m=hh);H=H*(1-.75*ss(.60,.72,er))+relief_noise(w,hh,511)*.8
    jx=np.minimum((X%1.6),1.6-(X%1.6));H-=.02*ss(.012,.003,jx);ph=photo('mossy_rock')[:hh,:w]@np.array([.3,.55,.15],'f4');ph=ph/blur(ph,50)
    base=np.array([.275,.258,.235],'f4');cav=np.clip((blur(H,8)-H)/.012,0,1);hi=np.clip((H-blur(H,8))/.012,0,1);a=base*(.45+.55*np.clip(ph,.5,1.7))[...,None]*(1-.62*cav+.22*hi)[...,None];save('kusak',a,H,.80+.1*cav-.1*hi,px)
# --- mühür: özgün örümcek mührü, 9,6 m kare taş
def muhur():
    n=2048;px=9.6/n;y,x=np.mgrid[0:n,0:n].astype('f4');p=np.stack([(x+.5)*px-4.8,(y+.5)*px-4.8],-1);X,Y=p[...,0],p[...,1];AX=np.abs(X);R=np.hypot(X,Y);A=np.arctan2(Y,X);B=np.maximum(AX,np.abs(Y));pm=np.stack([AX,Y],-1)
    d=np.full((n,n),9,'f4')
    # gövde: göğüs, karın, diş
    el=lambda c,r:(np.hypot((AX-c[0])/r[0],(Y-c[1])/r[1])-1)*min(r)
    body=np.minimum(el((0,.55),(.46,.72)),el((0,-.42),(.36,.42)));body=np.minimum(body,sdseg(pm,(.10,-.78),(.20,-1.08),.055))
    legs=[[(.26,-.62),(.95,-1.30),(1.10,-2.10),(.62,-2.95)],[(.32,-.46),(1.35,-.86),(2.10,-1.20),(2.62,-2.02)],[(.32,-.28),(1.45,.02),(2.35,.42),(3.02,.10)],[(.24,-.12),(1.05,.80),(1.62,1.75),(1.30,2.92)]]
    leg=np.full((n,n),9,'f4')
    for L in legs:
        P=np.array(L);pts=[];
        for t in np.linspace(0,1,22):pts.append((1-t)**3*P[0]+3*(1-t)**2*t*P[1]+3*(1-t)*t*t*P[2]+t**3*P[3])
        for i in range(21):leg=np.minimum(leg,sdseg(pm,pts[i],pts[i+1],.105*(1-.72*i/21)+.012))
        leg=np.minimum(leg,np.hypot(AX-pts[8][0],Y-pts[8][1])-.115)
    H=np.zeros((n,n),'f4');gro=np.minimum(body,leg);H-=.055*ss(.03,-.045,gro);H+=.030*ss(-.02,-.10,body)
    for c,r in(((0,.55),.26),((0,.55),.13)):H-=.02*ss(.02,.006,np.abs(np.hypot(X-c[0],(Y-c[1])*.75)-r))*(body<0)
    ring=lambda r,w:ss(w,w*.35,np.abs(R-r))
    H-=.030*ring(3.42,.045)+.030*ring(4.02,.045)
    # halka içindeki yazıt: özgün işaretler
    r0=np.random.default_rng(77);K=36;seg=(A/(2*np.pi)*K)%1-.5;kk=np.floor(A/(2*np.pi)*K).astype(int)%K;u=seg*2*np.pi*3.72/K;v=R-3.72;gl=np.full((n,n),9,'f4');uv=np.stack([u,v],-1)
    for k in range(K):
        mk=kk==k;q=uv[mk];e=np.full(len(q),9,'f4');P=[(-.12,-.15),(.12,-.15),(-.12,0),(.12,0),(-.12,.15),(.12,.15),(0,-.17),(0,.17)]
        for _ in range(int(r0.integers(3,5))):
            a,b=r0.choice(8,2,replace=False);e=np.minimum(e,sdseg(q,P[a],P[b],.014))
        gl[mk]=e
    H-=.022*ss(.008,-.008,gl)*(np.abs(v)<.22)
    H-=.034*ss(.05,.018,np.abs(B-4.42))+.0;H+=.0
    web=np.zeros_like(H)
    for k in range(16):
        a=k*np.pi/8;web=np.maximum(web,ss(.020,.006,np.abs(X*np.sin(a)-Y*np.cos(a)))*(X*np.cos(a)+Y*np.sin(a)>0))
    H-=.010*web*(R<3.36)*(gro>.05);
    for rr in(1.3,2.0,2.75):
        sec=((A)%(np.pi/8))/(np.pi/8)-.5;H-=.010*ss(.022,.006,np.abs(R-rr*(1-.045*(1-4*sec*sec))))*(gro>.05)
    H=cv2.GaussianBlur(H,(0,0),1.3)
    # taş parçalara bölünmüş: büyük levha derzleri ve aşınma
    jd=np.minimum.reduce([np.abs(X-1.61),np.abs(X+1.55),np.abs(Y-1.70),np.abs(Y+1.48)])+(fbm(1.6,601,4,60)-.5)*.03;er=fbm(1.35,603,5);cr=cracks(605,10,9.6,4)
    H=H*(1-.80*ss(.58,.70,er))-.026*ss(.016,.004,jd)+(fbm(1.25,607,10)-.5)*.026+(fbm(.85,609,60)-.5)*.007-cr*.014;chip=ss(.60,.72,fbm(1.3,611,14,300))*ss(.10,.0,jd);H-=.014*chip
    ph=photo('mossy_rock')@np.array([.3,.55,.15],'f4');ph=ph/blur(ph,60);cav=np.clip((blur(H,12)-H)/.018,0,1);hi=np.clip((H-blur(H,10))/.018,0,1);n3=fbm(1.6,613,2,30)
    a=np.array([.262,.246,.226],'f4')*((.45+.55*np.clip(ph,.5,1.7))*(1-.70*cav+.20*hi)*(.84+.32*n3))[...,None];ink=ss(.02,-.03,gro)*.0
    save('muhur',a,H,.76+.14*cav-.10*hi,px);Image.fromarray((ss(.03,-.03,np.minimum(gro,gl*1.5+9*(np.abs(v)>.22)))*255).astype('u1')).resize((1024,1024)).save(OUT+'muhur_oyuk.webp',quality=85)
# --- derzsiz yıpranmış taş (yontma bloklar, sütunlar)
def tas():
    m=2.4;px=m/S;n1=fbm(1.35,701,3);n2=fbm(.85,702,40);n3=fbm(1.6,703,2,30);chip=ss(.66,.80,fbm(1.5,704,6,120));cr=cracks(705,7,m,4);ch=np.zeros((S,S),'f4')
    r=np.random.default_rng(9);cs=fur0=np.zeros((S,S),'f4')
    w=np.fft.rfft2(np.random.default_rng(706).normal(size=(S,S)));fy=np.abs(np.fft.fftfreq(S)[:,None]*S);fx=np.fft.rfftfreq(S)[None]*S;t=(fx*.8+fy*.6);tl=np.fft.irfft2(w*np.exp(-((fx-70)/40)**2-((fy-22)/16)**2),s=(S,S));tl=(tl/tl.std()).astype('f4')*ss(.42,.6,n3)
    h=(n1-.5)*.030+(n2-.5)*.007+tl*.0011-chip*.006-cr*.010;ph=photo('mossy_rock')@np.array([.3,.55,.15],'f4');ph=ph/blur(ph,60);d=np.clip(cr*.8+chip*.18+ss(.6,.75,n3)*.2,0,1)
    a=np.array([.300,.285,.264],'f4')*((.80+.20*np.clip(blur(ph,1.5),.55,1.6)+.10*(n2-.5)+.22*(n1-.5))*(.80+.40*n3)*(1-.55*d))[...,None];save('tas',a,h,.80+.10*d-.08*(n1>.6),px)
# --- örümcek ağları (saydam) ve ipek
def ag():
    import cairocffi as C
    def surf(n=1024):
        s=C.ImageSurface(C.FORMAT_ARGB32,n,n);c=C.Context(s);c.set_line_cap(C.LINE_CAP_ROUND);return s,c
    def done(s,name,blr=.6):
        a=np.frombuffer(bytes(s.get_data()),'u1').reshape(s.get_height(),-1,4)[...,3].astype('f4')/255;g=cv2.GaussianBlur(a,(0,0),2.2)*.40+cv2.GaussianBlur(a,(0,0),9)*.30;a=np.clip(a+g,0,1);n=fbm(1.2,811,3,n=a.shape[1],m=a.shape[0]);a*=np.clip(.55+n*.9,.4,1.1);o=np.dstack([np.full(a.shape,.80),np.full(a.shape,.79),np.full(a.shape,.75),np.clip(a,0,1)]);Image.fromarray((o*255).astype('u1'),'RGBA').save(OUT+name+'.webp',quality=80);print(name)
    def strand(c,a,b,sag,w,al,r):
        c.set_source_rgba(1,1,1,al);c.set_line_width(w);mx,my=(a[0]+b[0])/2+r.normal()*2,(a[1]+b[1])/2+sag;c.move_to(*a);c.curve_to(a[0]*.5+mx*.5,a[1]*.4+my*.6,b[0]*.5+mx*.5,b[1]*.4+my*.6,*b);c.stroke()
    # köşe ağı: merkez sol üstte
    r=np.random.default_rng(3);s,c=surf();K=13;an=np.linspace(.015,np.pi/2-.015,K)+r.normal(size=K)*.02;L=r.uniform(820,1040,K);L[0]=L[-1]=1020;P=lambda i,d:(np.cos(an[i])*d,np.sin(an[i])*d)
    for i in range(K):strand(c,(0,0),P(i,L[i]),6,2.6,.85,r)
    d=50
    while d<960:
        for i in range(K-1):
            if d*1.03>min(L[i],L[i+1]) or r.random()<.10+(d/960)**3*.35:continue
            a,b=P(i,d*(1+r.normal()*.012)),P(i+1,d*(1+r.normal()*.012));m=((a[0]+b[0])/2,(a[1]+b[1])/2);k=.90;c.set_source_rgba(1,1,1,.62);c.set_line_width(1.5);c.move_to(*a);c.curve_to(m[0]*k*1.02,m[1]*k*1.02+3,m[0]*k*1.02,m[1]*k*1.02+3,*b);c.stroke()
        d+=r.uniform(17,34)*(1+d/1100)
    for _ in range(70):
        i=r.integers(0,K-1);d=r.uniform(100,800);a=P(i,d);strand(c,a,(a[0]+r.normal()*70,a[1]+r.uniform(10,120)),r.uniform(5,30),1,.4,r)
    for _ in range(16):
        x,y=r.uniform(30,560),r.uniform(30,560);c.set_source_rgba(1,1,1,.5);c.save();c.translate(x,y);c.rotate(r.uniform(0,3));c.scale(r.uniform(4,10),r.uniform(2,4));c.arc(0,0,1,0,7);c.restore();c.fill()
    done(s,'ag_kose')
    # sarkan yırtık ağ perdesi
    r=np.random.default_rng(8);s,c=surf();pts=[]
    for x in np.linspace(0,1023,60):
        l=(110+700*abs(np.sin(x*.0061+.6))**1.5)*r.uniform(.35,1.05);n=max(4,int(l/26));q=[(x,0)];dx=0
        for k in range(1,n+1):dx=dx*.86+r.normal()*1.5;q.append((q[-1][0]+dx,l*k/n))
        pts.append(q)
        for k,(a,b) in enumerate(zip(q,q[1:])):strand(c,a,b,0,(2.2 if len(pts)%4==0 else 1.1)*(1-.5*k/n),.85*(1-.5*k/n),r)
    for p,q in zip(pts,pts[1:]):
        for k in range(1,min(len(p),len(q))):
            if r.random()<.62*(1-k/40):strand(c,p[k],q[k],r.uniform(4,16),1.0,.5,r)
    for _ in range(900):
        x=r.uniform(0,1023);y=abs(r.normal())*150;strand(c,(x,y),(x+r.normal()*60,y+r.normal()*34),r.uniform(0,14),.8,.26,r)
    done(s,'ag_perde')
    # tam çember ağ
    r=np.random.default_rng(21);s,c=surf();K=22;an=np.linspace(0,2*np.pi,K,endpoint=False)+r.normal(size=K)*.05;cx,cy=500,470;P=lambda i,d:(cx+np.cos(an[i%K])*d,cy+np.sin(an[i%K])*d);L=r.uniform(440,560,K)
    for i in range(K):strand(c,(cx,cy),P(i,L[i]),5,2.4,.85,r)
    d=20
    while d<450:
        for i in range(K):
            if r.random()<.05+(d/450)**2*.22:continue
            a,b=P(i,d*(1+r.normal()*.015)),P(i+1,d*(1+r.normal()*.015));m=((a[0]+b[0])/2,(a[1]+b[1])/2);k=.93;q=(cx+(m[0]-cx)*k,cy+(m[1]-cy)*k+2);c.set_source_rgba(1,1,1,.62);c.set_line_width(1.35);c.move_to(*a);c.curve_to(*q,*q,*b);c.stroke()
        d+=r.uniform(11,18)
    done(s,'ag_cember')
def ipek(): # koza ve yumurta kesesi: birbirine dolanmış ipek lifleri
    n=1024;h=np.zeros((n,n),'f4');r=np.random.default_rng(31)
    for q in range(9):
        a=r.uniform(-.55,.55)+ (1.2 if q%4==3 else 0);w=np.fft.rfft2(r.normal(size=(n,n)));fy=np.fft.fftfreq(n)[:,None]*n;fx=np.fft.rfftfreq(n)[None]*n;u=fx*np.cos(a)+fy*np.sin(a);v=-fx*np.sin(a)+fy*np.cos(a);x=np.fft.irfft2(w*(np.exp(-((np.abs(v)-44)/30)**2-(u/5)**2)),s=(n,n));x=x/x.std();h=np.maximum(h*.94,np.clip(x,0,3).astype('f4')*r.uniform(.7,1.1))
    n1=fbm(1.4,911,2,n=n);h=h/h.max();a=np.array([.62,.58,.49],'f4')*(.35+.75*h**.7)[...,None]*(.75+.5*n1)[...,None]
    global S;k=S;S=n;save('ipek',a,h*.010+(n1-.5)*.02,.62-.1*h,1.2/n);S=k
for f in(sys.argv[1:] or ['dose','duvar','kusak','muhur','tas','ag','ipek']):globals()[f]()
