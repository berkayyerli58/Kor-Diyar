"""Zırh, başlık, maske, pelerin, boynuz ve yeni silahlar. Hepsi özgün."""
from silah import *
def cila(ad,a,b): return boya(ad,a,b,10,(.26,.48),.15,.35,120,0,'0c0908',.45,'8c7a60')
def kiris_(s,p,q,r=.004): return np.linspace(p,q,8)
def _yay(s,c,ax,a0,a1,off,m=26,hedef=None,r=.45,sm=1.5):
    """Eksen çevresinde açı aralığı (0 ön, 90 sol) için yüzey noktaları."""
    a=np.radians(np.linspace(a0,a1,m));ax=un(ax);f=un(np.array([0,-1.,0])-ax*(np.array([0,-1.,0])@ax));l=np.cross(ax,f);l=l*np.sign(l@np.array([1,0,0.])+1e-9);D=np.cos(a)[:,None]*f+np.sin(a)[:,None]*l;R=np.full(m,np.nan)
    for i,d in enumerate(D):
        for T in hedef or s.agac():
            h=T.ray_cast(Vector(np.asarray(c)+d*r),Vector(-d),r)
            if h[0] is not None: R[i]=np.nanmax([R[i],r-h[3]])
    R=np.where(np.isnan(R),np.nanmean(R) if np.isfinite(R).any() else .06,R);return np.asarray(c)+D*(gf(R,sm,mode='nearest')+off)[:,None],D
def levha(s,ad,sat,mt,kemik,but,kal=.004,kapali=False,uv=(6,1),bv=.0014):
    V,F,U=izgara(np.array(sat),kapali);o=ekle(ad,V,F,np.array(U)*uv,mt);q=o.modifiers.new('k','SOLIDIFY');q.thickness=kal;q.offset=1;q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=2;q.limit_method='ANGLE';o.modifiers.new('s','SUBSURF').render_levels=1;return s.reg(o,kemik,but)
def govde_zirhi(s,mt,ip,n=6,kenar=None,z0=.020,yuk=None):
    """Bindirmeli levha gövde zırhı; levhaların arasında örgü bağ."""
    kt=s.J['LeftArm'][2]-.115;zt=yuk or kt-s.wc[2];h=(zt-z0)/n
    for k in range(n):
        a,b=z0+h*k,z0+h*(k+1)+.010;c=[s.wc*[1,1,0]+up*(s.wc[2]+z)+np.array([0,-.010*k/n,0]) for z in np.linspace(a,b,6)]
        s.serit('govdelevha',c,[up]*6,[.0165,.0145,.0125,.0110,.0100,.0092],mt,'oto',210,.0045,2.5,lambda v,h_:.0016*np.abs(np.sin(h_*np.pi*22)),1,.235,uv=(10,1))
        s.serit('govdebag',[s.wc*[1,1,0]+up*(s.wc[2]+z)+np.array([0,-.010*k/n,0]) for z in np.linspace(b-.017,b-.005,4)],[up]*4,.0150,ip,'oto',90,.003,2.5,lambda v,h_:.0022*np.abs(np.sin(h_*np.pi*30)),1,.235,uv=(24,1))
    fn=lambda c:3.75<c[1]<6.05 and abs(c[0])<1.55 and not(c[1]>5.30 and abs(c[0])<.74)
    o,u=s.kabuk('gogus',fn,.0135,kenar or mt,.005,16,1);P=np.array([v.co for v in o.data.vertices]);N_=s.N[u];uz=np.zeros(len(P))
    for i,p in enumerate(P):
        for T in s.agac():
            h=T.ray_cast(Vector(p+N_[i]*.09),Vector(-N_[i]),.13)
            if h[0] is not None: uz[i]=max(uz[i],.09-h[3]+.007)
    E_=np.array([(x,y) for f in o.data.polygons for x,y in zip(f.vertices[:],list(f.vertices[1:])+[f.vertices[0]])]);A=sp.coo_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(len(P),)*2).tocsr();A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(6): uz=np.maximum(uz,A@uz)*.5+.5*(A@uz)
    o.data.vertices.foreach_set('co',(P+N_*(uz+.002)[:,None]).astype('f4').ravel())
    s.katman('ust',o);s.reg(o,'oto',760)
