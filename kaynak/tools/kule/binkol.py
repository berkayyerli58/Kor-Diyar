"""Bin Kollu: kaburgaları kabuk olmuş, her boğumundan insan kolu çıkan dev kırkayak. Başı gözlerle kaplı, çenesi iki kanca."""
from uzuv import *
YOL=[(0,1.62,.92),(0,1.50,.66),(0,1.20,.46),(0,.84,.34),(0,.58,.08),(0,.52,-.28),(0,.50,-.64),(0,.48,-1.00),(0,.45,-1.34),(0,.42,-1.66),(0,.38,-1.96)]
def yap():
    y=Yontu((-1.02,-.02,-2.42),(1.02,2.16,1.50),.0098,bas=((-.40,1.34,.66),(.40,2.10,1.44)),hb=.0042);c=y.cap;q=dict(ay=False)
    K=[A(*p) for p in YOL];y.kem('Kok',None,(0,0,0));y.kem('Kalca','Kok',K[4]);o='Kalca'
    for i in(3,2,1):y.kem(f'B{i}',o,K[i]);o=f'B{i}'
    y.kem('Bas','B1',K[0]);y.kem('Cene','Bas',(0,1.50,.98));y.sym('Cn2_','Bas',(.13,1.52,1.00));o='Kalca'
    for i in range(5,11):y.kem(f'B{i}',o,K[i]);o=f'B{i}'
    ad=lambda i:'Kalca' if i==4 else 'Bas' if i==0 else f'B{i}'
    R=[.13,.165,.205,.225,.235,.235,.225,.205,.180,.150,.115]
    T=[nrm(K[max(0,i-1)]-K[min(10,i+1)]) for i in range(11)]
    for i in range(10):c([K[i],(K[i]+K[i+1])/2,K[i+1]],[R[i]*.80,R[i]*.70,R[i+1]*.80],.03,ad(i) if i else 'B1',**q)
    for i in range(1,11):
        p,t,r=K[i],T[i],R[i];up=nrm(np.cross(t,A(1,0,0)));up=up if up[1]>0 or up[2]<0 else -up
        if i<4 and up[2]>0:up=-up
        # sırt levhası: geriye binen kabuk
        for d,k in((.0,1.),(.075,1.06),(.15,.98)):
            a=np.linspace(-1.35,1.35,13);c([p-t*(d-.05)+up*np.cos(u)*r*.98*k+A(1,0,0)*np.sin(u)*r*1.05*k for u in a],[.020,.034,.040,.034,.020],.010,ad(i),2,**q)
        for u in(-.75,0,.75):b=p-t*.10+up*np.cos(u)*r*1.05+A(1,0,0)*np.sin(u)*r*1.10;d=up*np.cos(u)+A(1,0,0)*np.sin(u);l=.17 if u==0 else .11;y.boynuz([b,b+d*l*.5-t*l*.35,b+d*l*.8-t*l*1.05],.034 if u==0 else .024,ad(i),2,.008,0,**q)
        # karın kaburgaları
        for k in range(3):
            pp=p-t*(.02+.09*k);a=np.linspace(1.35,2.75,8);c([pp+up*np.cos(u)*r*.96+A(1,0,0)*np.sin(u)*r*1.0 for u in a],[.020,.022,.019,.010],.007,ad(i))
        # kollar
        y.sym(f'K{i}_',ad(i),p+A(r*.85,0,0)-up*r*.25);h=p+A(r*.85,0,0)-up*r*.25;yerde=i>=4;s_=.9 if i in(1,) else 1.
        if yerde:e=h+A(.24,.20,.03);w=A(h[0]+.40,.10,p[2]+.07)
        else:e=h+A(.24,-.10,.10)+t*.02;w=e+A(.02,-.10+.05*(3-i),.28)
        if i==10:e=h+A(.18,.14,-.05);w=A(h[0]+.28,.09,p[2]-.12)
        y.sym(f'D{i}_',f'K{i}_',e);y.sym(f'E{i}_',f'D{i}_',w);kl=1. if i<9 else .78
        uzuv(y,h,e,(.060*kl,.050*kl,.034*kl),f'K{i}_',(((0,1,0),.4,.85),((0,-1,0),.4,.8)),.014);c([e],[.040*kl],.012,f'D{i}_',n=None);uzuv(y,e,w,(.040*kl,.040*kl,.022*kl),f'D{i}_',(((1,0,0),.45,.85),),.010)
        if yerde:el(y,w,(.25,-.25,.95) if i<10 else (.3,-.2,-.9),(0,-1,-.15),(-1,0,.2),.92*kl,4,f'E{i}_',f'E{i}_',f'E{i}_',f'E{i}_',kiv=.20,boy=1.25,tirnak=.9,r=.0185,ac=.55)
        else:el(y,w,(-.10,-.25,.95),(-.5,-.85,0),(-.8,.5,.1),1.05,4,f'E{i}_',f'E{i}_',f'E{i}_',f'E{i}_',kiv=.45,boy=1.35,tirnak=1.3,r=.020)
    # kuyruk çatalı
    for s in(1,):y.boynuz([(.05,.38,-2.04),(.14,.46,-2.20),(.12,.60,-2.36)],.044,'B10',8,.012,0)
    # baş
    c([(0,1.72,.86),(0,1.76,1.00)],[.150,.135],.03,'Bas',yas=((1,0,0),.95));c([(0,1.64,1.02),(0,1.58,1.12)],[.110,.085],.025,'Bas')
    c([(0,1.86,.76),(0,1.90,.96),(0,1.82,1.11)],[.060,.070,.030],.020,'Bas',2,ay=False);c([(.09,1.83,.78),(.11,1.84,.95),(.09,1.78,1.08)],[.050,.056,.024],.014,'Bas',2)
    g=np.random.default_rng(8);GZ=[(.055,1.765,1.130,.026),(.105,1.735,1.085,.020),(.030,1.705,1.160,.017),(.080,1.690,1.125,.014),(.135,1.775,1.025,.017),(.140,1.700,1.030,.013),(.050,1.650,1.160,.011),(.115,1.655,1.075,.012)]
    for x,h,z,r in GZ:n=nrm(A(x,h,z)-A(0,1.72,.96));p=A(x,h,z);c([p-n*r*.3],[r*1.25],.006,'Bas',n=None);y.oy([p+n*r*1.15],[r*1.0],.003,6,n=None);c([p+n*r*.25],[r*.86],.001,'Bas',5,n=None)
    y.oy([(0,1.560,1.06),(0,1.545,1.25)],[.055,.065],.006,6,ay=False);w=np.linspace(0,6.2832,15)[:-1]
    for rr,z,l,n_ in((.060,1.155,.045,14),(.042,1.115,.036,10)):
        for a in np.linspace(0,6.2832,n_+1)[:-1]:p=A(np.cos(a)*rr,1.555+np.sin(a)*rr,z);d=A(-np.cos(a),-np.sin(a),.35);y.boynuz([p,p+nrm(d)*l*.6,p+nrm(d)*l],.0085,'Bas',4,.002,0,uc=.001,**q)
    c([(.07,1.60,1.00),(.17,1.555,1.07),(.215,1.53,1.19)],[.046,.040,.032],.014,'Cn2_',2);y.boynuz([(.215,1.53,1.18),(.185,1.50,1.32),(.045,1.48,1.42)],.040,'Cn2_',8,.008,0);y.boynuz([(.20,1.52,1.24),(.15,1.50,1.27),(.11,1.49,1.265)],.016,'Cn2_',8,.004,0)
    for s in range(2):y.boynuz([(.060+.05*s,1.87-.02*s,.98),(.16+.09*s,2.00-.05*s,1.06),(.22+.13*s,2.02-.10*s,1.28),(.20+.13*s,1.90-.10*s,1.44)],.017,'Bas',0,.008,7)
    y.gur(9.,.004,5,3)
    # boynuna dolanmış anahtarlar
    V=[(-.19,1.44,.72),(-.10,1.28,.72),(0,1.22,.74),(.10,1.28,.72),(.19,1.44,.72)];zincir(y,V,'B2',r=.008,ic=.024,en=.016,adim=.036)
    for i,x in enumerate((-.12,-.05,.02,.09)):
        p=A(x,1.255+.25*x*x*4,.755);l=.13+.03*(i%2)
        for Q,r in((np.array([p,p+A(0,-l,.012)]),.0075),):V_,F=boru(Q,r,6);y.parca(V_,F,'B2',3)
        w=np.linspace(0,6.2832,13);V_,F=boru(np.c_[p[0]+np.cos(w)*.026,p[1]+.02+np.sin(w)*.026,p[2]+0*w],.0065,6);y.parca(V_,F,'B2',3)
        for h in(.9,.72):V_,F=boru(np.array([p+A(0,-l*h,.012),p+A(.032,-l*h,.012)]),.007,6);y.parca(V_,F,'B2',3)
    return y
isi=lambda P:np.clip(ss(.30,.14,np.abs(P[:,0]))*(P[:,1]<1.3)*.55*ss(.66,.42,P[:,1])+G(P[:,2]-.72,.2)*ss(1.0,1.2,P[:,1])*.5+.05,0,1)
B=boya(ten=('3a2a26','7c6054'),acik='a48874',kir='140a09',tas=('100d0f','3a2f30'),hucre=((.085,.0030,.0030),(.026,.0015,.0018)),isi=isi,isi2=lambda P:np.full(len(P),.35),kan=.45,goz='ffc848',et=.9,damar='4a1c2a',ten_ro=(.34,.62),dis=('c9b48c','6a4c30'),demir=('2a2116','8a6c3a'),pas='3a2410')
if __name__=='__main__':calis('binkol',yap(),B,2048,(34000,11000))
