"""Ninja ekipman aileleri (222): her kademenin hançeri, yayı ve zırhı aynı tanımdan boyanır.
Alanlar: ad, sv, ana (gövde metali), ikinci (koyu metal/kumaş), sus (süs metali), deri, kumas, astar, tas (taş), ener (ışık), desen."""
import numpy as np,cv2,json,struct
import boya as B
from boya import C,mixc,flat,noise,ss
SET=[
 dict(ad='Gölge Çırağı',sv=1,ana='8f979e',ikinci='3a3e43',sus='9aa1a7',deri='3a281c',kumas='2b2a2c',astar='4a3a2c',tas=None,ener=None,desen='yok'),
 dict(ad='Kurt Dişi',sv=8,ana='a3a8ab',ikinci='4a4a4c',sus='a9adb0',deri='4b3422',kumas='3b3b3e',astar='5d4a38',tas='d8d2c0',ener=None,desen='cizik'),
 dict(ad='Akrep',sv=15,ana='353b3d',ikinci='26352e',sus='bd8844',deri='1d1f1c',kumas='1c3226',astar='2f5a40',tas='2fae5c',ener='2fae5c',desen='pul'),
 dict(ad='Ay Hilali',sv=20,ana='c3cdd9',ikinci='1b2c56',sus='d3dbe6',deri='1a2036',kumas='1c2d5c',astar='8fb6e0',tas='9fd0ff',ener='9fd0ff',desen='kivrim'),
 dict(ad='Zehirli Diş',sv=25,ana='41524b',ikinci='1c2823',sus='7f8f88',deri='121815',kumas='123a26',astar='2f8a54',tas='20d070',ener='28e070',desen='yilan'),
 dict(ad='Gölge Kanadı',sv=30,ana='3d384c',ikinci='262233',sus='b7bac8',deri='17141d',kumas='1b1626',astar='5a2f9a',tas='9a4dff',ener='9a4dff',desen='tuy'),
 dict(ad='Kanlı Hilal',sv=35,ana='6e1218',ikinci='2c2322',sus='b8b4aa',deri='1a1112',kumas='5e0f16',astar='9c1a20',tas='ff2a30',ener='e01c24',desen='damar'),
 dict(ad='Fırtına Pençesi',sv=40,ana='b9c6d4',ikinci='14264a',sus='cdd8e4',deri='121c30',kumas='14264c',astar='2f74d8',tas='38a8ff',ener='3aa4ff',desen='simsek'),
 dict(ad='Altın Muhafız',sv=45,ana='e0ad48',ikinci='232028',sus='e6b650',deri='17120f',kumas='4c0d1c',astar='7a1428',tas='d01830',ener='ffb038',desen='kivrim'),
 dict(ad='Cehennem Dişi',sv=50,ana='423936',ikinci='2a2321',sus='7a3a26',deri='1a1210',kumas='4a120c',astar='6e1c10',tas='ff5a14',ener='ff5a14',desen='kor'),
 dict(ad='Karanlık Hükümdar',sv=55,ana='35303f',ikinci='221e2c',sus='b2b4c4',deri='131018',kumas='2a1346',astar='5c2696',tas='a63cff',ener='9a34ff',desen='mine'),
 dict(ad='Göksel Pençe',sv=60,ana='dfe3e8',ikinci='1c2f5a',sus='c4ced8',deri='27365a',kumas='e4e6ea',astar='1f3868',tas='28d8d8',ener='30e0e0',desen='tuy'),
 dict(ad='Ejderha İmparatoru',sv=65,ana='cf9c42',ikinci='2c1c1d',sus='d8a648',deri='1c1110',kumas='6a1014',astar='8e1a18',tas='ff3818',ener='ff4a20',desen='pul'),
 dict(ad='Kadim Kor Hükümdarı',sv=70,ana='2a263a',ikinci='1c1927',sus='dcae58',deri='110e16',kumas='1b1426',astar='5a2a9a',tas='a24dff',ener='3fd8e0',desen='halka')]
