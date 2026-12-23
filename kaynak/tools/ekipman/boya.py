"""Doku: her parça kendi alanına boyanır (renk, pürüz, metal, yükseklik); gölgeler modelin kendisinden hesaplanır."""
import numpy as np, cv2, ctypes, os, subprocess, tempfile
def noise(h,w,cell,rng,oct=4,wrap=False):
    o=np.zeros((h,w),np.float32);a=1.;t=0
    for _ in range(oct):
        n=rng.random((max(2,int(h/cell)+2),max(2,int(w/cell)+2))).astype(np.float32); o+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=.5; cell=max(1.5,cell/2)
    return o/t
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
C=lambda h:np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)**1.0
def mixc(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def flat(h,w,c): return np.ones((h,w,3),np.float32)*c
class Ctx:
    def __init__(s,h,w,ppm,rng): s.h,s.w,s.ppm,s.rng=h,w,ppm,rng; s.u=(np.arange(w)[None]+.5)/ppm*np.ones((h,1)); s.v=(np.arange(h)[:,None]+.5)/ppm*np.ones((1,w)); s.W=w/ppm;s.H=h/ppm; s.e=np.minimum(np.minimum(s.u,s.W-s.u),np.minimum(s.v,s.H-s.v)); s.x=s.u-s.W/2
def scroll(c,scale=.05,turn=2.6):
    """Kabartma kıvrım deseni (özgün, matematiksel)."""
    x=np.abs(c.x);y=c.v; k=np.zeros_like(x)
    for r,(ox,flip) in enumerate([(0.,1),(.5,-1)]):
        gx=(x/scale+ox)%1-.5; gy=(y/scale+ox)%1-.5; rr=np.hypot(gx,gy)+1e-4; a=np.arctan2(gy*flip,gx)
        s=np.abs(((a/(2*np.pi)+np.log(rr*6)*turn/3)%1)-.5)*rr*2; k=np.maximum(k,ss(.055,.02,s)*ss(.5,.42,rr)*ss(.03,.09,rr))
    return k
def metal(base,rough=.34,worn=.5,engrave=None,line=True,dark=None,scale=.05,inlay=None,hammer=.35,rivet=True):
    base=C(base); dark=base*.28 if dark is None else C(dark); inl=None if inlay is None else C(inlay)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.05,c.rng);g=noise(c.h,c.w,c.ppm*.008,c.rng,3); sc=noise(c.h,c.w,3,c.rng,2); st=cv2.GaussianBlur(sc,(1,0) if False else (0,0),sigmaX=6,sigmaY=.6)
        H=(noise(c.h,c.w,c.ppm*.018,c.rng,2)-.5)*hammer; fine=noise(c.h,c.w,c.ppm*.0035,c.rng,2); brush=cv2.GaussianBlur(sc,(0,0),sigmaX=9,sigmaY=.5)
        col=flat(c.h,c.w,base)*(.90+.12*n+.16*(fine-.5)+.5*(brush-.5))[...,None]; R=rough+.12*(g-.5)+.10*(fine-.5)+.45*(brush-.5); M=np.ones_like(n); H=H+(brush-.5)*.8
        big=min(c.W,c.H)>.075 and line
        if big: H=H+2.2*ss(.017,.0205,c.e)-1.1*ss(.0205,.030,c.e)  # iç pano kenarı kabarık
        L=np.zeros_like(n)
        if line:
            L=np.maximum(ss(.0022,.0008,np.abs(c.e-.011)),ss(.0015,.0006,np.abs(c.e-.0155)))
        if engrave=='scroll':
            q=scroll(c,scale*.62)*ss(.017,.022,c.e)*.8
            if c.H>c.W*.95 and line and c.H>.12: # uzun plakada desen orta kuşakta toplanır, iki yanda ince çizgi kalır
                hw=c.W*.20; ax=np.abs(c.x); q=np.maximum(q*ss(hw,hw-.004,ax),ss(.0018,.0007,np.abs(ax-hw-.003))*ss(.02,.026,c.e)); q=np.maximum(q,ss(.0012,.0005,np.abs(ax-hw-.0075))*ss(.02,.026,c.e))
            L=np.maximum(L,q)
        if engrave=='ridge': L=np.maximum(L,ss(.0016,.0006,np.abs(((c.v/scale)%1-.5)*scale)))
        if engrave=='rays': L=np.maximum(L,ss(.0014,.0005,np.abs((np.arctan2(c.x,c.v+.05)*9%1-.5)*.02))*ss(.02,.03,c.e))
        if engrave=='runes':
            gx=(np.abs(c.x)/.028)%1;gy=(c.v/.036)%1;ix=np.floor(np.abs(c.x)/.028);iy=np.floor(c.v/.036);q=((ix*7+iy*13)%5)/5; d=np.minimum(np.abs(gx-.5)*.028,np.minimum(np.abs((gy-.3-q*.3)-(gx-.5)*(1 if True else 1))*.03,np.abs((gy-.75)+(gx-.5)*.8)*.03)); L=np.maximum(L,ss(.0016,.0007,d)*ss(.16,.2,gx)*ss(.84,.8,gx)*ss(.08,.12,gy)*ss(.95,.9,gy)*ss(.018,.024,c.e))
        if inl is not None: col=mixc(col,inl*(.62+.4*n)[...,None],L*.82); R=R*(1-L)+.28*L; H=H+L*.8
        else: col=mixc(col,dark,L*.85); R=R+L*.3; H=H-L*.9
        ed=ss(.007,.0,c.e)*worn; col=mixc(col,np.clip(base*1.45+.08,0,1),ed*(.45+.55*g))
        if big and rivet:
            sp=.034; nu=max(2,round(c.W/sp)); nv=max(2,round(c.H/sp)); du=np.abs(((c.u/c.W*nu)%1)-.5)*c.W/nu; dv=np.abs(((c.v/c.H*nv)%1)-.5)*c.H/nv; eu=np.minimum(c.u,c.W-c.u); ev=np.minimum(c.v,c.H-c.v)
            d=np.where(ev<eu,np.hypot(du,ev-.0085),np.hypot(dv,eu-.0085)); rv=ss(.0036,.0028,d); H=H+3.4*np.sqrt(np.clip(1-(d/.0036)**2,0,1)); hue=base if inl is None else inl; col=mixc(col,np.clip(hue*1.35+.05,0,1),rv*.9); ring=ss(.0056,.0040,d)*(1-rv); col=mixc(col,dark,ring*.75); R=R+ring*.3-rv*.05
        sct=ss(.70,.80,noise(c.h,c.w,c.ppm*.0025,c.rng,1))*ss(.45,.65,n); col=mixc(col,np.clip(base*1.5+.05,0,1),sct*.18*worn); grime=ss(.55,.80,n)*.14; col=mixc(col,dark,grime); R=R+grime*.3
        return col,np.clip(R,.14,.95),M*(1-grime*.2),H
    return f
