"""Kor Diyar · Dehşet ve Büyülü Zırh'ın kafatası. Özgün, kodla yontulmuş yüzey (işaretli uzaklık alanı).
Çıktı: oyun/assets/fx/ruh_kafa.json (örgü) + ruh_kafa_n.webp (nesne uzayı normal) + ruh_kafa_m.webp (R gölge, G çatlak, B kemik tonu).
Dış model, resim ya da tarama kullanılmaz. Çalıştır: python3 tools/ruh/kafa.py [önizleme.png]"""
import sys,json,base64,pathlib
import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
from skimage.measure import marching_cubes
R=np.random.default_rng(58)
NL=R.random((64,64,64)).astype(np.float32)
def gur(p,f,s=0.):
    q=(p*f+s+31.7);i=np.floor(q);u=q-i;u=u*u*(3-2*u);q=(i+u)
    return map_coordinates(NL,[q[...,0].ravel(),q[...,1].ravel(),q[...,2].ravel()],order=1,mode='grid-wrap').reshape(p.shape[:-1])
def fbm(p,f,n=4,s=0.):
    t=0;a=.5
    for i in range(n):t=t+a*gur(p,f*2**i,s+i*7.3);a*=.5
    return t/(1-.5**n)
smin=lambda a,b,k:np.minimum(a,b)-np.maximum(k-np.abs(a-b),0)**2/(4*k)
smax=lambda a,b,k:-smin(-a,-b,k)
def elip(p,c,r,rot=None):
    q=p-np.array(c,np.float32)
    if rot is not None:q=q@rot
    r=np.array(r,np.float32);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-5)
def kap(p,a,b,r0,r1=None):
    a=np.array(a,np.float32);b=np.array(b,np.float32);r1=r0 if r1 is None else r1
    v=b-a;h=np.clip(((p-a)@v)/(v@v),0,1);return np.linalg.norm(p-a-h[...,None]*v,axis=-1)-(r0+(r1-r0)*h)
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]],np.float32)
def Ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]],np.float32)
def Rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]],np.float32)
def dis(p,ust,liste,merkez,rx,rz):
    liste=[(a,w*1.10,h*1.34,e,o) for a,w,h,e,o in liste]
    """Diş kemeri: her diş ayrı açı, boy ve eğimde; kimi kırık."""
    d=np.full(p.shape[:-1],9.,np.float32);y0=merkez[1]
    for th,w,h,eg,on in liste:
        a=np.radians(th);c=np.array([rx*np.sin(a),y0,merkez[2]+rz*np.cos(a)]);yon=-1 if ust else 1
        M=Ry(np.arctan2(np.sin(a)/rx,np.cos(a)/rz)+on)@Rz(eg)
        q=(p-c)@M;q=q*np.array([1,yon,1],np.float32)
        t=np.clip(q[...,1]/h,0,1);gen=w*(1.04-.50*t**2.2);kal=.026*(1-.62*t)
        e=np.sqrt((q[...,0]/gen)**2+(q[...,2]/kal)**2+(np.maximum(q[...,1]-h*.55,0)/(h*.45))**2+(np.minimum(q[...,1],0)/.05)**2)
        d=np.minimum(d,(e-1)*np.minimum(gen,kal)*.8)
    return d
UST=[(-74,.021,.050,.10,0),(-58,.022,.056,.06,.1),(-43,.021,.064,.05,0),(-29,.021,.102,.05,-.05),(-16.5,.020,.060,.03,.08),(-5.6,.025,.074,.02,-.05),(6.5,.025,.044,-.05,.06),(18,.019,.066,-.06,0),(30,.021,.096,-.03,.08),(44,.020,.040,-.05,0),(59,.022,.060,-.10,-.1),(75,.021,.050,-.08,0)]
ALT=[(-72,.021,.048,-.08,0),(-56,.021,.054,-.03,0),(-40,.020,.058,-.06,.1),(-27,.019,.084,-.05,0),(-14,.017,.058,.04,.1),(-4,.017,.040,-.05,-.08),(7,.017,.064,.05,0),(17,.017,.054,-.03,.06),(29,.019,.080,.07,0),(43,.020,.034,.03,0),(58,.021,.054,.05,0),(73,.021,.046,.09,0)]
def catlak(p):
    """Kemikteki çatlak ağı: iri, bükülmüş hücre sınırları; yalnız bazı bölgelerde açılır."""
    w=p+.10*(np.stack([fbm(p,5,3,1),fbm(p,5,3,9),fbm(p,5,3,17)],-1)-.5)
    H=np.random.default_rng(7).uniform([-.45,-.55,-.55],[.45,.55,.5],(46,3)).astype(np.float32);D=np.full(p.shape[:-1]+(2,),9.,np.float32)
    for h in H:
        d=np.linalg.norm(w-h,axis=-1);a=D[...,0];b=D[...,1];D[...,1]=np.where(d<a,a,np.minimum(b,d));D[...,0]=np.minimum(a,d)
    e=D[...,1]-D[...,0];b=np.clip((fbm(p,3.1,2,40)-.44)/.12,0,1)
    return np.clip(1-e/.020,0,1)*b
