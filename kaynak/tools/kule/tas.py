"""Mühür Taşı: kulenin katlarını kilitleyen kor yürekli dikit. Çevresinde kopmuş parçaları döner."""
from uzuv import *
import random
def yap():
    y=Yontu((-1.25,-.12,-1.25),(1.25,3.55,1.25),.0095);c=y.cap;t=y.tas;r=random.Random(5);y.kem('Kok',None,(0,0,0));y.kem('Govde','Kok',(0,.9,0));y.kem('Ust','Govde',(0,2.0,0))
    c([(0,-.05,0),(0,.7,0),(.03,1.5,0),(-.03,2.3,.02),(0,2.9,0)],[.36,.30,.25,.17,.04],.06,'Govde',9,ay=False)
    n=0
    # dikine yarılmış iri kıymıklar: aralarından kor görünür
    for h,R,a,b,ad,m in((.55,.34,.20,.72,'Govde',6),(1.25,.30,.17,.70,'Govde',6),(1.95,.22,.135,.62,'Ust',5),(2.55,.11,.095,.56,'Ust',3)):
        for i in range(m):
            w=i/m*6.283+h*1.7+r.uniform(-.18,.18);s=r.uniform(.85,1.18);p=(np.sin(w)*R,h+r.uniform(-.14,.16),np.cos(w)*R)
            t(p,(a*s,a*s*.74,b*s*.80),ad,.006,2,100+n,(np.sin(w)*-.16+r.uniform(-.06,.06),1,np.cos(w)*-.16+r.uniform(-.06,.06)),12,False);n+=1
    for i in range(5):# tepedeki kırık taç
        w=i*1.257+.4;t((np.sin(w)*.13,2.98+.10*(i%2),np.cos(w)*.13),(.055,.050,.30+.08*(i%3)),'Ust',.004,2,140+i,(np.sin(w)*.30,1,np.cos(w)*.30),9,False)
    for i in range(11):
        w=i/11*6.283;q=r.uniform(.62,.98);s=r.uniform(.7,1.15);t((np.sin(w)*q,.06*s,np.cos(w)*q),(.20*s,.16*s,.17*s),'Kok',.008,2,160+i,(np.sin(w)*.8,1,np.cos(w)*.8),12,False)
    # dövme demir çemberler ve zincirler
    for h,R,b in((.78,.56,'Govde'),(1.62,.47,'Govde')):
        P=np.array([(np.sin(a)*R,h+.06*np.sin(a*2+h),np.cos(a)*R) for a in np.linspace(0,6.2832,49)]);V,F=boru(P,np.full(49,.036),8);y.parca(V,F,b,3)
        for k in range(8):a=k*.785;c([(np.sin(a)*(R+.015),h+.06*np.sin(a*2+h),np.cos(a)*(R+.015))],[.050],.005,b,3,ay=False,n=None)
    y.gur(8.,.006,5,3)
    for k in range(4):
        a=k*1.571+.5;V,F=halka_zincir([(np.sin(a)*.62,.62,np.cos(a)*.62),(np.sin(a+.15)*.88,.34,np.cos(a+.15)*.88),(np.sin(a+.25)*1.10,.05,np.cos(a+.25)*1.10)],r=.020,ic=.052,en=.034,adim=.082);y.parca(V,F,'Kok',3)
    for i in range(6):
        w=i*1.047+.3;h=1.35+.36*((i*5)%4);R=.92;p=(np.sin(w)*R,h,np.cos(w)*R);b=f'P{i}';y.kem(b,'Kok',p);s=.8+.1*(i%3);t(p,(.105*s,.09*s,.21*s),b,.006,2,200+i,(np.sin(w)*-.3,1,np.cos(w)*.2),11,False);c([p],[.055],.02,b,9,ay=False,n=None)
    return y
def quat(ax,a):ax=np.asarray(ax,float)/np.linalg.norm(ax);return np.array([*(ax*np.sin(a/2)),np.cos(a/2)])
def anim(y):
    ad=[k[0] for k in y.kemik if k[0]!='Kok'];P={k[0]:np.asarray(k[2],float) for k in y.kemik};ust={k[0]:k[1] for k in y.kemik};fps=30
    def kl(T,f):
        n=int(T*fps);ts=np.linspace(0,T,n+1);Q={a:np.tile([0,0,0,1.],(n+1,1)) for a in ad};X={a:np.zeros((n+1,3)) for a in ad}
        for j in range(n+1):f(j/n,j,Q,X)
        for a in ad:X[a]+=P[a]-(P[ust[a]] if ust[a] else 0)
        return ts,Q,X
    def don(j,Q,X,tur,rr=1.,yk=0.,tit=0.):
        for i in range(6):
            b=f'P{i}';p=P[b];a=tur;c_,s_=np.cos(a),np.sin(a);q=np.array([p[0]*c_+p[2]*s_,0,-p[0]*s_+p[2]*c_])*rr;X[b][j]=q-np.array([p[0],0,p[2]])+[0,.07*np.sin(tur*6+i*1.7)+yk,0];Q[b][j]=quat((.3,1,.2),a+.25*np.sin(tur*6+i))
    s=lambda u:u*u*(3-2*u)
    idle=lambda u,j,Q,X:don(j,Q,X,u*1.0471976*2)
    o=dict(idle=kl(8.,lambda u,j,Q,X:don(j,Q,X,u*6.2831853)))
    def hit(u,j,Q,X):don(j,Q,X,u*.35,1+.22*np.sin(np.pi*u));Q['Govde'][j]=quat((1,0,.4),.035*np.sin(u*22)*(1-u));Q['Ust'][j]=quat((.4,0,1),.05*np.sin(u*26)*(1-u))
    def roar(u,j,Q,X):k=np.sin(np.pi*u);don(j,Q,X,s(u)*6.2831853,1+.55*k,.35*k);Q['Govde'][j]=quat((1,0,1),.018*np.sin(u*70)*k)
    def death(u,j,Q,X):
        k=s(min(1,u*1.35));don(j,Q,X,s(u)*1.5,1+.8*min(1,u*3))
        for i in range(6):X[f'P{i}'][j][1]-=P[f'P{i}'][1]*min(1,(u*1.7)**2)*.94
        Q['Ust'][j]=quat((.5,0,1),1.25*k);X['Ust'][j]=[-.55*k,-1.15*k*k,.25*k];Q['Govde'][j]=quat((-.7,0,1),-.28*k);X['Govde'][j]=[0,-.50*k,0]
    o['hit']=kl(.5,hit);o['roar']=kl(1.6,roar);o['death']=kl(1.8,death)
    o['_ek']=dict(gait=dict(walk=1,run=2),klip=dict(roar='roar',hit='hit',death='death'));return o
B=boya(goz='ffb040',isi=lambda P:np.clip(.35+.3*ss(2.4,.2,P[:,1]),0,1),isi2=lambda P:np.full(len(P),.9),tas=('0e0c0f','34303a'))
if __name__=='__main__':
    c=sys.argv[1] if len(sys.argv)>1 else '/tmp/kule/tas.glb';y=yap();say('yontuldu',len(y.K));uret(y,dict(boya=B),'tas',c,tex=int(os.environ.get('TEX',1536)),butce=(15000,9000),anim=anim(y))
