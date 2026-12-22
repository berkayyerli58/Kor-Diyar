# Kor Diyar petleri: özgün yontular. Her yavru uzaklık alanıyla (SDF) yontulur, boyanır, gölgesi
# pişirilir, kemiklere bağlanır ve oyun/assets/pets/*.pet olarak yazılır. Dış model ya da doku yoktur.
import numpy as np, json, struct, sys, os
from skimage.measure import marching_cubes
import fast_simplification as fs
OUT=os.path.join(os.path.dirname(__file__),'../../oyun/assets/pets')
V=lambda *a:np.array(a,dtype=np.float32)
hexc=lambda h:np.array([(h>>16)&255,(h>>8)&255,h&255],dtype=np.float32)/255
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def rotm(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return (np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])).astype(np.float32)
class Ell: # döndürülmüş elipsoit
    def __init__(s,c,r,R=(0,0,0)): s.c=V(*c);s.r=V(*r);s.M=rotm(*R)
    def __call__(s,p):
        q=(p-s.c)@s.M;a=np.linalg.norm(q/s.r,axis=-1);b=np.linalg.norm(q/(s.r*s.r),axis=-1);return a*(a-1)/np.maximum(b,1e-6)
class Cap: # konik kapsül
    def __init__(s,a,b,r0,r1): s.a=V(*a);s.b=V(*b);s.r0=r0;s.r1=r1
    def __call__(s,p):
        d=s.b-s.a;t=np.clip(((p-s.a)@d)/max(float(d@d),1e-9),0,1);return np.linalg.norm(p-(s.a+t[...,None]*d),axis=-1)-(s.r0+(s.r1-s.r0)*t)
class Box:
    def __init__(s,c,h,R=(0,0,0),r=.02): s.c=V(*c);s.h=V(*h);s.M=rotm(*R);s.r=r
    def __call__(s,p):
        q=np.abs((p-s.c)@s.M)-s.h+s.r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-s.r
class Rock: # köşeleri yontulmuş kaya
    def __init__(s,c,r,seed,R=(0,0,0),n=13,cut=.80):
        g=np.random.default_rng(seed);s.c=V(*c);s.r=V(*r);s.M=rotm(*R);N=g.normal(size=(n,3));s.N=(N/np.linalg.norm(N,axis=1)[:,None]).astype(np.float32);s.d=g.uniform(cut-.10,cut+.10,n).astype(np.float32)
    def __call__(s,p):
        q=(p-s.c)@s.M/s.r;a=(np.linalg.norm(q,axis=-1)-1);b=(q@s.N.T-s.d).max(-1);return np.maximum(a,b)*float(s.r.min())
class Memb: # kanat zarı: üçgensi ince levha
    def __init__(s,pts,th): s.P=np.array(pts,dtype=np.float32);s.th=th
    def __call__(s,p):
        a,b,c=s.P;n=np.cross(b-a,c-a);n/=np.linalg.norm(n);h=(p-a)@n;q=p-h[...,None]*n;o=-1e9
        for u,v in((a,b),(b,c),(c,a)):
            m=np.cross(v-u,n);m/=np.linalg.norm(m);o=np.maximum(o,(q-u)@m)
        return np.maximum(np.abs(h)-s.th,o-.012)
rng=np.random.default_rng(5)
G=rng.random((24,24,24)).astype(np.float32)
def noise(p,f):
    q=p*f+40;i=np.floor(q).astype(int);u=q-i;u=u*u*(3-2*u);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2]);r=r+w*G[(i[...,0]+a)%24,(i[...,1]+b)%24,(i[...,2]+c)%24]
    return r