def ust(p):
    X=p.copy();X[...,0]=np.abs(p[...,0]) # simetrik ana biçim; kusurlar sonra bozulur
    d=elip(X,(0,.150,-.085),(.330,.292,.405));d=smin(d,elip(X,(0,.155,.135),(.272,.236,.215)),.09)
    d=smax(d,-elip(X,(.445,.03,.14),(.135,.20,.20)),.06)                       # şakak çukuru
    d=smin(d,elip(X,(0,-.13,.17),(.165,.175,.185)),.06)                        # üst çene kütlesi
    d=smin(d,kap(X,(.040,.012,.366),(.150,.086,.352),.046,.052),.035);d=smin(d,kap(X,(.150,.086,.352),(.274,.122,.205),.052,.030),.035) # öfkeli kaş kemeri
    d=smin(d,kap(X,(.272,.10,.205),(.268,-.075,.205),.026,.036),.03)            # göz dış kenarı
    d=smin(d,kap(X,(.105,-.125,.312),(.262,-.080,.212),.036,.046),.04)          # elmacık
    d=smin(d,kap(X,(.262,-.080,.212),(.325,-.050,-.06),.030,.020),.03)
    d=smin(d,kap(X,(0,.052,.350),(0,-.030,.402),.030,.022),.030)                # burun kemiği
    d=smin(d,kap(X,(.052,.0,.345),(.066,-.150,.335),.024,.030),.03)
    d=smax(d,-elip(X,(.144,-.016,.335),(.104,.080,.19),Rz(.42)),.022)          # göz çukuru
    d=smax(d,-elip(X,(.120,-.012,.20),(.060,.050,.13)),.03)
    n=smin(elip(X,(.029,-.118,.395),(.036,.064,.135),Rz(-.22)),elip(X,(.0,-.075,.40),(.022,.040,.12)),.02);d=smax(d,-n,.012) # burun boşluğu
    d=smax(d,-elip(X,(.205,-.235,.205),(.080,.115,.150)),.035)                  # yanak altı oyuğu
    d=smax(d,-elip(X,(0,-.40,.05),(.115,.21,.22)),.03)                          # damak
    d=smax(d,-elip(X,(0,-.35,-.20),(.33,.22,.25)),.05)
    a=np.arctan2(p[...,0]/.128,(p[...,2]-.175)/.165);kem=np.sqrt((p[...,0]/.128)**2+((p[...,2]-.175)/.165)**2)
    dis_y=-.248+.010*np.cos(a*11);d=smin(d,np.maximum(np.abs(kem-1)*.14-.026,np.maximum(np.abs(p[...,1]+.215)-.045,.10-p[...,2])),.025)
    d=d+.0035*np.cos(a*13)*np.exp(-((p[...,1]+.215)/.05)**2)*np.exp(-((kem-1)/.4)**2)
    t=dis(p,1,UST,(0,-.247,.175),.128,.165);d=smin(d,t,.006)
    kir=elip(p,(-.205,.350,.150),(.100,.115,.125),Rz(.5))+.085*(fbm(p,11,3,3)-.5);d=smax(d,-kir,.006)   # kırık kafa kemiği
    k2=elip(p,(.285,-.085,.23),(.030,.055,.06))+.06*(fbm(p,16,2,8)-.5);d=smax(d,-k2,.006)
    return d
def alt(p):
    X=p.copy();X[...,0]=np.abs(p[...,0])
    d=kap(X,(0,-.462,.318),(.085,-.448,.285),.046,.044);d=smin(d,kap(X,(.085,-.448,.285),(.205,-.388,.065),.044,.036),.03)
    d=smin(d,kap(X,(.205,-.388,.065),(.262,-.300,-.02),.036,.040),.04);d=smin(d,kap(X,(.262,-.300,-.02),(.282,-.095,-.045),.038,.022),.03)
    d=smin(d,kap(X,(.262,-.290,.01),(.262,-.150,.055),.030,.014),.03)
    d=smin(d,elip(X,(.032,-.487,.338),(.045,.026,.030)),.03)
    a=np.arctan2(p[...,0]/.120,(p[...,2]-.165)/.155);kem=np.sqrt((p[...,0]/.120)**2+((p[...,2]-.165)/.155)**2)
    d=smin(d,np.maximum(np.abs(kem-1)*.13-.022,np.maximum(np.abs(p[...,1]+.405)-.040,.06-p[...,2])),.03)
    d=smin(d,dis(p,0,ALT,(0,-.378,.165),.120,.155),.006)
    k=elip(p,(.165,-.47,.19),(.05,.035,.06))+.05*(fbm(p,15,2,21)-.5);return smax(d,-k,.005)
