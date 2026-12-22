import sys,numpy as np
from govde import *; import boya as B; from yaz import write
D=np.pi/180
class Suit(Model):
    def __init__(s,cls,body,headMin):
        super().__init__(body,1); b=body;a=b.at;s.cls=cls;s.hm=headMin; s.hip=a['Hips'][1]; H=s.H=b.H
        tor=b.group('Hips','Spine','Neck','LeftShoulder','RightShoulder'); s.mt=tor|b.group('LeftUpLeg','RightUpLeg')&(b.P[:,1]>s.hip-.10)
        cz=lambda y:(b.P[tor&(np.abs(b.P[:,1]-y)<.03)][:,2]); ys=np.linspace(s.hip-.09,headMin-.005,14); zz=[]
        for y in ys: q=cz(max(y,s.hip-.02)); zz.append((np.percentile(q,3)+np.percentile(q,97))/2)
        zz=gaussian_filter1d(np.array(zz),1.5,mode='nearest'); zz[-2:]=(a['Neck'][2]+.005)
        s.t=Tube(b,[[a['Hips'][0],y,z] for y,z in zip(ys,zz)],s.mt,rows=56,cols=64,rmax=.34); s.y0=ys[0]
        s.L={}
        for S,sg in (('Left',1),('Right',-1)):
            A,F,Hn=a[S+'Arm'],a[S+'ForeArm'],a[S+'Hand']; m=b.group(S+'Arm',S+'ForeArm')|(b.group(S+'Hand')&(np.linalg.norm(b.P-Hn,axis=1)<.06))|b.group(S+'Shoulder')&(np.abs(b.P[:,0])>abs(A[0])*.8)
            st=A+(F-A)*-.12; arm=Tube(b,[st,A+(F-A)*.4,F,F+(Hn-F)*.5,Hn+(Hn-F)*.02],m,sg,48,36,1.4,.16); arm.elbow=np.linalg.norm(F-st)
            U,K,Ft=a[S+'UpLeg'],a[S+'Leg'],a[S+'Foot']; ml=b.group(S+'UpLeg',S+'Leg',S+'Foot'); c0=U+np.array([0,.02,0]); y1=Ft[1]-.02
            leg=Tube(b,[c0,(U+K)/2+[0,0,.0],K,(K+Ft)/2,[Ft[0],y1,Ft[2]]],ml,sg,56,40,1.4,.2); leg.knee=np.linalg.norm(K-c0)
            if cls!='mag': # bol pantolon ve etek yerine gerçek bacak ölçüsü
                k_=leg.knee/leg.len; q=leg.t/leg.len; g=dict(war=[.105,.092,.070,.071,.050],spi=[.092,.074,.054,.056,.037])[cls]; r=np.interp(q,[0,k_*.5,k_,k_+(1-k_)*.32,1],g); r=gaussian_filter1d(r,2,mode='nearest')[:,None]*(1+.06*np.cos(leg.th*2))[None]-.012*0; back=.010*np.exp(-((q-k_-(1-k_)*.3)/.12)**2)[:,None]*np.maximum(-np.cos(leg.th),0)[None]; f=ss(.0,.30,q)[:,None] if cls=='war' else ss(-.1,.12,q)[:,None]; leg.R=leg.R*(1-f)+np.minimum(leg.R,r+back)*f if cls=='war' else leg.R*(1-f)+(r+back)*f
            s.L[S]=dict(arm=arm,leg=leg,sg=sg,ma=m,ml=ml,A=A,F=F,Hn=Hn,U=U,K=K,Ft=Ft)
    H=property(lambda s:s._h,lambda s,v:setattr(s,'_h',v))
    ty=lambda s,y:y-s.y0
    def onto(s,tube,T,TH,off):
        R=tube.r(T,TH)+off; return tube.pos(T,TH,R),R
    def outv(s,tube,T,TH): return tube.pos(T,TH,np.full_like(T,.2))-tube.pos(T,TH,np.full_like(T,.1))
    # ---- iç giysi: boyundan bileğe açık yer bırakmaz
    def under(s,body,arm,leg,boot,off=.004,belt=None):
        t=s.t; T,TH=np.meshgrid(np.linspace(.0,t.len,40),np.linspace(-np.pi,np.pi,53),indexing='ij'); P,R=s.onto(t,T,TH,off)
        s.grid(P,np.stack([(TH+np.pi)*.17,T],-1)*[1,-1]+[0,t.len],s.near(P,s.mt,'t'),body,out=s.outv(t,T,TH),closed=True)
        for S,l in s.L.items():
            for k,tb,rows,cols,pt,rm in (('arm',l['arm'],30,29,arm,.05),('leg',l['leg'],34,33,leg,.075)):
                T,TH=np.meshgrid(np.linspace(0,tb.len*(1 if k=='leg' else .985),rows),np.linspace(-np.pi,np.pi,cols),indexing='ij');P,R=s.onto(tb,T,TH,off if k=='leg' else off*.8); s.grid(P,np.stack([(TH+np.pi)*rm,T],-1),s.near(P,l['ma' if k=='arm' else 'ml'],S+k),pt,out=s.outv(tb,T,TH),closed=True)
            b=s.b; m=b.group(S+'Foot',S+'Toe')|(b.group(S+'Leg')&(b.P[:,1]<l['Ft'][1]+.05)); m&=(np.linalg.norm((b.P-l['Ft'])[:,[0,2]]*[1,.45],axis=1)<(.075 if s.cls=='spi' else .12)); s.raw(m,dict(war=.012,mag=.006,spi=.004)[s.cls],boot,smooth=dict(war=14,mag=0,spi=0)[s.cls])
            tb=l['leg'];T,TH=np.meshgrid(np.linspace(tb.len-.075,tb.len+.012,7),np.linspace(-np.pi,np.pi,29),indexing='ij');P,R=s.onto(tb,T,TH,.012); s.plate(P,s.bone(P,**{S+'Leg':(ss(tb.len+.01,tb.len-.05,T)).reshape(-1)+.001,S+'Foot':(1-ss(tb.len+.01,tb.len-.05,T)).reshape(-1)}),boot,boot,.0045,out=s.outv(tb,T,TH),edges='t')
    def wt(s,y,extra=0):
        a=s.b.at; y=np.asarray(y).reshape(-1); h=[a['Hips'][1],a['Spine'][1],a['Spine1'][1],a['Spine2'][1]]; h=[h[0]+.02,h[1]+.02,h[2]+.03,h[3]+.02]; A=np.zeros((len(y),len(s.b.bones)))
        for k,n in enumerate(['Hips','Spine','Spine1','Spine2']): e=np.zeros(4);e[k]=1; A[:,s.b.ix(n)]=np.interp(y,h,e)
        return A
    def torso_plate(s,y0,y1,th0,th1,off,paint,edge,n=16,m=26,shape=None,er=.0045,edges='tblr',ycut=None,rigid=1.):
        t=s.t; TH=np.linspace(th0,th1,m)[None]*np.ones((n,1)); k=np.linspace(0,1,n)[:,None]; q=(TH-(th0+th1)/2)/((th1-th0)/2)
        a,b=(y1,y0); top=a+(ycut[0](q) if ycut else 0); bot=b+(ycut[1](q) if ycut else 0); Y=top+(bot-top)*k; T=s.ty(Y); o=off+(shape(q,k*np.ones_like(TH)) if shape else 0)
        P,R=s.onto(t,T,TH,o); A=s.wt(P[...,1]); 
        if rigid<1: A=A*rigid+s.near(P,s.mt,'t')*(1-rigid)
        return s.plate(P,A,paint,edge,er,out=s.outv(t,T,TH),edges=edges),P
    def limb_plate(s,S,k,t0,t1,th0,th1,off,paint,edge,w,n=12,m=18,shape=None,er=.004,edges='tblr',cut=None):
        l=s.L[S];tb=l[k];TH=np.linspace(th0,th1,m)[None]*np.ones((n,1));f=np.linspace(0,1,n)[:,None];q=(TH-(th0+th1)/2)/((th1-th0)/2); a=t0+(cut[0](q) if cut else 0);b=t1+(cut[1](q) if cut else 0);T=a+(b-a)*f; o=off+(shape(q,f*np.ones_like(TH)) if shape else 0)
        P,R=s.onto(tb,T,TH,o)
        if k=='leg': R=np.maximum(gaussian_filter1d(gaussian_filter1d(R,2.6,axis=0,mode='nearest'),2.6,axis=1,mode='nearest'),R-.004)+.002; P=tb.pos(T,TH,R)
        W=w(P,f*np.ones_like(TH)) if callable(w) else s.bone(P,**{S+k2:v for k2,v in w.items()}); return s.plate(P,W,paint,edge,er,out=s.outv(tb,T,TH),edges=edges),P
    def dome(s,S,layers,paint,edge,pole=(.62,.78,0),size=1.,psi=150,off=.014,shift=(0,0,0),n=7,m=30,er=.0045,taper=.0,crest=None):
        """Omuzluk: gövde ve kol ölçülerek etrafına kurulan katmanlı kubbe."""
        l=s.L[S];b=s.b;sg=l['sg'];C=l['A']+np.array([shift[0]*sg,shift[1],shift[2]]); p=unit(np.array([pole[0]*sg,pole[1],pole[2]],float)); f=unit(np.array([0,0,1.])-p*p[2]); x=np.cross(p,f); x*=np.sign(x[0]*sg) # x: dışa-aşağı
        T=b.tris(l['ma']|b.group(S+'Shoulder')|b.group('Spine2')); r0=None; last=[]
        psis=np.linspace(-psi,psi,m)*D
        for k,(a0,a1,fl,pt) in enumerate(layers):
            al=np.linspace(a0,a1,n)*D; AL,PS=np.meshgrid(al,psis,indexing='ij'); AL=AL*(1-taper*np.abs(PS/(psi*D))**3)
            d=np.cos(AL)[...,None]*p+np.sin(AL)[...,None]*(np.cos(PS)[...,None]*x+np.sin(PS)[...,None]*f)
            R=rays(np.repeat(C[None],n*m,0),d.reshape(-1,3),T,.22).reshape(n,m); R=np.where(np.isnan(R),np.nanmedian(R),R); R=gaussian_filter1d(gaussian_filter1d(R,2.5,axis=1),1.5,axis=0); R=np.maximum(R,np.nanpercentile(R,45)*.96)+off*size
            g=np.linspace(0,1,n)[:,None]; R=R+fl*g**2+(len(layers)-k)*.0028
            if crest: R=R+crest(PS,AL,k)
            P=C+d*R[...,None]; w=np.clip((np.degrees(AL)-10)/90,0,1); W=s.bone(P,**{S+'Shoulder':(.62-.42*w).reshape(-1),S+'Arm':(.38+.42*w).reshape(-1)}); s.plate(P,W,pt or paint,edge,er,out=d,edges='tb' if psi>=178 else 'tblr'); last.append((P,W.reshape(n,m,-1),d))
        return last
    def skirt(s,y0,y1,th0,th1,flare,paint,edge,n=14,m=14,off=.014,er=.004,edges='blr',cut=None,leg=.78,wave=0,shin=.0,mid=False):
        """Kalçadan sarkan parça: bacakla birlikte hareket eder."""
        b=s.b; T=b.tris(b.group('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','Hips')); TH=np.linspace(th0,th1,m)[None]*np.ones((n,1)); k=np.linspace(0,1,n)[:,None]*np.ones((1,m)); q=(TH-(th0+th1)/2)/((th1-th0)/2)
        Y=y0+(y1-y0+(cut(q) if cut else 0))*k; c=np.stack([np.full_like(Y,s.t.C[0,0]),Y,np.full_like(Y,np.interp(y0,s.t.C[:,1],s.t.C[:,2]))],-1); d=np.stack([np.sin(TH),0*TH,np.cos(TH)],-1)
        R=rays(c.reshape(-1,3),d.reshape(-1,3),T,.4).reshape(n,m); top=s.t.r(s.ty(np.maximum(Y,s.y0)),TH); R=np.where(np.isnan(R),0,R); R=np.maximum(R,np.where(k<.35,top,0)); R=np.maximum.accumulate(R,0); R=gaussian_filter1d(gaussian_filter1d(R,1.6,axis=0,mode='nearest'),1.4,axis=1,mode='nearest')+off+flare*k**1.25+wave*np.sin(TH*9)*k
        P=c+d*R[...,None]; sx=np.sin(TH); sd=.5+.5*np.clip(sx*(1.15 if not mid else .7),-1,1); lw=leg*ss(.0,.75,k); sh=shin*ss(.5,1,k)
        W=s.bone(P,Hips=(1-lw).reshape(-1),LeftUpLeg=(lw*sd*(1-sh)).reshape(-1),RightUpLeg=(lw*(1-sd)*(1-sh)).reshape(-1),LeftLeg=(lw*sd*sh).reshape(-1),RightLeg=(lw*(1-sd)*sh).reshape(-1))
        return s.plate(P,W,paint,edge,er,out=d,edges=edges),P
    def belt(s,y,h,off,paint,edge,buckle,gemp=None,r=.03):
        s.torso_plate(y-h/2,y+h/2,-np.pi,np.pi,off,paint,edge,n=4,m=56,edges='tb',er=.0032)
        P=s.t.pos(np.array([s.ty(y)]),np.array([0.]),s.t.r(np.array([s.ty(y)]),np.array([0.]))+off+.004)[0]; W=s.wt([y]); a=np.linspace(0,2*np.pi,25); k=np.linspace(.0,1,5)[:,None]
        Q=P+np.stack([np.cos(a)[None]*k*r*1.15,np.sin(a)[None]*k*r,(.011*(1-k**2))*np.ones_like(a)[None]],-1); s.grid(Q,np.stack([np.cos(a)[None]*k*r+r,np.sin(a)[None]*k*r+r],-1),np.repeat(W,Q.shape[0]*Q.shape[1],0),buckle,out=np.tile([0,0,1.],(5,25,1))); s.trim(Q[-1],np.repeat(W,25,0),edge,.0045,out=np.tile([0,0,1.],(25,1)))
        if gemp: s.stud(P+[0,0,.009],[0,0,1],W,gemp,r*.42,.7,12)
    def strap(s,tube,ma,key,t,h,off,paint,edge=None,m=28):
        T,TH=np.meshgrid(np.linspace(t-h/2,t+h/2,4),np.linspace(-np.pi,np.pi,m),indexing='ij');P,R=s.onto(tube,T,TH,off+.003*np.sin(np.linspace(0,np.pi,4))[:,None]); s.plate(P,s.near(P,ma,key),paint,edge,.003,out=s.outv(tube,T,TH),edges='tb')
    def collar(s,y0,y1,th0,off0,off1,paint,edge,n=8,m=30,cut=None):
        """Yakalık ya da dik yaka; önü açık bırakılabilir."""
        TH=np.linspace(th0,2*np.pi-th0,m)[None]*np.ones((n,1)); k=np.linspace(0,1,n)[:,None]*np.ones((1,m)); q=(TH-np.pi)/(np.pi-th0+1e-6); top=y1+(cut(q) if cut else 0); Y=y0+(top-y0)*k; T=np.clip(s.ty(Y),0,s.t.len); r=s.t.r(T,TH); rn=s.t.r(np.full_like(T,s.t.len*.985),TH); r=np.where(k>.3,rn+(r-rn)*np.clip((.6-k)/.3,0,1),r); r=gaussian_filter1d(r,1.2,axis=0,mode='nearest')
        P=s.t.pos(T,TH,r+off0+(off1-off0)*k**1.3); P[...,1]=Y; W=s.bone(P,Spine2=(1-.45*k).reshape(-1),Neck=(.45*k).reshape(-1)); s.plate(P,W,paint,edge,.004,out=s.outv(s.t,T,TH),edges='tblr' if th0>.02 else 'tb'); return P,W
    def sleeve(s,S,t0,t1,flare,paint,edge,drop=.05,n=14,m=26,off=.008):
        """Bol kol."""
        l=s.L[S];tb=l['arm'];T,TH=np.meshgrid(np.linspace(t0,t1,n),np.linspace(-np.pi,np.pi,m),indexing='ij');k=(T-t0)/(t1-t0);P,R=s.onto(tb,T,TH,off+flare*k**1.7); P=P+np.stack([0*k,-drop*k**1.8*(.35+.65*(R/R.max())),0*k-drop*.15*k**2],-1); w=ss(tb.elbow-.05,tb.elbow+.05,T); W=s.bone(P,**{S+'Arm':(1-w).reshape(-1),S+'ForeArm':w.reshape(-1)}); s.plate(P,W,paint,edge,.0045,out=s.outv(tb,T,TH),edges='b')
    def knee(s,S,paint,edge,off=.017,h=.075,sp=None):
        l=s.L[S];k=l['leg'].knee; g,P=s.limb_plate(S,'leg',k-h,k+h*.8,-75*D,75*D,off,paint,edge,{'UpLeg':.45,'Leg':.55},11,16,shape=lambda q,f:.016*np.exp(-(q/.45)**2-((f-.52)/.28)**2),cut=(lambda q:.030*q**2,lambda q:-.030*q**2))
        if sp: c=P[5,8]; s.spike(c-np.array([0,0,.004]),[0,.12,1],s.bone(c[None],**{S+'UpLeg':.45,S+'Leg':.55}),sp[0],sp[1],sp[2],bend=[0,sp[2]*.35,0])
    def greave(s,S,paint,edge,off=.011,ridge=.010,top=.05,bot=.03,span=118,m=22,cut=None):
        tb=s.L[S]['leg']; return s.limb_plate(S,'leg',tb.knee+top,tb.len-bot,-span*D,span*D,off,paint,edge,{'Leg':1.},14,m,shape=lambda q,f:ridge*np.exp(-(q/.16)**2)*(1-.3*f),cut=cut or (lambda q:.028*np.abs(q)**1.5,lambda q:-.02*np.abs(q)))
    def bracer(s,S,paint,edge,off=.010,t0=.05,t1=.045,span=165,ridge=.007,cut=None,flare=.006):
        tb=s.L[S]['arm']; return s.limb_plate(S,'arm',tb.elbow+t0,tb.len-t1,-span*D,span*D,off,paint,edge,{'ForeArm':1.},10,24,shape=lambda q,f:ridge*np.exp(-((q-.5)/.16)**2)+flare*(1-f)**2,cut=cut)
    def cuisse(s,S,paint,edge,off=.011,span=100,t0=.10,t1=.09):
        tb=s.L[S]['leg']; return s.limb_plate(S,'leg',t0,tb.knee-t1,(20-span)*D,(20+span)*D,off,paint,edge,{'UpLeg':1.},12,20,shape=lambda q,f:.006*np.exp(-(q/.3)**2),cut=(lambda q:.02*q,lambda q:-.03*np.abs(q)))
    def sabaton(s,S,paint,edge,off=.016,lames=5,span=84,er=.0032):
        """Ayak üstünü örten, üst üste binen levhalar."""
        l=s.L[S];b=s.b;m=b.group(S+'Foot',S+'Toe');T=b.tris(m);Q=b.P[m];z0=l['Ft'][2]+.012;z1=np.percentile(Q[:,2],99.5)+.002;x=lambda z:np.interp(z,[z0,z1],[l['Ft'][0],np.median(Q[Q[:,2]>z1-.05][:,0])]);toe=b.at[S+'ToeBase'][2] if S+'ToeBase' in b.at else z1-.06
        ZZ=np.linspace(z0,z1-.004,22);th=np.linspace(-span,span,19)*D;c=np.array([[x(z),.018,z] for z in ZZ]);d=np.stack([np.sin(th),np.cos(th),0*th],1)
        R=rays(np.repeat(c,19,0),np.tile(d,(22,1)),T,.2).reshape(22,19)
        for i in range(22):
            n=np.isnan(R[i]); R[i]=np.interp(th,th[~n],R[i][~n]) if (~n).any() else R[i-1]
        R=gaussian_filter1d(gaussian_filter1d(R,2.2,axis=1,mode='nearest'),2,axis=0,mode='nearest'); h=(z1-z0)/lames
        for k in range(lames):
            a,e=z0+h*k-.004,min(z1+.004,z0+h*(k+1)+.010); f=np.linspace(0,1,7)[:,None]; Z=a+(e-a)*f+.010*(1-(th[None]/(span*D))**2)*(1 if k<lames-1 else .6)*f; r=np.stack([np.interp(Z[:,j],ZZ,R[:,j]) for j in range(19)],1)+off+.0022*(lames-1-k)+.004*f*(k<lames-1)
            if k==lames-1: r=r*np.interp(f,[0,.6,1],[1,.93,.66])
            P=np.stack([np.interp(Z,ZZ,c[:,0])+np.sin(th)[None]*r,.018+np.cos(th)[None]*r,Z],-1); P[...,1]=np.maximum(P[...,1],.004); w=ss(toe-.02,toe+.03,Z).reshape(-1); s.plate(P,s.bone(P,**{S+'Foot':1-w+1e-4,S+'ToeBase':w}),paint,edge,er,out=np.broadcast_to(np.stack([np.sin(th),np.cos(th),0*th],1)[None],P.shape),edges='b')
    def neck(s,paint,edge,h=.040,off=.0075): s.collar(s.hm-h,s.hm+.004,0,off,off-.001,paint,edge,5,34)
