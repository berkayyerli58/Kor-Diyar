"""Kor Kulesi dokuları: bazalt duvar, kurumlu döşeme, zincir ve boynuzlu kafatası kabartması, kule mührü.
Taş kurma yöntemi tools/zindan/doku.py ile ortaktır; ince desen Poly Haven (CC0) fotoğraflarından gelir."""
import os,sys
_d=os.path.dirname(os.path.abspath(__file__))+'/../zindan/doku.py';_s=open(_d).read();_s=_s[:_s.rindex('for f in(sys.argv')].replace('os.path.abspath(__file__)','_d');exec(compile(_s,_d,'exec'))
OUT=D+'/../../../oyun/assets/kule/';os.makedirs(OUT,exist_ok=True)
def isi(ad,seed,n,m,d=None,w=4):
    """Kor çatlakları: normal çatlaktan ayrı, kalınlığı değişen ışıma haritası."""
    c=cracks(seed,n,m,w);g=fbm(1.4,seed+1,3,40);e=np.clip(blur(c,1.2)*1.2+blur(c,7)*.9+blur(c,22)*.55,0,1)*ss(.44,.62,g)
    if d is not None:e=np.maximum(e,ss(.012,.0,d)*ss(.56,.70,fbm(1.5,seed+2,3,40))*.9)
    R_=np.stack([np.clip(e*1.5,0,1),np.clip(e*1.15-.18,0,1)**1.3*.62,np.clip(e*1.1-.45,0,1)**1.6*.30],-1);Image.fromarray((R_*255).astype('u1')).resize((1024,1024),Image.LANCZOS).save(OUT+ad+'_isi.webp',quality=80,method=6);return c*ss(.44,.62,g)
def kduvar():
    a,h,r,px,d,i,dirt=slab('kduvar',141,[.95,.70,.88,.62,.95,.70],1.0,2.1,4.8,.012,[.150,.140,.138],[.040,.034,.032],.050,7,.14,True);c=isi('kduvar',151,12,4.8,d);n=fbm(1.3,149,3);a*=(.55+.9*n)[...,None];a*=(1-.55*c)[...,None];save('kduvar',a,h-.020*c,np.clip(r-.10,0,1),px)
def kyer():
    a,h,r,px,d,i,dirt=slab('kyer',171,[1.3,1.9,1.1,1.7],1.3,2.6,6.0,.014,[.165,.152,.146],[.045,.036,.032],.034,12,.10);c=isi('kyer',181,13,6.0,d);n=fbm(1.5,179,2,24);kur=ss(.50,.72,n);a*=(1-.55*kur)[...,None];a*=(1-.5*c)[...,None];save('kyer',a,h-.016*c,np.clip(r-.12+.12*kur,0,1),px)
def ktas():
    m=2.4;px=m/S;n1=fbm(1.35,801,3);n2=fbm(.85,802,40);n3=fbm(1.6,803,2,30);cr=cracks(805,9,m,4);f=1-np.abs(fbm(1.5,806,3,60)*2-1);h=(n1-.5)*.040+(n2-.5)*.008-cr*.012+ss(.80,.98,f)*.010;ph=photo('mossy_rock')@np.array([.3,.55,.15],'f4');ph=ph/blur(ph,60);d=np.clip(cr*.8+ss(.58,.75,n3)*.35,0,1)
    a=np.array([.160,.150,.146],'f4')*((.78+.22*np.clip(blur(ph,1.5),.55,1.6)+.16*(n2-.5)+.34*(n1-.5))*(.75+.5*n3)*(1-.55*d))[...,None];save('ktas',a,h,.66+.14*d-.10*(n1>.6),px)