def boyar(f,E):
    """Boyaya ışık katmanı ekler: E(c) -> HxWx3 (0-1)."""
    def g(c):
        r=f(c);c.isi=E(c,r);return r
    g.isikli=True;return g
def kar(a,b,k):
    return ''.join('%02x'%int(round(255*(x*(1-k)+y*k))) for x,y in zip(C(a),C(b)))
def tasb(renk,guc=.8):
    """Derinlikli taş: kenarı koyu, içi parlak, fasetli."""
    b=C(renk)
    def f(c):
        n=noise(c.h,c.w,max(3,c.ppm*.006),c.rng,3);v=ss(.10,.0,np.abs(n-.5));y=c.v/c.H;col=flat(c.h,c.w,b)*(.35+.55*n+.35*y)[...,None];col=mixc(col,np.clip(b*.5+.55,0,1),v*.55);return col,np.full_like(n,.08),np.zeros_like(n)+.05,v*.3
    return boyar(f,lambda c,r:np.clip(r[0]*r[0]*1.25*guc,0,1))
_oy=lambda c,s:B.scroll(c,s)
def desenle(c,ad,ic,s=.05):
    """ic: 0-1 desen alanı. Kabartma/işleme maskesi döner."""
    x,y=c.x,c.v
    if ad in('kivrim','halka','mine'):
        L=B.scroll(c,s*(.72 if ad=='mine' else .85))
        if ad=='halka': # kırık halka ve kor dikişi: Kor Diyar motifi
            g=.052;gx=((np.abs(x)/g)%1-.5)*g;gy=((y/g)%1-.5)*g;r=np.hypot(gx,gy);a=np.arctan2(gy,gx);L=np.maximum(ss(.0016,.0006,np.abs(r-.0165))*(np.cos(a*1.-.6)<.80),ss(.0012,.0005,np.abs(r-.0118))*(np.cos(a+2.2)<.7));L=np.maximum(L,ss(.0012,.0005,np.abs(gx))*(np.abs(((gy/.0055)%1)-.5)<.27)*(r<.0095))
        return L*ic
    if ad=='tuy': k=((y+np.abs(x)*1.15)/.0125)%1;return np.maximum(ss(.16,.05,np.abs(k-.5)),ss(.0016,.0007,np.abs(x)))*ic
    if ad=='pul': j=np.floor(y/.013);r=np.hypot((((x/.019+.5*(j%2))%1)-.5)*.019,((y/.013)%1)*.013);return ss(.0017,.0006,np.abs(r-.0112))*ic
    if ad=='yilan': g=.015;return np.maximum(ss(.0014,.0005,np.abs((((x+y*.62)/g)%1-.5)*g)),ss(.0014,.0005,np.abs((((x-y*.62)/g)%1-.5)*g)))*ic
    if ad in('damar','kor'): n=noise(c.h,c.w,c.ppm*(.030 if ad=='damar' else .024),c.rng,3);return ss(.030 if ad=='kor' else .020,.006,np.abs(n-.5))*ic
    if ad=='simsek': k=x+.010*(np.abs(((y/.034)%1)-.5)*4-1)+.004*(np.abs(((y/.012)%1)-.5)*4-1);return np.maximum(ss(.0017,.0006,np.abs(((k/.030)%1-.5)*.030)),0)*ic
    if ad=='cizik': return ss(.0011,.0004,np.abs(((x*.5+y)/.021)%1-.5)*.021)*(noise(c.h,c.w,c.ppm*.02,c.rng,2)>.52)*ic*.7
    return np.zeros_like(x)