def lacquer(base,trimc=None,engrave=None,scale=.05):
    m=metal(base,.30,.7,engrave,True,None,scale,trimc or 'b98544',.10)
    def f(c):
        col,R,M,H=m(c); g=noise(c.h,c.w,c.ppm*.02,c.rng); return col,np.clip(R*.9+.05*g,.18,.9),M*.0+.25+.6*ss(.6,.0,c.e/.006)*.0,H
    return f
def leather(base,stitch=True,rough=.66):
    base=C(base)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.06,c.rng);g=noise(c.h,c.w,c.ppm*.0045,c.rng,2);cr=np.abs(noise(c.h,c.w,c.ppm*.012,c.rng,3)-.5)
        col=flat(c.h,c.w,base)*(.62+.6*n+.25*(g-.5))[...,None]; H=(g-.5)*.8-ss(.03,.0,cr)*.6; R=rough+.2*(g-.5)-.1*n; col=col*(1-.35*ss(.03,.0,cr))[...,None]
        if stitch: s=ss(.0013,.0006,np.abs(c.e-.007))*((((c.u+c.v)/.009)%1)<.6); col=mixc(col,C('c2a377'),s*.8); H=H+s*.6
        col=mixc(col,base*1.5,ss(.004,0,c.e)*.4); return col,np.clip(R,.35,.95),np.zeros_like(n),H
    return f
