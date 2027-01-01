"""Kule yaratıklarının hareketleri: ayakları yere basan yürüyüşler, kalça ve omuzla başlayan vuruşlar.
Her klip poz işlevinden 30 kare/sn örneklenir ve GLB içine yazılır. Vuruş anı sürenin %43'üdür."""
import numpy as np
A=lambda *a:np.array(a,'f8')
nrm=lambda v:v/(np.linalg.norm(v)+1e-12)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
S_,C_=np.sin,np.cos;PI2=2*np.pi
def R(ax,a):
    x,y,z=nrm(np.asarray(ax,float));c,s=np.cos(a),np.sin(a);C=1-c;return np.array([[x*x*C+c,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,y*y*C+c,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,z*z*C+c]])
RX,RY,RZ=(lambda a:R((1,0,0),a)),(lambda a:R((0,1,0),a)),(lambda a:R((0,0,1),a))
E=lambda x=0,y=0,z=0:RY(y)@RX(x)@RZ(z) # x>0 öne eğilir, y sola döner, z sola yatar(−x yana)
def q_of(M):
    t=np.trace(M)
    if t>0:s=np.sqrt(t+1)*2;q=A((M[2,1]-M[1,2])/s,(M[0,2]-M[2,0])/s,(M[1,0]-M[0,1])/s,s/4)
    else:
        i=int(np.argmax(np.diag(M)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(max(1e-12,1+M[i,i]-M[j,j]-M[k,k]))*2;q=np.zeros(4);q[i]=s/4;q[3]=(M[k,j]-M[j,k])/s;q[j]=(M[j,i]+M[i,j])/s;q[k]=(M[k,i]+M[i,k])/s
    return q/np.linalg.norm(q)
def mind(a,b):
    a,b=nrm(a),nrm(b);c=a@b
    if c>.99999:return np.eye(3)
    if c<-.9999:return R(np.cross(a,[.3,.9,.2]),np.pi)
    return R(np.cross(a,b),np.arccos(c))
def karis(a,b,t):return R(*eks(b@a.T,t))@a
def eks(M,t):
    c=min(1,max(-1,(np.trace(M)-1)/2));w=np.arccos(c);v=A(M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1]);return (v if np.linalg.norm(v)>1e-9 else A(1,0,0)),w*t
class Isk:
    def __init__(s,y):
        s.ad=[k[0] for k in y.kemik];s.ust={k[0]:k[1] for k in y.kemik};s.p={k[0]:k[2] for k in y.kemik};s.var=lambda a:a in s.p
    def dal(s,a,b):return s.p[b]-s.p[a]
class Poz:
    """Bir karenin dünya dönüşleri. Sıra: gövde → uzuvlar."""
    def __init__(s,I):s.I=I;s.R={};s.X={};s.kay=A(0,0,0)
    def kur(s,ad,L=np.eye(3),kay=None):
        I=s.I;u=I.ust[ad]
        if u is None:s.R[ad]=L;s.X[ad]=I.p[ad]+(kay if kay is not None else 0);return
        s.R[ad]=s.R[u]@L;s.X[ad]=s.X[u]+s.R[u]@(I.p[ad]-I.p[u])+(kay if kay is not None else 0)
    def dunya(s,ad,M):u=s.I.ust[ad];s.X[ad]=s.X[u]+s.R[u]@(s.I.p[ad]-s.I.p[u]);s.R[ad]=M
    def ik(s,a,b,c,hedef,kutup=None,uz=.995):
        """a-b-c üç eklem: c hedefe gider, dirsek kutup yönüne bakar."""
        I=s.I;va,vb=I.p[b]-I.p[a],I.p[c]-I.p[b];la,lb=np.linalg.norm(va),np.linalg.norm(vb);u=I.ust[a];s.X[a]=s.X[u]+s.R[u]@(I.p[a]-I.p[u]);d=hedef-s.X[a];D=min(np.linalg.norm(d),(la+lb)*uz);D=max(D,abs(la-lb)*1.05+.01);d=nrm(d)
        k0=(va-nrm(va+vb)*(va@nrm(va+vb)));kn=s.R[u]@k0 if kutup is None else A(*kutup);kn=kn-d*(kn@d);kn=nrm(kn) if np.linalg.norm(kn)>1e-6 else nrm(np.cross(d,[1,0,.1]))
        ca=min(1,max(-1,(la*la+D*D-lb*lb)/(2*la*D)));B=s.X[a]+d*la*ca+kn*la*np.sqrt(1-ca*ca);Cc=s.X[a]+d*D
        r0=nrm(va+vb);k0=nrm(k0);F0=np.stack([r0,k0,np.cross(r0,k0)],1);ea0,eb0=F0.T@nrm(va),F0.T@nrm(vb);F1=np.stack([d,kn,np.cross(d,kn)],1)
        def don(v0,v1): # eksen etrafında burulmadan: düzlem dönüşü + kalan en kısa dönüş
            M=F1@F0.T;return mind(M@nrm(v0),nrm(v1))@M
        s.R[a]=don(va,B-s.X[a]);s.X[b]=B;s.R[b]=don(vb,Cc-B);s.X[c]=Cc
    def yerel(s):
        o={}
        for a in s.I.ad:
            u=s.I.ust[a];M=s.R.get(a)
            if M is None:M=s.R[a]=s.R[u] if u else np.eye(3)
            o[a]=q_of((s.R[u].T@M) if u else M)
        return o
def ara(K,t,dongu=False):
    """Anahtar pozlar arasında yumuşak geçiş; her anahtar: (zaman, sözlük[, 'sert'])."""
    for i in range(len(K)-1):
        if t<=K[i+1][0]:
            a,b=K[i],K[i+1];u=(t-a[0])/(b[0]-a[0]);h=b[2] if len(b)>2 else '';u=u*u*u if h=='sert' else 1-(1-u)**3 if h=='cik' else u*u*(3-2*u);o={}
            for k in set(a[1])|set(b[1]):
                x,z=a[1].get(k),b[1].get(k)
                if x is None:x=SIF.get(k,0. if np.isscalar(z) else np.zeros(len(z)))
                if z is None:z=SIF.get(k,0. if np.isscalar(x) else np.zeros(len(x)))
                o[k]=np.asarray(x,float)*(1-u)+np.asarray(z,float)*u
            return o
    return dict(K[-1][1])
SIF={}
def kanat(p,ac,v):
    I=p.I
    if I.var('Kan1_L'):
        for t,sg in(('L',1),('R',-1)):p.kur('Kan1_'+t,RZ(sg*(v*.75+ac*.25))@RY(-sg*ac*.55));p.kur('Kan2_'+t,RZ(sg*(v*.45+ac*.10))@RY(-sg*ac*.35));p.kur('Kan3_'+t,RZ(sg*(v*.40-ac*.55))@RY(-sg*ac*.10))
# ------------------------------------------------------------------ iki ayaklı
class Iki:
    """k: yaratık kişiliği. adim: ayak açıklığı, sal: salınım, eg: öne eğiklik, kol: el hedefleri (omuza göre, kol boyu birimi)."""
    def __init__(s,I,k):
        s.I=I;s.k=k;s.el=I.var('Kol_L');s.kl={} if not s.el else {t:np.linalg.norm(I.dal('Kol_'+t,'On_'+t))+np.linalg.norm(I.dal('On_'+t,'El_'+t)) for t in 'LR'};s.bl=np.linalg.norm(I.dal('But_L','Bld_L'))+np.linalg.norm(I.dal('Bld_L','Ayak_L')) if I.var('But_L') else 1.;s.kol2=I.var('Kol2_L');s.elm=(np.linalg.norm(I.dal('El_L','Par2_L'))*1.55 if s.el and 'rs' not in k else .16*s.bl)
        if s.kol2:s.kl2=np.linalg.norm(I.dal('Kol2_L','On2_L'))+np.linalg.norm(I.dal('On2_L','El2_L'))
    def taban(s,t):
        """Duruşu çarpık modelde iki ayak aynı hizaya ve eşit açıklığa alınır (k: esit)"""
        I=s.I;q=I.p['Tir_'+t]
        if not s.k.get('esit'):return q
        L,R_,K=I.p['Tir_L'],I.p['Tir_R'],I.p['Kalca'];a=max(.5*(L[0]-R_[0]),.10*s.bl)*s.k['esit'];return A(K[0]+(a if t=='L' else -a),q[1],K[2]+s.k.get('ayz',.06)*s.bl)
    def rest_el(s,t,i=''):I=s.I;return (I.p[f'El{i}_'+t]-I.p[f'Kol{i}_'+t])/(s.kl2 if i else s.kl[t])*A(1 if t=='L' else -1,1,1)
    def kare(s,P):
        """P: kx ky kz (kalça kayması), eg don yat (gövde), keg kdon kyat (kalça), bas bdon byat, agiz, r/l el hedefi, rs/ls silah yönü, ral/lal dirsek, ryu/lyu yumma,
        fr/fl ayak (x,y,z kayma), pr/pl ayak eğimi, kan (kanat açıklığı), kanv (çırpma), kuy"""
        I=s.I;k=s.k;g=lambda a,d=0.:P.get(a,d);p=Poz(I);p.kur('Kok');H=s.bl
        p.kur('Kalca',E(g('keg'),g('kdon'),g('kyat')),A(g('kx')*H,g('ky')*H,g('kz')*H));e,d,y=g('eg')+k.get('egim',0),g('don'),g('yat');p.kur('Bel',E(e*.45,d*.4,y*.4))
        if I.var('Gogus'):p.kur('Gogus',E(e*.55,d*.6,y*.6))
        bo=[a for a in('Boyun','Boyun2','Boyun3') if I.var(a)];n=len(bo)
        for a in bo:p.kur(a,E((g('bas')*.45-e*.35)/n,g('bdon')*.45/n,g('byat')*.4/n))
        p.kur('Bas',E(g('bas')*.55-e*.45,g('bdon')*.55,g('byat')*.6));I.var('Cene') and p.kur('Cene',RX(g('agiz')))
        for t,sg in(('L',1),('R',-1)) if s.el else ():
            q=t.lower();p.kur('Omuz_'+t,RZ(sg*g('omz'+q)));r0=s.rest_el(t);h=P.get(q);h=r0 if h is None else A(*h);u='Kol_'+t;S0=p.X['Omuz_'+t]+p.R['Omuz_'+t]@(I.p[u]-I.p['Omuz_'+t]);G=p.R['Gogus'];hed=S0+G@(h*A(sg,1,1))*s.kl[t];hed[1]=max(hed[1],g('elmin',s.elm));al=P.get(q+'al');ku=G@(A(*(al if al is not None else k.get('dirsek',(.55,-.25,-.85))))*A(sg,1,1));p.ik(u,'On_'+t,'El_'+t,hed,ku)
            Ro=p.R['On_'+t];sl=P.get(q+'s');Re=Ro
            if sl is not None:
                w0=k.get('silah',(0,0,1));w0=A(*w0)*A(sg,1,1);Re=mind(Ro@w0,G@(A(*sl)*A(sg,1,1)))@Ro
            else:Re=Ro@E(g(q+'bl'),0,0)
            p.R['El_'+t]=Re;eld=nrm(I.dal('El_'+t,'Par_'+t));ax=nrm(np.cross(eld,A(-sg,0,.05)));yu=g(q+'yu',k.get('yum',0.))
            if yu or 1:
                p.kur('Par_'+t,R(ax,yu));I.var('Par2_'+t) and p.kur('Par2_'+t,R(ax,yu*1.15));I.var('Bpr_'+t) and p.kur('Bpr_'+t,R(ax,yu*.5))
            I.var('Silah'+t) and p.kur('Silah'+t)
        I.var('Silah') and p.kur('Silah')
        if s.kol2:
            for t,sg in(('L',1),('R',-1)):
                q=t.lower()+'2';h=P.get(q);h=s.rest_el(t,'2') if h is None else A(*h);p.ik('Kol2_'+t,'On2_'+t,'El2_'+t,p.X['Gogus']+p.R['Gogus']@(I.dal('Gogus','Kol2_'+t)+h*A(sg,1,1)*s.kl2),p.R['Gogus']@A(.75*sg,-.2,-.6));p.R['El2_'+t]=p.R['On2_'+t];eld=nrm(I.dal('El2_'+t,'Pa2_'+t));ax=nrm(np.cross(eld,A(-.4*sg,-.9,-.2)));[p.kur(a+t,R(ax,g(q+'yu'))) for a in('Pa2_','Pa22_','Bp2_') if I.var(a+t)]
        if I.var('But_L'):
            for t,sg in(('L',1),('R',-1)):
                q=t.lower();f=P.get('f'+q);f=A(0,0,0) if f is None else A(*f);pt=g('p'+q);M=E(pt,P.get('y'+q,0)*sg,0);T0=s.taban(t)+f*A(sg,1,1)*H;hok=T0+M@(I.p['Ayak_'+t]-I.p['Tir_'+t])
                p.ik('But_'+t,'Bld_'+t,'Ayak_'+t,hok,A(.18*sg,0,1)*1. if k.get('diz',1)>0 else None);p.R['Ayak_'+t]=M;p.X['Ayak_'+t]=p.X['Ayak_'+t];p.kur('Tir_'+t,M.T@E(min(0,pt)*.0+max(0,-pt)*.0+(-pt*.75 if pt>0 else 0),P.get('y'+q,0)*sg,0))
        z=g('zaman')
        for i in range(1,5):
            a=f'Kuy{i}'
            if I.var(a):p.kur(a,E(g('kuy')*(.5+.25*i)+.06*S_(z*PI2*k.get('kuyf',1)+i*.9),.10*S_(z*PI2*k.get('kuyf',1)-i*.8)*k.get('kuyg',1)+g('kuyd')*i*.3,0))
        kanat(p,g('kan'),g('kanv'))
        return p
    def dur(s,z):
        k=s.k;n=S_(z*PI2);o=dict(ky=-k.get('cok',.03)-.010*n,eg=.025*n,bas=-.02*n+.04*S_(z*PI2+1),bdon=.10*S_(z*PI2*1+2)*k.get('bakin',1),kz=0,kx=.012*S_(z*PI2+.6),zaman=z,kan=.05*n,kanv=.05*n)
        for q,sg in(('l',1),('r',-1)) if s.el else ():o[q]=A(*k.get(q,s.rest_el(q.upper())))+A(.008*n,.014*n,.012*S_(z*PI2+1.2*sg));o['omz'+q]=.03*n
        for q in 'lr':
            if q+'s' in k:o[q+'s']=k[q+'s']
            if s.kol2:o[q+'2']=A(*k.get('k2',s.rest_el(q.upper(),'2')))+A(.01*n,.02*S_(z*PI2+2),.03*n)
        o['fl']=A(k.get('ac',0),0,k.get('on',.0));o['fr']=A(k.get('ac',0),0,-k.get('on',0.));return o
    def yuru(s,z,kos=False):
        k=s.k;L=k.get('kosL',.95) if kos else k.get('yurL',.62);du=.42 if kos else .62;o=s.dur(z);w=S_(z*PI2)
        def ayak(f):
            f%=1
            if f<du:u=f/du;return A(k.get('ac',0)*.5,0,L*(.5-u)),(.30 if kos else .22)*ss(.72,1,u)*1.+(-.16*(1-ss(0,.16,u)))
            u=(f-du)/(1-du);e=u*u*(3-2*u);return A(k.get('ac',0)*.5,(.24 if kos else .13)*S_(u*np.pi)**.9*k.get('kald',1),L*(-.5+e)),(.75 if kos else .5)*(1-u)**1.2*ss(0,.08,u)+.2*(1-ss(0,.08,u))-.22*ss(.7,1,u)
        # z=0 sol ayak yere basar
        o['fl'],o['pl']=ayak(z);o['fr'],o['pr']=ayak(z+.5);b=C_(2*PI2*(z-(.10 if kos else .16)));o['ky']=-(.075 if kos else .050)-k.get('cok',.03)-(.050 if kos else .022)*b;o['kx']=.035*S_(PI2*(z-.05))*k.get('sal',1)*(.4 if kos else 1);o['kdon']=-(.16 if kos else .12)*C_(PI2*z);o['kyat']=-.05*S_(PI2*(z-.05))*k.get('sal',1);o['don']=(.30 if kos else .17)*C_(PI2*z)*k.get('kolsal',1)+.0;o['yat']=.05*S_(PI2*z)*k.get('sal',1);o['eg']=(k.get('kosE',.30) if kos else k.get('yurE',.10))+.03*b;o['bas']=.03*S_(2*PI2*z)-(.10 if kos else 0);o['bdon']=-.10*C_(PI2*z)
        for q,sg in(('l',-1),('r',1)) if s.el else ():
            h=A(*k.get(q+('k' if kos else 'y'),k.get(q,s.rest_el(q.upper()))));a=(.36 if kos else .17)*k.get('kolsal',1)*(k.get('silahsal',.35) if q+'s' in k else 1);h=h+A(0,abs(S_(PI2*z*.5))*.0+.10*a*b,a*sg*-C_(PI2*z)*-1);o[q]=h;ks=q+('sk' if kos else 'sy');ks in k and o.__setitem__(q+'s',k[ks])
            if s.kol2:o[q+'2']=A(*k.get('k2',s.rest_el(q.upper(),'2')))+A(0,.03*b,-sg*.14*C_(PI2*z))
        o['kan']=(.25 if kos else .08)+.04*b;o['kanv']=.10*b*(1.5 if kos else .6);o['kuy']=.10 if kos else 0;o['zaman']=z;o['agiz']=k.get('kosagiz',.25) if kos else .05+.03*b;return o
    def ucus(s,z,hiz=0.):
        k=s.k;o=s.dur(z);v=S_(PI2*z*2);yk=k['ucus'];o['ky']=yk-.055*S_(PI2*z*2+1.1);o['kz']=.03*S_(PI2*z);o['eg']=.10+.55*hiz;o['keg']=.10+.50*hiz;o['bas']=-.10-.45*hiz;o['kanv']=.55*v*(1+.25*hiz)+.12;o['kan']=.45+.22*C_(PI2*z*2);o['kuy']=.15+.30*hiz
        for q,sg in(('l',1),('r',-1)):o['f'+q]=A(-.05,yk-.10-.03*v,-.18-.45*hiz+.04*S_(PI2*z+sg));o['p'+q]=.65+.5*hiz
        return o
    def karma(s,K,ucan=False):
        """Anahtar pozları bekleme pozunun üstüne bindirir."""
        D=s.ucus(0) if ucan else s.dur(0);U=[]
        for a in K:q={**D,**{k:v for k,v in a[1].items()}};U.append((a[0],q,*a[2:]))
        return lambda u:{**ara(U,u),'zaman':u}
class Dort:
    """Dört ayaklı: ön Kol_/On_/El_/Par_, arka But_/Bld_/Ayak_/Tir_."""
    def taban(s,d,t):
        q,o=s.I.p[d+t],s.I.p[d+('R' if t=='L' else 'L')];e=s.k.get('esit')
        return q if not e else A(q[0],min(q[1],o[1]),q[2]+((q[2]+o[2])/2-q[2])*e)
    def __init__(s,I,k):s.I=I;s.k=k;s.bl=np.linalg.norm(I.dal('But_L','Bld_L'))+np.linalg.norm(I.dal('Bld_L','Ayak_L'))
    def kare(s,P):
        I=s.I;k=s.k;g=lambda a,d=0.:P.get(a,d);p=Poz(I);p.kur('Kok');H=s.bl;p.kur('Kalca',E(g('keg'),g('kdon'),g('kyat')),A(g('kx')*H,g('ky')*H,g('kz')*H));p.kur('Bel',E(g('eg')*.5,g('don')*.5,g('yat')*.5));p.kur('Gogus',E(g('eg')*.5,g('don')*.5,g('yat')*.5))
        bo=[a for a in('Boyun','Boyun2') if I.var(a)]
        for a in bo:p.kur(a,E(g('boy')/len(bo),g('bdon')*.5/len(bo),0))
        p.kur('Bas',E(g('bas'),g('bdon')*.5,g('byat')));I.var('Cene') and p.kur('Cene',RX(g('agiz')))
        for t,sg in(('L',1),('R',-1)):
            I.var('Cn2_'+t) and p.kur('Cn2_'+t,RY(sg*g('agiz')*1.1))
            p.kur('Omuz_'+t,RX(g('om'+t.lower())))
            for a,b,c,d,q in(('Kol_','On_','El_','Par_','o'),('But_','Bld_','Ayak_','Tir_','a')):
                f=P.get(q+t.lower());f=A(0,0,0) if f is None else A(*f);pt=g('p'+q+t.lower());M=E(pt,0,0);T0=s.taban(d,t)+f*A(sg,1,1)*H;u=I.ust[a+t];uR=p.R[u];va=I.p[b+t]-I.p[a+t];vb=I.p[c+t]-I.p[b+t];r0=nrm(va+vb);kp=va-r0*(va@r0)
                p.ik(a+t,b+t,c+t,T0+M@(I.p[c+t]-I.p[d+t]),kp);p.R[c+t]=M;p.kur(d+t,E(-pt*.6 if pt>0 else 0,0,0));I.var('Par2_'+t) and q=='o' and p.kur('Par2_'+t,RX(max(0,pt)*.3))
        z=g('zaman')
        for i in range(1,4):
            a=f'Kuy{i}'
            if not I.var(a):continue
            p.kur(a,E(g('kuy')*(.6+.2*i)+.05*S_(z*PI2+i),(.16*S_(z*PI2-i*.9)*k.get('kuyg',1)+g('kuyd')*.5),0))
        kanat(p,g('kan')+.05*S_(z*PI2),g('kanv')+.05*S_(z*PI2))
        return p
    def dur(s,z):n=S_(z*PI2);k=s.k;return dict(ky=-k.get('cok',.03)-.014*n,eg=.02*n,boy=k.get('boy',0)+.03*S_(z*PI2+.8),bas=k.get('bas0',0)-.03*n,bdon=.16*S_(z*PI2+2)*ss(0,.1,1),agiz=.10+.06*n,zaman=z)
    def yuru(s,z,kos=False):
        k=s.k;L=k.get('kosL',1.35) if kos else k.get('yurL',.70);du=.34 if kos else .66;o=s.dur(z);FZ=dict(al=0,ar=.10,ol=.50,or_=.60) if kos else dict(al=0,ol=.24,ar=.5,or_=.74)
        for q,f in FZ.items():
            q=q.rstrip('_');f=(z+f)%1
            if f<du:u=f/du;v=A(0,0,L*(.5-u));pt=.35*ss(.70,1,u)-.10*(1-ss(0,.15,u))
            else:u=(f-du)/(1-du);e=u*u*(3-2*u);v=A(0,(.34 if kos else .17)*S_(u*np.pi)*k.get('kald',1),L*(-.5+e));pt=(1.0 if kos else .6)*(1-u)*ss(0,.08,u)+.35*(1-ss(0,.08,u))-.2*ss(.75,1,u)
            o[q]=v;o['p'+q]=pt
        if kos:w=PI2*(z-.05);o['ky']=-.10+.11*S_(w+2.2);o['keg']=.10*S_(w+.4);o['eg']=.26*S_(w-.4)*k.get('bel',1);o['boy']=k.get('boy',0)-.16*S_(w)+.05;o['bas']=k.get('bas0',0)+.10*S_(w+1);o['agiz']=.35+.1*S_(w);o['kuy']=.15*S_(w+1)-.1
        else:w=PI2*2*(z-.05);o['ky']=-.04-k.get('cok',.03)+.018*S_(w);o['kx']=.03*S_(PI2*z);o['kdon']=.07*S_(PI2*z+1.5)*k.get('kiv',1);o['don']=-.14*S_(PI2*z+1.5)*k.get('kiv',1);o['kyat']=.05*S_(PI2*z);o['boy']=k.get('boy',0)+.05*S_(w+1);o['bdon']=.10*S_(PI2*z+1.5)
        o['zaman']=z;return o
    def karma(s,K):D=s.dur(0);U=[(a[0],{**D,**a[1]},*a[2:]) for a in K];return lambda u:{**ara(U,u),'zaman':u}
class Cok(Iki):
    """Çok bacaklı: gövde ve kıskaçlar Iki gibidir; K/D/E bacakları sırayla adım atar, kuyruk öne vurur."""
    def __init__(s,I,k):
        super().__init__(I,k);s.bc=[a[1:] for a in I.ad if a[0]=='K' and a[1].isdigit()];s.bl=np.mean([I.p['K'+b][1]-I.p['E'+b][1]*.0 for b in s.bc]);s.elm=.02;z=sorted(s.bc,key=lambda b:(b[-1],-I.p['E'+b][2]));s.faz={b:((i%2)*.5+(.5 if b[-1]=='L' else 0)+.07*i)%1 for i,b in enumerate(z)};on=max(I.p['E'+b][2] for b in s.bc);s.on=[max((b for b in s.bc if b[-1]==t),key=lambda b:I.p['E'+b][2]) for t in 'LR']
    def kare(s,P):
        p=super().kare(P);I=s.I;g=lambda a,d=0.:P.get(a,d);z=g('zaman');H=s.bl
        for i in range(1,9):
            a=f'Kuy{i}'
            if I.var(a):p.kur(a,E(g('kuy')*(.30+.05*i)+.03*S_(z*PI2+i*.7),.05*S_(z*PI2-i*.6)+g('kuyd')*.12*i,0))
        L=g('adim');du=.62;kal=g('kolkal')
        for b in s.bc:
            K_,D_,E_='K'+b,'D'+b,'E'+b;f=(z+s.faz[b])%1;v=A(0,0,0)
            if L:v=A(0,0,L*(.5-f/du)) if f<du else A(0,.22*S_((f-du)/(1-du)*np.pi),L*(-.5+ss(0,1,(f-du)/(1-du))))
            if b in s.on and 'on' in P:v=v+A(*P['on'])*A(1 if b[-1]=='L' else -1,1,1)
            u=I.ust[K_];T0=(1-kal)*(I.p[E_]+v*H)+kal*(p.X[u]+p.R[u]@(I.p[E_]*A(.55,1,1)+A(0,.10*S_(PI2*z*3+hash(b)%7),0)-I.p[u]));p.ik(K_,D_,E_,T0);p.R[E_]=np.eye(3) if kal<.5 else p.R[D_]
        return p
    def dur(s,z):o=super().dur(z);o.pop('fl');o.pop('fr');o['ky']*=s.k.get('esne',1);return o
    def yuru(s,z,kos=False):
        k=s.k;o=s.dur(z);o.update(adim=k.get('kosL',.9) if kos else k.get('yurL',.55),ky=-k.get('cok',.03)+.02*S_(PI2*z*2)*k.get('esne',1),kdon=.05*S_(PI2*z),eg=.03+.02*S_(PI2*z*2),yat=.03*S_(PI2*z),kuy=-.05,agiz=.2 if kos else .06)
        return o
class Kirk:
    """Kırkayak: Kalca'dan öne B3,B2,B1,Bas; arkaya B5..B10. Yerdeki kollar dalga hâlinde adım atar."""
    def __init__(s,I,k):s.I=I;s.k=k;s.bl=.5
    def kare(s,P):
        I=s.I;g=lambda a,d=0.:P.get(a,d);p=Poz(I);p.kur('Kok');z=g('zaman');p.kur('Kalca',E(g('keg'),g('kdon'),g('kyat')),A(g('kx'),g('ky'),g('kz')))
        for i in(3,2,1):p.kur(f'B{i}',E(g('eg')/3,g('don')/3+.05*S_(PI2*z+i),g('yat')/3))
        p.kur('Bas',E(g('bas')-g('eg')*.7,g('bdon'),g('byat')));p.kur('Cene',RX(g('agiz')))
        for t,sg in(('L',1),('R',-1)):p.kur('Cn2_'+t,RY(sg*g('kanca')))
        dal_=g('dalga',.07)
        for i in range(5,11):p.kur(f'B{i}',E(g('ark')*.16,-g('don')*.10+dal_*S_(PI2*z*g('df',1)-i*.85),0))
        for i in range(1,11):
            for t,sg in(('L',1),('R',-1)):
                K_,D_,E_=f'K{i}_{t}',f'D{i}_{t}',f'E{i}_{t}';u=I.ust[K_]
                if i>=4:
                    f=(z*g('af',1)+i*.16+(.5 if t=='L' else 0))%1;L=g('adim');du=.62;v=A(0,0,L*(.5-f/du)) if f<du else A(0,.11*S_((f-du)/(1-du)*np.pi)*(1 if L else 0),L*(-.5+ss(0,1,(f-du)/(1-du))));kal=P.get('kolkal',0.);T0=(1-kal)*(I.p[E_]+v*A(sg,1,1))+kal*(p.X[u]+p.R[u]@(I.p[E_]-I.p[u])+A(0,.25*S_(PI2*z*3+i),0));p.ik(K_,D_,E_,T0)
                    p.R[E_]=np.eye(3)
                else:
                    a=P.get('ust');h=I.p[E_]-I.p[K_];h=h+(A(0,.04*S_(PI2*z+i*1.1+sg),.03*C_(PI2*z+i)) if a is None else 0);h=h if a is None else A(a[0]*sg,a[1]+.06*(2-i),a[2])*.62;p.ik(K_,D_,E_,p.X[u]+p.R[u]@(I.p[K_]-I.p[u]+h),p.R[u]@A(.8*sg,-.4,-.4));p.R[E_]=p.R[D_]@RX(g('ustb'))
        return p
    def dur(s,z):n=S_(PI2*z);return dict(ky=.01*n,eg=.05*n,bas=.05*S_(PI2*z+1),bdon=.14*S_(PI2*z+2),kanca=.12*S_(PI2*z*3)*ss(.2,.5,abs(n)),agiz=.1,zaman=z,adim=0.)
    def yuru(s,z,kos=False):o=s.dur(z);o.update(adim=.46 if kos else .34,dalga=.16,eg=.35 if kos else .12,bas=-.1,ky=.01*S_(PI2*z*2),kanca=.2+.15*S_(PI2*z*2));return o
    def karma(s,K):D=s.dur(0);U=[(a[0],{**D,**a[1]},*a[2:]) for a in K];return lambda u:{**ara(U,u),'zaman':u}
def sar(f,**s):return lambda u:{**f(u),**{k:v(u) for k,v in s.items()}}

# ------------------------------------------------------------------ iki ayaklı vuruşları
def silahli(k):return 'rs' in k
def iki_klip(M,k,ucan=False):
    W='rs' in k;w=lambda *v:{'rs':A(*v)} if W else {};K=lambda L:M.karma(L,ucan);yk=k.get('ucus',0) if ucan else 0
    ay=(lambda l,r:{}) if ucan or not M.I.var('But_L') else (lambda l,r:{'fl':A(k.get('ac',0),0,l),'fr':A(k.get('ac',0),0,r)})
    o={}
    # geniş savuruş (sağ), ters savuruş (sol ya da aynı el), tepeden indirme
    o['savur']=K([(0,{}),(.27,dict(r=A(.72,.18,-.52),don=-.75,kdon=-.25,eg=.02,yat=-.08,ky=yk-.08,kz=-.10,bdon=.5,l=A(.35,-.35,.45),**w(.75,.35,-.55),**ay(.05,-.18))),(.43,dict(r=A(-.10,-.12,.93),don=.45,kdon=.20,eg=.30,yat=.10,ky=yk-.15,kz=.20,bdon=-.25,agiz=.5,l=A(.55,-.30,-.35),**w(-.25,-.10,.95),**ay(-.05,.32)),'sert'),(.56,dict(r=A(-.62,-.38,.50),don=.85,kdon=.28,eg=.32,ky=yk-.14,kz=.20,bdon=-.45,agiz=.3,l=A(.60,-.30,-.40),**w(-.95,-.25,.10),**ay(-.05,.32)),'cik'),(1,{})])
    o['ters']=K([(0,{}),(.27,dict(l=A(.72,.25,-.48),don=.70,kdon=.22,eg=.02,ky=yk-.08,kz=-.08,bdon=-.45,lyu=-.15,r=A(.35,-.40,.35),**ay(-.18,.05))),(.43,dict(l=A(-.12,-.18,.92),don=-.48,kdon=-.20,eg=.32,ky=yk-.15,kz=.20,bdon=.2,agiz=.55,lyu=.35,r=A(.55,-.35,-.30),**ay(.32,-.05)),'sert'),(.56,dict(l=A(-.60,-.50,.45),don=-.80,kdon=-.26,eg=.34,ky=yk-.14,kz=.20,bdon=.4,lyu=.6,r=A(.60,-.35,-.35),**ay(.32,-.05)),'cik'),(1,{})])
    o['indir']=K([(0,{}),(.30,dict(r=A(.28,.82,-.30),don=-.35,eg=-.28,ky=yk+.02,kz=-.14,bas=-.25,l=A(.45,.10,.55),**w(.10,.20,-.97),**ay(.02,-.20))),(.43,dict(r=A(.02,-.45,.86),don=.25,eg=.62,keg=.12,ky=yk-.24,kz=.20,bas=-.20,agiz=.6,l=A(.45,-.45,-.35),**w(.0,-.45,.89),**ay(-.10,.34)),'sert'),(.58,dict(r=A(-.05,-.62,.72),don=.30,eg=.68,keg=.12,ky=yk-.27,kz=.20,bas=-.25,agiz=.3,l=A(.45,-.45,-.35),**w(.0,-.62,.78),**ay(-.10,.34)),'cik'),(1,{})])
    o['cift']=K([(0,{}),(.30,dict(r=A(.45,.78,-.20),l=A(.45,.78,-.20),eg=-.38,ky=yk+.03,kz=-.14,bas=-.3,agiz=.3,ryu=-.2,lyu=-.2,**(dict(rs=A(.1,.3,-.95)) if W else {}),**ay(-.08,-.08))),(.43,dict(r=A(.14,-.52,.80),l=A(.14,-.52,.80),eg=.72,keg=.14,ky=yk-.30,kz=.18,bas=-.3,agiz=.7,ryu=.3,lyu=.3,**(dict(rs=A(0,-.5,.87)) if W else {}),**ay(.22,.22)),'sert'),(.60,dict(r=A(.14,-.66,.68),l=A(.14,-.66,.68),eg=.76,keg=.14,ky=yk-.32,kz=.18,bas=-.35,agiz=.3,ryu=.5,lyu=.5,**(dict(rs=A(0,-.6,.8)) if W else {}),**ay(.22,.22)),'cik'),(1,{})])
    o['kapma']=K([(0,{}),(.27,dict(l=A(.55,-.05,-.55),r=A(.55,-.05,-.55),eg=.05,ky=yk-.18,kz=-.14,agiz=.2,lyu=-.25,ryu=-.25,**ay(.0,-.1))),(.43,dict(l=A(.10,.05,.95),r=A(.10,.05,.95),eg=.42,ky=yk-.16,kz=.30,bas=-.25,agiz=.75,lyu=.15,ryu=.15,**ay(.38,-.1)),'sert'),(.58,dict(l=A(-.10,-.20,.62),r=A(-.10,-.20,.62),eg=.38,ky=yk-.16,kz=.26,bas=.15,agiz=.1,lyu=.9,ryu=.9,**ay(.38,-.1)),'cik'),(1,{})])
    o['durt']=K([(0,{}),(.28,dict(r=A(.50,-.10,-.50),don=-.60,kdon=-.2,eg=.05,ky=yk-.10,kz=-.10,bdon=.45,l=A(.30,-.15,.60),**w(.1,.0,1),**ay(.05,-.2))),(.43,dict(r=A(.0,.02,.98),don=.50,kdon=.2,eg=.35,ky=yk-.16,kz=.28,bdon=-.3,agiz=.5,l=A(.55,-.35,-.40),**w(0,-.05,1),**ay(-.1,.40)),'sert'),(.56,dict(r=A(.0,-.02,.95),don=.52,kdon=.2,eg=.36,ky=yk-.16,kz=.28,bdon=-.3,l=A(.55,-.35,-.40),**w(0,-.05,1),**ay(-.1,.40))),(1,{})])
    o['tos']=K([(0,{}),(.28,dict(eg=.30,bas=.55,ky=yk-.22,kz=-.16,r=A(.45,-.35,-.50),l=A(.45,-.35,-.50),**ay(-.05,-.22))),(.43,dict(eg=.55,bas=-.35,ky=yk-.10,kz=.36,agiz=.4,r=A(.50,-.40,-.55),l=A(.50,-.40,-.55),**ay(.40,-.05)),'sert'),(.58,dict(eg=.20,bas=-.75,ky=yk-.06,kz=.30,agiz=.6,r=A(.50,-.40,-.35),l=A(.50,-.40,-.35),**ay(.40,-.05)),'cik'),(1,{})])
    tit=lambda f,a=.05:(lambda u:(lambda P:{**P,'bdon':P.get('bdon',0)+a*S_(u*70)*ss(.2,.3,u)*(1-ss(.75,.85,u)),'eg':P['eg']+a*.3*S_(u*55)*ss(.2,.3,u)*(1-ss(.75,.85,u))})(f(u)))
    o['roar']=tit(K([(0,{}),(.20,dict(eg=.35,bas=.3,ky=yk-.16,r=A(.30,-.55,.35),l=A(.30,-.55,.35),agiz=.05,ryu=.8,lyu=.8)),(.34,dict(eg=-.36,bas=-.45,ky=yk-.05,r=A(.82,-.10,-.10),l=A(.82,-.10,-.10),agiz=.85,kan=1.1,kanv=.7,ryu=-.2,lyu=-.2,**w(.6,.4,.7)),'cik'),(.76,dict(eg=-.32,bas=-.50,ky=yk-.05,r=A(.85,-.05,-.14),l=A(.85,-.05,-.14),agiz=.80,kan=1.15,kanv=.75,ryu=-.2,lyu=-.2,**w(.6,.45,.66))),(1,{})]))
    o['hit']=K([(0,{}),(.22,dict(eg=-.34,don=.35,bas=.30,bdon=-.4,ky=yk-.10,kz=-.18,yat=.14,agiz=.45,r=A(.60,-.45,.25),l=A(.55,-.30,.45),**ay(.0,-.22)),'cik'),(1,{})])
    Hk=M.I.p['Kalca'][1]/M.bl;al=-(Hk-k.get('yat0',.20));ar=dict(pl=2.3,pr=2.3) if not ucan else {};em=M.elm*.45
    if k.get('geri'):o['death']=sar(K([(0,{}),(.18,dict(eg=-.4,bas=.3,ky=yk-.12,kz=-.1,agiz=.7,r=A(.7,-.2,.3),l=A(.7,-.2,.3)),'cik'),(.52,dict(keg=-1.25,eg=-.15,ky=al,kz=-.55,bas=-.2,agiz=.5,r=A(.85,.10,-.15),l=A(.85,.10,-.15),fl=A(.1,.12,.10),fr=A(.1,.05,.18),pl=-.9,pr=-.9),'sert'),(.62,dict(keg=-1.38,eg=.0,ky=al-.02,kz=-.55,bas=.15,agiz=.35,r=A(.9,.05,-.25),l=A(.9,.05,-.25),fl=A(.15,.06,.12),fr=A(.15,.02,.2),pl=-1.0,pr=-1.0)),(1,dict(keg=-1.38,eg=.0,ky=al-.02,kz=-.55,bas=.20,bdon=.4,agiz=.35,r=A(.9,.05,-.25),l=A(.9,.05,-.25),fl=A(.15,.04,.14),fr=A(.15,.0,.22),pl=-1.0,pr=-1.0))]),elmin=lambda u:M.elm*(1-ss(.3,.55,u))+em*ss(.3,.55,u))
    yk_,yn_=k.get('yatik',1.36),k.get('yan',0.)
    if not k.get('geri'):o['death']=sar(K([(0,{}),(.16,dict(eg=-.35,bas=.35,ky=yk*.8-.10,kz=-.12,agiz=.7,r=A(.6,-.3,.3),l=A(.6,-.3,.3)),'cik'),(.42,dict(eg=.35,keg=.10,bas=.5,ky=-.48 if not ucan else al*.5,kz=-.05,agiz=.3,r=A(.35,-.80,.30),l=A(.35,-.80,.30),fl=A(.05,0,-.28),fr=A(.05,0,-.34),pl=.7,pr=.7),'sert'),(.66,dict(keg=yk_*.94,kyat=yn_*.9,eg=.12,bas=-.25,bdon=.3,ky=al,kz=.22,agiz=.3,**w(.35,.92,.05),r=A(.75,.15,.55),l=A(.85,.10,.30),fl=A(.05,.02,-.62),fr=A(.05,.04,-.70),kan=-.3,kanv=-.5,**ar),'sert'),(.74,dict(keg=yk_,kyat=yn_,eg=.10,bas=-.30,bdon=.5,ky=al-.01,kz=.22,agiz=.35,**w(.35,.92,.05),r=A(.75,.18,.55),l=A(.85,.12,.30),fl=A(.05,.02,-.62),fr=A(.05,.04,-.70),kan=-.35,kanv=-.6,**ar)),(1,dict(keg=yk_,kyat=yn_,eg=.10,bas=-.30,bdon=.5,ky=al-.01,kz=.22,agiz=.35,**w(.35,.92,.05),r=A(.75,.18,.55),l=A(.85,.12,.30),fl=A(.05,.02,-.62),fr=A(.05,.04,-.70),kan=-.35,kanv=-.6,**ar))]),elmin=lambda u:M.elm*(1-ss(.3,.6,u))+em*ss(.3,.6,u))
    # patron becerileri
    o['yer']=K([(0,{}),(.34,dict(r=A(.35,.86,-.15),l=A(.35,.86,-.15),eg=-.42,ky=yk+.05,kz=-.10,bas=-.35,agiz=.5,**w(.05,.3,-.95),kan=.9,kanv=.8)),(.46,dict(r=A(.10,-.58,.76),l=A(.10,-.58,.76),eg=.92,keg=.18,ky=yk-.36,kz=.16,bas=-.55,agiz=.9,**w(0,-.62,.78),kan=1.2,kanv=-.3,**ay(.24,.24)),'sert'),(.70,dict(r=A(.10,-.66,.70),l=A(.10,-.66,.70),eg=.96,keg=.18,ky=yk-.38,kz=.16,bas=-.55,agiz=.5,**w(0,-.66,.75),kan=1.0,kanv=-.2,**ay(.24,.24)),'cik'),(1,{})])
    o['yer1']=K([(0,{}),(.34,dict(r=A(.35,.86,-.15),l=A(.55,-.25,.45),eg=-.42,ky=yk+.05,kz=-.10,bas=-.35,agiz=.5,**w(.05,.3,-.95),kan=.9,kanv=.8)),(.46,dict(r=A(.10,-.58,.76),l=A(.10,-.58,.76),eg=.92,keg=.18,ky=yk-.36,kz=.16,bas=-.55,agiz=.9,**w(0,-.62,.78),kan=1.2,kanv=-.3,**ay(.24,.24)),'sert'),(.70,dict(r=A(.10,-.66,.70),l=A(.10,-.66,.70),eg=.96,keg=.18,ky=yk-.38,kz=.16,bas=-.55,agiz=.5,**w(0,-.66,.75),kan=1.0,kanv=-.2,**ay(.24,.24)),'cik'),(1,{})])
    def firil(u):
        P=K([(0,{}),(.20,dict(r=A(.85,-.05,-.40),l=A(.75,-.15,.30),don=-.7,eg=.15,ky=yk-.18,**w(.9,0,-.4))),(.30,dict(r=A(.97,-.10,.10),l=A(.85,-.15,-.10),don=.15,eg=.18,ky=yk-.16,agiz=.6,**w(1,-.05,.1)),'sert'),(.80,dict(r=A(.97,-.10,.10),l=A(.85,-.15,-.10),don=.15,eg=.18,ky=yk-.16,agiz=.6,**w(1,-.05,.1))),(1,{})])(u);d=PI2*2*ss(.22,.84,u);P['kdon']=P.get('kdon',0)+d;c,s_=C_(d),S_(d)
        if not ucan:
            for q,sg in(('l',1),('r',-1)):
                I=M.I;x=(I.p['Tir_'+q.upper()]-A(I.p['Kalca'][0],0,I.p['Kalca'][2]))/M.bl;f=x+A(0,0,0);v=A(c*f[0]+s_*f[2],0,-s_*f[0]+c*f[2])-f;P['f'+q]=A(v[0]*sg,.05*abs(S_(d*1.5+sg)),v[2]);P['y'+q]=d*sg
        return P
    o['firil']=firil
    o['ates']=tit(K([(0,{}),(.28,dict(eg=-.34,bas=-.35,ky=yk-.02,kz=-.12,agiz=.25,r=A(.55,-.35,-.35),l=A(.55,-.35,-.35),kan=.8,kanv=.5)),(.40,dict(eg=.38,bas=-.30,ky=yk-.16,kz=.14,agiz=.95,r=A(.65,-.40,-.45),l=A(.65,-.40,-.45),kan=1.0,kanv=.6,bdon=-.35,**ay(.2,-.1)),'sert'),(.80,dict(eg=.40,bas=-.28,ky=yk-.17,kz=.14,agiz=.95,r=A(.65,-.40,-.45),l=A(.65,-.40,-.45),kan=1.0,kanv=.6,bdon=.35,**ay(.2,-.1))),(1,{})]),.03)
    o['buyu']=tit(K([(0,{}),(.30,dict(eg=.20,bas=.25,ky=yk-.14,r=A(.15,-.35,.65),l=A(.15,-.35,.65),ryu=.9,lyu=.9)),(.46,dict(eg=-.28,bas=-.35,ky=yk+.0,r=A(.55,.78,.10),l=A(.55,.78,.10),ryu=-.3,lyu=-.3,agiz=.7,kan=1.2,kanv=.9,**w(.2,.95,.2)),'cik'),(.76,dict(eg=-.30,bas=-.38,ky=yk+.02,r=A(.58,.80,.05),l=A(.58,.80,.05),ryu=-.3,lyu=-.3,agiz=.7,kan=1.2,kanv=.9,**w(.2,.95,.2))),(1,{})]),.03)
    o['zincir']=K([(0,{}),(.28,dict(l=A(.75,.30,-.50),don=.75,kdon=.25,eg=-.05,ky=yk-.08,kz=-.10,bdon=-.55,lyu=.6,**ay(-.2,.05))),(.40,dict(l=A(.0,.12,.98),don=-.45,kdon=-.15,eg=.28,ky=yk-.12,kz=.18,bdon=.25,agiz=.5,lyu=-.3,**ay(.3,-.05)),'sert'),(.55,dict(l=A(.0,.10,.98),don=-.45,kdon=-.15,eg=.28,ky=yk-.12,kz=.18,bdon=.25,lyu=.9,**ay(.3,-.05))),(.72,dict(l=A(.50,-.10,-.55),don=.65,kdon=.20,eg=-.18,ky=yk-.16,kz=-.16,bdon=-.45,agiz=.7,lyu=1.,**ay(.1,-.2)),'sert'),(1,{})])
    def dalis(u):
        P=K([(0,{}),(.22,dict(eg=.35,ky=yk-.38,kz=-.05,r=A(.45,-.45,-.45),l=A(.45,-.45,-.45),bas=.1,kan=.3,kanv=-.6,**({} if ucan else dict(fl=A(.05,0,0),fr=A(.05,0,0))))),(.44,dict(eg=-.10,ky=yk+.25,r=A(.60,.45,-.20),l=A(.60,.45,-.20),bas=-.1,agiz=.5,kan=1.2,kanv=.9,fl=A(0,.38,-.2),fr=A(0,.34,-.3),pl=.7,pr=.7,**w(.2,.4,-.9)),'cik'),(.62,dict(eg=.85,keg=.15,ky=yk-.34,kz=.10,r=A(.20,-.60,.72),l=A(.25,-.60,.70),bas=-.45,agiz=.9,kan=1.,kanv=-.2,**({} if ucan else dict(fl=A(.1,0,.18),fr=A(.1,0,.12))),**w(0,-.6,.8)),'sert'),(.78,dict(eg=.85,keg=.15,ky=yk-.36,kz=.10,r=A(.20,-.64,.70),l=A(.25,-.64,.68),bas=-.45,agiz=.5,kan=.8,**({} if ucan else dict(fl=A(.1,0,.18),fr=A(.1,0,.12))),**w(0,-.62,.78))),(1,{})])(u);return P
    o['dalis']=dalis
    return o
def dort_klip(M,k):
    K=M.karma;o={};z0=k.get('bas0',0);b0=k.get('boy',0)
    o['isir']=K([(0,{}),(.27,dict(kz=-.22,ky=-.16,boy=b0-.30,bas=z0+.25,agiz=.55,eg=.05)),(.43,dict(kz=.34,ky=-.04,boy=b0+.10,bas=z0-.05,agiz=.95,eg=-.10,bdon=.1),'sert'),(.50,dict(kz=.34,ky=-.06,boy=b0+.14,bas=z0+.05,agiz=.02,bdon=.1),'sert'),(.66,dict(kz=.16,ky=-.08,boy=b0-.10,bas=z0+.05,bdon=-.45,byat=.3,agiz=.04)),(1,{})])
    o['silk']=K([(0,{}),(.25,dict(kz=-.16,bdon=.75,don=.25,boy=b0-.15,agiz=.6)),(.43,dict(kz=.24,bdon=-.25,don=-.15,boy=b0+.10,agiz=.9),'sert'),(.52,dict(kz=.22,bdon=-.55,don=-.2,boy=b0+.05,agiz=.03,byat=-.35),'cik'),(.68,dict(kz=.14,bdon=.35,byat=.35,agiz=.03)),(1,{})])
    o['pence']=K([(0,{}),(.28,dict(keg=-.32,ky=-.06,kz=-.10,or_=0,**{'or':A(.06,.72,.20),'por':.6},ol=A(0,.05,.05),boy=b0-.2,agiz=.5,don=-.25)),(.43,dict(keg=-.06,ky=-.10,kz=.24,**{'or':A(-.22,.10,.72),'por':-.1},ol=A(0,0,.1),boy=b0+.12,agiz=.8,don=.30,bdon=-.2),'sert'),(.58,dict(keg=.02,ky=-.13,kz=.22,**{'or':A(-.30,.0,.42),'por':.2},ol=A(0,0,.1),boy=b0+.1,agiz=.3,don=.35),'cik'),(1,{})])
    o['atil']=K([(0,{}),(.24,dict(ky=-.34,kz=-.16,keg=.06,boy=b0-.15,bas=z0+.1,agiz=.3)),(.38,dict(ky=.30,kz=.34,keg=-.34,boy=b0-.2,agiz=.9,ol=A(.02,.55,.55),**{'or':A(.02,.60,.60)},al=A(0,.28,-.30),ar=A(0,.26,-.34),pol=.3,por=.3,pal=.9,par=.9),'cik'),(.45,dict(ky=.16,kz=.46,keg=-.05,boy=b0+.1,agiz=1.0,ol=A(0,.18,.65),**{'or':A(0,.20,.70)},al=A(0,.22,-.10),ar=A(0,.20,-.12)),'sert'),(.58,dict(ky=-.28,kz=.24,keg=.10,boy=b0+.1,agiz=.1,ol=A(0,0,.35),**{'or':A(0,0,.35)},al=A(0,0,.1),ar=A(0,0,.1)),'sert'),(1,{})])
    o['roar']=lambda u,f=K([(0,{}),(.22,dict(ky=-.12,boy=b0+.3,bas=z0+.2,agiz=.1)),(.36,dict(keg=-.16,ky=-.04,boy=b0-.55,bas=z0-.45,agiz=.95),'cik'),(.76,dict(keg=-.16,ky=-.04,boy=b0-.60,bas=z0-.50,agiz=.90)),(1,{})]):(lambda P:{**P,'bdon':.05*S_(u*70)*ss(.3,.4,u)*(1-ss(.7,.8,u))})(f(u))
    o['hit']=K([(0,{}),(.22,dict(kz=-.16,ky=-.12,boy=b0-.25,bdon=.5,byat=.3,don=.15,agiz=.6),'cik'),(1,{})]);h=M.I.p['Kalca'][1]/M.bl
    dv=k.get('devr',1.);o['death']=K([(0,{}),(.18,dict(ky=-.10,keg=-.15,boy=b0-.4,agiz=.9,bdon=.3),'cik'),(.50,dict(kyat=1.15*dv,ky=-h*.62,kx=.18,boy=b0-.1,agiz=.6,ol=A(.35,.10,.1),**{'or':A(-.55,.10,.15)},al=A(.35,.08,-.1),ar=A(-.55,.08,-.15)),'sert'),(.60,dict(kyat=1.42*dv,ky=-h*.62,kx=.20,boy=b0+.1,bas=z0-.1,agiz=.5,ol=A(.45,.05,.15),**{'or':A(-.75,.12,.2)},al=A(.45,.05,-.1),ar=A(-.75,.10,-.2))),(1,dict(kyat=1.45*dv,ky=-h*.63,kx=.20,boy=b0+.15,bas=z0-.15,agiz=.4,ol=A(.45,.04,.18),**{'or':A(-.78,.08,.22)},al=A(.45,.04,-.08),ar=A(-.78,.06,-.18)))])
    o['ulu']=lambda u,f=K([(0,{}),(.25,dict(keg=-.10,ky=-.05,boy=b0-.5,bas=z0-.7,agiz=.5)),(.38,dict(keg=-.24,ky=-.02,boy=b0-.75,bas=z0-.95,agiz=.75),'cik'),(.82,dict(keg=-.24,ky=-.02,boy=b0-.78,bas=z0-1.0,agiz=.65)),(1,{})]):(lambda P:{**P,'agiz':P['agiz']+.06*S_(u*60)*ss(.35,.4,u)*(1-ss(.8,.85,u))})(f(u))
    o['yer']=K([(0,{}),(.34,dict(keg=-.62,ky=.06,kz=-.16,boy=b0-.3,agiz=.7,ol=A(.02,.95,.15),**{'or':A(.02,1.0,.18)},pol=.5,por=.5,al=A(0,0,.1),ar=A(0,0,.1))),(.46,dict(keg=.10,ky=-.24,kz=.12,boy=b0+.15,bas=z0-.3,agiz=.95,ol=A(.05,0,.28),**{'or':A(.05,0,.28)}),'sert'),(.70,dict(keg=.10,ky=-.26,kz=.12,boy=b0+.15,bas=z0-.3,agiz=.5,ol=A(.05,0,.28),**{'or':A(.05,0,.28)})),(1,{})])
    return o
def cok_klip(M,k):
    o=iki_klip(M,k);K=M.karma;h=M.I.p['Kalca'][1]/M.bl
    o['isir']=K([(0,{}),(.27,dict(eg=-.16,bas=-.30,kz=-.22,ky=-.08,agiz=.5,on=A(.05,.25,-.1))),(.43,dict(eg=.22,bas=.16,kz=.34,ky=-.10,agiz=.75),'sert'),(.50,dict(eg=.24,bas=.10,kz=.34,ky=-.10,agiz=-.05,bdon=.2),'sert'),(.66,dict(eg=.10,kz=.16,bdon=-.35,agiz=-.05)),(1,{})])
    o['basma']=K([(0,{}),(.30,dict(keg=-.30,eg=-.14,ky=.10,kz=-.18,bas=-.1,agiz=.6,on=A(.05,1.0,.35))),(.43,dict(keg=.06,eg=.16,ky=-.14,kz=.22,bas=-.1,agiz=.8,on=A(-.15,.0,.45)),'sert'),(.58,dict(keg=.06,eg=.16,ky=-.15,kz=.20,agiz=.3,on=A(-.15,.0,.45)),'cik'),(1,{})])
    o['kuyruk']=K([(0,{}),(.28,dict(kuy=-.42,eg=.12,keg=.08,ky=-.14,kz=-.12,agiz=.4)),(.43,dict(kuy=.30,eg=.22,keg=.16,ky=-.10,kz=.24,bas=.1,agiz=.7),'sert'),(.54,dict(kuy=.34,eg=.22,keg=.16,ky=-.11,kz=.24,bas=.1,agiz=.4),'cik'),(1,{})])
    o['roar']=(lambda f:lambda u:(lambda P:{**P,'bdon':.06*S_(u*70)*ss(.3,.4,u)*(1-ss(.7,.8,u))})(f(u)))(K([(0,{}),(.22,dict(eg=.14,bas=.2,ky=-.12)),(.36,dict(keg=-.18,eg=-.14,bas=-.30,ky=.04,agiz=.8,kuy=-.3,on=A(.1,.6,.2)),'cik'),(.76,dict(keg=-.18,eg=-.16,bas=-.34,ky=.04,agiz=.75,kuy=-.3,on=A(.1,.65,.2))),(1,{})]))
    yc=k.get('yat',.45);dv=k.get('devril',2.7);kk=k.get('bacakkal',1.);ks=k.get('kuyson',-.3)
    o['death']=K([(0,{}),(.18,dict(keg=-.15,eg=-.15,bas=-.3,ky=.03,agiz=.8,kuy=-.2),'cik'),(.45,dict(kyat=dv*.2,ky=-h*.25,eg=.1,bas=.2,agiz=.4,kuy=ks*.4,kolkal=.3*kk),'sert'),(.62,dict(kyat=dv,ky=-h*yc,eg=.05,bas=.3,agiz=.3,kuy=ks*.9,kolkal=kk),'sert'),(1,dict(kyat=dv*1.02,ky=-h*yc,eg=.05,bas=.35,agiz=.35,kuy=ks,kolkal=kk))])
    return o
def kirk_klip(M,k):
    K=M.karma;o={}
    o['kanca']=K([(0,{}),(.28,dict(eg=-.55,bas=.15,kz=-.10,kanca=.65,agiz=.5,don=.2,ust=A(.9,.2,.3))),(.43,dict(eg=.75,bas=-.15,kz=.22,kanca=.55,agiz=.7,ust=A(.5,-.2,1.)),'sert'),(.50,dict(eg=.80,bas=-.10,kz=.22,kanca=-.35,agiz=.1,ust=A(.2,-.3,.9)),'sert'),(1,{})])
    o['tirma']=K([(0,{}),(.27,dict(eg=-.35,don=-.35,ust=A(.8,.7,-.1),ustb=-.4,kanca=.3)),(.43,dict(eg=.45,don=.35,kz=.18,ust=A(.05,-.35,1.1),ustb=.3,kanca=.4,agiz=.6),'sert'),(.58,dict(eg=.50,don=.45,kz=.16,ust=A(-.1,-.7,.7),ustb=.5),'cik'),(1,{})])
    o['savrul']=K([(0,{}),(.27,dict(don=.95,bdon=.3,eg=-.1,kanca=.5)),(.43,dict(don=-.65,bdon=-.2,eg=.35,kz=.16,kanca=.6,agiz=.6,ust=A(.7,-.1,.7)),'sert'),(.60,dict(don=-1.05,bdon=-.3,eg=.30,kz=.14,kanca=.2),'cik'),(1,{})])
    o['roar']=K([(0,{}),(.25,dict(eg=.3,bas=.3,kanca=-.2)),(.38,dict(eg=-.75,bas=-.35,kanca=.75,agiz=.9,ust=A(1.0,.5,.2)),'cik'),(.78,dict(eg=-.80,bas=-.40,kanca=.70,agiz=.9,ust=A(1.0,.55,.15))),(1,{})])
    o['hit']=K([(0,{}),(.22,dict(eg=-.30,don=.35,bas=.25,kanca=.4),'cik'),(1,{})])
    o['death']=K([(0,{}),(.20,dict(eg=-.7,bas=-.3,kanca=.7,agiz=.9,ust=A(1,.6,0)),'cik'),(.50,dict(eg=1.05,bas=.35,ky=-.06,kanca=.3,ust=A(.7,-.5,.5),kyat=.5),'sert'),(.64,dict(eg=.95,bas=.45,ky=-.14,kyat=1.9,kanca=.1,ust=A(.4,.3,.5),kolkal=1.)),(1,dict(eg=.95,bas=.45,ky=-.12,kyat=2.6,kanca=.0,ust=A(.2,.5,.4),kolkal=1.))])
    o['yer']=K([(0,{}),(.34,dict(eg=-.95,bas=-.2,kz=-.12,kanca=.7,agiz=.7,ust=A(.9,.8,.0))),(.46,dict(eg=1.10,bas=-.5,kz=.20,ky=-.04,kanca=.6,agiz=.9,ust=A(.6,-.8,.6)),'sert'),(.68,dict(eg=1.12,bas=-.5,kz=.20,ky=-.04,kanca=.3,ust=A(.6,-.8,.6))),(1,{})])
    o['ates']=K([(0,{}),(.28,dict(eg=-.6,bas=-.2,kanca=.2)),(.40,dict(eg=.35,bas=-.3,kanca=.8,agiz=1.,bdon=-.35),'sert'),(.80,dict(eg=.38,bas=-.3,kanca=.8,agiz=1.,bdon=.35)),(1,{})])
    return o
# ------------------------------------------------------------------ yaratık tablosu
# sınıf, kişilik, {klip: (kaynak, süre sn)}; yürüme/koşu süreleri de burada
T_={
'mahkum':(Iki,dict(egim=.10,cok=.10,sal=1.8,yurL=.52,kosL=.80,kolsal=1.3,kosE=.35,yurE=.16,l=(.16,-.86,.30),r=(.16,-.86,.26),lk=(.30,-.55,.62),rk=(.30,-.55,.62),yat0=.10),dict(idle=3.2,walk=1.45,run=.74),dict(atk1=('savur',1.05),atk2=('ters',1.05),atk3=('cift',1.30),roar=('roar',1.5),hit=('hit',.50),death=('death',1.9))),
'gardiyan':(Iki,dict(egim=.03,cok=.05,sal=2.0,ac=.06,yurL=.56,kosL=.74,rs=(.10,-.25,.96),silah=(0,0,1),r=(.20,-.72,.40),rk=(.30,-.55,.30),rsk=(.2,.35,.9),l=(.24,-.88,.16),kolsal=.9,yat0=.42,geri=1),dict(idle=3.6,walk=1.55,run=1.0),dict(atk1=('savur',1.35),atk2=('indir',1.45),atk3=('durt',1.30),roar=('roar',2.2),hit=('hit',.55),death=('death',2.6),ozel1=('yer',1.9),ozel2=('zincir',1.9),ozel3=('firil',2.1))),
'tazi':(Dort,dict(cok=.05,boy=-.05,yurL=.62,kosL=1.5),dict(idle=2.6,walk=1.05,run=.50),dict(atk1=('isir',.85),atk2=('silk',.95),atk3=('atil',1.15),roar=('roar',1.5),hit=('hit',.45),death=('death',1.5))),
'anatazi':(Dort,dict(cok=.05,boy=-.05,yurL=.58,kosL=1.35),dict(idle=3.2,walk=1.25,run=.62),dict(atk1=('isir',1.0),atk2=('pence',1.1),atk3=('atil',1.3),roar=('roar',2.0),hit=('hit',.5),death=('death',2.2),ozel1=('ulu',2.6),ozel2=('yer',1.8),ozel3=('atil',1.35))),
'cellat':(Iki,dict(egim=.12,cok=.09,sal=1.5,yurL=.62,kosL=.86,rs=(.05,-.68,.73),silah=(-.07,-.62,.78),r=(.20,-.86,.26),rk=(.45,-.60,-.35),rsk=(.4,-.5,-.6),l=(.26,-.80,.30),yat0=.26),dict(idle=3.2,walk=1.40,run=.84),dict(atk1=('savur',1.25),atk2=('indir',1.35),atk3=('cift',1.5),roar=('roar',1.7),hit=('hit',.5),death=('death',2.1))),
'bascellat':(Iki,dict(egim=.05,cok=.08,ac=.05,yurL=.64,kosL=.86,rs=(.15,.60,.80),ls=(.15,.60,.80),silah=(0,.80,.60),r=(.42,-.42,.48),l=(.42,-.42,.48),kolsal=.7,k2=(.45,-.60,.55),yat0=.28),dict(idle=3.4,walk=1.42,run=.88),dict(atk1=('savur',1.2),atk2=('ters',1.2),atk3=('cift',1.5),roar=('roar',2.2),hit=('hit',.5),death=('death',2.6),ozel1=('yer',1.9),ozel2=('firil',2.2),ozel3=('dalis',2.0))),
'muhafiz':(Iki,dict(cok=.05,ac=.04,sal=1.3,yurL=.52,kosL=.66,l=(.24,-.90,.18),r=(.24,-.90,.18),kosE=.20,yat0=.34),dict(idle=4.0,walk=1.60,run=1.05),dict(atk1=('savur',1.35),atk2=('ters',1.35),atk3=('cift',1.6),roar=('roar',1.8),hit=('hit',.5),death=('death',2.4))),
'kordev':(Dort,dict(cok=.04,yurL=.85,kosL=1.2,kald=.8,bel=.5,kuyg=0),dict(idle=4.2,walk=1.9,run=.95),dict(atk1=('pence',1.45),atk2=('yer',1.9),atk3=('atil',1.8),roar=('roar',2.6),hit=('hit',.6),death=('death',3.0),ozel1=('yer',2.1),ozel2=('ulu',2.6),ozel3=('atil',1.9))),
'gozcu':(Iki,dict(ucus=.55,egim=.05,l=(.35,-.45,.55),r=(.35,-.45,.55),yat0=.16),dict(idle=1.15,walk=1.05,run=.86),dict(atk1=('savur',.95),atk2=('kapma',1.05),atk3=('dalis',1.35),roar=('roar',1.5),hit=('hit',.45),death=('death',1.7))),
'kankanat':(Iki,dict(ucus=.45,egim=0.,yat0=.30),dict(idle=1.5,walk=1.4,run=1.1),dict(atk1=('tos',1.15),atk2=('savur',1.15),atk3=('dalis',1.7),roar=('roar',2.3),hit=('hit',.5),death=('death',2.6),ozel1=('ates',2.6),ozel2=('dalis',1.9),ozel3=('buyu',2.2))),
'iblis':(Iki,dict(egim=.10,cok=.08,yurL=.72,kosL=1.1,kosE=.38,l=(.34,-.72,.38),r=(.34,-.72,.38),lk=(.45,-.50,-.30),rk=(.45,-.50,-.30),yat0=.22),dict(idle=3.0,walk=1.30,run=.70),dict(atk1=('savur',1.1),atk2=('ters',1.1),atk3=('tos',1.25),roar=('roar',1.8),hit=('hit',.5),death=('death',2.0),ozel1=('ates',2.3))),
'orskiran':(Iki,dict(egim=.06,cok=.06,ac=.06,sal=1.6,yurL=.58,kosL=.80,rs=(.0,-.20,.98),silah=(0,-.18,.98),r=(.26,-.82,.24),rk=(.50,-.60,-.20),rsk=(.3,-.3,.9),l=(.28,-.82,.26),yat0=.40),dict(idle=3.6,walk=1.55,run=.98),dict(atk1=('savur',1.35),atk2=('indir',1.45),atk3=('ters',1.25),roar=('roar',2.3),hit=('hit',.55),death=('death',2.8),ozel1=('yer',2.0),ozel2=('ates',2.5),ozel3=('dalis',2.1))),
'surungen':(Dort,dict(cok=.06,boy=-.1,yurL=.55,kosL=.95,kiv=2.2,kald=1.2),dict(idle=2.4,walk=.95,run=.46),dict(atk1=('isir',.90),atk2=('pence',.95),atk3=('atil',1.2),roar=('roar',1.6),hit=('hit',.45),death=('death',1.6))),
'binkol':(Kirk,{},dict(idle=3.0,walk=1.10,run=.66),dict(atk1=('kanca',1.1),atk2=('tirma',1.1),atk3=('savrul',1.25),roar=('roar',2.3),hit=('hit',.5),death=('death',2.8),ozel1=('yer',1.9),ozel2=('ates',2.4),ozel3=('savrul',1.5))),
'golge':(Iki,dict(egim=.06,l=(.30,-.62,.48),r=(.30,-.62,.48),lk=(.42,-.42,-.42),rk=(.42,-.42,-.42),yum=.1,yat0=.45),dict(idle=3.0,walk=1.8,run=1.1),dict(atk1=('savur',1.0),atk2=('ters',1.0),atk3=('kapma',1.2),roar=('roar',1.6),hit=('hit',.45),death=('death',1.8))),
'fener':(Iki,dict(egim=.02,l=(.30,-.66,.46),r=(.30,-.66,.46),lk=(.45,-.45,-.35),rk=(.45,-.45,-.35),yat0=.5),dict(idle=3.8,walk=2.2,run=1.4),dict(atk1=('savur',1.2),atk2=('ters',1.2),atk3=('kapma',1.4),roar=('roar',2.3),hit=('hit',.5),death=('death',2.6),ozel1=('buyu',2.4),ozel2=('kapma',1.6),ozel3=('yer',2.0))),
'efendi':(Iki,dict(egim=.06,cok=.07,ac=.04,yurL=.74,kosL=1.05,kosE=.34,l=(.36,-.76,.34),r=(.36,-.76,.34),lk=(.50,-.52,-.28),rk=(.50,-.52,-.28),yat0=.26),dict(idle=3.6,walk=1.45,run=.86),dict(atk1=('savur',1.15),atk2=('ters',1.15),atk3=('cift',1.5),roar=('roar',2.6),hit=('hit',.5),death=('death',3.4),ozel1=('yer',2.0),ozel2=('ates',2.8),ozel3=('dalis',2.1),ozel4=('zincir',1.9),ozel5=('buyu',2.6)))}
def kur(ad,y,fps=30):
    if ad not in T_:return None
    sn,k,dg,tek=T_[ad];I=Isk(y);M=sn(I,k);uc='ucus' in k;yuz=sn is Iki and not I.var('But_L');lib=(iki_klip(M,k,uc) if sn is Iki else dort_klip(M,k) if sn is Dort else cok_klip(M,k) if sn is Cok else kirk_klip(M,k))
    if uc:dng=dict(idle=lambda z:M.ucus(z),walk=lambda z:M.ucus(z,.35),run=lambda z:M.ucus(z,1.))
    elif yuz:
        def suz(z,h):o=M.dur(z);o['ky']=(.10*S_(PI2*z)+.05)*k.get('suz',1);o['eg']=.05+.42*h;o['bas']=-.30*h;o['kuy']=(.10+.42*h)*k.get('kuyk',1);o['yat']=.05*S_(PI2*z+1);o['kx']=.05*S_(PI2*z);[o.__setitem__(q,A(*k.get(q+('k' if h>.6 else ''),k[q]))+A(.02*S_(PI2*z+i),.03*S_(PI2*z+i*2),0)) for i,q in enumerate('lr')];return o
        dng=dict(idle=lambda z:suz(z,0),walk=lambda z:suz(z,.35),run=lambda z:suz(z,1.))
    else:dng=dict(idle=lambda z:M.dur(z),walk=lambda z:M.yuru(z),run=lambda z:M.yuru(z,True))
    o={}
    def ornek(f,T,dongu):
        n=max(8,int(round(T*fps)));ts=np.linspace(0,T,n+1);Q={a:np.zeros((n+1,4)) for a in I.ad if a!='Kok'};X=np.zeros((n+1,3))
        for i in range(n+1):
            u=i/n;p=M.kare(f(u%1 if dongu else u));L=p.yerel()
            for a in Q:
                q=L[a]
                if i and q@Q[a][i-1]<0:q=-q
                Q[a][i]=q
            X[i]=p.X['Kalca']-p.X['Kok']
        return ts,Q,{'Kalca':X-0}
    for nm,T in dg.items():
        o[nm]=ornek(dng[nm],T,True)
    for nm,(kl,T) in tek.items():o[nm]=ornek(lib[kl],T,False)
    L=lambda a,d:k.get(a,d);H=M.bl
    if sn is Kirk:g=dict(walk=.34/(.62*dg['walk']),run=.46/(.62*dg['run']))
    elif sn is Cok:g=dict(walk=L('yurL',.55)*H/(.62*dg['walk']),run=L('kosL',.9)*H/(.62*dg['run']))
    elif uc or yuz:g=dict(walk=1.1,run=2.6)
    else:
        da,db=((.62,.42) if sn is Iki else (.66,.34));v=(.62,.95) if sn is Iki else (.70,1.35);g=dict(walk=L('yurL',v[0])*H/(da*dg['walk']),run=L('kosL',v[1])*H/(db*dg['run']))
    o['_ek']=dict(gait={a:round(float(b),3) for a,b in g.items()},klip={nm:kl for nm,(kl,_) in tek.items()});return o