def agizb(ana,kenar,bev,oyma=None,desen='yok',s=.05,ener=None,eg=1.,koyu=None,puruz=.26,ayna=.13):
    """Ağız çeliği. c.d: dış çizgiye uzaklık. Bilenmiş pah parlak ve açık, orta gövde işlemeli."""
    a,k=C(ana),C(kenar);o=None if oyma is None else C(oyma);dk=a*.25 if koyu is None else C(koyu);en=None if ener is None else C(ener)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.05,c.rng);g=noise(c.h,c.w,c.ppm*.006,c.rng,2);br=cv2.GaussianBlur(noise(c.h,c.w,3,c.rng,2),(0,0),sigmaX=.7,sigmaY=9);d=c.d;p=ss(bev+.0012,bev-.0008,d)
        col=flat(c.h,c.w,a)*(.80+.22*n+.45*(br-.5)+.10*(g-.5))[...,None];col=mixc(col,k*(.86+.18*n+.30*(br-.5))[...,None],p);R=puruz+.10*(g-.5)+.30*(br-.5);R=R*(1-p)+(ayna+.10*(g-.5))*p;M=np.ones_like(n);H=(br-.5)*.5*(1-p)
        yiv=ss(.0014,.0006,np.abs(d-bev-.0030));col=mixc(col,dk,yiv*.85);H=H-yiv*1.8;R=R+yiv*.25;ic=ss(bev+.0085,bev+.0110,d)
        L=desenle(c,desen,ic,s);c.L=L
        if o is not None:
            ci=ss(.0013,.0005,np.abs(d-bev-.0066));Q=np.maximum(ci,L);col=mixc(col,o*(.80+.30*n)[...,None],Q*.96);R=R*(1-Q)+.20*Q;H=H+Q*1.5
        else: col=mixc(col,dk,L*.75);H=H-L*1.1;R=R+L*.2
        nk=ss(.84,.95,noise(c.h,c.w,c.ppm*.005,c.rng,2))*ss(.004,.0,d);col=col*(1-.35*nk)[...,None];return col,np.clip(R,.09,.85),M,H
    if en is None:return f
    def E(c,r):
        yiv=ss(.0024,.0004,np.abs(c.d-bev-.0030));q=np.maximum(yiv*.75,c.L if desen in('damar','kor','simsek','yilan') else 0*yiv);h=np.clip(cv2.GaussianBlur(q.astype(np.float32),(0,0),2.2)*.55+q,0,1);return np.clip((en*h[...,None]+np.clip(q-.6,0,1)[...,None]*.35)*eg,0,1)
    return boyar(f,E)
def plakab(ana,cizgi=None,desen='yok',s=.05,bev=.004,ener=None,eg=.8,puruz=.30,koyu=None): return agizb(ana,np.clip(C(ana)*1.35+.06,0,1),bev,cizgi,desen,s,ener,eg,koyu,puruz,puruz*.7)
_oC=B.C
def _C(h): return np.asarray(h,np.float32) if not isinstance(h,str) else _oC(h)
B.C=_C;C=_C
def metalb(ana,cizgi=None,desen=None,puruz=.28,ener=None,eg=.7,s=.05,hammer=.07,koyu=None):
    """Zırh levhası: boya.metal üzerine işleme ve isteğe göre ışıklı yiv."""
    f=B.metal(ana,puruz,.75,desen if desen in('scroll','ridge','rays','runes') else None,True,koyu,s,cizgi,hammer)
    ek=desen if desen not in('scroll','ridge','rays','runes',None) else None
    if ek is None and ener is None:return f
    ci=None if cizgi is None else C(cizgi);en=None if ener is None else C(ener);a=C(ana)
    def g(c):
        col,R,M,H=f(c);L=desenle(c,ek,ss(.016,.021,c.e),s) if ek else np.zeros_like(R);c.L=L
        if ek: q=ci if ci is not None else a*.3;col=mixc(col,q*np.ones_like(col),L*.9);R=R*(1-L)+.22*L;H=H+L*(1.2 if ci is not None else -1.)
        return col,np.clip(R,.1,.9),M,H
    if en is None:return g
    def E(c,r): L=np.maximum(c.L if ek in('damar','kor','simsek','yilan','halka') else 0*c.e,ss(.0020,.0006,np.abs(c.e-.0132))*(c.e<.5));h=np.clip(cv2.GaussianBlur(L.astype(np.float32),(0,0),2.)*.5+L,0,1);return np.clip(en*h[...,None]*eg,0,1)
    return boyar(g,E)