def cloth(base,pat=None,patc='c9a55a',scale=.07,rough=.86,shade=.0,band=None):
    base=C(base);pc=C(patc)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.12,c.rng);w=(np.sin(c.u*2*np.pi/.0016)*np.sin(c.v*2*np.pi/.0016)) if c.ppm>1200 else c.rng.random((c.h,c.w))-.5
        fold=noise(4,c.w,c.ppm*.05,c.rng,2)[:1]*np.ones((c.h,1)); col=flat(c.h,c.w,base)*(.74+.20*n+.10*w+.34*(fold-.5)*2)[...,None]; R=np.full_like(n,rough)+.06*w; M=np.zeros_like(n); H=w*.22+(cv2.GaussianBlur(fold.astype(np.float32),(0,0),max(1,c.ppm*.006))-.5)*14
        L=np.zeros_like(n)
        if pat=='brocade':
            scale_=scale*.72;gx=(c.x/scale_+.5*(np.floor(c.v/scale_)%2))%1-.5;gy=(c.v/scale_)%1-.5;r=np.hypot(gx,gy);a=np.arctan2(gy,gx); pet=.30+.10*np.cos(a*6)
            L=np.maximum(ss(.035,.012,np.abs(r-pet)),ss(.10,.07,r)); L=np.maximum(L,ss(.03,.012,np.abs(np.abs(gx)+np.abs(gy)-.49)))
        if pat=='wave': L=ss(.05,.02,np.abs(((c.v/scale*2+.16*np.sin(c.x/scale*2*np.pi))%1)-.5))
        if pat=='scroll': L=scroll(c,scale*.7)*.85
        if band: b=ss(.003,.002,np.abs(c.H-c.v-band)-band*.35); t=np.maximum(ss(.0022,.0012,np.abs(np.abs(c.H-c.v-band)-band*.5)),b*(np.abs(((c.u/(band*1.1))%1)-.5)+np.abs((c.H-c.v-band)/(band*1.1))<.34)); L=np.maximum(L,t)
        col=mixc(col,pc*(.6+.5*n)[...,None],L*.75); M=M+L*.55; R=R-L*.42; H=H+L*.5
        if shade: col=col*(1-shade*ss(0,1,c.v/c.H))[...,None]
        return col,np.clip(R,.3,.98),M,H
    return f
def scales(base,edge,size=.026,rough=.34,met=1.,point=.0):
    base=C(base);ed=C(edge)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.08,c.rng); best=np.zeros_like(n);col=np.zeros((c.h,c.w,3),np.float32);H=np.zeros_like(n);done=np.zeros_like(n,bool);row=c.v/(size*.62)
        for k in (0,1): # üst üste binen sıra: alttaki pulun ucu üsttekinin üstünü örter
            j=np.floor(row)-k; x=c.x/size+.5*(j%2); fx=x-np.floor(x)-.5; fy=(row-j)*.62; tip=.98-np.abs(fx)**2*(1.35)-point*np.abs(fx); inside=(fy<tip)&~done; d=tip-fy; ii=np.floor(x)*3.1+j*5.7; q=(np.sin(ii*12.9)*43758.5)%1
            cc=flat(c.h,c.w,base)*((.60+.55*fy)*(.8+.35*q))[...,None]; e=ss(.13,.03,d); cc=mixc(cc,ed,e*.8); col[inside]=cc[inside]; H[inside]=(fy*1.5+e*.5-np.abs(fx)*.6)[inside]; done|=inside
        col=col*(.75+.5*n)[...,None]; return col,np.clip(rough+.2*(n-.5)+.12*(1-H/2),.2,.9),np.full_like(n,met),H*1.6
    return f