def omuzlevha(s,mt,ip,x,n=5,gen=66,l=.52,off=.022):
    c,ax=s.pazu(x);sg=1 if x=='l' else -1;m=20
    for k in range(n):
        S_=[];t0=-.10+l*k/n
        for t in np.linspace(t0,t0+l/n*1.22,5):
            P,D=_yay(s,c+ax*t,ax,sg*90-gen,sg*90+gen,off+.010*k/n+.006*(1-(t-t0)/(l/n*1.22)),m,None,.16,2.5);S_.append(P)
        b={'l':'Left','r':'Right'}[x]+'Arm';levha(s,'omuzlevha',S_,mt,b,110,.0045)
        Q=[];
        for t in np.linspace(t0+l/n*.86,t0+l/n*1.06,3): P,_=_yay(s,c+ax*t,ax,sg*90-gen*.96,sg*90+gen*.96,off+.013+.010*k/n,m,None,.16,2.5);Q.append(P)
        levha(s,'omuzbag',Q,ip,b,50,.002,uv=(14,1))
def etek_zirh(s,mt,ip,yar=((-26,26),(32,82),(88,140),(146,214),(220,272),(278,328)),n=4,l=.26,z0=-.02):
    for a0,a1 in yar:
        for k in range(n):
            u=l*(k+1)/n;z=z0-l*k/n+.008*(k>0);s.etek(mt,z,l/n+.016,a0,a1,.022+.007*k+.006,.020,64,.0,.004,0.,'etekzirh',6,14,(4,1));s.etek(ip,z-l/n+.004,.013,a0+2,a1-2,.040+.007*k+.006,.002,30,.0,.002,0.,'etekbag',4,12,(12,1))
def kol_zirh(s,mt,ip,yer='lr'):
    for x in yer:
        s.halka('kolzirh','kol',x,.12,.92,[.012+.005*np.sin(np.pi*q) for q in np.linspace(0,1,16)],mt,300,16,.004,lambda v,h:.0022*np.abs(np.sin(h*np.pi*9))+.0018*((v*5)%1),1,1.5);[s.halka('kolbag','kol',x,t-.03,t+.03,.0165,ip,60,4,.003) for t in(.22,.80)]
def baldir_zirh(s,mt,ip):
    for x in 'lr':
        c,ax=s.baldir(x);n=14;levha(s,'baldirzirh',[_yay(s,c+ax*t,ax,-88,88,.016+.010*np.exp(-((t-.16)/.12)**2),22,None,.15,2.)[0] for t in np.linspace(.10,.97,n)],mt,{'l':'Left','r':'Right'}[x]+'Leg',230,.005,uv=(4,3));[s.halka('baldirbag','baldir',x,t-.02,t+.02,.0215 if t<.5 else .019,ip,56,4,.003) for t in(.36,.80)]
# ---- baş
def bas(s):
    q=s.V[:s.nb];y=s.V0[:s.nb,1];k=y>7.35;P=q[k];c=(P.min(0)+P.max(0))/2;return dict(x=np.ptp(P[:,0])/2,y0=P[:,1].min(),y1=P[:,1].max(),t=P[:,2].max(),kas=q[(np.abs(y-7.62)<.10)][:,2].mean(),c=c,cene=q[(np.abs(y-6.25)<.12)][:,2].mean())
