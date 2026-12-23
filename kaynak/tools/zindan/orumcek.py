# Karanlık Ağ Zindanı örümcekleri: özgün, anatomisi türden türe değişen modeller. Her tür ayrı gövde, bacak,
# zırh, kıl ve desen ölçüleriyle kurulur; renk, normal ve AO/pürüz haritaları yüzey yüksekliğinden pişirilir.
# Çıktı: iskeletli GLB (hareketler oyunda game_spider_rig.js ile üretilir). Dış model ya da doku yoktur.
import numpy as np,cv2,json,struct,io,os,sys
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));OUT=D+'/../../../oyun/assets/zindan/';T=2048
V=lambda *a:np.array(a,'f8');nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda x,s:np.exp(-(x/s)**2)
hx=lambda h:np.array([(h>>16)&255,(h>>8)&255,h&255],'f4')/255
def spec(seed,w,h,fn):
    r=np.random.default_rng(seed);W=np.fft.rfft2(r.normal(size=(h,w)));fy=np.fft.fftfreq(h)[:,None]*h;fx=np.fft.rfftfreq(w)[None]*w;a=fn(fx,np.abs(fy));a=np.broadcast_to(a,W.shape).copy();a[0,0]=0;x=np.fft.irfft2(W*a,s=(h,w));return (x/x.std()).astype('f4')
def fbm(seed,w,h,b=1.3,lo=2,ar=1.):return spec(seed,w,h,lambda x,y:np.where(np.hypot(x,y*ar)>=lo,(np.hypot(x,y*ar)+1e-6)**-b,0)) # ar: v/u ölçü oranı
def fur(seed,w,h,fx,fy):return spec(seed,w,h,lambda x,y:np.exp(-((x-fx)/(fx*.45))**2-(y/fy)**2)) # v boyunca ince kıl izleri
def mix(a,b,t):return a+(b-a)*np.clip(t,0,1)[...,None]
R={'leg':(0,0,512,2048),'abd':(512,0,1024,1024),'cep':(512,1024,1024,704),'che':(1536,0,512,512),'pal':(1536,512,256,1024),'fan':(1792,512,256,512),'spk':(1792,1024,256,512),'eye':(1536,1552,128,128),'hai':(1700,1552,64,256),'spn':(512,1744,512,256)}
class Mesh:
    def __init__(s):s.p=[];s.n=[];s.u=[];s.j=[];s.w=[];s.f=[];s.k=0
    def add(s,p,n,u,j,w,f):s.p.append(p);s.n.append(n);s.u.append(u);s.j.append(j);s.w.append(w);s.f.append(np.asarray(f)+s.k);s.k+=len(p)
    def out(s):return [np.concatenate(a) for a in(s.p,s.n,s.u,s.j,s.w,s.f)]
def uvr(k,u,v,pad=6):x,y,w,h=R[k];return np.stack([(x+pad+u*(w-2*pad))/T,(y+pad+v*(h-2*pad))/T],-1)
def grid(P,k,sk,mesh,flip=False,urange=(0,1)): # P[nv,nu+1,3]; kapalı u
    nv,nu=P.shape[:2];du=np.zeros_like(P);du[:,1:-1]=P[:,2:]-P[:,:-2];du[:,0]=du[:,-1]=P[:,1]-P[:,-2];dv=np.gradient(P,axis=0);N=nrm(np.cross(du,dv));c=P.mean(1,keepdims=True)
    if ((P-c)*N).sum(-1).mean()<0:N=-N
    for q in(0,-1):
        if np.linalg.norm(P[q].max(0)-P[q].min(0))<1e-6:N[q]=nrm(N[1 if q==0 else -2].mean(0))
    u=np.broadcast_to(np.linspace(*urange,nu)[None],(nv,nu));v=np.broadcast_to(np.linspace(0,1,nv)[:,None],(nv,nu));I=np.arange(nv*nu).reshape(nv,nu);a,b,c2,d=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();f=np.stack([a,b,c2,a,c2,d],1).reshape(-1,3)
    p=P.reshape(-1,3);n=N.reshape(-1,3);t=p[f];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);ar=np.linalg.norm(fn,axis=1);f=f[ar>1e-12]
    fn=fn[ar>1e-12]
    if (fn*n[f[:,0]]).sum()<0:f=f[:,::-1]
    J,W=sk(np.broadcast_to(np.arange(nv)[:,None],(nv,nu)).ravel(),p);mesh.add(p,n,uvr(k,u.ravel(),v.ravel()),J,W,f);return N
def one(b):return lambda r,p:(np.tile([b,0,0,0],(len(p),1)),np.tile([1.,0,0,0],(len(p),1)))
def curve(pts,n):
    pts=np.array(pts,'f8');L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];t=np.linspace(0,L[-1],n);return np.stack([np.interp(t,L,pts[:,i]) for i in range(3)],1)
def tube(path,rx,ry,side,nu,ex=2.):
    t=nrm(np.gradient(path,axis=0));s=nrm(np.broadcast_to(side,path.shape));up=nrm(np.cross(t,s));a=np.linspace(0,2*np.pi,nu+1);c,q=np.cos(a),np.sin(a);f=lambda x:np.sign(x)*np.abs(x)**(2/ex);return path[:,None]+up[:,None]*(ry[:,None]*f(c)[None])[...,None]+s[:,None]*(rx[:,None]*f(q)[None])[...,None],t,s,up
def cones(mesh,base,dr,ln,rad,j,w,k='hai',sides=3,bend=None): # kıl ve dikenler
    n=len(base);dr=nrm(dr);a=nrm(np.cross(dr,np.where(np.abs(dr[:,1:2])>.9,[[1.,0,0]],[[0,1.,0]])));b=np.cross(dr,a);an=np.arange(sides)*2*np.pi/sides
    rings=[(0,1.)]+([(.55,.62)] if bend is not None else []);P=[];N=[];U=[]
    for h,r in rings:
        for q in range(sides):
            o=a*np.cos(an[q])+b*np.sin(an[q]);P.append(base+dr*(ln*h)[:,None]+o*(rad*r)[:,None]+(0 if bend is None else bend*(ln*h*h*.5)[:,None]));N.append(nrm(o+dr*.15));U.append(uvr(k,np.full(n,(q+.5)/sides),np.full(n,h*.9),2))
    P.append(base+dr*ln[:,None]+(0 if bend is None else bend*(ln*.5)[:,None]));N.append(dr);U.append(uvr(k,np.full(n,.5),np.full(n,1.),2));m=len(P);F=[]
    for r in range(len(rings)):
        for q in range(sides):
            A=r*sides+q;B=r*sides+(q+1)%sides
            if r==len(rings)-1:F.append((A,B,m-1))
            else:F+=[(A,B,B+sides),(A,B+sides,A+sides)]
    F=np.array(F);ids=(np.arange(n)[:,None,None]*m+F[None]).reshape(-1,3);st=lambda L:np.stack(L,1).reshape(n*m,-1);mesh.add(st(P),st(N),st(U),np.repeat(j,m,0),np.repeat(w,m,0),ids)
