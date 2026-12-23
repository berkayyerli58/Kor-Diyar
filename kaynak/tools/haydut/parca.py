"""Haydut parçaları: gövde, el pozu, kıyafet, saç, silah. Her parça kemik ve üçgen bütçesi taşır."""
from kit import *
import time,scipy.sparse as sp
from scipy.ndimage import gaussian_filter1d as gf
T0=time.time();up=np.array([0,0,1.])
KEM=['Hips','Spine','Spine1','Spine2','Neck','Head']+[a+b for a in('Left','Right') for b in('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase')]
EBEV={'Hips':None,'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck'}
for a in('Left','Right'): EBEV.update({a+'Shoulder':'Spine2',a+'Arm':a+'Shoulder',a+'ForeArm':a+'Arm',a+'Hand':a+'ForeArm',a+'UpLeg':'Hips',a+'Leg':a+'UpLeg',a+'Foot':a+'Leg',a+'ToeBase':a+'Foot'})
def un(v): v=np.asarray(v,float);return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def dondur(ax,a):
    x,y,z=un(ax);c,s=np.cos(a),np.sin(a);C=1-c;return np.array([[x*x*C+c,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,y*y*C+c,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,z*z*C+c]])
def tamamla(ob): return ob
class H(Kisi):
    """kavra: yumruk yapılacak eller ('lr')"""
    def __init__(s,mk,ayr,kavra='lr',**k):
        s._kav=kavra;super().__init__(mk,ayr,**k);s.par=[];s.reg(s.ob,'oto',5200,'ten')
        for g in('goz_l','goz_r'): s.reg(bpy.data.objects[g],'Head',160,'kati')
        s.G={x:s.kavrama(x) for x in 'lr'}
        co=s.ob.modifiers.new('c','COLLISION');s.ob.collision.thickness_outer=.004;s.ob.collision.cloth_friction=12;s.L={}
    def hazirla(s):
        """İskelet ve ağırlıklar; el parmakları kabza kavrar."""
        R=json.load(open(MP+'rigs/standard/rig.mixamo.json'))['bones'];W=json.load(open(MP+'rigs/standard/weights.mixamo.json'))['weights'];V=s.V
        def nok(b,u):
            q=R['mixamorig:'+b][u]
            if q['strategy']=='CUBE': return s.j(q['cube_name'][6:])
            return V[q['vertex_indices']].mean(0) if q['strategy']=='MEAN' else V[q['vertex_index']]
        s.nok=nok;ad=[b[10:] for b in R];n=len(V);A={b:np.zeros(n) for b in ad}
        for b,l in W.items():
            l=np.array(l);A[b[10:]][l[:,0].astype(int)]=l[:,1]
        J={b:nok(b,'head') for b in ad};U={b:nok(b,'tail') for b in ad};s.elb={}
        for S,sg in(('Left',1),('Right',-1)):
            wr=J[S+'Hand'];ix,pk=J[S+'HandIndex1'],J[S+'HandPinky1'];mid=J[S+'HandMiddle1'];n_=un(np.cross(ix-wr,pk-wr));n_=n_*np.sign(n_@np.array([-sg,0,-.6]));d=un(mid-wr);yan=un(ix-pk) # avuç yönü, el yönü, kabza ekseni
            if S[0].lower() not in s._kav: s.elb[S]=(wr,d,n_,yan,mid);continue
            for f,ac in (('Index',(58,72,48)),('Middle',(64,76,50)),('Ring',(68,78,50)),('Pinky',(70,76,48)),('Thumb',(14,34,38))):
                M=np.eye(4)
                for i,a_ in enumerate(ac):
                    b=f'{S}Hand{f}{i+1}';p=J[b];fd=un(U[b]-p);ax=un(np.cross(fd,n_)) if f!='Thumb' else un(np.cross(fd,un(n_*1.0-yan*.75)));Rm=np.eye(4);Q=dondur(ax,np.radians(a_));Rm[:3,:3]=Q;Rm[:3,3]=p-Q@p;M=M@Rm
                    w=A[b][:,None];s_=w[:,0]>0
                    if not hasattr(s,'_dl') : s._dl=np.zeros((n,4,4));s._dw=np.zeros(n)
                    s._dl[s_]+=w[s_,:,None]*M;s._dw[s_]+=w[s_,0]
            s.elb[S]=(wr,d,n_,yan,mid)
        if hasattr(s,'_dl'):
            r=1-np.clip(s._dw,0,1);M=s._dl/np.maximum(s._dw,1)[:,None,None]+np.eye(4)*r[:,None,None];s.V=np.einsum('nij,nj->ni',M,np.c_[V,np.ones(n)])[:,:3]
        B=np.zeros((n,len(KEM)))
        for b in ad:
            t=b if b in KEM else b.split('Hand')[0]+'Hand';B[:,KEM.index(t)]+=A[b]
        s.W=B/np.maximum(B.sum(1,keepdims=True),1e-9);s.J={b:nok(b,'head') for b in KEM};s.J['HeadTop_End']=nok('Head','tail')
        s.M['V']=np.stack([s.V[:,0],s.V[:,2],-s.V[:,1]],1)*10
    def kavrama(s,x):
        S={'l':'Left','r':'Right'}[x];wr,d,n_,yan,mid=s.elb[S];ds=np.linalg.norm(mid-wr);return dict(c=wr+d*(ds+.018)+n_*.024,d=d,n=n_,g=yan)
    def reg(s,ob,kemik,but,tip='kati'): ob['kemik']=kemik;ob['but']=but;ob['tip']=tip;s.par.append(ob);return ob
    def agac(s): return [s.bvh]+list(s.L.values())
    def katman(s,ad,ob): dg=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(dg);m=e.to_mesh();s.L[ad]=BVHTree.FromPolygons([v.co[:] for v in m.vertices],[p.vertices[:] for p in m.polygons]);e.to_mesh_clear()
    def kesit(s,c,ax,hedef=None,n=72,r=.4):
        r=getattr(s,'belr',r) if r==.4 else r;hedef=hedef or s.agac();ax=un(ax);x=np.cross(ax,[0,1,0]);x=un(x);z=np.cross(x,ax);a=np.linspace(0,2*np.pi,n,endpoint=False);D=np.cos(a)[:,None]*z+np.sin(a)[:,None]*x;R=np.zeros(n)
        for i,d in enumerate(D):
            for T in hedef:
                h=T.ray_cast(Vector(np.asarray(c)+d*r),Vector(-d),r)
                if h[0] is not None:R[i]=max(R[i],r-h[3])
        k=R>0;return np.where(k,R,R[k].mean() if k.any() else .04),D
    def serit(s,ad,cs,axs,off,mt,kemik='oto',but=300,kal=.004,sm=1.5,kab=None,sub=1,r=.4,hedef=None,uv=(8,1)):
        P=[];n=len(cs)
        for i,(c,ax) in enumerate(zip(cs,axs)): R,D=s.kesit(c,ax,hedef,72,r);R=gf(R,sm,mode='wrap');o=off[i] if np.ndim(off) else off;P.append(np.asarray(c)+D*(R+o+(kab(i/(n-1),np.linspace(0,1,72,endpoint=False)) if kab else 0))[:,None])
        V,F,U=izgara(np.array(P),True);ob=ekle(ad,V,F,np.array(U)*uv,mt);q=ob.modifiers.new('k','SOLIDIFY');q.thickness=kal;q.offset=1;q=ob.modifiers.new('b','BEVEL');q.width=.0012;q.segments=2;q.limit_method='ANGLE';ob.modifiers.new('s','SUBSURF').render_levels=sub;s.reg(ob,kemik,but);return ob
    def simule(s,ob,pin,kare=42,buyu=.08,bend=.35,mass=.35,kal=.003,ad=None,dik=0.):
        """pin: köşe başına 0-1; alt bölmeden önce."""
        g=ob.vertex_groups.new(name='pin');[g.add([i],float(w),'REPLACE') for i,w in enumerate(pin)];bpy.context.view_layer.objects.active=ob;ob.select_set(True);sb=ob.modifiers.new('s','SUBSURF');sb.levels=sb.render_levels=2;bpy.ops.object.modifier_apply(modifier='s');cl=ob.modifiers.new('cl','CLOTH');q=cl.settings;q.quality=6;q.mass=mass;q.tension_stiffness=q.compression_stiffness=12;q.shear_stiffness=4;q.bending_stiffness=bend;q.shrink_min=-buyu;q.vertex_group_mass='pin';cl.collision_settings.distance_min=.004;cl.collision_settings.collision_quality=3;S=bpy.context.scene
        for f in range(1,kare+1): S.frame_set(f)
        me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));ob.modifiers.clear();ob.data=me;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));S.frame_set(1);P=np.array([v.co for v in me.vertices]);assert np.isfinite(P).all()
        if kal: q=ob.modifiers.new('k','SOLIDIFY');q.thickness=kal;q.offset=1
        ob.modifiers.new('s','SUBSURF').render_levels=1;ad and s.katman(ad,ob);ob.select_set(False);print(ob.name,round(time.time()-T0),flush=True);return ob
    def acik(s,F): 
        e={}
        for f in F:
            for a,b in zip(f,f[1:]+f[:1]): k=(min(a,b),max(a,b));e[k]=e.get(k,0)+1
        return set(v for k,c in e.items() if c==1 for v in k)
    def salvar(s,mt,bol=(.012,.050,.080,.060,.036,.018,.012),bel=1.05,paca=-5.35,buyu=.11,but=2400):
        u,F,U=s.bolge(lambda c:paca<c[1]<bel and abs(c[0])<3.2);y=s.V0[u][:,1];P=s.V[u]+s.N[u]*np.interp(y,[-5.5,-5.0,-4.2,-2.2,-.6,.4,1.0],bol)[:,None];ob=ekle('salvar',P,F,U,mt);k=s.acik(F);s.simule(ob,[1. if i in k else (.35 if y[i]>.60 or y[i]<-5.15 else 0.) for i in range(len(P))],45,buyu,ad='salvar');s.reg(ob,'oto',but);zw=s.V[u][y>.85][:,2].mean();hip=s.j('pelvis');s.wc=np.array([0,hip[1]*.5,zw]);return ob
    BA=np.array([0,-.06,1.])
    def kemer(s,mt,z0=-.030,z1=.032,off=.006,kal=.006,but=260): return s.serit('kemer',[s.wc+up*z for z in np.linspace(z0,z1,8)],[s.BA]*8,off,mt,'Hips',but,kal)
    def kusak(s,mt,z0=.024,z1=.066,off=.003,but=420,kat=3): return s.serit('kusak',[s.wc+up*z for z in np.linspace(z0,z1,12)],[s.BA]*12,off,mt,'Hips',but,.004,kab=lambda v,h:.006*np.abs(np.sin(v*np.pi*kat+h*9)))
    def on(s,x=0.,z=0.,o=.012):
        """Bel önünde bir nokta."""
        y=min([h[0][1] for h in (T.ray_cast(Vector((x,-1,s.wc[2]+z)),Vector((0,1,0)),2) for T in s.agac()) if h[0] is not None]);return np.array([x,y-o,s.wc[2]+z])
    def toka(s,mt,r=.035,x=0.,z=0.,oy=1.,o=.012,but=240,kemik='Hips'):
        f0=s.on(x,z,o);a=np.linspace(0,2*np.pi,49)[:-1];k=r/.035;tk=[np.stack([f0[0]+np.cos(a)*q*k*1.15,f0[1]-d*k+0*a,f0[2]+np.sin(a)*q*k*oy],1) for q,d in ((.0,.012),(.007,.0105),(.012,.007),(.018,.0065),(.021,.0095),(.025,.0095),(.028,.006),(.033,.007),(.035,.0))];V,F,U=izgara(np.array(tk),True);ob=ekle('toka',V,F,U,mt);ob.modifiers.new('s','SUBSURF').render_levels=1;return s.reg(ob,kemik,but)
    def uc(s,mt,L=((-.045,.34,.032,0.),(-.012,.27,.028,1.3)),z=0.,but=150):
        """Kuşaktan sarkan uçlar."""
        for dx,l,w,ph in L:
            t=np.linspace(0,1,40)[:,None];q=np.linspace(-1,1,14)[None];f0=s.on(dx,z);X=dx+q*w*(.55+.45*t**.4)+.012*np.sin(t*4+ph);Z=f0[2]-.008-l*t;Y=f0[1]-.018*np.sin(np.pi*np.clip(t*1.1,0,1))+.010*np.sin(q*4.4+t*3+ph)*ss(0,.25,t);P=np.stack(np.broadcast_arrays(X,Y,Z),-1).copy()
            for i in range(40):
                for j in range(14):
                    for T in s.agac():
                        h=T.ray_cast(Vector((P[i,j,0],-1,P[i,j,2])),Vector((0,1,0)),2)
                        if h[0] is not None:P[i,j,1]=min(P[i,j,1],h[0][1]-.006-.004*(1+np.sin(j*1.3+ph)))
            P[...,1]=gf(P[...,1],2,axis=0,mode='nearest');V,F,U=izgara(P);o=ekle('uc',V,F,U,mt);k=o.modifiers.new('k','SOLIDIFY');k.thickness=.0025;o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'etek',but)
    def etek(s,mt,z0,l,a0,a1,off=.012,ac=.10,but=300,dalga=.008,kal=.003,sivri=0.,ad='etek',n=26,m=30,uv=(4,3)):
        """Belden sarkan panel (derece: 0 ön, 90 sol)."""
        th=np.radians(np.linspace(a0,a1,m));P=np.zeros((n,m,3));c0=s.wc+up*z0;B_=getattr(s,'belr',.5)
        for i in range(n):
            t=i/(n-1);z=c0[2]-l*t
            for j,a in enumerate(th):
                q=2*j/(m-1)-1;zz=c0[2]-l*t*(1-sivri*abs(q));d=np.array([np.sin(a),-np.cos(a),0]);r=0
                for T in s.agac():
                    h=T.ray_cast(Vector((c0[0]+d[0]*B_,c0[1]+d[1]*B_,zz)),Vector(-d),B_)
                    if h[0] is not None:r=max(r,B_-h[3])
                P[i,j]=[r,a,zz]
        R=P[...,0];R[R==0]=np.nan;R=np.where(np.isnan(R),np.nanmean(R),R);R=np.maximum.accumulate(R,0);R=gf(gf(R,2.5,axis=0,mode='nearest'),2.,axis=1,mode='nearest')+off+ac*np.linspace(0,1,n)[:,None]**1.4*.6+dalga*np.sin(th*11)[None]*np.linspace(0,1,n)[:,None];Q=np.stack([c0[0]+np.sin(P[...,1])*R,c0[1]-np.cos(P[...,1])*R,P[...,2]],-1);V,F,U=izgara(Q);o=ekle(ad,V,F,np.array(U)*uv,mt);k=o.modifiers.new('k','SOLIDIFY');k.thickness=kal;k.offset=1;q=o.modifiers.new('b','BEVEL');q.width=.001;q.segments=2;q.limit_method='ANGLE';o.modifiers.new('s','SUBSURF').render_levels=1;return s.reg(o,'etek',but)
    def atki(s,mt,L=((-.030,.034,1),(.006,.028,5)),but=900):
        nk=s.j('neck')
        for dz,th,sd in L:
            na=130;nb=28;b=np.linspace(0,2*np.pi,nb,endpoint=False);a=np.linspace(0,2*np.pi,na,endpoint=False);c=np.array([0,nk[1]-.004,nk[2]+dz]);ax=np.array([0,-.32,1.]);R,D=s.kesit(c,ax,[s.bvh]+([s.L['ust']] if 'ust' in s.L else []),na,.115);R=gf(np.minimum(R,.088),5,mode='wrap');P=np.zeros((na,nb,3));axn=un(ax)
            for i in range(na): t_=th*(1+.16*np.sin(a[i]*3+sd)+.10*np.sin(a[i]*7+sd*2));fo=1+.16*np.sin(b*5+a[i]*2.6+sd)+.09*np.sin(b*9-a[i]*4+sd)+.05*np.sin(b*14+a[i]*9);P[i]=c+D[i]*(R[i]+t_*.62)+(np.cos(b)*t_*.78*fo)[:,None]*D[i]+(np.sin(b)*t_*fo)[:,None]*axn
            i=np.arange(na*nb).reshape(na,nb);F=[(i[r,k],i[(r+1)%na,k],i[(r+1)%na,(k+1)%nb],i[r,(k+1)%nb]) for r in range(na) for k in range(nb)];U=[p for r in range(na) for k in range(nb) for p in ((r/na*9,k/nb*2),((r+1)/na*9,k/nb*2),((r+1)/na*9,(k+1)/nb*2),(r/na*9,(k+1)/nb*2))];o=ekle('atki',P.reshape(-1,3),F,U,mt);o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'boyun',but//len(L))
    # uzuv eksenleri
    def kol(s,x): e,w=s.J[{'l':'Left','r':'Right'}[x]+'ForeArm'],s.J[{'l':'Left','r':'Right'}[x]+'Hand'];return e,w-e
    def pazu(s,x): a,e=s.J[{'l':'Left','r':'Right'}[x]+'Arm'],s.J[{'l':'Left','r':'Right'}[x]+'ForeArm'];return a,e-a
    def baldir(s,x): a,e=s.J[{'l':'Left','r':'Right'}[x]+'Leg'],s.J[{'l':'Left','r':'Right'}[x]+'Foot'];return a,e-a
    def halka(s,ad,uz,x,t0,t1,off,mt,but=120,n=8,kal=.004,kab=None,sub=1,sm=1.,eg=None,r=None):
        c,ax=getattr(s,uz)(x);r=r or {'kol':.085,'pazu':.085,'baldir':.115}[uz];K_={'kol':'ForeArm','pazu':'Arm','baldir':'Leg'}[uz];return s.serit(ad,[c+ax*t for t in np.linspace(t0,t1,n)],[ax+(np.array(eg) if eg is not None else 0)]*n,off,mt,{'l':'Left','r':'Right'}[x]+K_,but,kal,sm,kab,sub,r,uv=(5,1))
    def bileklik(s,mt,mt2,ip=None,t0=.42,t1=.93,but=260):
        for x in 'lr':
            s.halka('bilek','kol',x,t0,t1,[.004+.005*(q*2-1)**2 for q in np.linspace(0,1,14)],mt,but,14);[s.halka('bant','kol',x,t-.022/.25,t+.022/.25,.0105,mt2,70,4,.003) for t in (t0+.09,t1-.09)]
            if ip: [s.halka('ip','kol',x,t-.012,t+.012,.0105,ip,40,3,.004) for t in (.60,.67,.74)]
    def sargi(s,mt,uz='baldir',t0=.43,t1=.99,tur=8,but=420,off=.004,kab=.0055,yer='lr'):
        for x in yer: s.halka('sargi',uz,x,t0,t1,off,mt,but,26,.003,lambda v,h:kab*((v*tur+h)%1)+.0012*np.sin(h*25+v*40),2,1.2,(.03*(1 if x=='l' else -1),.05,0))
    def ayakkabi(s,mt,mtb,burun=0.,but=420,sis=.007):
        """Kapalı çarık: ayağın dış zarfı yumuşatılır, altına taban eklenir."""
        for x,sg in(('l',1),('r',-1)):
            k=(s.V0[:s.nb,1]<-6.95)&(s.V0[:s.nb,0]*sg>0);P=s.V[:s.nb][k];me=bpy.data.meshes.new('ay');bm=__import__('bmesh').new();[bm.verts.new(p) for p in P];__import__('bmesh').ops.convex_hull(bm,input=bm.verts);bmesh=__import__('bmesh');bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('ayak',me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o
            for ad,t,kv in (('r','REMESH',dict(mode='VOXEL',voxel_size=.007)),('sm','SMOOTH',dict(factor=.6,iterations=9)),('d','DISPLACE',dict(strength=sis,mid_level=0.))):
                q=o.modifiers.new(ad,t);[setattr(q,a,b) for a,b in kv.items()]
            m2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);Q=np.array([v.co for v in m2.vertices]);F=[list(p.vertices) for p in m2.polygons];z0=s.V[:s.nb,2].min();zt=Q[:,2].max();on_=Q[:,1].min();kk=ss(on_+.09,on_,Q[:,1]);Q[:,2]+=burun*kk**2;Q[:,2]=np.maximum(Q[:,2],z0-.004)
            ust=[f for f in F if Q[f][:,2].mean()<zt-.012];u=np.unique(np.concatenate(ust));mp={v:i for i,v in enumerate(u)};Pu=Q[u];c=Pu.mean(0);uv=[(np.arctan2(Pu[mp[v],0]-c[0],Pu[mp[v],1]-c[1])*.6,Pu[mp[v],2]*8) for f in ust for v in f];o=ekle('ayak',Pu,[[mp[v] for v in f] for f in ust],uv,mt);q=o.modifiers.new('k','SOLIDIFY');q.thickness=.003;o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'oto',but)
            tb=Q[Q[:,2]<z0+.030][:,:2];from_=__import__('scipy.spatial',fromlist=['ConvexHull']).ConvexHull(tb);h=tb[from_.vertices];ce=h.mean(0);an=np.linspace(0,2*np.pi,49)[:-1];ha=np.arctan2(h[:,1]-ce[1],h[:,0]-ce[0]);oi=np.argsort(ha);rr=gf(np.interp(an,ha[oi],np.linalg.norm(h-ce,axis=1)[oi],period=2*np.pi),1.5,mode='wrap')+.004;kt=lambda k_,z:np.stack([ce[0]+np.cos(an)*rr*k_,ce[1]+np.sin(an)*rr*k_,z+burun*ss(on_+.09,on_,ce[1]+np.sin(an)*rr*k_)**2],1);V,F2,U=izgara(np.array([kt(.0,z0+.012),kt(1,z0+.012),kt(1.02,z0+.004),kt(1.0,z0-.008),kt(0,z0-.008)]),True);o=ekle('taban',V,F2,U,mtb);q=o.modifiers.new('b','BEVEL');q.width=.002;q.segments=2;s.reg(o,'oto',110)
    # ---- saç ve sakal
    def bas_tepe(s): t=s.V[np.argmax(s.V[:s.nb,2])];return np.array([0,t[1]+.028,t[2]+.004])
    def sac(s,mt,bag,rng,n=230,topuz=44,h=1.,cizgi=0.):
        tb=s.bas_tepe();kf=[i for i,c in enumerate(s.fc) if c[1]>6.2 and abs(c[0])<1.4 and c[1]>sac_cizgi(c[0],c[2])+.0+cizgi];ce=np.array([s.V[s.F[i]].mean(0) for i in kf]);L=[]
        ix=[rng.integers(len(ce))];d=np.linalg.norm(ce-ce[ix[0]],axis=1)
        for _ in range(min(n,len(ce))-1): i=int(np.argmax(d*(.8+.4*rng.random(len(ce)))));ix.append(i);d=np.minimum(d,np.linalg.norm(ce-ce[i],axis=1))
        for q_,i in enumerate(ix):
            p=ce[i]+rng.normal(0,.002,3);m=6;he=tb+np.array([rng.normal(0,.006),rng.normal(0,.006),0]);y=[]
            for t in np.linspace(0,min(1,.62+rng.random()*.5),m): q=p+(he-p)*t+up*.05*np.sin(np.pi*t)*np.linalg.norm(he-p)/.15;a,b=s.yuzey(q,.0035+.005*t+rng.random()*.003);y.append(a*(1-ss(.85,1,t))+he*ss(.85,1,t))
            y=np.array(y);nn=np.array([s.yuzey(q)[1] for q in y]);x=un(np.cross(np.gradient(y,axis=0),nn));L.append((y,x,np.full(m,.013+.006*rng.random())))
        s.reg(kartlar('sac',L,mt),'Head',0,'kart')
        if topuz:
            L=[]
            for i in range(topuz): a=rng.uniform(0,2*np.pi);R_=(.022+.010*rng.random())*h;m=8;t=np.linspace(0,1,m);w=a+t*(2.4+rng.random());z=(.004+.040*np.sin(np.pi*t*.92)*(.7+.5*rng.random()))*h;r=R_*np.sin(np.pi*np.clip(t*.94+.06,0,1))**.6;y=tb+np.stack([np.cos(w)*r,np.sin(w)*r+.006,z],1);x=un(np.cross(np.gradient(y,axis=0),y-(tb+[0,.006,.018*h])));L.append((y,x,np.full(m,.012)))
            for i in range(14): a=rng.uniform(0,2*np.pi);t=np.linspace(0,1,5);l=(.035+.03*rng.random())*h;d_=np.array([np.cos(a)*.8,np.sin(a)*.6+.5,.9]);y=tb+[0,.006,.03*h]+d_*l*t[:,None]+np.array([0,.3,-1])*(l*t**2)[:,None];x=un(np.cross(np.gradient(y,axis=0),[0,0,1.]));L.append((y,x,.009*(1-.6*t)))
            s.reg(kartlar('topuz',L,mt),'Head',0,'kart')
            f=np.linspace(0,np.pi,9);a=np.linspace(0,2*np.pi,17);b=tb+[0,.006,.018*h];P=b+np.stack([np.sin(f)[:,None]*np.cos(a)*.020*h,np.sin(f)[:,None]*np.sin(a)*.020*h,np.cos(f)[:,None]*np.ones(17)*.019*h],-1);V,F,U=izgara(P);o=ekle('topuzic',V,F,U,s.kep());s.reg(o,'Head',60)
            a=np.linspace(0,2*np.pi,49)[:-1];V,F,U=izgara(np.array([np.stack([tb[0]+np.cos(a)*r,tb[1]+.004+np.sin(a)*r,np.full(48,tb[2]+z)],1) for r,z in ((.017,-.004),(.022,.001),(.023,.007),(.019,.012))]),True);o=ekle('sacbag',V,F,U,bag);o.modifiers.new('k','SOLIDIFY').thickness=.003;s.reg(o,'Head',90)
    def kep(s): return bpy.data.materials.get('sackep') or boya('sackep','0b0908','1a130e',30,(.45,.6),0,.6,200)
    def yolla(s,c0,dn,l,w,n=4,kal=.002,kalk=.010):
        p,nn=s.yuzey(c0,kal);y=[p];d=un(dn)
        for k in range(1,n): q=y[-1]+d*l/(n-1);a,b=s.yuzey(q,kal+kalk*(k/(n-1))**1.3);y.append(a if np.linalg.norm(a-q)<.02 else q);d=un(d+np.array([0,0,-.15]))
        y=np.array(y);x=un(np.cross(np.gradient(y,axis=0),nn));return (y,x,w*(1-.35*np.linspace(0,1,n)))
    def sakal(s,mt,rng,n=170,l=(.020,.012,.008),dolgun=0.,biyik=44,yan=1.,cene=.035,kas=34,bl=.017,bg=.0075):
        V0=s.V0;L=[];ce=[]
        for i,c in enumerate(s.fc):
            a=abs(c[0]);u_=6.58+(.36+dolgun)*float(ss(.40,.85,a))
            if c[2]>.3-dolgun and 6.0<c[1]<7.15 and a<1.0*yan and 6.05<c[1]<u_ and not(a<.10 and c[1]>6.62) and s.N[s.F[i]].mean(0)[1]*-1>.12: ce.append(i)
        for i in rng.choice(ce,n,replace=n>len(ce)): c=s.V[s.F[i]].mean(0)+rng.normal(0,.0025,3);sx=np.sign(c[0]);L.append(s.yolla(c,np.array([sx*.10+rng.normal(0,.12),-.42,-1.]),l[0]+l[1]*rng.random()*(abs(c[0])<cene)+l[2]*rng.random(),bg))
        q=V0[:s.nb];ms=s.V[:s.nb][(np.abs(q[:,0])<.40)&(q[:,1]>6.785)&(q[:,1]<6.90)&(q[:,2]>1.2)&(q[:,2]<1.78)]
        for i in range(biyik): c=ms[rng.integers(len(ms))]+rng.normal(0,.0012,3);sx=np.sign(c[0]) if abs(c[0])>.001 else 1;L.append(s.yolla(c,np.array([sx*(.55+.3*rng.random()),-.12,-.62]),bl+.008*rng.random(),.0060))
        kb=s.V[:s.nb][(np.abs(q[:,0])>.10)&(np.abs(q[:,0])<.60)&(np.abs(q[:,1]-7.46)<.050)&(q[:,2]>.9)]
        for i in range(kas): c=kb[rng.integers(len(kb))]+rng.normal(0,.0010,3);sx=np.sign(c[0]);L.append(s.yolla(c,np.array([sx,0,.30-.5*(abs(c[0])>.040)]),.011+.004*rng.random(),.0034,3,.0010,.001))
        s.reg(kartlar('sakal',L,mt),'Head',0,'kart')
    # ---- baş giysileri
    def bez(s,ad,mt,fn,off,kemik='Head',but=500,yum=8,kal=.003,dal=.0025,sub=1):
        """Vücut bölgesine oturan kumaş; kıvrımlı."""
        o,u=s.kabuk(ad,fn,off,mt,kal,yum,sub);P=np.array([v.co for v in o.data.vertices]);n=s.N[u].copy()
        for i,p_ in enumerate(P):
            l,m_=s.yuzey(p_);h=(p_-l)@m_
            if h<off: P[i]=p_+m_*(off-h)
        w=dal*np.sin(P[:,2]*260+P[:,0]*90+2*np.sin(P[:,1]*70));o.data.vertices.foreach_set('co',(P+n*w[:,None]).astype('f4').ravel());return s.reg(o,kemik,but)
    def bandana(s,mt,ust=True):
        if ust: s.bez('bandana',mt,lambda c:c[1]>7.05 and c[1]>sac_cizgi(c[0],c[2])-.22,.007,but=520,yum=14)
        a=np.linspace(0,2*np.pi,73)[:-1];c0=s.V[:s.nb][(np.abs(s.V0[:s.nb,1]-7.75)<.12)].mean(0);n=7;s.serit('alinbag',[c0+up*z for z in np.linspace(-.014,.018,n)],[np.array([0,-.22,1.])]*n,.007,mt,'Head',260,.003,2.,lambda v,h:.0025*np.abs(np.sin(v*7+h*8)),1,.2,[s.bvh])
        ar=s.V[:s.nb][s.V0[:s.nb,1]>6.9];b=np.array([0,ar[:,1].max()+.012,c0[2]-.012]);f=np.linspace(0,np.pi,7);a=np.linspace(0,2*np.pi,13);P=b+np.stack([np.sin(f)[:,None]*np.cos(a)*.020,np.sin(f)[:,None]*np.sin(a)*.013,np.cos(f)[:,None]*np.ones(13)*.016],-1);V,F,U=izgara(P);s.reg(ekle('dugum',V,F,U,mt),'Head',60)
        for g,l in((-1,.20),(1,.15)): t=np.linspace(0,1,16)[:,None];q=np.linspace(-1,1,7)[None];P=np.stack([b[0]+g*(.008+.045*t)+q*(.010+.012*t),b[1]+.010+.035*np.sin(t*2.2)+.005*np.sin(q*3+t*8),np.broadcast_to(b[2]-l*t,(16,7))+.0*q],-1);V,F,U=izgara(P);o=ekle('kuyruk',V,F,U,mt);o.modifiers.new('k','SOLIDIFY').thickness=.002;o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'kuyruk',70)
    def sapka(s,mt,mtk,r=.24,h=.13,eg=-.08,z=.0,but=900,sivri=1.,ip=None,kirik=.006,desen=None):
        tb=s.bas_tepe();c=np.array([0,tb[1]-.030,tb[2]-.045+z]);n=26;m=96;f=np.linspace(0,1,n);a=np.linspace(0,2*np.pi,m+1);rn=np.random.default_rng(int(r*1000));ph=rn.uniform(0,6,4)
        def kat(dz,k): 
            R_=np.maximum(f,.004)[:,None]*r*k*(1+.012*np.sin(a*5+ph[0])*f[:,None]**2);Z=h*(1-f[:,None]**sivri)+dz+kirik*np.sin(a*3+ph[1])*f[:,None]**3+kirik*.6*np.sin(a*7+ph[2])*f[:,None]**4;X=np.cos(a)*R_;Y=np.sin(a)*R_;ce,se=np.cos(eg),np.sin(eg);return np.stack([X,Y*ce-Z*se,Y*se+Z*ce],-1)+c
        # örgü: ışınsal çıtaların alttan üstten geçişi yüksekliğe işlenir
        P=kat(0,1);V,F,U=izgara(P);o=ekle('sapka',V,F,np.array(U)*[1,1],mt);sb=o.modifiers.new('s','SUBSURF');sb.render_levels=2;q=o.modifiers.new('k','SOLIDIFY');q.thickness=.004;s.reg(o,'Head',but)
        t=np.linspace(0,2*np.pi,m,endpoint=False);e=P[-1][:-1];D=un(e-e.mean(0));b=np.linspace(0,2*np.pi,9)[:-1];Q=np.stack([e+D*np.cos(w)*.0055+up*np.sin(w)*.0050 for w in b]+[e+D*.0055]);V,F,U=izgara(Q,True);s.reg(ekle('sapkakenar',V,F,np.array(U)*[60,1],mtk),'Head',400)
        if ip:
            for g in(-1,1):
                pts=[];kt=s.V[:s.nb]
                for x0,z_ in ((.080,7.60),(.079,7.2),(.066,6.7),(.030,6.25),(.0,6.12)):
                    k=(np.abs(s.V0[:s.nb,1]-z_)<.18);q_=kt[k];i=np.argmin(np.abs(q_[:,0]-g*x0)+np.abs(q_[:,1]-(np.interp(z_,[6.1,6.7,7.6],[-.055,-.03,.0])))*.6);pts.append(q_[i]+np.array([g*.004,-.003,0]))
                pts=np.array(pts);tt=np.linspace(0,4,20);Lk=np.stack([np.interp(tt,range(5),pts[:,j]) for j in range(3)],1);Lk=gf(Lk,1.2,axis=0,mode='nearest');s.reg(s.boru('ip',Lk,.0022,ip,6),'Head',60)
    def boru(s,ad,L,r,mt,k=8,duz=1.):
        L=np.asarray(L,float);T=un(np.gradient(L,axis=0));o_=np.cross(T,[.13,.21,.97]);o_=un(o_);b=np.cross(T,o_);a=np.linspace(0,2*np.pi,k,endpoint=False);r=np.broadcast_to(r,(len(L),));P=L[:,None]+(np.cos(a)[None,:,None]*o_[:,None]+np.sin(a)[None,:,None]*b[:,None]*duz)*r[:,None,None];V,F,U=izgara(P,True);F=list(F)+[tuple(range(k-1,-1,-1)),tuple(range(len(V)-k,len(V)))];U=list(U)+[(0,0)]*(2*k);ln=np.linalg.norm(np.diff(L,axis=0),axis=1).sum();return ekle(ad,V,F,np.array(U)*[1,max(1,ln/(2*np.pi*r.max()))],mt)