def mihfer(s,mt,ip,mk,arka=5,gen=.0,dilim=16):
    """Dilimli miğfer, siperlik ve ense levhaları."""
    B=bas(s);zb=B['kas']+.008;cy=(B['y0']+B['y1'])/2+.004;rx,ry=B['x']+.020,(B['y1']-B['y0'])/2+.020;h=B['t']-zb+.030;a=np.linspace(0,2*np.pi,97)[:-1];S_=[]
    for f in np.linspace(0,.985,16)*np.pi/2: rb=1+.030*np.abs(np.cos(a*dilim/2))**10*np.cos(f)**.4;S_.append(np.stack([np.cos(a)*rx*np.cos(f)**.86*rb,cy+np.sin(a)*ry*np.cos(f)**.86*rb,np.full(96,zb+h*np.sin(f))],1))
    levha(s,'mihfer',S_,mt,'Head',760,.005,True,(6,2))
    o=torna('tepe',[(0,0),(.018,.001),(.020,.006),(.013,.010),(.012,.018),(.006,.022),(0,.023)],mk,20);P=np.array([v.co for v in o.data.vertices]);o.data.vertices.foreach_set('co',(np.stack([P[:,0],-P[:,2],P[:,1]],1)+[0,cy,zb+h-.002]).astype('f4').ravel());s.reg(o,'Head',70)
    K=np.stack([np.cos(a)*(rx+.003),cy+np.sin(a)*(ry+.003),0*a],1);levha(s,'mihferkusak',[K*[1,1,0]+up*(zb+z)+np.c_[np.cos(a),np.sin(a),0*a]*o_ for z,o_ in((-.006,.004),(.002,.006),(.012,.005),(.018,.002))],mk,'Head',190,.003,True,(14,1))
    b=np.radians(np.linspace(-90-58,-90+58,24));levha(s,'siper',[np.stack([np.cos(b)*(rx+.004+w*1.0),cy+np.sin(b)*(ry+.004+w*1.45*np.cos((b+np.pi/2)*1.2)**.5),np.full(24,zb-.002-w*.42)],1) for w in np.linspace(0,.042,5)],mt,'Head',130,.004)
    b=np.radians(np.linspace(-34,214,34))
    for k in range(arka):
        r0=.006+.017*k+gen*k;z=zb-.004-.027*k;levha(s,'ense',[np.stack([np.cos(b)*(rx+r0+w*.024),cy+np.sin(b)*(ry+r0+w*.024),np.full(34,z-w*.031)],1) for w in np.linspace(0,1,4)],mt,'Head' if k<2 else 'Head',120,.004,uv=(9,1));levha(s,'ensebag',[np.stack([np.cos(b)*(rx+r0+.026+w*.003),cy+np.sin(b)*(ry+r0+.026+w*.003),np.full(34,z-.022-w*.008)],1) for w in (0,1,1.6)],ip,'Head',60,.002,uv=(26,1))
    s.mh=dict(rx=rx,ry=ry,cy=cy,zb=zb,h=h);return s.mh
def boynuz(s,mt,pts,r=.016,ek=1,kemik='Head',but=170,halka=.07):
    """pts: sağ yarı için denetim noktaları (x dışa); iki yana kopyalanır."""
    p=np.array(pts,float);t=np.linspace(0,len(p)-1,34);L=np.stack([np.interp(t,range(len(p)),p[:,j]) for j in range(3)],1);L=gf(L,3.2,axis=0,mode='nearest');q=np.linspace(0,1,34);R=r*(1-q**1.5)**.8*(1+halka*np.sin(q*42)*(1-q))+.0008
    for g in((1,-1) if ek else (1,)): s.reg(s.boru('boynuz',L*[g,1,1],R,mt,14),kemik,but)
def on_nokta(s,x,y0,dy=.0):
    """Yüzde (rest y0, x metre) ön yüzey noktası."""
    z=s.V[:s.nb][np.abs(s.V0[:s.nb,1]-y0)<.09][:,2].mean();h=s.bvh.ray_cast(Vector((x,-.6,z)),Vector((0,1,0)),1.5);return np.array([x,h[0][1]+dy,z])