def build(S):
    rng=np.random.default_rng(S['seed']);M=Mesh();bones=[('KDSRoot',-1,V(0,S['h'],0))];B={'root':0}
    def bone(n,par,p):bones.append((n,B[par],np.array(p,'f8')));B[n]=len(bones)-1;return B[n]
    h=S['h'];cl,cw,ch=S['cep'];al,aw,ah=S['abd'];body=bone('KDSBody','root',(0,h,.02));ab=bone('KDSAbdomen','KDSBody',(0,h+.02*cl,-cl*.44));ab2=bone('KDSAbdomen2','KDSAbdomen',(0,h+.05,-cl*.44-al*.52))
    # --- baş göğüs kalkanı: v=0 arka, v=1 ön
    nv,nu=34,40;v=np.linspace(0,1,nv);e=np.sqrt(np.clip(1-(2*v-1)**2,0,1));z=(v-.5)*cl;head=ss(.58,.80,v);wx=cw*.5*np.clip(e,0,1)**.72*(1-.34*head-.10*ss(.0,.4,.4-v));yt=ch*(np.clip(e,0,1)**.62)*(.62+S.get('kafa',.30)*head-.10*G(v-.42,.10));yb=ch*.52*np.clip(e,0,1)**.7
    a=np.linspace(0,2*np.pi,nu+1);sa,ca=np.sin(a),np.cos(a);sq=lambda x,p:np.sign(x)*np.abs(x)**p
    X=wx[:,None]*sq(sa,.86)[None];Y=np.where(ca>0,yt[:,None]*np.maximum(ca,0)[None]**.80,-yb[:,None]*np.maximum(-ca,0)[None]**.7);
    top=np.maximum(ca,0)[None]**.5;Y=Y-ch*.085*G(v[:,None]-.40,.05)*np.exp(-(X/(cw*.055))**2)*top
    for k in range(4):an=.5+k*.62;d=np.abs((v[:,None]-.42)*cl*np.sin(an+.35)-np.abs(X)*np.cos(an+.35));Y=Y-ch*.050*np.exp(-(d/(cw*.035))**2)*top*ss(cw*.05,cw*.2,np.abs(X))
    if S.get('zirh'):Y=Y+ch*.10*np.exp(-(X/(cw*.05))**2)*top*ss(.1,.3,v[:,None])*(1-ss(.7,.8,v[:,None]))
    P=np.stack([X,h+Y+.02*ch,np.broadcast_to(z[:,None],X.shape)],-1);Nc=grid(P,'cep',one(body),M);cepP=P
    # --- karın: v=0 bel, v=1 ağ memeleri
    nv,nu=46,44;v=np.linspace(0,1,nv);prof=S['karin'];pv=np.interp(v,[p[0] for p in prof],[p[1] for p in prof]);pv=np.convolve(np.pad(pv,4,mode='edge'),np.ones(9)/9,'valid');pv*=ss(0,.05,v)**.5*np.sqrt(np.clip(1-np.clip((v-.90)/.10,0,1)**2,0,1));pv[0]=0;pv[-1]=0;tilt=S.get('egim',.12)
    a=np.linspace(0,2*np.pi,nu+1);sa,ca=np.sin(a),np.cos(a);zz=-cl*.44-v*al;yy=h+.03+tilt*al*np.sin(v*np.pi*.8)*.6+S.get('sirt',.12)*ah;X=aw*.5*pv[:,None]*sa[None];Y=np.where(ca>0,ah*.55,ah*.45)[None]*pv[:,None]*ca[None];vv=v[:,None]
    f=S.get('boum',0) # halka kıvrımlar
    if f:rr=1-f*(.5+.5*np.cos(vv*np.pi*2*7))**3*np.maximum(ca,-.2)[None]*ss(.1,.25,vv)*(1-ss(.8,.95,vv));X=X*(.4+.6*rr);Y=Y*rr
    if S.get('levha'): # üst üste binen sırt levhaları
        q=(vv*6.0)%1;s=.10*(1-q)**1.5*np.maximum(ca[None],0)**.45*ss(.04,.12,vv)*(1-ss(.86,.96,vv));Y=Y*(1+s);X=X*(1+.6*s)
    P=np.stack([X,yy[:,None]+Y,np.broadcast_to(zz[:,None],X.shape)],-1)
    def ska(r,p):t=ss(.30,.72,-(p[:,2]+cl*.44)/al);return np.tile([ab,ab2,0,0],(len(p),1)),np.stack([1-t,t,0*t,0*t],1)
    Na=grid(P,'abd',ska,M);abdP=P
    for s in(-1,1): # ağ memeleri
        for q,(ox,l) in enumerate(((.035,.10),(.06,.07))):
            b=V(s*ox*aw*1.6,yy[-3]-.03*q,zz[-3]+.02);c=np.stack([b+V(s*.02,-.02,-1)*l*al*t for t in np.linspace(0,1,5)]);r=np.array([.05,.046,.04,.028,.004])*aw*.7;Pt,*_=tube(c,r,r,V(1,0,0),8);grid(Pt,'spn',one(ab2),M)
    r=np.array([.0,.7,1.,1.,.7])*cw*.11;c=curve([(0,h+.0,-cl*.36),(0,h+.03,-cl*.52)],5);Pt,*_=tube(c,r,r*.9,V(1,0,0),12);grid(Pt,'spn',one(body),M) # bel
    # --- bacaklar
    lg=S['bacak'];LT=[];hairB=[]
    for i in range(4):
        for s in(-1,1):
            j=i*2+(s>0);az=np.radians(lg['az'][i]);dirv=V(s*np.sin(az),0,np.cos(az));L=lg['boy'][i];l1,l2,l3=[q*L for q in lg['oran']];hipz=(.27-.18*i)*cl;hip=V(s*cw*.5*(.60 if i in(0,3) else .70),h-.04*ch,hipz)
            # duruş: diz gövdeden yüksek, uç yerde
            ku=np.radians(lg['diz'][i]);knee=hip+dirv*l1*np.cos(ku)+V(0,l1*np.sin(ku),0);bt=np.radians(lg['uc']);mt=V(0,-np.cos(bt),0)+dirv*np.sin(bt)
            # bilek yüksekliği l3*cos(bt); tibia uzunluğu l2 ile aşağı iner
            ay=l3*np.cos(bt)+.012;dy=knee[1]-ay;dy=min(dy,l2*.985);hz=np.sqrt(l2*l2-dy*dy);ank=knee+dirv*hz;ank[1]=knee[1]-dy;l3e=(ank[1]-.004)/np.cos(bt);tip=ank+mt*l3e
            b1=bone(f'KDSLeg_{j}','KDSBody',hip);b2=bone(f'KDSKnee_{j}',f'KDSLeg_{j}',knee);b3=bone(f'KDSFoot_{j}',f'KDSKnee_{j}',ank)
            t1=nrm(knee-hip);t2=nrm(ank-knee);pat=.13*l2;kn=knee+nrm(t1+t2)*lg['r']*.35 # yuvarlak diz
            key=[hip-t1*.02,hip+t1*l1*.5+V(0,.035*l1,0),knee-t1*.05*l1,kn,knee+t2*.05*l2,knee+t2*pat,knee+t2*l2*.55+V(0,.03*l2,0)+dirv*.02*l2,ank,ank+mt*l3e*.5+dirv*.03*l3e,tip]
            key=np.array(key);SL=np.linalg.norm(np.diff(key,axis=0),axis=1);LL=np.r_[0,np.cumsum(SL)];tot=LL[-1]
            tj={'kn':LL[3]/tot,'pt':LL[5]/tot,'an':LL[7]/tot};n=54;t=np.linspace(0,1,n);foc=np.zeros(n)+1.;
            for q in tj.values():foc+=1.6*G(t-q,.03)
            t=np.r_[0,np.cumsum((foc[1:]+foc[:-1])/2)];t/=t[-1];C=np.stack([np.interp(t*tot,LL,key[:,k]) for k in range(3)],1);C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
            LT.append(tj);r0=lg['r'];jn=[tj['kn'],tj['pt'],tj['an']];rb=np.interp(t,[0,.05,.12,tj['kn']*.55,tj['kn']-.02,tj['kn']+.01,tj['pt'],(tj['pt']+tj['an'])/2,tj['an'],tj['an']+.02,.93,.985,1],np.array([1.05,1.10,.88,1.12,.98,.92,.80,.92,.66,.60,.34,.20,.02])*lg.get('kalin',1))
            for q,w in zip(jn,(.020,.014,.014)):rb=rb*(1-.26*G(t-q,w*.55)+.10*G(t-q+w*1.6,w)+.07*G(t-q-w*1.5,w))
            rb*=1-.30*G(t-.075,.013)
            rr=rb*r0*(lg.get('on',1) if i==0 else 1);side=np.cross(dirv,V(0,1,0));Pt,tt,sd,up=tube(C,rr*.90,rr*1.06,side,12,lg.get('ex',2.))
            if s<0:Pt=Pt[:,::-1]
            kt,at=tj['kn'],tj['an']
            def skl(r,p,t=t,kt=kt,at=at,b1=b1,b2=b2,b3=b3):
                x=t[r];w2=ss(kt-.014,kt+.014,x);w3=ss(at-.010,at+.010,x);w0=1-ss(0,.05,x);return np.tile([b1,b2,b3,body],(len(p),1)),np.stack([(1-w2)*(1-w0*.5),w2*(1-w3),w3,(1-w2)*w0*.5],1)
            Nl=grid(Pt,'leg',skl,M)
            # tırnak
            for sg in(-1,1):cones(M,tip[None]+V(0,.01,0),(dirv*.55+V(0,-.8,0)+side*sg*.35)[None],np.array([.055*S.get('tirnak',1)]),np.array([r0*.16]),np.array([[b3,0,0,0]]),np.array([[1.,0,0,0]]),'fan',4)
            nh=int(lg['kil']);q=rng.uniform(.07,.985,nh);an=rng.uniform(0,2*np.pi,nh);ri=np.interp(q,t,rr);c0=np.stack([np.interp(q,t,C[:,k]) for k in range(3)],1);ip=lambda A:nrm(np.stack([np.interp(q,t,A[:,k]) for k in range(3)],1));u_,s_,t_=ip(up),ip(sd),ip(tt);o=u_*np.cos(an)[:,None]+s_*np.sin(an)[:,None];J,W=skl(np.clip(np.searchsorted(t,q),0,n-1),c0)
            cones(M,c0+o*(ri*.86)[:,None],o*rng.uniform(.55,1.1,nh)[:,None]+t_*rng.uniform(.5,1.1,nh)[:,None],lg['kilboy']*rng.uniform(.45,1.1,nh)*(.55+.45*ri/r0),np.full(nh,lg.get('kilr',.0055)),J,W)
            if lg.get('diken'):
                q=np.r_[np.linspace(.14,kt-.05,lg['diken'][0]),np.linspace(kt+.06,at-.03,lg['diken'][1])];q=np.repeat(q,2);m=len(q);an=np.tile([.55,-.55],m//2) if not lg['diken'][3:] else np.tile([.0,.0],m//2)
                ri=np.interp(q,t,rr);c0=np.stack([np.interp(q,t,C[:,k]) for k in range(3)],1);u_,s_,t_=ip(up),ip(sd),ip(tt);o=u_*np.cos(an)[:,None]+s_*np.sin(an)[:,None];J,W=skl(np.clip(np.searchsorted(t,q),0,n-1),c0);cones(M,c0+o*(ri*.8)[:,None],o+t_*.55,lg['diken'][2]*rng.uniform(.8,1.15,m),ri*.24,J,W,'spk',5,bend=t_*.5)
    # --- keliser ve dişler
    cb=S['cene'];fz=cl*.44;fy=h-.02*ch+ch*S.get('kafa',.3)*.35
    for s in(-1,1):
        n_='L' if s>0 else 'R';b=bone('KDSJaw'+n_,'KDSBody',(s*cb['r']*.95,fy,fz));fb=bone('KDSFang'+n_,'KDSJaw'+n_,(s*cb['r']*.95,fy-cb['l']*.88,fz+cb['l']*.42))
        c=np.array([(s*cb['r']*.95,fy+.02,fz-.02),(s*cb['r']*1.05,fy-cb['l']*.10,fz+cb['l']*.26),(s*cb['r']*1.08,fy-cb['l']*.50,fz+cb['l']*.44),(s*cb['r']*.95,fy-cb['l']*.95,fz+cb['l']*.42)]);c=curve(c,14);t=np.linspace(0,1,14);r=cb['r']*np.interp(t,[0,.2,.5,.85,1],[.80,1.05,1.0,.80,.05]);Pt,*_=tube(c,r*.95,r*1.15,V(1,0,0),14);Pt=Pt if s>0 else Pt[:,::-1];grid(Pt,'che',one(b),M)
        f0=V(s*cb['r']*.95,fy-cb['l']*.88,fz+cb['l']*.42);F=cb['dis'];c=np.stack([f0+V(-s*.10*F*t*t,-F*(t*.95),F*(.10*np.sin(t*3)-.42*t*t)) for t in np.linspace(0,1,10)]);r=cb['r']*.42*np.linspace(1,.03,10)**.85;Pt,*_=tube(c,r,r,V(1,0,0),9);grid(Pt,'fan',one(fb),M)
        nh=26;an=rng.uniform(0,6.28,nh);q=rng.uniform(.1,.95,nh);c0=c[0]+np.stack([np.sin(an)*cb['r'],(1-q)*cb['l']*.9-.02,np.cos(an)*cb['r']-(q)*.02],1);cones(M,c0,np.stack([np.sin(an),-.6+0*an,np.cos(an)],1),cb['l']*rng.uniform(.16,.34,nh),np.full(nh,.0045),np.tile([b,0,0,0],(nh,1)),np.tile([1.,0,0,0],(nh,1)))
        # dokungaç
        pl=S['palp'];p0=V(s*cw*.24,h-.05*ch,cl*.38);k1=p0+V(s*.34,.52,.62)*pl[0];k2=k1+V(-s*.05,-.62,.62)*pl[0];p1=bone('KDSPalp'+n_,'KDSBody',p0);p2=bone('KDSPalp2'+n_,'KDSPalp'+n_,k1);c=curve([p0,p0+(k1-p0)*.5+V(0,.03,0),k1,(k1+k2)/2+V(0,.02,.03),k2],24);t=np.linspace(0,1,24);r=pl[1]*np.interp(t,[0,.2,.45,.52,.75,.92,1],[1,1.05,.85,.80,.95,pl[2],.05])*(1-.22*G(t-.5,.025));Pt,tt,sd,up=tube(c,r,r,V(1,0,0),10);Pt=Pt if s>0 else Pt[:,::-1]
        def skp(rw,p,t=t,p1=p1,p2=p2):w=ss(.46,.54,t[rw]);return np.tile([p1,p2,0,0],(len(p),1)),np.stack([1-w,w,0*w,0*w],1)
        grid(Pt,'pal',skp,M);nh=int(lg['kil']*.6);q=rng.uniform(.05,.98,nh);an=rng.uniform(0,6.28,nh);ip=lambda A:np.stack([np.interp(q,t,A[:,k]) for k in range(3)],1);o=ip(up)*np.cos(an)[:,None]+ip(sd)*np.sin(an)[:,None];J,W=skp(np.clip((q*23).astype(int),0,23),q);cones(M,ip(c)+o*(np.interp(q,t,r)*.85)[:,None],o+ip(tt)*.8,lg['kilboy']*rng.uniform(.4,.9,nh),np.full(nh,.005),J,W)
    # --- gözler
    top=lambda x,zz_:None;pts=cepP.reshape(-1,3);nn=Nc.reshape(-1,3)
    for x,v_,r in S['goz']:
        for s in(-1,1):
            z_=(v_-.5)*cl;d=np.abs(pts[:,2]-z_)*1.6+np.abs(pts[:,0]-s*x*cw)+(nn[:,1]<-.1)*9;i=np.argmin(d);d2=np.argsort(d)[:4];c=pts[d2].mean(0);nq=nrm(nn[d2].mean(0));c[0]=s*x*cw;ph=np.linspace(0,np.pi*.62,7);aa=np.linspace(0,2*np.pi,13);t1=nrm(np.cross(nq,V(0,1,.01)));t2=np.cross(nq,t1);Pt=c+nq*(-r*.25)+r*(np.cos(ph)[:,None,None]*nq+np.sin(ph)[:,None,None]*(np.cos(aa)[None,:,None]*t1+np.sin(aa)[None,:,None]*t2));grid(Pt,'eye',one(body),M)
    # --- gövde kılları ve dikenleri
    def surf(P,N,n,vr,arng,seed):
        r=np.random.default_rng(seed);nv,nu=P.shape[:2];vi=r.uniform(*vr,n)*(nv-1);ui=(r.uniform(*arng,n)%1)*(nu-1);a,b=vi.astype(int),ui.astype(int);return P[a,b]+(P[np.minimum(a+1,nv-1),b]-P[a,b])*(vi-a)[:,None]+(P[a,np.minimum(b+1,nu-1)]-P[a,b])*(ui-b)[:,None],N[a,b],r
    na,la=S['kil_karin'];p,n,r=surf(abdP,Na,na,(.06,.98),(0,1),S['seed']+5);J,W=ska(None,p);cones(M,p-n*.006,n*r.uniform(.35,.9,na)[:,None]+V(0,.0,-.9),la*r.uniform(.4,1.15,na),np.full(na,S.get('kilr',.0055)),J,W)
    nc,lc=S['kil_bas'];p,n,r=surf(cepP,Nc,nc,(.10,.96),(-.27,.27),S['seed']+6);cones(M,p-n*.004,n*.8+V(0,0,.5)*r.uniform(-.6,1,nc)[:,None],lc*r.uniform(.4,1.1,nc),np.full(nc,.005),np.tile([body,0,0,0],(nc,1)),np.tile([1.,0,0,0],(nc,1)))
    for (v_,u_,l_,r_) in S.get('sirtdiken',[]):
        for s in((-1,1) if u_ else (1,)):
            i=int(v_*(abdP.shape[0]-1));q=int(((s*u_)%1)*(abdP.shape[1]-1));p=abdP[i,q][None];n=Na[i,q][None];J,W=ska(None,p);cones(M,p-n*.02,n+V(0,.1,-.55),np.array([l_]),np.array([r_]),J,W,'spk',7,bend=np.array([[0,.05,-.55]]))
    for (v_,u_,l_,r_) in S.get('basdiken',[]):
        for s in(-1,1):
            i=int(v_*(cepP.shape[0]-1));q=int(((s*u_)%1)*(cepP.shape[1]-1));p=cepP[i,q][None];n=Nc[i,q][None];cones(M,p-n*.015,n+V(0,.25,S.get('bdz',.35)),np.array([l_]),np.array([r_]),np.array([[body,0,0,0]]),np.array([[1.,0,0,0]]),'spk',7,bend=np.array([[0,.3,.4]]))
    return M.out(),bones,LT[0]
# ------------------------------------------------------------------ dokular
def paint(S,tj):
    alb=np.zeros((T,T,3),'f4');nor=np.zeros((T,T,3),'f4');nor[...]=(.5,.5,1);orm=np.zeros((T,T,3),'f4');orm[...]=(1,.6,0);emi=np.zeros((T,T,3),'f4');C_M={};C={k:hx(v) for k,v in S['renk'].items()};sd=S['seed']*100
    def put(k,a,H,ro,su,sv,wrap=True,occ=None,met=None,isi=None): # H: metre, su/sv: yüzey ölçüsü
        x,y,w,h=R[k];gx=((np.roll(H,-1,1)-np.roll(H,1,1)) if wrap else np.gradient(H,axis=1)*2)/(2*su/w);gy=np.gradient(H,axis=0)/(sv/h);n=np.stack([-gx,gy,np.ones_like(H)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
        cav=np.ones_like(H)
        for s_,d_ in((3,.0016),(9,.004),(26,.010)):
            b=cv2.GaussianBlur(H.astype('f4'),(0,0),s_);cav*=1-.55*np.clip((b-H)/(d_*S.get('olcek',1)),0,1)
        if occ is not None:cav=cav*occ
        alb[y:y+h,x:x+w]=np.clip(a*S.get('parlak',1.12)*(.45+.55*cav)[...,None],0,1);nor[y:y+h,x:x+w]=n*.5+.5;met=0*H if met is None else np.clip(met,0,1);orm[y:y+h,x:x+w]=np.stack([cav,np.clip(ro*(1-met)+(.24+.10*(1-cav))*met,.12,1),met],-1)
        if isi is not None:emi[y:y+h,x:x+w]=isi
    def uv(k):x,y,w,h=R[k];return [*np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h),w,h]
    F=S.get('tuy',1.) # 0 cilalı kabuk, 1 kadife kıl
    # bacak
    ME=S.get('metal',0);u,v,w,h=uv('leg');n1=fbm(sd+1,w,h,1.2,3,.25);n2=fbm(sd+2,w,h,.7,30,.25);fr=fur(sd+3,w,h,60,60);top=.5+.5*np.cos(u*2*np.pi);J=np.zeros_like(v)
    for q,s_ in((.075,.006),(tj['kn'],.010),(tj['pt'],.007),(tj['an'],.007)):J=np.maximum(J,G(v-q,s_))
    seg=np.interp(v,[0,tj['kn'],tj['kn']+.001,tj['an'],tj['an']+.001,1],[0,.35,.45,.72,.8,1]);a=mix(C['bacak'][None,None]*np.ones((h,w,1)),C['uc'],ss(.35,1,seg)*S.get('ucg',1));band=np.zeros_like(v)
    for c_,s_ in S.get('bant',[]):band=np.maximum(band,G(v-(c_ if c_>0 else tj['kn']+c_),s_))
    a=mix(a,C['bant'],band*np.clip(.9+.25*n1,0,1));a=a*(1+.16*np.clip(n1,-2,2)+.12*F*fr*.5)[...,None]*(.72+.40*top)[...,None];a=mix(a,C['eklem'],J*.9);pits=ss(1.3,2.2,fbm(sd+4,w,h,.35,26,.25));H=.0016*n1+.0007*n2+.0011*F*fr-.010*J-.0022*pits+.0025*(1-F)*np.cos(u*2*np.pi*3)*(1-J);H*=S.get('olcek',1)
    put('leg',a,H,S['puruz'][0]+.14*F*(.5+.2*fr)-.06*band+.25*J+.07*n2*.4,2*np.pi*S['bacak']['r'],1.9*np.mean(S['bacak']['boy']),met=ME*np.clip(band*1.3-.15-.5*np.clip(n1-1.2,0,1),0,1))
    # karın
    u,v,w,h=uv('abd');al,aw,ah=S['abd'];un=((u+.5)%1)-.5;au=np.abs(un);n1=fbm(sd+11,w,h,1.4,3);n2=fbm(sd+12,w,h,.8,30);fr=fur(sd+13,w,h,130,34);und=ss(.26,.36,au);a=C['karin'][None,None]*np.ones((h,w,1),'f4');W1=fbm(sd+14,w,h,1.5,2)*.012;C.pop('_m',None);C.pop('_e',None);a,H=S['desen'](a,un+W1*S.get('sapma',1),v+W1.T[:h,:w]*S.get('sapma',1),C,n1,n2)
    a=mix(a,C['alt'],und*.85);sig=np.zeros_like(v)
    for x_,y_ in((.045,.30),(.055,.46),(.045,.62)):sig=np.maximum(sig,G(np.hypot((au-x_)*2.6,v-y_),.016))
    H=H+.0030*n1+.0010*n2+.0016*F*fr-.012*sig;wr=np.sin((v+.012*n1)*np.pi*2*26)*ss(.12,.30,au);H=H+.0012*wr*(1-S.get('levha',0));a=a*(1+.13*np.clip(n1,-2,2)+.10*F*fr*.6+.05*n2)[...,None]*(1-.45*sig)[...,None]
    put('abd',a,H*S.get('olcek',1),S['puruz'][1]+.16*F*(.5+.2*fr)+.03*n2+.2*sig,np.pi*(aw+ah)/2,al*1.25,occ=1-.35*und,met=None if '_m' not in C else C['_m']*(1-.8*und),isi=C.get('_e'))
    # kalkan
    u,v,w,h=uv('cep');cl,cw,ch=S['cep'];un=((u+.5)%1)-.5;au=np.abs(un);n1=fbm(sd+21,w,h,1.3,3);n2=fbm(sd+22,w,h,.75,30);fr=fur(sd+23,w,h,110,40);X=np.sin(np.clip(un,-.25,.25)*2*np.pi)*.5;Z=v-.42;ang=np.arctan2(np.abs(X),Z);rad=np.hypot(X,Z*1.05);ray=G(((ang/np.pi*9)%1)-.5,.13)*ss(.05,.12,rad)*(1-ss(.34,.46,rad));fov=G(X,.012)*G(v-.40,.06);rim=ss(.215,.235,au)*(1-ss(.262,.28,au));hd=ss(.60,.72,v)
    a=C['kalkan'][None,None]*np.ones((h,w,1),'f4');a=mix(a,C['cizgi'],np.clip(ray*.75+fov+hd*.25+.12*n1,0,1)*S.get('cizgi',.7));a=mix(a,C['kenar'],rim*.7);a=mix(a,C['alt'],ss(.27,.30,au)*.8);a=a*(1+.14*np.clip(n1,-2,2)+.09*F*fr)[...,None];pits=ss(1.2,2.0,fbm(sd+24,w,h,.4,24))
    put('cep',a,(.0026*n1+.0009*n2+.0012*F*fr-.007*ray-.014*fov-.002*pits+.004*rim)*S.get('olcek',1),S['puruz'][2]+.12*F*(.5+.2*fr)+.10*ray+.03*n2,np.pi*(cw+ch)/2*1.1,cl*1.15,occ=1-.35*ss(.28,.34,au),met=ME*np.clip(rim*1.2+ray*.95+fov,0,1)*(1-ss(.27,.30,au)))
    for k,c_,ro,su,sv in(('che',C['cene'],S['puruz'][2],.30,.35),('pal',C['bacak'],S['puruz'][0]+.05,.22,.6),('spn',C['eklem'],.7,.2,.2),('spk',C['diken'],.32,.15,.3)):
        u,v,w,h=uv(k);n1=fbm(sd+31+len(k)+ord(k[0]),w,h,1.2,3);n2=fbm(sd+37+ord(k[1]),w,h,.7,24);fr=fur(sd+41+ord(k[0]),w,h,40,16);a=c_*(1+.16*n1+.1*fr*(k!='spk'))[...,None]*(.75+.35*(.5+.5*np.cos(u*2*np.pi)))[...,None]
        if k=='spk':a=mix(a,C['dikenuc'],ss(.35,.95,v));H=.0010*n1+.0016*np.sin(v*60+n1)
        else:H=.0016*n1+.0009*fr+.0006*n2
        put(k,a,H*S.get('olcek',1),ro+.05*n2,su,sv,met=ME*(ss(.12,.5,v)*.95 if k=='spk' else ss(.30,.12,v)*.9 if k=='che' else 0*v))
    u,v,w,h=uv('fan');n1=fbm(sd+51,w,h,1.2,3);put('fan',mix(mix(C['dis']*np.ones((h,w,1)),hx(0x0b0707),ss(.0,.45,v)),C['disuc'],ss(.72,1,v))*(1+.1*n1)[...,None],.0004*n1,.17+0*v,.12,.3,met=ME*ss(.30,.10,v))
    u,v,w,h=uv('eye');put('eye',mix(C['goz']*np.ones((h,w,1)),hx(0x050304),ss(.10,.75,v)),0*v,.05+0*v,.1,.1,isi=None if not S.get('gozisi') else hx(S['gozisi'])*ss(.62,.05,v)[...,None])
    u,v,w,h=uv('hai');put('hai',mix(C['kil']*np.ones((h,w,1)),C['kiluc'],v),0*v,.62+0*v,.05,.1)
    return alb,nor,orm,emi
def write(S):
    (p,n,u,j,w,f),bones,tj=build(S);w=w/w.sum(1,keepdims=True);A,N,O,EM=paint(S,tj);im=[];em=EM.max()>0
    for x,q,sz in((A,80,2048),(N,80,1536),(O,76,1024))+(((EM,80,1024),) if em else ()):
        i=Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1'));i=i if sz==T else i.resize((sz,sz),Image.LANCZOS);b=io.BytesIO();i.save(b,'webp',quality=q,method=5);im.append(b.getvalue())
    buf=b'';views=[];acc=[]
    def view(b,t=None):
        nonlocal buf;buf+=b'\0'*((4-len(buf)%4)%4);views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(b),**({'target':t} if t else {})});buf+=b;return len(views)-1
    def ac(a,ct,ty,t=None,**k):acc.append({'bufferView':view(a.tobytes(),t),'componentType':ct,'count':len(a),'type':ty,**k});return len(acc)-1
    P=p.astype('<f4');at={'POSITION':ac(P,5126,'VEC3',34962,min=P.min(0).tolist(),max=P.max(0).tolist()),'NORMAL':ac(nrm(n).astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':ac(u.astype('<f4'),5126,'VEC2',34962),'JOINTS_0':ac(j.astype('u1'),5121,'VEC4',34962),'WEIGHTS_0':ac(w.astype('<f4'),5126,'VEC4',34962)};ix=ac(f.astype('<u4').ravel(),5125,'SCALAR',34963)
    ibm=np.tile(np.eye(4,dtype='<f4'),(len(bones),1,1))
    for i,b in enumerate(bones):ibm[i,3,:3]=-b[2]
    ib=ac(ibm.reshape(-1,16),5126,'MAT4');nodes=[]
    for i,(nm,par,ps) in enumerate(bones):
        q={'name':nm,'translation':(ps-(bones[par][2] if par>=0 else 0)).tolist()};c=[k for k,b in enumerate(bones) if b[1]==i]
        if c:q['children']=c
        nodes.append(q)
    nodes.append({'name':'KDSpider','mesh':0,'skin':0});g={'asset':{'version':'2.0','generator':'Kor Diyar orumcek.py'},'scene':0,'scenes':[{'nodes':[0,len(bones)]}],'nodes':nodes,'meshes':[{'primitives':[{'attributes':at,'indices':ix,'material':0}]}],'skins':[{'joints':list(range(len(bones))),'inverseBindMatrices':ib,'skeleton':0}],
      'materials':[{'name':S['ad'],'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':2},'metallicFactor':1 if S.get('metal') else 0,'roughnessFactor':1},'normalTexture':{'index':1},'occlusionTexture':{'index':2},**({'emissiveTexture':{'index':3},'emissiveFactor':[1,1,1]} if em else {})}],'textures':[{'extensions':{'EXT_texture_webp':{'source':i}}} for i in range(len(im))],'images':[{'bufferView':view(b),'mimeType':'image/webp'} for b in im],'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':0}]}
    buf+=b'\0'*((4-len(buf)%4)%4);g['buffers'][0]['byteLength']=len(buf);js=json.dumps(g,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4);os.makedirs(OUT,exist_ok=True);open(OUT+S['ad']+'.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf);print(S['ad'],len(p),'köşe',len(f),'üçgen',len(bones),'kemik',(len(buf))//1024,'KB')
# ------------------------------------------------------------------ desenler (karın): un -.5..5 (0 sırt), v 0 bel → 1 uç
def d_magara(a,u,v,C,n1,n2):
    H=0*v;q=np.abs(u);ch=np.abs(((v*7+q*9)%1)-.5);p=ss(.30,.18,ch)*(1-ss(.16,.24,q))*ss(.18,.3,v);a=mix(a,C['desen'],p*.75+.15*n1);a=mix(a,C['desen2'],G(q,.018+.02*(1-v))*ss(.05,.12,v)*(1-ss(.45,.55,v))*.8);return a,H+.0015*p
def d_kizil(a,u,v,C,n1,n2):
    q=np.abs(u);L=G(q-.075-.03*np.sin(v*9),.020)*ss(.08,.2,v)*(1-ss(.85,.95,v));a=mix(a,C['desen'],L*.9);a=mix(a,C['desen2'],np.clip(G(q,.035)*(.5+.5*np.sin(v*44))*ss(.12,.2,v)*1.2,0,1)*.8);return mix(a,C['desen2'],ss(.8,1.9,n1)*.35),.002*L
def d_zehir(a,u,v,C,n1,n2): # şişkin zehir keseleri
    H=0*v;q=np.abs(u);S0=0*v
    for x,y,r in((.0,.34,.10),(.105,.27,.075),(.115,.47,.085),(.0,.58,.085),(.10,.67,.065),(.0,.76,.05),(.19,.38,.055),(.19,.58,.05)):
        d=np.hypot((q-x)*2.1,(v-y))/r;b=np.sqrt(np.clip(1-d*d,0,1));H=np.maximum(H,.045*b);S0=np.maximum(S0,ss(1.05,.55,d));a=mix(a,C['desen2'],G(d-1.05,.16)*.8)
    vein=ss(.16,.03,np.abs(n1))*S0;a=mix(a,C['desen'],S0*(.82+.15*n1));a=mix(a,C['desen2'],vein*.55);return a,H
def d_zirh(a,u,v,C,n1,n2):
    q=(v*6)%1;t=1-ss(.24,.30,np.abs(u));e=ss(.10,.0,q)*t*ss(.05,.12,v);a=mix(a,C['desen'],ss(.55,1,q)*t*.55);a=mix(a,C['desen2'],e);sc=G(((u*14+np.floor(v*6)*.5)%1)-.5,.07)*t;chip=ss(1.0,1.7,n1)*t;return mix(a,C['desen'],chip*.4),-.022*e+.010*ss(.2,1,q)*t-.004*sc-.004*chip
def d_tarantula(a,u,v,C,n1,n2):
    q=np.abs(u);b=0*v
    for k in range(5):y=.26+k*.13;b=np.maximum(b,G(v-y-q*.35,.020)*(1-ss(.10,.2,q)))
    return mix(mix(a,C['desen'],b*.8),C['desen2'],ss(.6,1.8,n1)*.4),0*v
def d_kral(a,u,v,C,n1,n2):
    q=np.abs(u);sk=np.maximum.reduce([ss(.030,.018,np.abs(q-.05-.05*np.sin((v-.2)*7)))*ss(.2,.26,v)*(1-ss(.60,.66,v)),ss(1.1,.8,np.hypot((q-.055)*2.2/.075,(v-.36)/.055)),G(q,.012)*ss(.5,.55,v)*(1-ss(.8,.85,v))]);a=mix(a,C['desen'],sk);e=ss(.09,0,(v*8)%1)*(1-ss(.22,.3,q))*ss(.06,.12,v);return mix(a,C['desen2'],e*.8),.006*sk-.014*e
def d_yavru(a,u,v,C,n1,n2):
    q=np.abs(u);sp=ss(.5,1.3,n1);a=mix(a,C['desen'],sp*.6);a=mix(a,C['desen2'],G(q-.06,.022)*ss(.15,.3,v)*(1-ss(.75,.9,v))*.8);return a,.001*sp
def d_dokuyan(a,u,v,C,n1,n2): # yaprak biçimli sırt deseni ve ince yan çizgiler
    q=np.abs(u);w=.17*np.sin(np.clip(v,0,1)*np.pi)**.8*(1+.22*np.sin(v*34));lf=ss(w+.012,w-.012,q)*ss(.06,.14,v);ed=G(q-w,.012)*ss(.06,.14,v);a=mix(a,C['desen'],lf*.8);a=mix(a,C['desen2'],ed);a=mix(a,C['desen2'],G(q,.010)*ss(.1,.2,v)*(1-ss(.8,.9,v))*.9);return a,.0015*ed
def d_dul(a,u,v,C,n1,n2): # sırtta kum saati, uca doğru benekler
    q=np.abs(u);w=.035+.115*np.abs((v-.42)/.22)**1.2;h=ss(w+.010,w-.010,q)*ss(.20,.215,v)*(1-ss(.625,.64,v));b=0*v
    for y,r in((.74,.035),(.83,.026)):b=np.maximum(b,ss(1.1,.8,np.hypot(q*2.1,v-y)/r))
    return mix(a,C['desen'],np.maximum(h,b)*(.88+.1*n1)),.0015*np.maximum(h,b)
def d_kemik(a,u,v,C,n1,n2): # omurga çıkıntıları ve kaburga izleri
    q=np.abs(u);sp=np.sqrt(np.clip(1-((((v*9)%1)-.5)/.40)**2,0,1))*np.sqrt(np.clip(1-(q/.045)**2,0,1))*ss(.06,.12,v)*(1-ss(.88,.95,v));rb=G(((v*9-q*3.2)%1)-.5,.13)*ss(.05,.09,q)*(1-ss(.22,.30,q))*ss(.06,.14,v)*(1-ss(.84,.93,v));a=mix(a,C['desen'],np.clip(sp+rb,0,1)*.85);cr=ss(.10,.02,np.abs(n1))*.5;return mix(a,C['desen2'],cr*(1-rb)),.020*sp+.012*rb-.002*cr
def d_altin(a,u,v,C,n1,n2): # sırtta altın pul sıraları, ağ biçimli madalyon ve kehribar taşlar
    q=np.abs(u);on=1-ss(.27,.33,q);H=0*v;M=0*v;R,K_=11,16
    r=np.floor(v*R);fu=((u*K_+(r%2)*.5)%1)-.5;fv=(v*R)%1;ed=np.hypot(fu*1.05,(1-fv)*.92);pul=ss(.10,.0,np.abs(ed-.74))*(fv>.05);ic=ss(.70,.35,ed);H+=.020*(1-fv)*on;M=np.maximum(M,pul*on);H+=.010*pul*on
    a=mix(a,C['pul'],ic*on*.55)
    md=np.hypot(u*2.35,(v-.36)*1.15);an=np.arctan2(u*2.35,(v-.36)*1.15);D=ss(.205,.195,md);a=mix(a,C['kalkan'],D);H=H*(1-D)+.012*D;M*=1-D
    sp=ss(.055,.02,np.abs(((an/(2*np.pi)*12)%1)-.5))*ss(.05,.07,md)*D;kn=.5+.5*np.cos(an*12);rg=0*v
    for rr in(.085,.125,.162):rg=np.maximum(rg,ss(.0065,.002,np.abs(md-rr*(1-.10*(1-kn)))))
    rim=ss(.014,.006,np.abs(md-.197));fl=np.clip(np.maximum.reduce([sp*.9,rg*D,rim]),0,1);M=np.maximum(M,fl);H+=.012*fl
    ex=np.zeros_like(v)
    for x,y,s_ in[(0,.36,.040)]+[(0,.60+.085*i,.020-.003*i) for i in range(4)]+[(.105,.56,.016),(.105,.68,.013),(.15,.40,.015),(.14,.24,.014)]:
        d=np.hypot((q-x)*2.35,(v-y)*1.15)/s_;g=ss(1.02,.90,d);b=ss(1.45,1.32,d)*(1-g);a=mix(a,C['tas'],g);H=np.where(g>0,.014*np.sqrt(np.clip(1-d*d,0,1)),H*(1-b))+.012*b;M=np.maximum(M*(1-g),b);ex=np.maximum(ex,g*np.clip(1.1-.6*d,0,1))
    M*=1-.55*ss(1.1,1.9,n1);a=mix(a,C['altin']*np.ones_like(a),np.clip(M*1.05,0,1));C['_m']=M;C['_e']=C['tas'][None,None]*ex[...,None]*1.15;return a,H
K0=dict(alt=0x231d18,eklem=0x120d0b,diken=0x2a201a,dikenuc=0x0a0707,dis=0x2a120c,disuc=0x6a2414,goz=0x1a0a08,kil=0x33261c,kiluc=0x8c7760)
E8=[(.055,.955,.030),(.15,.93,.022),(.075,.885,.021),(.19,.865,.018)]
SP={
'magara':dict(seed=1,h=.62,cep=(.62,.50,.27),abd=(.74,.50,.48),karin=[(0,.2),(.12,.7),(.35,.96),(.6,1),(.85,.7),(1,.3)],egim=.10,kafa=.32,
  bacak=dict(az=(30,68,110,150),boy=(2.02,1.86,1.66,2.10),oran=(.37,.33,.30),diz=(50,54,52,46),uc=16,r=.050,kil=62,kilboy=.080),cene=dict(l=.24,r=.070,dis=.13),palp=(.30,.030,1.25),goz=E8,kil_karin=(300,.085),kil_bas=(90,.06),puruz=(.40,.52,.42),tuy=.7,cizgi=.75,bant=[(.20,.030),(-.03,.018),(.52,.022),(.66,.020)],ucg=.7,desen=d_magara,
  renk={**K0,**dict(bacak=0x6b5440,uc=0x4a3626,bant=0x261b14,karin=0x5a4836,desen=0x2a1f17,desen2=0x9a8160,kalkan=0x5b4431,cizgi=0x21160f,kenar=0x937552,cene=0x3a261a)}),
'kizil':dict(seed=2,h=.66,cep=(.80,.66,.34),abd=(.88,.62,.58),karin=[(0,.25),(.15,.80),(.4,1),(.65,.92),(.88,.6),(1,.25)],egim=.16,kafa=.34,
  bacak=dict(az=(26,64,112,152),boy=(2.16,1.96,1.74,2.18),oran=(.37,.33,.30),diz=(48,52,50,44),uc=18,r=.074,kil=70,kilboy=.095,kilr=.006,diken=(3,4,.13)),cene=dict(l=.34,r=.105,dis=.20),palp=(.36,.044,1.1),goz=[(.065,.95,.042),(.17,.925,.026),(.10,.872,.036),(.22,.845,.026)],kil_karin=(320,.10),kil_bas=(110,.08),puruz=(.30,.46,.32),tuy=.45,cizgi=.8,bant=[(-.05,.030),(.50,.020)],ucg=1,tirnak=1.4,desen=d_kizil,
  renk={**K0,**dict(bacak=0x702416,uc=0x2a0d09,bant=0x1d0a08,karin=0x3a1c14,desen=0xa8431f,desen2=0x150a08,kalkan=0x5e1a10,cizgi=0x170706,kenar=0x9a3c1e,cene=0x3c0e09,kil=0x3a130c,kiluc=0xb0643c,goz=0x5a0a06,diken=0x34100a)}),
'zehir':dict(seed=3,parlak=1.3,h=.60,cep=(.58,.52,.28),abd=(1.12,1.00,.94),karin=[(0,.25),(.10,.72),(.3,.98),(.55,1.02),(.8,.86),(1,.4)],egim=.20,sirt=.22,kafa=.36,
  bacak=dict(az=(32,70,112,146),boy=(1.72,1.56,1.50,1.80),oran=(.37,.33,.30),diz=(52,56,54,48),uc=14,r=.062,kil=44,kilboy=.060),cene=dict(l=.27,r=.085,dis=.17),palp=(.28,.036,1.4),goz=E8,kil_karin=(190,.07),kil_bas=(60,.05),puruz=(.26,.22,.26),tuy=.15,cizgi=.7,bant=[(-.02,.022),(.50,.030),(.70,.02)],ucg=.8,desen=d_zehir,
  renk={**K0,**dict(bacak=0x2c2e1c,uc=0x14150d,bant=0x7c8a2c,karin=0x23241a,desen=0x9aa83a,desen2=0x3d2a12,kalkan=0x2f301e,cizgi=0x0e0f09,kenar=0x6a7030,cene=0x1c1a10,kil=0x1d1c12,kiluc=0x7f8450,disuc=0x8a9a30)}),
'zirhli':dict(seed=4,parlak=1.45,h=.68,cep=(1.02,.96,.44),abd=(1.02,.94,.66),karin=[(0,.35),(.10,.80),(.3,1),(.6,.96),(.85,.66),(1,.25)],egim=.06,kafa=.22,zirh=1,levha=1,
  bacak=dict(az=(24,62,112,150),boy=(1.96,1.72,1.62,1.92),oran=(.37,.33,.30),diz=(46,50,48,42),uc=12,r=.108,kil=26,kilboy=.070,ex=2.6,on=1.22,diken=(3,3,.15)),cene=dict(l=.38,r=.13,dis=.24),palp=(.38,.062,1.2),goz=[(.045,.955,.024),(.12,.94,.018),(.065,.90,.018),(.16,.88,.016)],kil_karin=(90,.06),kil_bas=(50,.05),puruz=(.30,.34,.30),tuy=.05,cizgi=.55,bant=[(-.02,.02)],ucg=.9,tirnak=1.6,desen=d_zirh,olcek=1.25,
  sirtdiken=[(v,u,l,.030) for v,u,l in((.18,.10,.17),(.34,.12,.21),(.50,.12,.20),(.66,.11,.16),(.80,.08,.11))],basdiken=[(.18,.17,.12,.028),(.36,.20,.15,.030),(.54,.20,.13,.028)],
  renk={**K0,**dict(bacak=0x3b342e,uc=0x1c1815,bant=0x5d4c39,karin=0x37312c,desen=0x6b5a47,desen2=0x0f0c0a,kalkan=0x3e362f,cizgi=0x15110e,kenar=0x75624b,cene=0x2a231e,diken=0x4a3e33,dikenuc=0xa08b6c,kil=0x2a231c,kiluc=0x6f604c)}),
'tarantula':dict(seed=5,h=.60,cep=(.98,.90,.40),abd=(1.12,.86,.76),karin=[(0,.3),(.14,.82),(.4,1),(.7,.98),(.9,.7),(1,.3)],egim=.08,kafa=.26,
  bacak=dict(az=(26,64,112,150),boy=(1.86,1.70,1.58,1.92),oran=(.36,.33,.31),diz=(44,48,46,40),uc=20,r=.112,kalin=1.05,kil=170,kilboy=.125,kilr=.0062),cene=dict(l=.36,r=.135,dis=.22),palp=(.42,.078,1.0),goz=[(.03,.90,.020),(.065,.90,.015),(.035,.875,.015),(.07,.872,.014)],kil_karin=(900,.17),kil_bas=(260,.09),kilr=.0066,puruz=(.52,.66,.48),tuy=1.15,cizgi=.7,bant=[(-.0,.020),(.47,.016),(.68,.016)],ucg=.5,desen=d_tarantula,
  renk={**K0,**dict(bacak=0x33261f,uc=0x231914,bant=0xa8602c,karin=0x2a1e19,desen=0x9a4f26,desen2=0x120c0a,kalkan=0x4a3828,cizgi=0x18110c,kenar=0x9c7848,cene=0x2c201a,kil=0x2c1e17,kiluc=0xb0713e,disuc=0x3a120a)}),
'kraliyet':dict(seed=6,parlak=1.35,h=.86,cep=(1.10,.92,.50),abd=(1.36,.98,.88),karin=[(0,.3),(.12,.78),(.32,1),(.55,.94),(.8,.62),(1,.22)],egim=.26,sirt=.2,kafa=.42,zirh=1,
  bacak=dict(az=(22,60,114,154),boy=(2.86,2.44,2.24,2.80),oran=(.37,.33,.30),diz=(54,56,54,48),uc=13,r=.098,kil=40,kilboy=.10,ex=2.3,on=1.12,diken=(4,5,.22)),cene=dict(l=.46,r=.135,dis=.34),palp=(.46,.056,1.0),goz=[(.06,.955,.046),(.16,.93,.030),(.10,.88,.036),(.21,.85,.026)],kil_karin=(160,.09),kil_bas=(60,.07),puruz=(.24,.30,.24),tuy=.12,cizgi=.75,bant=[(-.04,.035),(.50,.018)],ucg=1,tirnak=2.2,desen=d_kral,olcek=1.3,
  sirtdiken=[(v,u,l,.036) for v,u,l in((.16,.07,.28),(.30,.10,.38),(.45,.11,.42),(.60,.10,.34),(.74,.08,.24),(.38,.20,.24),(.54,.20,.22))],basdiken=[(.16,.12,.20,.032),(.34,.17,.24,.034),(.52,.18,.20,.030),(.74,.09,.17,.026)],
  renk={**K0,**dict(bacak=0x221a1e,uc=0x120c0e,bant=0x7a1410,karin=0x1f171b,desen=0xb4231a,desen2=0x070506,kalkan=0x2a1f23,cizgi=0x0b0708,kenar=0x6d1c18,cene=0x1c1215,diken=0x2c1d1f,dikenuc=0x96241a,goz=0xa01208,kil=0x1b1416,kiluc=0x5a3a38,disuc=0xa03018)}),
'yavru':dict(seed=7,h=.40,cep=(.60,.56,.34),abd=(.56,.50,.46),karin=[(0,.35),(.15,.85),(.45,1),(.75,.86),(1,.35)],egim=.10,kafa=.50,
  bacak=dict(az=(34,72,112,148),boy=(1.20,1.12,1.06,1.26),oran=(.37,.33,.30),diz=(44,48,46,40),uc=20,r=.052,kil=34,kilboy=.055),cene=dict(l=.18,r=.062,dis=.09),palp=(.22,.034,1.5),goz=[(.085,.945,.062),(.21,.90,.036),(.12,.84,.026),(.24,.80,.030)],kil_karin=(420,.055),kil_bas=(150,.05),puruz=(.44,.55,.46),tuy=.9,cizgi=.5,bant=[(-.02,.02),(.50,.02)],ucg=.6,desen=d_yavru,
  renk={**K0,**dict(bacak=0x8a7355,uc=0x5a452f,bant=0x3a2a1c,karin=0x7d6a50,desen=0x4a3826,desen2=0xb9a37c,kalkan=0x77603f,cizgi=0x33241a,kenar=0xa58c62,cene=0x4a3322,kil=0x5a4632,kiluc=0xb09a74)}),
'dokuyan':dict(seed=8,h=.92,cep=(.56,.42,.26),abd=(1.16,.46,.44),karin=[(0,.35),(.10,.80),(.30,1),(.6,.86),(.85,.52),(1,.22)],egim=.30,sirt=.10,kafa=.30,
  bacak=dict(az=(18,52,118,162),boy=(3.00,2.50,2.10,2.90),oran=(.38,.33,.29),diz=(58,60,58,52),uc=9,r=.044,kil=54,kilboy=.075,diken=(3,4,.09)),cene=dict(l=.24,r=.064,dis=.15),palp=(.34,.026,1.3),goz=E8,kil_karin=(220,.06),kil_bas=(70,.05),puruz=(.36,.40,.36),tuy=.4,cizgi=.7,bant=[(.14,.02),(.26,.02),(-.03,.02),(.50,.02),(.62,.02)],ucg=.8,tirnak=1.6,desen=d_dokuyan,
  renk={**K0,**dict(bacak=0x6c6552,uc=0x35301f,bant=0x1d1a12,karin=0x6e6a58,desen=0x2c2a1e,desen2=0xc9c2a2,kalkan=0x615b48,cizgi=0x1f1b12,kenar=0xa39c7c,cene=0x3a3222,kil=0x3a3527,kiluc=0xb5ad8c)}),
'karadul':dict(seed=9,h=.80,parlak=1.5,cep=(.74,.60,.32),abd=(1.22,1.12,1.08),karin=[(0,.22),(.08,.62),(.25,.97),(.5,1.04),(.75,.86),(.92,.5),(1,.28)],egim=.26,sirt=.26,kafa=.30,
  bacak=dict(az=(20,58,116,158),boy=(2.90,2.20,1.80,2.76),oran=(.38,.33,.29),diz=(56,58,56,50),uc=10,r=.066,kalin=.9,kil=26,kilboy=.06),cene=dict(l=.32,r=.085,dis=.24),palp=(.36,.034,1.3),goz=[(.06,.955,.030),(.16,.93,.024),(.08,.885,.024),(.20,.865,.022)],kil_karin=(110,.05),kil_bas=(40,.04),puruz=(.17,.13,.18),tuy=.05,cizgi=.4,bant=[(-.02,.018)],ucg=.7,tirnak=1.8,desen=d_dul,
  renk={**K0,**dict(bacak=0x1b1718,uc=0x0f0c0c,bant=0x4c1410,karin=0x161213,desen=0xc21d12,desen2=0x2a0a08,kalkan=0x1c1718,cizgi=0x080606,kenar=0x3a2c2a,cene=0x1a1314,kil=0x141112,kiluc=0x4a3f3c,goz=0x4a0805)}),
'kemik':dict(seed=10,h=.80,parlak=1.05,cep=(1.10,1.00,.50),abd=(1.30,.90,.74),karin=[(0,.35),(.10,.82),(.3,1),(.55,.90),(.8,.64),(1,.24)],egim=.10,kafa=.24,zirh=1,boum=.20,
  bacak=dict(az=(22,60,114,154),boy=(2.44,2.06,1.94,2.40),oran=(.36,.33,.31),diz=(50,54,52,46),uc=14,r=.112,kil=18,kilboy=.07,ex=2.5,on=1.2,diken=(5,5,.17,1)),cene=dict(l=.46,r=.145,dis=.32),palp=(.44,.066,1.1),goz=[(.05,.955,.030),(.13,.94,.022),(.075,.895,.022),(.18,.875,.020)],kil_karin=(60,.06),kil_bas=(30,.05),puruz=(.46,.50,.44),tuy=.08,cizgi=.8,bant=[(-.03,.022)],ucg=.8,tirnak=2.,desen=d_kemik,olcek=1.3,
  sirtdiken=[(v,u,l,.034) for v,u,l in((.14,0,.22),(.26,0,.30),(.38,0,.34),(.50,0,.32),(.62,0,.26),(.74,0,.18),(.30,.17,.20),(.46,.18,.22),(.60,.17,.17))],basdiken=[(.20,.10,.16,.03),(.38,.11,.18,.03),(.56,.11,.15,.028),(.30,.22,.16,.03),(.50,.22,.16,.03)],
  renk={**K0,**dict(bacak=0x8d8168,uc=0x5a4e3a,bant=0x2b2118,karin=0x4a3e30,desen=0xb9ab8a,desen2=0x1a130d,kalkan=0x9a8c70,cizgi=0x2a2016,kenar=0xc2b592,cene=0x6a5c46,diken=0xa3957a,dikenuc=0xd8cba8,goz=0x3a0a12,kil=0x4a3d2d,kiluc=0x9c8d6e)}),
'kralice':dict(seed=12,h=.98,metal=1,sapma=.25,gozisi=0xff9a1a,parlak=1.25,cep=(1.42,1.34,.66),abd=(2.10,1.78,1.36),karin=[(0,.30),(.08,.66),(.24,.96),(.42,1.04),(.62,.92),(.82,.56),(1,.16)],egim=.34,sirt=.30,kafa=.46,zirh=1,
  bacak=dict(az=(20,58,116,156),boy=(3.75,3.30,3.05,3.70),oran=(.37,.33,.30),diz=(52,54,52,46),uc=13,r=.132,kil=16,kilboy=.09,ex=2.2,on=1.16,diken=(5,6,.24)),cene=dict(l=.54,r=.155,dis=.44),palp=(.54,.064,1.1),goz=[(.055,.955,.050),(.155,.93,.036),(.10,.885,.040),(.21,.86,.030)],kil_karin=(60,.07),kil_bas=(24,.06),puruz=(.22,.24,.22),tuy=.05,cizgi=1.0,bant=[(.075,.012),(.17,.010),(-.055,.030),(.42,.012),(.50,.022),(.585,.010),(.70,.022),(.80,.010)],ucg=.6,tirnak=2.6,desen=d_altin,olcek=1.35,bdz=-.45,
  sirtdiken=[(v,u,l,r) for v,u,l,r in((.20,.13,.46,.050),(.32,.155,.58,.056),(.45,.16,.62,.058),(.58,.155,.54,.052),(.70,.14,.42,.044),(.81,.12,.28,.034),(.26,.23,.30,.036),(.40,.245,.34,.038),(.54,.24,.30,.034))],
  basdiken=[(.60,.035,.62,.046),(.64,.085,.56,.044),(.66,.135,.46,.040),(.64,.185,.34,.034),(.44,.20,.30,.034),(.28,.18,.24,.030),(.14,.12,.20,.028)],
  renk={**K0,**dict(bacak=0x2a1a10,uc=0x160d08,bant=0xe0a83a,karin=0x2b1a10,pul=0x5a3416,altin=0xe6b045,tas=0xff8a12,desen=0xe0a83a,desen2=0x1a0f08,kalkan=0x24150d,cizgi=0xd9a038,kenar=0xeab94c,cene=0x3a2010,diken=0x6e4616,dikenuc=0xf4d27a,goz=0xffb030,kil=0x3a2614,kiluc=0xd8a850,dis=0xc08a2c,disuc=0x1a0b05,eklem=0x120a06)}),
}
if __name__=='__main__':
    for k in(sys.argv[1:] or SP):write({**SP[k],'ad':'orumcek_'+k})