class Pet:
    def __init__(s,name,detail): s.name=name;s.detail=detail;s.parts=[];s.bones=[('root',None,(0,0,0))];s.eyes=[];s.paint=None;s.bump=None
    def bone(s,n,par,at): s.bones.append((n,par,at))
    # k: yumuşak birleşme payı · col: renk · em: ışıma · ro: pürüz
    def add(s,prim,bone,col,k=.05,em=0,ro=.75,mirror=None):
        s.parts.append((prim,bone,hexc(col),k,em,ro))
    def field(s,p):
        d=None
        for q in s.parts:
            e=q[0](p);d=e if d is None else (np.minimum(d,e) if q[3]<=0 else smin(d,e,q[3]))
        if s.bump is not None:d=d+s.bump(p)
        return d
    def bake(s,box,res,tris):
        lo,hi=V(*box[0]),V(*box[1]);n=np.ceil((hi-lo)/res).astype(int)+1
        ax=[lo[i]+np.arange(n[i],dtype=np.float32)*res for i in range(3)]
        vol=np.empty(n,dtype=np.float32)
        for i in range(n[0]):
            g=np.stack(np.meshgrid([ax[0][i]],ax[1],ax[2],indexing='ij'),-1)[0].reshape(-1,3).astype(np.float32);vol[i]=s.field(g).reshape(n[1],n[2])
        v,f,_,_=marching_cubes(vol,0,spacing=(res,)*3);v=(v+lo).astype(np.float32)
        if len(f)>tris:v,f=fs.simplify(v,f.astype(np.int32),target_reduction=1-tris/len(f),agg=4)
        v=np.asarray(v,dtype=np.float32);f=np.asarray(f)
        e=res*.6;N=np.stack([s.field(v+V(*(e if j==i else 0 for j in range(3))))-s.field(v-V(*(e if j==i else 0 for j in range(3)))) for i in range(3)],-1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
        t=v[f];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
        if (fn*N[f[:,0]]).sum()<0:f=f[:,::-1]
        # renk, ışıma ve pürüz: en yakın parçaların yumuşak karışımı
        D=np.stack([q[0](v) for q in s.parts],1);W=np.exp(-np.maximum(D-D.min(1,keepdims=True),0)*90);W/=W.sum(1,keepdims=True)
        C=W@np.stack([q[2] for q in s.parts]);E=W@np.array([q[4] for q in s.parts],dtype=np.float32);Rr=W@np.array([q[5] for q in s.parts],dtype=np.float32)
        if s.paint is not None:C,E,Rr=s.paint(v,N,C,E,Rr)
        ao=np.ones(len(v),dtype=np.float32)
        for h,w in((.02,.35),(.05,.35),(.11,.30),(.2,.25)):ao-=w*np.clip(1-s.field(v+N*h)/h,0,1)
        ao=np.clip(ao,.22,1);C=np.clip(C*(.30+.70*ao[:,None])*(.90+.2*noise(v,9)[:,None]),0,1)
        nm=[b[0] for b in s.bones];B=np.full((len(v),len(nm)),9.,dtype=np.float32)
        for i,q in enumerate(s.parts):B[:,nm.index(q[1])]=np.minimum(B[:,nm.index(q[1])],D[:,i])
        W=np.exp(-np.maximum(B-B.min(1,keepdims=True),0)*38);idx=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,idx,1);w[w<.02]=0;w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
        q=np.round((v-lo)/(hi-lo)*65535).astype('<u2');b=b''.join([q.tobytes(),np.round(N*127).astype('i1').tobytes(),np.round(C*255).astype('u1').tobytes(),np.round(np.clip(np.stack([E,Rr],1),0,1)*255).astype('u1').tobytes(),idx.astype('u1').tobytes(),w.astype('u1').tobytes(),f.astype('<u2').tobytes()])
        head=json.dumps({'n':len(v),'f':len(f),'lo':[round(float(x),4) for x in lo],'hi':[round(float(x),4) for x in hi],'bones':[[a,b_,[round(float(x),4) for x in c]] for a,b_,c in s.bones],'eyes':s.eyes,'detail':s.detail},separators=(',',':')).encode();head+=b' '*((4-len(head)%4)%4)
        os.makedirs(OUT,exist_ok=True);open(os.path.join(OUT,s.name+'.pet'),'wb').write(struct.pack('<4sI',b'KPET',len(head))+head+b);print(s.name,len(v),'köşe',len(f),'üçgen',(len(b)+len(head))//1024,'KB')
lerp=lambda a,b,t:a+(b-a)*t[:,None]
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def legs(p,names,hips,knees,feet,r,col,col2,k=.05):
    for n,h,kn,ft in zip(names,hips,knees,feet):
        p.bone(n,'body',h);p.bone(n+'2',n,kn);p.add(Cap(h,kn,r[0],r[1]),n,col,k);p.add(Cap(kn,ft,r[1],r[2]),n+'2',col,.03);p.add(Ell((ft[0],ft[1]+.01,ft[2]+.035),(r[2]*1.25,r[2]*.95,r[2]*1.6)),n+'2',col2,.03)

def ejder():
    p=Pet('ejder',1);R=0x8c1f1a;D=0x571010;K=0xd9a55a;H=0xe8d2a4
    p.bone('body','root',(0,.36,0));p.bone('neck','body',(0,.46,.16));p.bone('head','neck',(0,.66,.24));p.bone('jaw','head',(0,.60,.27));p.bone('tail','body',(0,.34,-.20));p.bone('tail2','tail',(0,.24,-.42));p.bone('tail3','tail2',(0,.22,-.62));p.bone('wingL','body',(.10,.50,-.02));p.bone('wingR','body',(-.10,.50,-.02));p.bone('wingL2','wingL',(.34,.80,-.10));p.bone('wingR2','wingR',(-.34,.80,-.10))
    p.add(Ell((0,.37,0),(.175,.18,.24)),'body',R,.05);p.add(Ell((0,.32,.05),(.145,.155,.20)),'body',K,.05);p.add(Ell((0,.42,.13),(.12,.13,.12)),'body',R,.06)
    p.add(Cap((0,.44,.15),(0,.62,.22),.095,.085),'neck',R,.05);p.add(Cap((0,.40,.20),(0,.57,.285),.06,.055),'neck',K,.035)
    p.add(Ell((0,.71,.25),(.165,.150,.165)),'head',R,.05);p.add(Ell((0,.675,.40),(.095,.072,.115)),'head',R,.05);p.add(Ell((0,.64,.385),(.080,.040,.115)),'jaw',K,.02)
    for x in(1,-1):
        p.add(Ell((x*.105,.785,.325),(.055,.022,.075),(0,0,-x*.35)),'head',D,.02);p.add(Ell((x*.045,.712,.50),(.022,.018,.022)),'head',D,.02)
        p.add(Cap((x*.085,.82,.20),(x*.150,.95,.08),.036,.021),'head',H,.018,0,.45);p.add(Cap((x*.150,.95,.08),(x*.145,1.04,.02),.021,.004),'head',H,.01,0,.45)
        p.add(Cap((x*.145,.72,.18),(x*.25,.75,.08),.038,.007),'head',D,.02);p.add(Cap((x*.135,.66,.18),(x*.215,.64,.08),.028,.006),'head',D,.02)
        for z in(.44,.475):p.add(Cap((x*(.065 if z<.46 else .045),.655,z),(x*(.065 if z<.46 else .045),.622,z+.003),.011,.002),'head',0xfff4dd,.004,0,.3)
        w='wingL' if x>0 else 'wingR';a=(x*.10,.50,-.02);b=(x*.34,.80,-.10)
        p.add(Cap(a,b,.034,.022),w,D,.02);tips=[(x*.70,.80,-.16),(x*.64,.58,-.27),(x*.45,.42,-.32),(x*.20,.40,-.26)]
        for i,t in enumerate(tips[:3]):p.add(Cap(b,t,.018,.006),w+'2',D,.012);p.add(Memb((b,t,tips[i+1]),.0065),w+'2' if i<2 else w,0xc9552c,.010,.10)
        p.add(Memb((a,b,tips[3]),.0065),w,0xc9552c,.010,.10);p.add(Cap(b,(x*.35,.875,-.06),.018,.003),w+'2',H,.008,0,.4)
    p.add(Cap((0,.35,-.16),(0,.24,-.42),.125,.075),'tail',R,.05);p.add(Cap((0,.24,-.42),(0,.22,-.62),.075,.046),'tail2',R,.03);p.add(Cap((0,.22,-.62),(0,.30,-.80),.046,.018),'tail3',R,.03);p.add(Rock((0,.335,-.85),(.055,.075,.075),3),'tail3',0xffa23c,.012,.75,.3)
    legs(p,('FL','FR','BL','BR'),((.12,.30,.13),(-.12,.30,.13),(.13,.29,-.12),(-.13,.29,-.12)),((.15,.16,.14),(-.15,.16,.14),(.17,.15,-.09),(-.17,.15,-.09)),((.15,.05,.15),(-.15,.05,.15),(.16,.05,-.13),(-.16,.05,-.13)),(.078,.056,.046),R,D)
    for x in(.15,-.15):
        for z,n in((.23,'F'),(-.045,'B')):
            for o in(-.032,0,.032):p.add(Cap((x+o,.045,z),(x+o,.02,z+.04),.014,.003),n+('L2' if x>0 else 'R2'),H,.006,0,.35)
    for i,(y,z,b,h) in enumerate([(.87,.20,'head',.055),(.80,.10,'head',.06),(.64,.10,'neck',.06),(.55,.02,'body',.07),(.555,-.08,'body',.075),(.50,-.18,'tail',.07),(.41,-.28,'tail',.06),(.33,-.40,'tail2',.05),(.29,-.52,'tail2',.04)]):p.add(Cap((0,y-.03,z),(0,y+h*.75,z-h*.75),.030,.004),b,0xe0862e,.014,.22,.5)
    p.eyes=[['head',[.108,.725,.345],.046,0xffb52e],['head',[-.108,.725,.345],.046,0xffb52e]]
    def paint(v,N,C,E,Rr):
        b=sst(-.1,-.9,N[:,1])*sst(.10,.02,np.abs(v[:,0]))*(v[:,1]<.5);C=lerp(C,hexc(K),b*.6);t=sst(.35,1.,N[:,1])*.45;C=lerp(C,C*.45,t);return C,E,Rr
    p.paint=paint;p.bake(((-.76,-.02,-.96),(.76,1.09,.56)),.0085,15000)
def tilki():
    p=Pet('tilki',0);W=0xf1ece4;G_=0xb9bccb;K=0x32303f;M=0xd23b2e
    p.bone('body','root',(0,.30,0));p.bone('neck','body',(0,.38,.15));p.bone('head','neck',(0,.52,.23))
    p.add(Ell((0,.30,-.02),(.135,.135,.215)),'body',W,.05);p.add(Ell((0,.32,.12),(.125,.145,.12)),'body',W,.05)
    for i in range(9):a=i*.698;p.add(Cap((.055*np.sin(a),.36+.04*np.cos(a),.185),(.10*np.sin(a),.27+.075*np.cos(a),.245),.05,.010),'body',W,.03)
    p.add(Cap((0,.36,.14),(0,.50,.20),.095,.10),'neck',W,.06)
    p.add(Ell((0,.565,.225),(.172,.148,.150)),'head',W,.05);p.add(Ell((0,.520,.355),(.062,.050,.095)),'head',W,.05);p.add(Ell((0,.532,.452),(.022,.017,.015)),'head',0x17131a,.01,0,.2)
    for x in(1,-1):
        p.add(Cap((x*.125,.535,.235),(x*.225,.500,.17),.060,.008),'head',W,.05);p.add(Cap((x*.12,.50,.22),(x*.185,.44,.18),.045,.006),'head',W,.04)
        e='earL' if x>0 else 'earR';p.bone(e,'head',(x*.095,.68,.20));p.add(Cap((x*.095,.67,.20),(x*.165,.88,.155),.066,.009),e,W,.035);p.add(Cap((x*.100,.69,.235),(x*.160,.83,.195),.036,.007),e,0xc9544b,.008)
    n=9
    for i in range(n):
        u=(i-(n-1)/2)/((n-1)/2);t='t%d'%i;ang=u*1.12;b=(.03*u,.33,-.20);L=.60-.10*abs(u);m=(np.sin(ang)*L*.45,.40+np.cos(ang)*L*.36,-.36-.03*(i%2));e=(np.sin(ang)*L*.98,.42+np.cos(ang)*L*.86,-.46-.05*(i%2))
        p.bone(t,'body',b);p.bone(t+'b',t,m);p.add(Cap(b,m,.034,.072),t,W,.02);p.add(Cap(m,e,.078,.012),t+'b',W,.02)
    legs(p,('FL','FR','BL','BR'),((.075,.25,.13),(-.075,.25,.13),(.085,.26,-.13),(-.085,.26,-.13)),((.078,.14,.13),(-.078,.14,.13),(.095,.15,-.11),(-.095,.15,-.11)),((.078,.042,.135),(-.078,.042,.135),(.088,.042,-.15),(-.088,.042,-.15)),(.064,.044,.036),W,K)
    p.eyes=[['head',[.082,.585,.325],.040,0xff4a34],['head',[-.082,.585,.325],.040,0xff4a34]]
    def paint(v,N,C,E,Rr):
        nz=noise(v,14)*.05;leg=sst(.17,.08,v[:,1]+nz)*(v[:,2]>-.24);C=lerp(C,hexc(K),leg)
        ear=sst(.80,.87,v[:,1]+nz)*(v[:,2]>.05);C=lerp(C,hexc(K),ear)
        d=np.hypot(v[:,0],v[:,1]-.40)*(v[:,2]<-.24);t=sst(.47,.58,d+nz);C=lerp(C,hexc(M),t);E=np.maximum(E,t*.42)
        # alın mührü ve yanak çizgileri
        f=(v[:,2]>.27)&(v[:,1]>.55);x,y=np.abs(v[:,0]),v[:,1];s1=np.where(f,sst(.013,.007,np.abs(np.hypot(x,y-.655)-.026)),0);s2=np.where(f&(y>.675),sst(.012,.005,np.abs(x-(y-.675)*.55)),0)
        c=(v[:,2]>.18)&(v[:,2]<.36)&(y>.47)&(y<.56);s3=np.where(c,sst(.010,.004,np.abs((y-.515)-(x-.13)*.28))*sst(.10,.13,x),0)
        s=np.maximum(np.maximum(s1,s2),s3);C=lerp(C,hexc(0xc4271f),s);E=np.maximum(E,s*.55)
        C=lerp(C,hexc(G_),sst(.35,1,N[:,1])*.30*(1-t));return C,E,Rr
    p.paint=paint;p.bake(((-.66,-.02,-.60),(.66,1.02,.49)),.0080,15000)
def kaplumbaga():
    p=Pet('kaplumbaga',1);S=0x5d7a55;Y=0xc2b27a;T=0x4a4036;K=0x5fe0d0
    p.bone('body','root',(0,.26,0));p.bone('neck','body',(0,.24,.24));p.bone('head','neck',(0,.33,.38));p.bone('jaw','head',(0,.28,.42));p.bone('tail','body',(0,.17,-.30))
    p.add(Ell((0,.215,0),(.265,.105,.315)),'body',Y,.03);p.add(Ell((0,.30,-.02),(.335,.235,.375)),'body',T,.0)
    p.add(Ell((0,.215,-.01),(.375,.052,.415)),'body',0x6b5a44,.03)
    # kabuk pulları ve kristaller
    for ring,(n,el,s) in enumerate([(1,1.57,.15),(6,.92,.135),(10,.40,.115)]):
        for i in range(n):
            a=i/n*6.283+ring*.4;c=(np.cos(a)*np.cos(el)*.300,.30+np.sin(el)*.215,np.sin(a)*np.cos(el)*.340-.02);p.add(Rock(c,(s,.055,s),30+i+ring*20,(np.cos(el)*np.sin(a)*1.15,0,-np.cos(el)*np.cos(a)*1.15),9,.86),'body',0x7a6248 if (i+ring)%2 else 0x665340,.010,0,.6)
    g=np.random.default_rng(8)
    for i in range(12):
        a=i*2.4;r=.05+.17*np.sqrt(i/12);h=(.27-.8*r)*g.uniform(.75,1.15);b=np.array([np.cos(a)*r,.47-.55*r*r/.12*.1,np.sin(a)*r-.05]);t=b+np.array([np.cos(a)*r*.9,h,np.sin(a)*r*.9]);p.add(Cap(b,lerp(b[None],t[None],np.array([.72]))[0],.036,.030),'body',K,.004,.55,.15);p.add(Cap(lerp(b[None],t[None],np.array([.70]))[0],t,.030,.003),'body',0xc9fff6,.003,.75,.12)
    p.add(Cap((0,.22,.22),(0,.32,.37),.090,.092),'neck',S,.04);p.add(Ell((0,.365,.44),(.142,.125,.150)),'head',S,.05);p.add(Ell((0,.335,.535),(.090,.066,.072)),'head',S,.04);p.add(Ell((0,.292,.50),(.080,.036,.090)),'jaw',Y,.015);p.add(Cap((0,.345,.60),(0,.312,.622),.022,.006),'head',0x3b3428,.02,0,.4)
    for x in(1,-1):
        p.add(Ell((x*.092,.440,.485),(.050,.018,.060),(0,0,-x*.30)),'head',0x445c41,.02)
        for j,(y,z) in enumerate([(.455,.40),(.43,.33)]):p.add(Cap((x*.085,y,z),(x*(.115+.02*j),y+.055,z-.045),.022,.003),'head',K,.012,.45,.2)
    p.add(Cap((0,.18,-.30),(0,.10,-.46),.055,.012),'tail',S,.03)
    legs(p,('FL','FR','BL','BR'),((.22,.19,.20),(-.22,.19,.20),(.21,.18,-.20),(-.21,.18,-.20)),((.29,.12,.25),(-.29,.12,.25),(.27,.11,-.25),(-.27,.11,-.25)),((.31,.055,.27),(-.31,.055,.27),(.29,.055,-.27),(-.29,.055,-.27)),(.092,.080,.066),S,S)
    for x in(1,-1):
        for z,n in((.40,'F'),(-.15,'B')):
            for o in(-.045,0,.045):p.add(Cap((x*(.31 if n=='F' else .29)+o,.045,z-.02),(x*(.31 if n=='F' else .29)+o,.018,z+.025),.018,.004),n+('L2' if x>0 else 'R2'),0xe5dcb8,.006,0,.4)
    p.eyes=[['head',[.098,.395,.508],.040,0x3fe9d4],['head',[-.098,.395,.508],.040,0x3fe9d4]]
    def paint(v,N,C,E,Rr):
        sk=(E<.05)&((v[:,2]>.32)|(v[:,1]<.17));C=np.where(sk[:,None],lerp(C,hexc(0x3d5a3e),sst(.55,.72,noise(v,17))*.75),C);m=sst(.45,.75,noise(v,8))*sst(.4,.9,N[:,1])*(v[:,1]>.30)*(E<.1)*(v[:,2]<.34);C=lerp(C,hexc(0x587a35),m*.8);return C,E,Rr
    p.paint=paint;p.bake(((-.44,-.02,-.50),(.44,.82,.66)),.0078,15000)
def orumcek():
    p=Pet('orumcek',3);B=0x2a2532;D=0x151219;P_=0xa24bff
    p.bone('body','root',(0,.30,.05));p.bone('ab','body',(0,.32,-.08));p.bone('head','body',(0,.30,.20));p.bone('fangL','head',(.04,.26,.33));p.bone('fangR','head',(-.04,.26,.33))
    p.add(Ell((0,.30,.06),(.155,.105,.165)),'body',B,.03);p.add(Ell((0,.42,-.27),(.235,.215,.275),(.22,0,0)),'ab',B,.02);p.add(Ell((0,.31,.225),(.135,.110,.115)),'head',B,.04)
    for i in range(5):p.add(Ell((0,.34+.02*i,-.50+.0*i),(.05-.008*i,.03,.05)),'ab',D,.02) if i<2 else None
    g=np.random.default_rng(4)
    for i in range(9):
        a=-.9+i*.225;z=-.27+np.sin(a)*.24;y=.42+np.cos(a)*.215
        for x in(.0,.085,-.085):
            if x and i%2:continue
            h=.12 if x==0 else .075;n=V(x*2.2,np.cos(a),np.sin(a));n/=np.linalg.norm(n);b=V(x,y-.02-abs(x)*.25,z);p.add(Cap(b,b+n*h,.024,.003),'ab',P_,.008,.60,.15)
    for x in(1,-1):
        f='fangL' if x>0 else 'fangR';p.add(Ell((x*.045,.255,.325),(.040,.050,.042)),f,D,.015);p.add(Cap((x*.045,.225,.345),(x*.030,.135,.375),.022,.003),f,0xd8c7ff,.008,.25,.2)
        p.add(Cap((x*.07,.24,.30),(x*.105,.17,.41),.020,.016),'head',B,.015)
        for i in range(4):
            n=('L' if x>0 else 'R')+str(i);a=(-.95+i*.60);dx,dz=np.cos(a),-np.sin(a);h=(x*.125,.29,.13-i*.055);k=(x*(.125+.27*dx),.50-.02*abs(i-1.5),h[2]+.27*dz);m=(x*(.125+.45*dx),.24,h[2]+.45*dz);e=(x*(.125+.52*dx),.012,h[2]+.53*dz)
            p.bone(n,'body',h);p.bone(n+'b',n,k);p.add(Cap(h,k,.040,.032),n,B,.02);p.add(Ell(k,(.040,.040,.040)),n,D,.012);p.add(Cap(k,m,.036,.026),n+'b',B,.012);p.add(Ell(m,(.030,.030,.030)),n+'b',P_,.006,.45,.2);p.add(Cap(m,e,.027,.004),n+'b',D,.010)
            p.add(Cap((np.array(h)*.35+np.array(k)*.65),(np.array(h)*.35+np.array(k)*.65)+V(0,.055,0),.016,.003),n,P_,.006,.35,.2)
    ey=[(.052,.345,.322,.036),(.102,.335,.282,.024),(.030,.395,.292,.020),(.082,.388,.262,.017)]
    p.eyes=[['head',[x*a,b,c],r,0xd06bff if i else 0xff4d6b] for i,(a,b,c,r) in enumerate(ey) for x in(1,-1)]
    def paint(v,N,C,E,Rr):
        ab=v[:,2]<-.06;x=np.abs(v[:,0]);s=np.where(ab&(v[:,1]>.2),sst(.018,.008,np.abs(x-.10-.035*np.sin(v[:,2]*26))),0)*sst(.0,.4,N[:,1]);C=lerp(C,hexc(0x7a35d8),s);E=np.maximum(E,s*.5);C=lerp(C,hexc(0x4b3f63),sst(.55,.8,noise(v,16))*.5*(E<.1));return C,E,np.where(E<.1,.34+.2*noise(v,20),Rr)
    p.paint=paint;p.bake(((-.70,-.02,-.72),(.70,.72,.66)),.0080,15000)
def golem():
    p=Pet('golem',2);S=0x6f6a66;D=0x47423f;K=0xff7a22
    p.bone('body','root',(0,.34,0));p.bone('head','body',(0,.60,.04));p.bone('AL','body',(.24,.52,0));p.bone('AR','body',(-.24,.52,0));p.bone('AL2','AL',(.33,.36,.03));p.bone('AR2','AR',(-.33,.36,.03));p.bone('FL','root',(.11,.22,0));p.bone('FR','root',(-.11,.22,0))
    p.add(Rock((0,.44,0),(.245,.215,.185),1,n=15),'body',S,.0);p.add(Rock((0,.29,0),(.165,.11,.145),2),'body',D,.012);p.add(Ell((0,.40,.0),(.17,.17,.165)),'body',K,.0,.9,.3)
    p.add(Rock((0,.66,.055),(.185,.150,.165),4,n=15,cut=.84),'head',S,.0);p.add(Rock((0,.735,.13),(.175,.040,.095),5,(.25,0,0)),'head',D,.006);p.add(Rock((0,.585,.115),(.120,.055,.095),6),'head',D,.006)
    for i,(x,z,h) in enumerate([(0,.02,.17),(.075,-.02,.12),(-.08,-.01,.135),(.02,-.08,.10)]):p.add(Cap((x,.75,z),(x*1.6,.75+h*.70,z*1.6-.02),.034,.026),'head',K,.004,.70,.15);p.add(Cap((x*1.55,.75+h*.68,z*1.55-.02),(x*1.9,.75+h,z*1.9-.03),.026,.003),'head',0xffd27a,.003,.9,.12)
    for x in(1,-1):
        n='L' if x>0 else 'R'
        p.add(Rock((x*.275,.545,0),(.115,.100,.110),7+x),'A'+n,S,.0);p.add(Cap((x*.27,.52,0),(x*.335,.36,.03),.050,.045),'A'+n,K,.0,.75,.3);p.add(Rock((x*.315,.44,.015),(.070,.075,.070),12+x),'A'+n,D,.0)
        p.add(Rock((x*.355,.29,.045),(.095,.120,.095),15+x),'A'+n+'2',S,.0);p.add(Rock((x*.365,.165,.065),(.088,.075,.092),18+x),'A'+n+'2',D,.0);p.add(Rock((x*.33,.18,.135),(.034,.044,.036),21+x),'A'+n+'2',S,.004)
        p.add(Rock((x*.115,.165,.0),(.088,.105,.088),24+x),'F'+n,S,.0);p.add(Rock((x*.120,.058,.025),(.100,.066,.125),27+x),'F'+n,D,.0);p.add(Cap((x*.10,.25,0),(x*.115,.10,0),.045,.045),'F'+n,K,.0,.7,.3)
        for i in range(2):p.add(Cap((x*(.29+.035*i),.60,-.02+.05*i),(x*(.33+.05*i),.70-.02*i,-.04+.06*i),.022,.003),'A'+n,K,.004,.75,.15)
    p.eyes=[['head',[.068,.668,.205],.034,0xffc14a],['head',[-.068,.668,.205],.034,0xffc14a]]
    def paint(v,N,C,E,Rr):
        st=E<.1
        # göğüs mührü ve ince kor damarları
        x,y=np.abs(v[:,0]),v[:,1];f=(v[:,2]>.08)&(y>.33)&(y<.56);r=np.abs(np.hypot(x,y-.45)-.062);s=np.where(f,np.maximum(sst(.013,.006,r),np.maximum(sst(.012,.005,x)*sst(.075,.06,np.abs(y-.45)),sst(.011,.005,np.abs(y-.45-(x-.03)*.6))*(x<.06))),0)
        g=np.abs(noise(v,7.5)-.5);vn=sst(.020,.006,g)*st*.85;s=np.maximum(s,vn);C=lerp(C,hexc(0xff8a2a),s);E=np.maximum(E,s*.8)
        m=sst(.48,.72,noise(v,6))*sst(.45,.9,N[:,1])*st;C=lerp(C,hexc(0x5c7434),m*.85);return C,E,Rr
    p.paint=paint;p.bump=lambda q:(noise(q,13)-.5)*.012;p.bake(((-.50,-.02,-.26),(.50,.98,.30)),.0075,15000)
for n in(sys.argv[1:] or ['ejder','tilki','kaplumbaga','orumcek','golem']):globals()[n]()