# ---- Dehşet'in yüzü (260): çenesi sıkılı, dişleri kenetli, çekik gözlü; tek parça ----
def agiz(p):
    a=np.arctan2(p[...,0]/.175,(p[...,2]-.05)/.30);ym=-.292+.062*np.clip(np.abs(a),0,1.3)**1.7;hh=.070*np.clip(1-(np.abs(a)/1.22)**4,0,1)+.0;return a,ym,hh
def dis2(p):
    d=np.full(p.shape[:-1],9.,np.float32);r=np.random.default_rng(11)
    for ust_ in (1,0):
        n=12 if ust_ else 11
        for i in range(n):
            a=(i-(n-1)/2)*.178+r.uniform(-.014,.014);ab=abs(a);y=-.292+.062*ab**1.7;h=.070*(1-(ab/1.22)**4);kop=1.28 if .30<ab<.52 else 1.;boy=(h*1.12*kop+.012)*r.uniform(.86,1.08)
            c=np.array([.176*np.sin(a),y+(h+.018 if ust_ else -h-.018),.05+.302*np.cos(a)]);M=Ry(np.arctan2(np.sin(a)/.176,np.cos(a)/.302))@Rz(r.uniform(-.07,.07));q=(p-c)@M;q=q*np.array([1,-1 if ust_ else 1,1],np.float32)
            t=np.clip(q[...,1]/(boy+.018),0,1);gen=.0245*(1.04-.62*t**1.8);kal=.030*(1-.45*t);e=np.sqrt((q[...,0]/gen)**2+(q[...,2]/kal)**2+(np.maximum(q[...,1]-boy*.6,0)/(boy*.45))**2+(np.minimum(q[...,1],0)/.05)**2);d=np.minimum(d,(e-1)*np.minimum(gen,kal)*.8)
    return d
def yuz(p):
    X=p.copy();X[...,0]=np.abs(p[...,0])
    d=elip(X,(0,.165,-.07),(.318,.305,.37));d=smin(d,elip(X,(0,.165,.125),(.265,.235,.205)),.09);d=smax(d,-elip(X,(.440,.06,.15),(.135,.20,.20)),.07)
    d=smin(d,elip(X,(0,-.225,.165),(.195,.200,.190)),.07);d=smin(d,elip(X,(0,-.425,.215),(.125,.080,.125)),.06)
    d=smin(d,kap(X,(.095,-.415,.215),(.245,-.250,.03),.060,.058),.06);d=smin(d,kap(X,(.245,-.250,.03),(.275,-.03,.07),.056,.046),.05)
    d=smin(d,kap(X,(.030,.018,.372),(.155,.098,.352),.046,.056),.035);d=smin(d,kap(X,(.155,.098,.352),(.280,.178,.205),.056,.030),.04)
    d=smin(d,kap(X,(.100,-.120,.315),(.262,-.045,.225),.044,.056),.045);d=smin(d,kap(X,(.262,-.045,.225),(.315,-.02,-.02),.040,.030),.04)
    d=smin(d,kap(X,(0,.045,.362),(0,-.035,.405),.034,.024),.035);d=smin(d,kap(X,(.060,-.02,.355),(.078,-.165,.335),.026,.030),.035)
    d=smax(d,-elip(X,(.150,.012,.345),(.104,.050,.19),Rz(.44)),.018);d=smax(d,-elip(X,(.135,.0,.22),(.070,.042,.13),Rz(.44)),.02)
    n=smin(elip(X,(.028,-.115,.400),(.030,.058,.135),Rz(-.26)),elip(X,(0,-.070,.41),(.020,.040,.12)),.018);d=smax(d,-n,.012)
    d=smax(d,-elip(X,(.232,-.170,.235),(.045,.085,.085)),.055)
    a,ym,hh=agiz(p);rho=np.sqrt((p[...,0]/.176)**2+((p[...,2]-.05)/.302)**2);oy=np.maximum(np.maximum(np.abs(p[...,1]-ym)-hh,(np.abs(a)-1.18)*.2),(.80-rho)*.2);d=smax(d,-oy,.014)
    d=smin(d,dis2(p),.004);d=smax(d,-(elip(p,(-.20,.36,.13),(.075,.085,.10))+.08*(fbm(p,11,3,3)-.5)),.02);return d