def chain(base='8f959c',size=.0085):
    base=C(base)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.08,c.rng);L=np.zeros_like(n)
        for o in (0,.5):
            gx=(c.x/size+o)%1-.5;gy=(c.v/(size*.9)+o)%1-.5; L=np.maximum(L,ss(.16,.05,np.abs(np.hypot(gx,gy*1.15)-.36)))
        col=flat(c.h,c.w,base)*(.10+.85*L*(.7+.5*n))[...,None]; return col,np.clip(.62-.25*L,.2,.9),.35+.6*L,L*1.4
    return f
def lamellar(base,lace,w=.024,h=.036,rough=.38,met=1.):
    base=C(base);lc=C(lace)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.08,c.rng);j=np.floor(c.v/h);x=c.x/w+.0*(j%2);gx=(x%1)-.5;gy=(c.v/h)%1; q=(np.sin(np.floor(x)*17.3+j*9.1)*43758.5)%1; r=np.maximum(np.abs(gx)*w,0); ed=np.minimum(w/2-np.abs(gx)*w,np.minimum(gy,1-gy)*h)
        col=flat(c.h,c.w,base)*((.62+.4*gy)*(.82+.3*q)*(.8+.4*n))[...,None]; gap=ss(.0014,.0004,ed); col=col*(1-.85*gap)[...,None]; H=ss(0,.004,ed)*1.2
        s=((np.abs(gy-.24)<.05)|(np.abs(gy-.42)<.045))&(np.abs(gx)<.30); s=s.astype(np.float32); col=mixc(col,lc*(.7+.5*n)[...,None],s); H=H+s*.7; return col,np.clip(rough+.25*gap+.4*s,.2,.95),met*(1-s)*(1-gap*.6),H
    return f
def feather(base,tip,size=.05,met=.0):
    base=C(base);tp=C(tip)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.1,c.rng);t=c.v/c.H;ax=np.abs(c.x)/(c.W/2); barb=np.sin((c.v+np.abs(c.x)*.9)*2*np.pi/.0042); col=mixc(flat(c.h,c.w,base),tp,ss(.35,1,t))*(.72+.3*n+.12*barb)[...,None]; q=ss(.0028,.001,np.abs(c.x)); col=mixc(col,np.clip(tp*1.25,0,1),q*.8); return col,np.clip(.55-.1*barb,.3,.9),np.full_like(n,met),barb*.35+q*1.2
    return f
def gem(base,glow=.35):
    base=C(base)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.01,c.rng); return flat(c.h,c.w,base)*(.7+.7*n+glow)[...,None],np.full_like(n,.12),np.zeros_like(n)+.1,(n-.5)*.3
    return f
def pack(parts,size,cap=2200):
    """Parçaları alanına göre atlasa dizer."""
    def go(ppm):
        order=sorted(range(len(parts)),key=lambda i:-parts[i]['UV'][:,1].max());x=y=0;row=0;pos={}
        for i in order:
            w,h=[int(np.ceil(v*ppm))+6 for v in np.maximum(parts[i]['UV'].max(0),.004)]
            if w>size: return None
            if x+w>size: x=0;y+=row;row=0
            if y+h>size: return None
            pos[i]=(x,y,w,h);x+=w;row=max(row,h)
        return pos
    lo,hi=100,cap
    if go(hi) is None:
        while hi-lo>6:
            m=(lo+hi)/2
            if go(m) is None: hi=m
            else: lo=m
        hi=lo
    return hi,go(hi)