# ---- pişirme ve yazma: ışık katmanı ayrı dokuya gider
def pisir(tum,size,seed=1,far=.05):
    parts=[p for p in tum if 'es' not in p]
    for p in parts:
        def sar(f,p=p):
            def g(c):
                if 'uzak' in p:
                    u,v=p['uzak'];h,w=c.h,c.w;im=np.zeros((h,w),np.uint8)
                    for i,q in enumerate(v):cv2.fillPoly(im,[np.round((q-u)*c.ppm).astype(np.int32)],255 if i==0 else 0)
                    c.d=cv2.distanceTransform(im,cv2.DIST_L2,5)/c.ppm
                else:c.d=c.e
                c.isi=None;r=f(c);p['isi']=c.isi;return r
            return g
        p['paint']=sar(p['paint'])
    ppm,col,rm,nor=B.bake(parts,size,seed,far);em=np.zeros((size,size,3),np.float32);var=False
    for p in parts:
        if p.get('isi') is None:continue
        o=np.round((p['T']*size-p['UV']*ppm)[0]).astype(int)-2;h,w=p['isi'].shape[:2];em[o[1]:o[1]+h,o[0]:o[0]+w]=p['isi'];var=True
    for p in tum:
        if 'es' in p:p['T']=p['es']['T']
    return (ppm,col,rm,nor),(em if var else None)
def yaz(out,parts,maps,em,name,src=None,q=(86,82,82)):
    import yaz as Y;r=Y.write(out,parts,maps,name,src,q)
    kum=any('K' in p for p in parts)
    if em is None and not kum:return r
    b=open(out,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);buf=b[28+n:]
    if kum: # sallanan kumaş: üstte 0, uçta 1
        K=np.concatenate([np.asarray(p.get('K',np.zeros(len(p['P']))),'<f4') for p in parts]);j['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(K)*4,target=34962));buf+=K.tobytes();j['accessors'].append(dict(bufferView=len(j['bufferViews'])-1,componentType=5126,count=len(K),type='SCALAR'));j['meshes'][0]['primitives'][0]['attributes']['_KUMAS']=len(j['accessors'])-1
    if em is None:
        j['buffers']=[dict(byteLength=len(buf))];t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+buf);return r
    S=em.shape[0]//2;im=Y.webp(cv2.resize(em,(S,S),interpolation=cv2.INTER_AREA),84)
    j['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(im)));buf+=im;buf+=b'\0'*(-len(buf)%4);j['images'].append(dict(bufferView=len(j['bufferViews'])-1,mimeType='image/webp'));j['textures'].append(dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=len(j['images'])-1))))
    j['materials'][0].update(emissiveTexture=dict(index=len(j['textures'])-1),emissiveFactor=[1,1,1]);j['buffers']=[dict(byteLength=len(buf))];t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+buf);return r[:3]+((28+len(t)+len(buf))//1024,)
# ---- serbest dış çizgili, pahlı levha
def cizgi(P,n=10):
    """Noktalardan geçen eğri; (x,y,1) köşe olarak kalır."""
    P=[(p[0],p[1],p[2] if len(p)>2 else 0) for p in P];N=len(P);out=[]
    k0=next((i for i,p in enumerate(P) if p[2]),0);P=P[k0:]+P[:k0]
    for i in range(N):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N];a,b,c,d=[np.array(q[:2],float) for q in(p0,p1,p2,p3)];l=np.linalg.norm(c-b)
        def tan(o,q,r,ks):
            if ks:return None
            t=r-o;return t/max(np.linalg.norm(t),1e-9)*l
        m1=tan(a,b,c,p1[2]);m2=tan(b,c,d,p2[2])
        if m1 is None and m2 is None:m1=m2=c-b
        elif m1 is None:m1=1.5*(c-b)-.5*m2
        elif m2 is None:m2=1.5*(c-b)-.5*m1
        t=np.linspace(0,1,n+1)[:-1,None];out.append((2*t**3-3*t**2+1)*b+(t**3-2*t**2+t)*m1+(3*t**2-2*t**3)*c+(t**3-t**2)*m2)
    return np.concatenate(out)