def yuzey(f,p):
    d=f(p);yak=np.abs(d)<.05;q=p[yak];e=.0085*(fbm(q,9,4,5)-.5)+.005*(np.abs(fbm(q,26,2,12)-.5)*2-.3)*.6+.0085*catlak(q)
    d=d.copy();d[yak]+=e;return d
def izgara(f,lo,hi,h):
    ax=[np.arange(l,u,h,dtype=np.float32) for l,u in zip(lo,hi)];D=np.empty([len(a) for a in ax],np.float32)
    Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i in range(0,len(ax[0]),12):
        x=ax[0][i:i+12];p=np.empty((len(x),)+Y.shape+(3,),np.float32);p[...,0]=x[:,None,None];p[...,1]=Y;p[...,2]=Z;D[i:i+12]=yuzey(f,p)
    return D
KUTU=dict(yuz=((-.42,-.56,-.50),(.42,.54,.46)),ust=((-.42,-.40,-.56),(.42,.54,.46)),alt=((-.36,-.56,-.12),(.36,-.04,.42)))
def orgu(f,ad,h):
    lo,hi=KUTU[ad];D=izgara(f,lo,hi,h);v,t,n,_=marching_cubes(D,0,spacing=(h,)*3);return (v+np.array(lo)).astype(np.float32),t.astype(np.int32),D
def onizle(parca,yol,N=520):
    im=[]
    for yaw in (0,.7,1.57):
        Z=np.full((N,N),-9.);C=np.zeros((N,N));M=Ry(yaw)
        for v,n in parca:
            q=v@M.T;m=n@M.T;x=((q[:,0]/1.2+.5)*N).astype(int);y=((.5-q[:,1]/1.2)*N).astype(int);s=np.argsort(q[:,2]);x,y,z,m=x[s],y[s],q[s,2],m[s]
            sh=np.clip(m@np.array([.35,.6,.72]),0,1)*.9+.08
            for dx in(0,1):
                for dy in(0,1):
                    X,Y=np.clip(x+dx,0,N-1),np.clip(y+dy,0,N-1);k=z>Z[Y,X];Z[Y[k],X[k]]=z[k];C[Y[k],X[k]]=sh[k]
        im.append(C)
    from PIL import Image;Image.fromarray((np.hstack(im)**.7*255).astype(np.uint8)).save(yol)
