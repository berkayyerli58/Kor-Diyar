"""Yürüyüş, koşu, bekleme ve yerinde dönme klipleri. Kemiklerin dinlenme yönü birimdir; ayaklar ters kinematikle yere basar.
   Gövde dalgası, omurga esnemesi, boyun dengesi, kuyruk ve kanat tam döngülüdür (klipler dikişsiz döner)."""
import numpy as np;from nokta import N as NOK
S,C,PI=np.sin,np.cos,np.pi
def qz(ek,a):ek=np.asarray(ek,float);return np.r_[ek/np.linalg.norm(ek)*S(a/2),C(a/2)]
def qm(a,b):x,y,z,w=a;X,Y,Z,W=b;return np.array([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z])
def qi(a):return np.array([-a[0],-a[1],-a[2],a[3]])
def qv(q,v):u=q[:3];t=2*np.cross(u,v);return v+q[3]*t+np.cross(u,t)
def ara(a,b):# a yönünü b'ye getiren en kısa dönüş
    a=a/(np.linalg.norm(a)+1e-12);b=b/(np.linalg.norm(b)+1e-12);d=a@b
    if d<-.99999:e=np.cross(a,[1,0,0]);e=e if np.linalg.norm(e)>1e-3 else np.cross(a,[0,1,0]);return qz(e,PI)
    q=np.r_[np.cross(a,b),1+d];return q/np.linalg.norm(q)