def levha(s,dis,th,paint,bev=.010,delik=(),z=0.,ince=.0007,n=9,ayna=False,alan=1.2e-4,tek=False,A=None,M=None):
    """Kesiti pahlı metal levha. ayna: y ekseninde ters kopya (yay alt kolu). M: 3B yerleştirme işlevi."""
    from shapely.geometry import Polygon,Point,LineString;import shapely,triangle as TR
    D=cizgi(dis,n);H=[cizgi(h,n) for h in delik];pol=Polygon(D,H)
    if not pol.is_valid:pol=pol.buffer(0);pol=max(pol.geoms,key=lambda g:g.area) if pol.geom_type!='Polygon' else pol
    pol=pol.simplify(.00025);kn=pol.boundary;ic=pol.buffer(-bev,join_style='mitre',mitre_limit=3.);G=[pol.difference(ic),ic];lo=np.array(pol.bounds[:2]);hi=np.array(pol.bounds[2:]);PP,NN,UU,II=[],[],[],[];o=0
    for zi,g0 in enumerate(G):
        for g in ([g0] if g0.geom_type=='Polygon' else list(getattr(g0,'geoms',[]))):
            if g.geom_type!='Polygon' or g.area<2e-7:continue
            V,Sg,Ho=[],[],[];b=0
            for ri,r in enumerate([g.exterior]+list(g.interiors)):
                q=np.array(r.coords)[:-1];q=q[np.linalg.norm(q-np.roll(q,1,0),axis=1)>1e-6]
                if len(q)<3:continue
                V.append(q);m=len(q);Sg.append(np.stack([np.arange(m),(np.arange(m)+1)%m],1)+b);b+=m
                if ri:Ho.append(np.array(Polygon(q).representative_point().coords[0]))
            t=dict(vertices=np.concatenate(V),segments=np.concatenate(Sg));
            if Ho:t['holes']=np.array(Ho)
            try:t=TR.triangulate(t,f'pa{alan:.7f}')
            except Exception:continue
            v=t['vertices'];I=t['triangles'];d=shapely.distance(shapely.points(v),kn);h=ince+(th-ince)*np.clip(d/bev,0,1)
            if zi==1:h=h+th*.10*np.clip((d-bev)/.02,0,1)
            for sg in ((1,) if tek else (1,-1)):
                p=np.c_[v,z+sg*h];f=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]);J=I if (f[:,2].sum()*sg)>0 else I[:,::-1];f=np.cross(p[J[:,1]]-p[J[:,0]],p[J[:,2]]-p[J[:,0]]);N=np.zeros_like(p)
                for c in range(3):np.add.at(N,J[:,c],f)
                N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);PP.append(p);NN.append(N);UU.append(np.c_[v[:,0]-lo[0],hi[1]-v[:,1]]);II.append(J+o);o+=len(p)
    P,N,U,I=[np.concatenate(q) for q in(PP,NN,UU,II)];cev=lambda q:np.c_[q[:,0]-lo[0],hi[1]-q[:,1]]
    if M is not None:
        P2=M(P);e=1e-4;N2=M(P+N*e)-P2;N=N2/np.maximum(np.linalg.norm(N2,axis=1,keepdims=True),1e-12);P=P2
    q=dict(P=P,N=N,UV=U,A=s.A(len(P)) if A is None else A(P),I=I,paint=paint,uzak=(np.zeros(2),[cev(np.array(pol.exterior.coords))]+[cev(np.array(r.coords)) for r in pol.interiors]));s.parts.append(q)
    if ayna:
        r=dict(q);r['P']=P*[1,-1,1];r['N']=N*[1,-1,1];r['I']=I[:,::-1];r['es']=q;s.parts.append(r)
    return pol