def bake(parts,size=2048,seed=1,far=.15):
    for p in parts: p['UV']=p['UV']-p['UV'].min(0)
    ppm,pos=pack(parts,size); col=np.zeros((size,size,3),np.float32);rm=np.zeros((size,size,3),np.float32);nor=np.zeros((size,size,3),np.float32);nor[...]=(.5,.5,1); rng=np.random.default_rng(seed)
    for i,p in enumerate(parts):
        x,y,w,h=pos[i]; c=Ctx(h-2,w-2,ppm,rng); a,R,M,H=p['paint'](c); H=cv2.GaussianBlur(H.astype(np.float32),(0,0),.7); gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)*.26;gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)*.26; n=np.dstack([-gx,gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
        bl=cv2.GaussianBlur(H,(0,0),5); ao=np.clip(1-(bl-H)*.35,.45,1)*(.72+.28*ss(0,.012,c.e))
        s=np.s_[y+1:y+h-1,x+1:x+w-1]; col[s]=np.clip(a,0,1)*(.55+.45*ao)[...,None]; rm[s]=np.dstack([ao,R,M]); nor[s]=n*.5+.5
        for A in (col,rm,nor): A[y,x:x+w]=A[y+1,x:x+w];A[y+h-1,x:x+w]=A[y+h-2,x:x+w];A[y:y+h,x]=A[y:y+h,x+1];A[y:y+h,x+w-1]=A[y:y+h,x+w-2]
        p['T']=(p['UV']*ppm+[x+3,y+3])/size
    ao,up=shade(parts,size,rmax=far)
    for i,p in enumerate(parts): # dokusunu paylaşan tüy ve kürk tek bir gölgeyle lekelenmez
        if p.get('ortak'): x,y,w,h=pos[i]; ao[y:y+h,x:x+w]=.86+.14*np.linspace(0,1,h)[:,None]; up[y:y+h,x:x+w]=.6
    col=np.clip(col*(.30+.70*ao**1.15)[...,None]*(.93+.09*up)[...,None],0,1); rm[...,0]=np.minimum(rm[...,0],1)*(.25+.75*ao); rm[...,1]=np.clip(rm[...,1]+(1-ao)*.28,0,1)
    return ppm,col,rm,nor
def shade(parts,size,res=1024,n=40,rmax=.15):
    """Plakaların altına ve katların arasına düşen gerçek gölge."""
    so=os.path.join(tempfile.gettempdir(),'kd_ao.so'); src=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ao.c')
    if not os.path.exists(so) or os.path.getmtime(so)<os.path.getmtime(src): subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',so,src,'-lm','-lpthread'])
    f=ctypes.CDLL(so).bake; o=0;P=[];N=[];T=[];I=[]
    for p in parts: P.append(p['P']);N.append(p['N']);T.append(p['T']*res);I.append(p['I']+o);o+=len(p['P'])
    P,N,T=[np.ascontiguousarray(np.concatenate(a),np.float32) for a in (P,N,T)];I=np.ascontiguousarray(np.concatenate(I),np.int32); out=np.full((res,res),-1,np.float32); q=lambda a,t=ctypes.c_float:a.ctypes.data_as(ctypes.POINTER(t))
    f(q(P),q(N),q(T),q(I,ctypes.c_int),len(I),res,n,ctypes.c_float(rmax),q(out))
    m=(out>=0).astype(np.float32); a=np.maximum(out,0); w=cv2.GaussianBlur(m,(0,0),.8);a_=cv2.GaussianBlur(a*m,(0,0),.8)/np.maximum(w,1e-4); w2=cv2.GaussianBlur(m,(0,0),3);b_=cv2.GaussianBlur(a*m,(0,0),3)/np.maximum(w2,1e-4); a=np.where(w>.05,a_,np.where(w2>.02,b_,1))
    up=np.full((res,res),.5,np.float32); 
    for p in parts:
        t=p['T']*res; x0,y0=np.floor(t.min(0)).astype(int);x1,y1=np.ceil(t.max(0)).astype(int); up[y0:y1+1,x0:x1+1]=np.clip(p['N'][:,1].mean()*.5+.5,0,1)
    return cv2.resize(np.clip(a*1.12,0,1),(size,size),interpolation=cv2.INTER_LINEAR),cv2.resize(up,(size,size))