def dis(s,mt,l=.030,r=.0055,x=.019,y0=6.80):
    for g in(-1,1): b=on_nokta(s,g*x,y0,-.001);s.reg(s.boru('dis',np.array([b+up*l*t+np.array([g*.006*t,-.012*np.sin(t*2.2),0])  for t in np.linspace(-.15,1,9)]),r*(1-np.linspace(0,1,9)**1.6)+.0006,mt,8),'Head',44)
def yuz_maskesi(s,mt,mk=None,yarim=False,off=.008):
    """Sert savaş maskesi; göz boşlukları açık, burun ve yanak kabarık."""
    ust=7.02 if yarim else 7.70
    def fn(c):
        a=abs(c[0]);return 6.02<c[1]<ust-.12*yarim*a and c[2]>-.05 and a<1.05 and not(not yarim and (((a-.34)/.21)**2+((c[1]-7.21)/.095)**2<1)) and not(a<.27 and abs(c[1]-6.72)<.045)
    o=s.bez('yuzmaske',mt,fn,off,but=620,yum=4,kal=.0045,dal=.0)
    if mk:
        for g in(-1,1): # kaş kabartısı ve yanak çizgisi
            if not yarim: s.reg(s.boru('maskekas',np.array([on_nokta(s,g*x,y,-.012) for x,y in((.010,7.40),(.022,7.45),(.036,7.55),(.050,7.62))]),np.array([.0055,.0065,.0055,.002]),mk,8),'Head',40)
            s.reg(s.boru('maskeyanak',np.array([on_nokta(s,g*x,y,-.011) for x,y in((.020,6.98),(.034,6.86),(.038,6.68),(.030,6.50))]),np.array([.002,.004,.004,.0015]),mk,8),'Head',36)
    return o
def kukuleta(s,mt,off=.017,yuz=.80,alt=6.45):
    s.bez('kukuleta',mt,lambda c:c[1]>5.95 and not(c[2]>.55 and abs(c[0])<yuz and alt<c[1]<7.72),off,but=760,yum=26,kal=.004,dal=.004,sub=1)
def cuval(s,mt,ip):
    """Göz delikli kaba çuval başlık."""
    s.bez('cuval',mt,lambda c:c[1]>5.80 and not(c[2]>.8 and ((abs(c[0])-.32)/.17)**2+((c[1]-7.20)/.085)**2<1),.021,but=860,yum=34,kal=.0035,dal=.0060);c=s.J['Neck'];s.serit('cuvalip',[c+up*(.030+z) for z in np.linspace(-.007,.007,4)],[np.array([0,-.3,1.])]*4,.016,ip,'Neck',120,.006,1.5,lambda v,h:.002*np.sin(h*160),1,.13,[s.bvh],(30,1))
def pelerin(s,mt,l=.86,gen=.20,yirt=.05,off=.022,seed=3,but=620):
    """Omuzdan sarkan pelerin; etek ucu yırtık, dikey kıvrımlı."""
    n,m=30,34;z0=s.J['LeftArm'][2]+.035;r=np.random.default_rng(seed);ph=r.uniform(0,6,4);u=np.linspace(-1,1,m);P=np.zeros((n,m,3));uc_=yirt*gf(r.uniform(-1,1,m),.7);sm=np.full(m,-9.)
    for i,t in enumerate(np.linspace(0,1,n)):
        x=u*(.150+(gen-.150)*t**.6);z=z0-(l+uc_)*t-.030*u**2*(1-t);yb=np.zeros(m)
        for j in range(m):
            b=-9
            for T in s.agac():
                h=T.ray_cast(Vector((x[j]*.92,.9,z[j])),Vector((0,-1,0)),1.4)
                if h[0] is not None:b=max(b,h[0][1])
            yb[j]=b if b>-5 else np.nan
        k=np.isfinite(yb);yb=np.interp(np.arange(m),np.arange(m)[k],yb[k]) if k.any() else sm;sm=np.maximum(sm-.004,yb);P[i]=np.stack([x,sm+off+.050*t+(.004+.016*t)*np.sin(u*13+ph[0]+t*1.4)+.006*t*np.sin(u*27+ph[1]),z],1)
    P[...,1]=gf(gf(P[...,1],2,axis=0,mode='nearest'),1.2,axis=1,mode='nearest');V,F,U=izgara(P);o=ekle('pelerin',V,F,np.array(U)*[5,8],mt);o.modifiers.new('k','SOLIDIFY').thickness=.004;o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'pelerin',but)