X_,Y_,Z_=np.eye(3)
def eul(p=0,y=0,r=0):return qm(qm(qz(Y_,y),qz(X_,p)),qz(Z_,r))# p>0: burun aşağı
ay=lambda v:v*np.array([-1,1,1])
class Hay:
    def __init__(s,K,ad,olcek):
        s.ad=ad;s.o=olcek;s.s=NOK[ad];s.K=K;s.i={k[0]:i for i,k in enumerate(K)};s.H=np.array([k[2] for k in K]);s.T=np.array([k[3] for k in K]);s.U=[s.i[k[1]] if k[1] else -1 for k in K];s.boc=s.s['tur']=='bocek'
        s.R0=[None]*len(K);s.bacak={}
        if s.boc:
            for a in s.s['bacaklar']:s.bacak[a]=[s.i[b+a] for b in('b1','b2','b3')]
            s.h0=max(s.H[q[1]][1] for q in s.bacak.values())
            n=len(s.bacak);s.notr={}
            for a,q in s.bacak.items():t=s.T[q[2]].copy();g=s.H[q[0]];t[[0,2]]=g[[0,2]]+(t-g)[[0,2]]*s.s.get('cek',.85);t[1]=.028;s.notr[a]=t
        else:
            for a in('onL','onR','arL','arR'):s.bacak[a]=[s.i[b+a] for b in('b1','b2','b3','b4')]
            s.kal={}
            for b in('on','ar'):# sağ ve solun ortalaması: yürürken donmuş pozun adımı silinir
                L=[]
                for y in'LR':
                    if b+y in s.s.get('bacak',{}) and not(ad=='diken' and y=='R'):continue
                    q=s.bacak[b+y];f=ay if y=='R' else (lambda v:v);L.append((f(s.H[q[3]])-f(s.H[q[0]]),f(s.T[q[3]]-s.H[q[3]]),f(s.H[q[3]]-s.H[q[2]]),s.H[q[3]][1]))
                m=[np.mean([l[i] for l in L],0) for i in range(4)];jy=s.H[s.bacak[b+'L'][0]][1]
                m[0][2]=np.clip(m[0][2],-.16*jy,.16*jy) if b=='on' else np.clip(m[0][2],-.30*jy,.05*jy)
                for y in'LR':
                    f=ay if y=='R' else (lambda v:v);g=s.H[s.bacak[b+y][0]];n=g+f(m[0]);n[1]=m[3];s.kal[b+y]=dict(n=n,ayak=f(m[1]),mt=f(m[2]))
            s.h0=np.mean([s.H[q[0]][1] for q in s.bacak.values()])
    def poz(s,F):
        """F: kemik adı→yerel dönüş, 'kok':(dönüş,konum), ayak: ad→(hedef, metatars açısı, ayak açısı). Dönüş: dünya dönüşleri ve başları, yerel dönüşler"""
        n=len(s.K);W=[None]*n;B=[None]*n;L=[np.array([0,0,0,1.])]*n;son=set(i for q in s.bacak.values() for i in q)
        kq,kp=F.get('kok',(np.array([0,0,0,1.]),np.zeros(3)))
        for i,(a,u,h,t) in enumerate(s.K):
            if i in son:continue
            q=F.get(a,np.array([0,0,0,1.]))
            if s.U[i]<0:W[i]=qm(kq,q);B[i]=h+kp;L[i]=W[i]
            else:p=s.U[i];W[i]=qm(W[p],q);B[i]=B[p]+qv(W[p],h-s.H[p]);L[i]=q
        for a,q in s.bacak.items():
            p=s.U[q[0]];J0=B[p]+qv(W[p],s.H[q[0]]-s.H[p]);Rp=W[p];hd=F['ayak'][a];d=lambda i,j=None:(s.T[q[i]]-s.H[q[i]])
            if s.boc:
                hf=hd[0];l=[np.linalg.norm(d(i)) for i in range(3)];y0=s.T[q[2]]-s.H[q[0]];y1=hf-J0;az=np.arctan2(y1[0],y1[2])-np.arctan2(y0[0],y0[2]);Q=qz(Y_,az);yn=qv(Q,np.array([y0[0],0,y0[2]]));yn/=np.linalg.norm(yn);yan=np.cross(Y_,yn)
                D1=qv(qm(qz(yan,-hd[1]),Q),d(0));J1=J0+D1;v=hf-J1;L2=np.linalg.norm(v);mx=(l[1]+l[2])*.995
                if L2>mx:v*=mx/L2;L2=mx
                L2=max(L2,abs(l[1]-l[2])*1.02+1e-6);e=v/np.linalg.norm(v);po=qv(Q,d(1));po=po-e*(po@e);k=np.linalg.norm(po);po=po/k if k>1e-4 else Y_
                if po[1]<0:po=-po
                c=(l[1]**2+L2**2-l[2]**2)/(2*l[1]*L2);J2=J1+e*l[1]*c+po*l[1]*np.sqrt(max(0,1-c*c));D=[D1,J2-J1,J1+v-J2];us=Rp;ba=J0
            else:
                n_=s.kal[a];l=[np.linalg.norm(s.H[q[i+1]]-s.H[q[i]]) for i in range(3)];hf=hd[0];bk=s.H[q[3]]-s.H[q[0]];v0,v1=n_['n']-s.H[q[0]],hf-J0;al=np.arctan2(v1[2],-v1[1])-np.arctan2(v0[2],-v0[1])
                on=a[:2]=='on';mt=qv(qz(X_,-al*(.55 if on else .75)+hd[1]),n_['mt']);mt=mt/np.linalg.norm(mt)*l[2];J2=hf-mt;v=J2-J0;L2=np.linalg.norm(v);mx=(l[0]+l[1])*.996
                if L2>mx:# yetişmiyorsa bilek açısı açılır, ayak yerinde kalır
                    for _ in range(12):
                        e=v/L2;J2=J0+e*mx;m=hf-J2;k=np.linalg.norm(m);J2=hf-m/k*l[2];v=J2-J0;L2=np.linalg.norm(v)
                        if L2<=mx*1.002:break
                    if L2>mx:v*=mx/L2;L2=mx
                L2=max(L2,abs(l[0]-l[1])*1.02+1e-6);e=v/np.linalg.norm(v);po=(np.array([0,0,-1.]) if on else np.array([0,0,1.]))*1.;yn=s.H[q[1]]-s.H[q[0]];po=po+qv(Rp,np.array([yn[0]*.8,0,0]));po=po-e*(po@e);po/=np.linalg.norm(po)
                c=np.clip((l[0]**2+L2**2-l[1]**2)/(2*l[0]*L2),-1,1);J1=J0+e*l[0]*c+po*l[0]*np.sqrt(max(0,1-c*c));J2=J0+v;D=[J1-J0,J2-J1,hf-J2 if np.linalg.norm(hf-J2)<l[2]*1.02 else mt];us=Rp;ba=J0
            for k in range(3):
                i=q[k];r0=(s.H[q[k+1]] if k+1<len(q) else s.T[i])-s.H[i];g=ara(qv(us,r0),D[k]);W[i]=qm(g,us);B[i]=ba;L[i]=qm(qi(us),W[i]);ba=ba+qv(W[i],r0);us=W[i]
            if not s.boc:
                i=q[3];r0=s.T[i]-s.H[i];hed=qv(qz(X_,hd[2]),n_['ayak']);W[i]=qm(ara(r0,hed),np.array([0,0,0,1.]));B[i]=ba;L[i]=qm(qi(us),W[i])
        return np.array(W),np.array(B),L