def pisir(N=512,parca=((ust,'ust',4300),(alt,'alt',1700)),cad='ruh_kafa'):
    import fast_simplification,xatlas
    from PIL import Image
    from scipy.ndimage import distance_transform_edt
    H=.0055;V=[];T=[];J=[];D={};n0=0
    for f,ad,hedef in parca:
        v,t,D[ad]=orgu(f,ad,H);v2,t2=fast_simplification.simplify(v,t.astype(np.uint32),1-hedef/len(t),agg=4);V.append(v2);T.append(t2+n0);J.append(np.full(len(v2),ad=='alt'));n0+=len(v2)
    V=np.concatenate(V).astype(np.float32);T=np.concatenate(T).astype(np.uint32);J=np.concatenate(J)
    at=xatlas.Atlas();at.add_mesh(V,T);po=xatlas.PackOptions();po.resolution=N;po.padding=3;po.bilinear=True;at.generate(pack_options=po);m,T,uv=at[0];V=V[m];J=J[m]
    P=np.zeros((N,N,3),np.float32);JJ=np.zeros((N,N),bool);dolu=np.zeros((N,N),bool);NN=np.zeros((N,N,3),np.float32)
    for a,b,c in T:
        q=uv[[a,b,c]]*N-.5;lo=np.maximum(np.floor(q.min(0)).astype(int),0);hi=np.minimum(np.ceil(q.max(0)).astype(int),N-1);X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1))
        d=(q[1]-q[0])[0]*(q[2]-q[0])[1]-(q[1]-q[0])[1]*(q[2]-q[0])[0]
        if abs(d)<1e-9:continue
        u=((X-q[0,0])*(q[2]-q[0])[1]-(Y-q[0,1])*(q[2]-q[0])[0])/d;w=((q[1]-q[0])[0]*(Y-q[0,1])-(q[1]-q[0])[1]*(X-q[0,0]))/d;k=(u>-.02)&(w>-.02)&(u+w<1.02)
        P[Y[k],X[k]]=V[a]+u[k][:,None]*(V[b]-V[a])+w[k][:,None]*(V[c]-V[a]);JJ[Y[k],X[k]]=J[a];dolu[Y[k],X[k]]=True;fn=np.cross(V[b]-V[a],V[c]-V[a]);NN[Y[k],X[k]]=fn/(np.linalg.norm(fn)+1e-12)
    nor=np.zeros((N,N,3),np.float32);ao=np.zeros((N,N),np.float32);cat=np.zeros((N,N),np.float32);ton=np.zeros((N,N),np.float32);uza=np.zeros((N,N),np.float32)
    def orn(ad,p):
        lo=np.array(KUTU[ad][0]);return map_coordinates(D[ad],((p-lo)/H).T,order=1,mode='nearest')
    for ad,sec in((('ust',dolu&~JJ),('alt',dolu&JJ)) if len(parca)>1 else ((parca[0][1],dolu),)):
        p=P[sec].astype(np.float64);g=NN[sec]
        def gr(p):
            e=.004;n=np.stack([orn(ad,p+d)-orn(ad,p-d) for d in np.eye(3)*e],-1);return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
        for _ in range(3):n=gr(p);p=p-n*np.clip(orn(ad,p),-.012,.012)[:,None]
        n=gr(p);n=np.where((n*g).sum(1,keepdims=True)>.05,n,g);nor[sec]=n
        # gölge: yarımkürede yönlü yürüyüş; iki parça birbirini de gölgeler
        r=np.random.default_rng(3);yon=r.normal(size=(40,3));yon/=np.linalg.norm(yon,axis=1,keepdims=True);acik=np.zeros(len(p));top=1e-6
        for y in yon:
            c=n@y;y2=np.where(c[:,None]>0,y,-y);c=np.abs(c);g_=np.ones(len(p));
            for s in(.02,.05,.10,.17,.27,.40):
                q=p+n*.008+y2*s;d=np.min([orn(k,q) for k in D],axis=0);disi=np.any(np.abs(q)>.6,axis=1);g_=np.minimum(g_,np.where(disi,1,np.clip(.5+d/(s*.35),0,1)))
            acik+=c*g_;top=top+c
        ao[sec]=acik/top;cat[sec]=catlak(p);ton[sec]=np.clip(.5+1.1*(fbm(p,7,4,33)-.5)+.35*(fbm(p,30,2,3)-.5),0,1)
        # diş: daha parlak ve soğuk
        di=dis2(p) if ad=='yuz' else dis(p,1,UST,(0,-.247,.175),.128,.165) if ad=='ust' else dis(p,0,ALT,(0,-.378,.165),.120,.155);ton[sec]=np.where(di<.004,np.clip(ton[sec]*.4+.68,0,1),ton[sec]*.8)
    idx=distance_transform_edt(~dolu,return_distances=False,return_indices=True);tas=lambda a:a[idx[0],idx[1]]
    cik=pathlib.Path(__file__).resolve().parents[3]/'oyun/assets/fx';cik.mkdir(exist_ok=True)
    Image.fromarray(np.clip(tas(nor)*127.5+127.5,0,255).round().astype(np.uint8)[::-1]).save(cik/(cad+'_n.webp'),quality=93,method=6)
    Image.fromarray((np.clip(np.stack([tas(ao),tas(cat),tas(ton)],-1),0,1)*255).round().astype(np.uint8)[::-1]).save(cik/(cad+'_m.webp'),quality=90,method=6)
    b=lambda a:base64.b64encode(a.tobytes()).decode();O=.6
    json.dump(dict(o=O,p=b((np.clip(V/O,-1,1)*32767).round().astype(np.int16)),u=b((uv*65535).round().clip(0,65535).astype(np.uint16)),c=b(J.astype(np.uint8)),i=b(T.astype(np.uint16))),open(cik/(cad+'.json'),'w'),separators=(',',':'))
    print('nokta',len(V),'üçgen',len(T),[(f.name,f.stat().st_size) for f in cik.glob(cad+'*')],'ao',ao[dolu].min(),ao[dolu].mean())
if __name__=='__main__':
    if len(sys.argv)>1:
        P=[]
        for f,ad in ((yuz,'yuz'),):
            v,t,D=orgu(f,ad,.0055);g=np.gradient(D,.0055);c=((v-np.array(KUTU[ad][0]))/.0055).T;n=np.stack([map_coordinates(a,c,order=1) for a in g],-1);P.append((v,n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)))
        onizle(P,sys.argv[1])
    else:pisir(parca=((yuz,'yuz',5600),),cad='ruh_yuz') # koruyucu ruh için: pisir()