def kurk(s,mt,rng,n=260,l=.055):
    """Omuz ve yaka kürkü: kısa kartlar."""
    nk=s.J['Neck'];L=[];k=[i for i,c in enumerate(s.fc) if 5.0<c[1]<5.95 and abs(c[0])<1.75 and not(c[2]>.75 and abs(c[0])<.35)]
    T=s.L.get('ust',s.bvh)
    for i in rng.choice(k,n): c=s.V[s.F[i]].mean(0);nn=s.N[s.F[i]].mean(0);p=c+nn*.014+rng.normal(0,.006,3);d=un(np.array([p[0]*3,(p[1]-nk[1])*2,-.55])+rng.normal(0,.25,3)+nn*.5);t=np.linspace(0,1,4)[:,None];y=p+d*l*(.7+.6*rng.random())*t-up*.012*t**2;x=un(np.cross(np.gradient(y,axis=0),nn));L.append((y,x,.020*(1-.4*t[:,0])))
    s.reg(kartlar('kurk',L,mt),'Spine2',0,'kart')
def yele(s,mt,rng,n=200,l=.26,kabar=.05,cizgi=0.):
    """Uzun dağınık saç."""
    kf=[i for i,c in enumerate(s.fc) if c[1]>6.2 and abs(c[0])<1.4 and c[1]>sac_cizgi(c[0],c[2])+cizgi];tb=s.bas_tepe();L=[]
    for i in rng.choice(kf,n):
        p=s.V[s.F[i]].mean(0)+rng.normal(0,.003,3);nn=s.N[s.F[i]].mean(0);d=un(nn*max(.25,1.0+kabar*8)+np.array([p[0]*4,.55,.10])+rng.normal(0,.18,3));y=[p+nn*.002];q=l*(.6+.6*rng.random());m=8
        for k in range(1,m):
            e=y[-1]+d*q/(m-1);a,b=s.yuzey(e,.012);
            if (e-a)@b<.010:e=a
            y.append(e);d=un(d+np.array([0,.03,-.42-(.3 if kabar<0 else 0)]))
        y=np.array(y);x=un(np.cross(np.gradient(y,axis=0),nn+[.01,.02,0]));L.append((y,x,.015*(1-.45*np.linspace(0,1,m))))
    s.reg(kartlar('sac',L,mt),'boyun',0,'kart')
def goz_boya(s,ak,ir=None,bebek=None):
    """Göz rengi: hortlak ve oni için."""
    mt=bpy.data.materials['goz'];T,B=node(mt);S=256;yy,xx=np.mgrid[0:S,0:S]/(S-1)*2-1;r=np.hypot(xx,yy);A=np.ones((S,S,3),'f4')*hx(ak);
    if ir: A=mix(A,hx(ir),ss(.24,.20,r))
    if bebek: A=mix(A,hx(bebek),ss(.075,.055,r))
    t=T.nodes.new('ShaderNodeTexImage');t.image=resim('goz2',A);T.links.new(t.outputs[0],B.inputs['Base Color'])
def yama(s,mt,n,rng,ust=5.2):
    """Kopuk zırh parçaları için rastgele levhalar yok; bilinçli boş."""