def kkusak():
    global S;w,hh=2048,512;px=4.8/w;y,x=np.mgrid[0:hh,0:w].astype('f4');X=x*px;Y=y*px;q=1.2;cx=(X%q)-q/2;cy=Y-.60;ax=np.abs(cx);H=.032*(np.abs(cy)>.45)+.020*ss(.012,0,np.abs(np.abs(cy)-.41)-.010);p=np.stack([ax,cy],-1)
    el=lambda c,r:(np.hypot((ax-c[0])/r[0],(cy-c[1])/r[1])-1)*min(r)
    # boynuzlu kafatası (özgün): kafa, elmacık, çene, göz ve burun oyukları, yana kıvrılan boynuzlar
    kafa=np.minimum(el((0,-.06),(.125,.135)),np.minimum(el((.060,.075),(.060,.075)),el((0,.13),(.066,.095))));boy=np.full_like(H,9)
    P=np.array([(.085,-.135),(.20,-.20),(.315,-.13),(.335,.03),(.255,.11)]);t=np.linspace(0,1,26);Q=np.stack([np.interp(t,np.linspace(0,1,5),P[:,k]) for k in(0,1)],1);Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
    for i in range(25):boy=np.minimum(boy,sdseg(p,Q[i],Q[i+1],.046*(1-.86*i/25)))
    g=np.minimum(kafa,boy);H+=.046*np.sqrt(np.clip(ss(.004,-.055,g),0,1))*(np.abs(cy)<.44);H+=.004*np.sin(np.hypot(ax-.2,cy+.02)*150)*ss(0,-.01,boy)*(kafa>0)
    H-=.050*ss(.006,-.016,el((.052,-.035),(.036,.030)))+.036*ss(.005,-.012,el((0,.050),(.018,.032)));H-=.020*(np.abs(((cx+.5)%.022)-.011)<.003)*(np.abs(cy-.155)<.045)*(ax<.055)
    # kafataslarının arasında dikey zincir baklaları
    bx=np.abs(((X+q/2)%q)-q/2);yy=((cy+.44)%.22)-.11;oval=np.abs(np.hypot(bx/.62,yy)-.075)-.020;duz=np.maximum(bx-.018,np.abs(((cy+.55)%.22)-.11)-.075);H+=.030*ss(.006,-.016,np.minimum(oval*.8,duz))*(np.abs(cy)<.42)
    H=blur(H,1.5);er=fbm(1.3,811,8,n=w,m=hh);H=H*(1-.70*ss(.60,.72,er))+relief_noise(w,hh,815)*.8;jx=np.minimum((X%1.6),1.6-(X%1.6));H-=.02*ss(.012,.003,jx);ph=photo('mossy_rock')[:hh,:w]@np.array([.3,.55,.15],'f4');ph=ph/blur(ph,50);cav=np.clip((blur(H,8)-H)/.012,0,1);hi=np.clip((H-blur(H,8))/.012,0,1);a=np.array([.168,.155,.148],'f4')*((.45+.55*np.clip(ph,.5,1.7))*(1-.68*cav+.45*hi))[...,None];save('kkusak',a,H,.72+.1*cav-.14*hi,px)