def adim(u,duty,A,kal,yon=1):
    """u: bacağın kendi evresi; 0 basış başlangıcı. Dönüş: ileri konum, yükseklik, salınım (0-1-0), salınım evresi"""
    u%=1
    if u<duty:return A*(.5-u/duty),0,0,0
    w=(u-duty)/(1-duty);m=-A/duty*(1-duty)# basış hızıyla sürekli
    h=((2*w**3-3*w*w+1)*-A/2+(w**3-2*w*w+w)*m+(-2*w**3+3*w*w)*A/2+(w**3-w*w)*m);return h,kal*S(PI*w)**1.2*(1+.35*C(PI*w)),S(PI*w),w
def klip(h,ad,kare=30):
    s=h.s;at=s['tur']=='at';boc=h.boc;h0=h.h0;o=h.o;tw=2*PI
    if ad=='idle':T=4.8;A=duty=0
    elif boc:
        duty=.58;bw=max(abs(h.notr[a][0]) for a in h.notr);A=(.92 if ad=='run' else .46 if ad=='walk' else 0)*bw;T=max(.30,A*o/(duty*(9.5 if ad=='run' else 2.3))) if A else .8
    elif ad=='run':duty=.27 if at else .25;A=(1.12 if at else 1.10)*h0;T=max(.38,A*o/(duty*9.5))
    elif ad=='walk':duty=.64;A=.74*h0;T=max(.5,A*o/(duty*2.1))
    else:duty=.7;A=0;T=1.1
    n=max(12,int(round(T*kare)));kay=[]
    if at:fz=dict(arL=0,arR=.11,onL=.43,onR=.56)
    else:fz=dict(arL=0,arR=.07,onL=.47,onR=.55)
    if ad!='run':fz=dict(arL=0,onL=.25,arR=.5,onR=.75)
    kuy=[k[0] for k in h.K if k[0].startswith('tail')];kf=np.radians(s.get('duz',0));kur=s.get('kuyT',0)
    for k in range(n+1):
        u=k/n%1;F={'ayak':{}};z=tw*u;kq,kp=np.array([0,0,0,1.]),np.zeros(3);nf=S(z)
        if boc:
            t={'run':1,'walk':.6,'turn':.35,'idle':0}[ad];kp=np.array([.012*S(z)*t,(.018*C(2*z)*t+(.010*nf if ad=='idle' else 0))*1.,0]);kq=eul(.014*S(2*z)*t+.008*nf*(ad=='idle'),.03*S(z)*t,.022*C(z)*t)
            if 'karin' in h.i:F['karin']=eul(.030*S(2*z+.9)*t+.045*S(z-.5)*(ad=='idle'),.03*S(z+.6)*t)
            for i,a in enumerate(kuy):F[a]=eul((.030*S(2*z-i*.5)*t+.035*S(z-i*.6)*(ad=='idle'))-(.30 if i==0 else .06 if i<3 else -.02)*(h.ad=='abis'),.05*S(z-i*.55)*(.5+t))
            for i,q in enumerate(s.get('kol',[])):F['k1%d'%i]=eul(-.10-.05*S(z+i*2.4)*(1+t),(.05*S(z+i*1.7))*(1 if i else -1));F['k3%d'%i]=eul(-.06*S(z+i*2.),0)
            for a in h.bacak:
                sx=0 if a[0]=='L' else 1;i=int(a[1]);f=((i+sx)%2)*.5+i*.045
                if A or ad=='turn':zz,yy,sw,w=adim(u+f,duty,A,.20*h0)
                else:zz,yy,sw=0,0,0
                F['ayak'][a]=(h.notr[a]+np.array([0,yy,zz]),.22*sw+(.012*nf if ad=='idle' else 0))
        else:
            if ad=='run':
                g=z-tw*.90;kp=np.array([0,(.055 if at else .070)*h0*C(g)-.03*h0,0]);pt=(.060 if at else .085)*S(z-.55);kq=eul(-pt)
                e=(.030 if at else .125)*C(z-tw*.95);F['spine1']=eul(e*.9);F['spine2']=eul(e*.55);F['chest']=eul(e*.35);kq=qm(kq,eul(-e*1.05))
                by=pt*.75-e*.45;F['neck1']=eul(by*.8+.10*(at)+.05*S(z-1.2));F['neck2']=eul(by*.3+.04);F['head']=eul(-.10*at+.05*S(z-1.9)-.04)
                for i,a in enumerate(kuy):F[a]=eul((.36 if i==0 else .22 if i==1 else .10)*at*(.8+.2*S(z-i*.8))+(0 if at else (.09 if i==0 else 0)+.05*S(z-i*.8)),.07*S(z-i*.75)*(1+.35*i),0)
            elif ad=='idle':
                kp=np.array([0,.006*h0*(nf-1),0]);F['chest']=eul(-.008*nf);F['neck1']=eul(.022*S(z-.6),.040*S(z));F['neck2']=eul(.014*S(z-.9),.035*S(z-.4));F['head']=eul(.028*S(z-1.2),.050*S(z-.7),.018*S(2*z))
                for i,a in enumerate(kuy):F[a]=eul(.018*S(z-i*.7),.055*S(z-i*.7)*(1+.45*i)+.02*S(2*z-i))
            else:
                t=1 if ad=='walk' else .5;kp=np.array([.010*h0*S(z+.5)*t,.016*h0*C(2*z+.6)*t-.012*h0,0]);kq=eul(.010*S(2*z)*t,.022*S(z+.4)*t,.020*S(z)*t);F['spine2']=eul(0,-.030*S(z+.4)*t);F['chest']=eul(0,-.022*S(z+.4)*t,-.020*S(z)*t)
                F['neck1']=eul(.045*S(2*z+.4)*t,.012*S(z));F['neck2']=eul(.022*S(2*z)*t);F['head']=eul(-.030*S(2*z-.4)*t,.012*S(z))
                for i,a in enumerate(kuy):F[a]=eul(.022*S(2*z-i*.7),.075*S(z-i*.75)*(1+.35*i))
            for i in range(len(s.get('kafa2',[]))):f=1.9*(i+1);F['nk%d'%i]=eul(.05*S(z*(1 if ad=='idle' else 1)+f),.05*S(z+f*1.3));F['hd%d'%i]=eul(.06*S(z+f+.6),.06*S(z+f*.7))
            if kf:
                for a,p in((('neck1',.35),('neck2',.30),('head',.35)) if 'neck2' in h.i else (('neck1',.5),('head',.5))):F[a]=qm(eul(0,-kf*p),F[a])
            for w in'wv':
                if w+'1L' in h.i:
                    d=.35 if w=='v' else 0;c=S(z-d);c2=S(z-d-.9)
                    if ad=='run':a1,a2,y1=.10+.17*c,.12+.13*c2,.20
                    elif ad=='idle':a1,a2,y1=.030*c,.035*c2,.02*c
                    else:a1,a2,y1=.045*S(2*z-d)-.02,.040*S(2*z-d-.9),.05
                    a1*=s.get('kang',1);a2*=s.get('kang',1);y1*=s.get('kang',1)
                    for y,m in(('L',1),('R',-1)):F[w+'1'+y]=eul(0,y1*m,a1*m);F[w+'2'+y]=eul(0,y1*.5*m,a2*m)
            for a in h.bacak:
                on=a[:2]=='on';nt=h.kal[a]['n']
                if A or ad=='turn':
                    zz,yy,sw,w=adim(u-fz[a],duty,A,(.20 if on else .16)*h0*(1 if ad=='run' else .55));dz=0
                    if ad=='run':dz=(.05 if on else .10)*h0
                    f=1 if ad=='run' else .55;gec=S(PI*min(1,w*1.25))**1.3 if w<.8 else 0;ks=(1.25 if on else .75)*gec*f*(1.1 if at else .95);bas=u-fz[a];son_=max(0,((bas%1)/duty-.72)/.28) if (bas%1)<duty else 0# basış sonunda topuk kalkar
                    F['ayak'][a]=(nt+np.array([0,yy+son_**2*.05*h0*f,zz+dz]),ks+son_*.12*f,(.95*gec-.25*S(PI*max(0,(w-.7)/.3)) if w else 0)*f+son_**2*.55*f)
                else:F['ayak'][a]=(nt.copy(),0,0)
        kay.append((F,kq,kp));F['kok']=(kq,kp)
    ks=[h.poz(F) for F,_,_ in kay];return dict(ad=ad,t=np.linspace(0,T,n+1),A=A,duty=duty,yerel=np.array([np.array(k[2]) for k in ks]),kok=np.array([h.H[0]+f[2] for f in kay]),W=[k[0] for k in ks],B=[k[1] for k in ks],T=T)
def deri(P,o4,w4,H,W,B):
    o=np.zeros_like(P)
    for j in range(4):
        i=o4[:,j];q=W[i];v=P-H[i];u=q[:,:3];t=2*np.cross(u,v);o+=w4[:,j:j+1]*(v+q[:,3:]*t+np.cross(u,t)+B[i])
    return o