def zincir(s,mt,uz,x,t,off=.014,tur=26):
    """Bileğe dolanan zincir."""
    c,ax=getattr(s,uz)(x);R,D=s.kesit(c+ax*t,ax,None,72,{'kol':.085,'baldir':.115}[uz]);R=gf(R,2,mode='wrap')+off;K_={'kol':'ForeArm','baldir':'Leg'}[uz]
    for i in range(tur):
        a=i/tur*72;j=int(a)%72;d=D[j];p=c+ax*t+d*R[j];tg=un(np.cross(ax,d));w=np.linspace(0,2*np.pi,11);k=d if i%2 else un(ax);s.reg(s.boru('zincir',p+np.cos(w)[:,None]*tg*.0125+np.sin(w)[:,None]*k*.0075,.0028,mt,6),{'l':'Left','r':'Right'}[x]+K_,22)
# ---- silahlar
def _don(o,ci):
    P=np.array([v.co for v in o.data.vertices]);o.data.vertices.foreach_set('co',(P*ci).astype('f4').ravel());return o
def katana(s,m,x='r',b=.86,g=1.,kn=None):
    n=36;y=np.linspace(.075,b,n);k=(y-.075)/(b-.075);w=(.0170-.0045*k)*g;w=np.where(k>.93,w*np.clip(1-((k-.93)/.07)**1.4,0,1),w)+.0004;cx=-.055*k**2*b;yerlestir(s,agiz('katana',y,w,(.0042-.0012*k)*g,cx,m['celik'],True,.2,17),x,None,420);yerlestir(s,torna('tsuba',[(0,.050),(.036*g,.052),(.041*g,.057),(.036*g,.062),(0,.064)],kn or m['tunc'],24,1.,1.),x,None,110);kabza(s,x,-.21 if b>.8 else -.12,.048,.0145*g,m);yerlestir(s,torna('kabzabas',[(0,-.232),(.015,-.230),(.018,-.218),(.016,-.206),(0,-.205)],kn or m['tunc'],14),x,None,50) if b>.8 else None
def balta(s,m,x='r',b=.62,iki=False,g=1.,mb=None):
    """Hilal ağızlı balta; iki: çift ağız."""
    yerlestir(s,torna('baltasap',[(0,-.24*b/.62)]+[((.0165+.001*np.sin(i*1.7))*min(1.25,g),-.24*b/.62+(b+.24*b/.62)*i/30) for i in range(31)]+[(0,b+.004)],m['agac'],14),x,None,170);yerlestir(s,torna('baltabas',[(0,b-.10*g),(.026*g,b-.098*g),(.028*g,b-.05*g),(.028*g,b+.0),(.020*g,b+.016),(0,b+.018)],m['demir'],16,1.15,.8),x,None,110)
    a=np.linspace(-1,1,33);n=9;L=[]
    for q in np.linspace(0,1,n): # kökten ağıza
        h=(.040+.075*q**1.6)*g;L.append(np.stack([np.full(33,0.)+(.020+.120*q-.034*q*a**2*1.0)*g,b-.045*g+a*h+.012*g*q*np.sign(a)*a**2,0*a],1))
    for sg in((1,-1) if iki else (1,)):
        P=np.array(L);t=.0085*g*(1-np.linspace(0,1,n)**1.7)+.0004;A=P+np.array([0,0,1.])*t[:,None,None];B=P-np.array([0,0,1.])*t[:,None,None];G_=np.concatenate([A,B[::-1]],0);V,F,U=izgara(np.concatenate([G_,G_[:1]],0));o=ekle('baltaagiz',V*[sg,1,1],F,np.array(U)*[2,6],mb or m['demir2'],True);q=o.modifiers.new('e','EDGE_SPLIT');q.split_angle=.5;yerlestir(s,o,x,None,330)
    if not iki: o=s.boru('gaga',np.array([[-.015,b-.045*g,0],[-.050*g,b-.040*g,0],[-.085*g,b-.055*g,0]]),np.array([.013,.009,.001])*g,m['demir'],8);yerlestir(s,o,x,None,60)
    for q in(-.10,.02): yerlestir(s,torna('sar',[(0,q-.045)]+[((.0185+.0016*(i%2))*min(1.25,g),q-.045+.09*i/12) for i in range(13)]+[(0,q+.045)],m['sap'],14),x,None,60)