def kmuhur():
    n=2048;px=9.6/n;y,x=np.mgrid[0:n,0:n].astype('f4');X=(x+.5)*px-4.8;Y=(y+.5)*px-4.8;AX=np.abs(X);R_=np.hypot(X,Y);An=np.arctan2(Y,X);p=np.stack([AX,Y],-1);g=np.full((n,n),9,'f4');H=np.zeros((n,n),'f4')
    def yol(P,r0,r1,k=26):
        nonlocal g
        P=np.array(P,'f4');t=np.linspace(0,1,k);Q=np.stack([np.interp(t,np.linspace(0,1,len(P)),P[:,i]) for i in(0,1)],1)
        for _ in range(4):Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
        for i in range(k-1):g=np.minimum(g,sdseg(p,Q[i],Q[i+1],r0+(r1-r0)*i/(k-1)))
    # kule mührü: kırık taç altında tek göz, iki yanda yukarı kıvrılan boynuz ve alttan sarkan zincirler
    yol([(.55,.55),(1.55,.75),(2.45,.05),(2.50,-1.20),(1.75,-2.35)],.30,.03);yol([(.30,.95),(.85,1.55),(.55,2.35),(.0,2.85)],.16,.05)
    for bx,h in((0,-2.15),(.62,-1.75),(1.20,-1.25)):yol([(max(0,bx-.20),-.62),(bx,h)],.20,.02,10)
    yol([(0,-.50),(1.35,-.42)],.085,.085,8);goz=np.hypot(X/1.05,(Y-.25)/.50)-1;g=np.minimum(g,np.abs(goz)*.45-.05);g=np.minimum(g,np.hypot(X/.55,(Y-.25))-.34)
    for k in range(6):
        yy=1.30+k*.42;g=np.minimum(g,np.abs(np.hypot((AX-1.55)/.60,Y-yy)-.15)-.045)
    ring=lambda r,w:ss(w,w*.35,np.abs(R_-r));H-=.050*ss(.02,-.05,g)*(R_<3.5);H-=.030*(ring(3.62,.05)+ring(4.28,.05)+ring(4.50,.025))
    r0=np.random.default_rng(99);Kk=27;u=((An/(2*np.pi)*Kk)%1-.5)*2*np.pi*3.95/Kk;kk=np.floor(An/(2*np.pi)*Kk).astype(int)%Kk;v=R_-3.95;gl=np.full((n,n),9,'f4');uv=np.stack([u,v],-1)
    for k in range(Kk):
        m_=kk==k;q=uv[m_];e=np.full(len(q),9,'f4');P=[(-.15,-.20),(.15,-.20),(-.15,0),(.15,0),(-.15,.20),(.15,.20),(0,-.22),(0,.22)]
        for _ in range(int(r0.integers(3,5))):a,b=r0.choice(8,2,replace=False);e=np.minimum(e,sdseg(q,P[a],P[b],.018))
        gl[m_]=e
    H-=.028*ss(.010,-.010,gl)*(np.abs(v)<.28);oy=np.clip(ss(.03,-.04,g)*(R_<3.5)+ss(.012,-.010,gl)*(np.abs(v)<.28)+ring(3.62,.04)*.8+ring(4.28,.04)*.8,0,1)
    global S;H=cv2.GaussianBlur(H,(0,0),1.3);er=fbm(1.35,823,5);cr=cracks(825,11,9.6,4);jd=np.minimum.reduce([np.abs(R_-2.62)+9*(R_<0),np.abs(((An/(np.pi/4))%1)-.5)*R_*np.pi/4*2*.5+9*(R_<2.62)]);H=H*(1-.5*ss(.60,.72,er))-.022*ss(.018,.004,jd)+(fbm(1.25,827,10)-.5)*.026+(fbm(.85,829,60)-.5)*.007-cr*.014
    ph=photo('mossy_rock')@np.array([.3,.55,.15],'f4');ph=ph/blur(ph,60);cav=np.clip((blur(H,12)-H)/.018,0,1);hi=np.clip((H-blur(H,10))/.018,0,1);n3=fbm(1.6,831,2,30);a=np.array([.160,.148,.142],'f4')*((.45+.55*np.clip(ph,.5,1.7))*(1-.72*cav+.32*hi)*(.80+.40*n3))[...,None];save('kmuhur',a,H,.72+.14*cav-.12*hi,px)
    e=np.clip(blur(oy,2)+blur(oy,12)*.6+blur(oy,40)*.35,0,1)*(.55+.9*fbm(1.3,833,3));E_=np.stack([np.clip(e*1.3,0,1),np.clip(e*1.05-.18,0,1)**1.3*.62,np.clip(e-.5,0,1)**1.6*.35],-1);Image.fromarray((np.clip(E_,0,1)*255).astype('u1')).resize((1024,1024),Image.LANCZOS).save(OUT+'kmuhur_isi.webp',quality=82,method=6)
for f in(sys.argv[1:] or ['kduvar','kyer','ktas','kkusak','kmuhur']):globals()[f]()