def kargi(s,m,x='r',puskul=None):
    """Yapraklı uzun mızrak; yan kancalı."""
    n=30;y=np.linspace(1.10,1.50,n);k=(y-1.10)/.40;w=.010+.026*np.sin(np.pi*np.clip(k*1.02,0,1))**.7*(1-k*.55);w=np.where(k>.86,w*np.clip(1-((k-.86)/.14)**1.5,0,1),w)+.0004;yerlestir(s,agiz('kargi',y,w,.0085*(1-.6*k),0*k,m['celik'],False,.0,17),x,None,360)
    yerlestir(s,torna('sapu',[(0,-.62)]+[(.0155+.0009*np.sin(i*1.3),-.62+1.72*i/40) for i in range(41)]+[(0,1.10)],m['agac'],14),x,None,240);yerlestir(s,torna('kovan',[(0,1.0),(.021,1.005),(.023,1.05),(.020,1.09),(.012,1.13),(0,1.13)],m['tunc'],18),x,None,110)
    for g in(-1,1): yerlestir(s,s.boru('kanca',np.array([[g*.012,1.07,0],[g*.050,1.085,0],[g*.078,1.12,0],[g*.082,1.17,0]]),np.array([.008,.0075,.005,.0008]),m['celik'],8,.6),x,None,60)
    for q in(-.12,.28,.42): yerlestir(s,torna('sar',[(0,q-.05)]+[(.0175+.0015*(i%2),q-.05+.10*i/12) for i in range(13)]+[(0,q+.05)],m['sap'],14),x,None,60)
    for i in range(7): t=np.linspace(0,1,8);a=i/7*6.28;yerlestir(s,s.boru('puskul',np.stack([np.cos(a)*(.016+.020*np.sin(t*2)),1.01-.15*t,np.sin(a)*(.016+.020*np.sin(t*2))],1),.0065*(1-.5*t),puskul or m['kizil'],5),x,None,26)
    yerlestir(s,torna('topuz',[(0,-.69),(.004,-.688),(.016,-.65),(.018,-.625),(0,-.61)],m['demir'],12),x,None,50)
def orak(s,m,x):
    """Kısa saplı eğri orak."""
    yerlestir(s,torna('oraksap',[(0,-.12)]+[(.0145+.001*np.sin(i*1.9),-.12+.44*i/24) for i in range(25)]+[(0,.322)],m['agac'],14),x,None,130);n=26;t=np.linspace(0,1,n);an=t*2.05;cx=.150*np.sin(an);cy=.300+.105*(1-np.cos(an))*.55-.06*t**2;w=(.021*(1-t**1.6)**.8+.0006);T=un(np.gradient(np.stack([cx,cy],1),axis=0));N_=np.stack([-T[:,1],T[:,0]],1);q=np.linspace(-1,1,11);pr=np.where(q<0,(1+q)/1.0,1.)*np.where(q>.75,(1-q)/.25,1.);X=np.stack([cx,cy],1)[:,None]+N_[:,None]*(w[:,None]*q[None])[...,None];Z=(.0055*(1-.6*t))[:,None]*pr[None];P=np.concatenate([np.dstack([X,Z]),np.dstack([X,-Z])[:,::-1][:,1:-1]],1);V,F,U=izgara(P,True);o=ekle('orak',V,F,np.array(U)*[2,5],m['celik'],True);q_=o.modifiers.new('e','EDGE_SPLIT');q_.split_angle=.5;yerlestir(s,o,x,None,260);kabza(s,x,-.08,.05,.0160,m)
