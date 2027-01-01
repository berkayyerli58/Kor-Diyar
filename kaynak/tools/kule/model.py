"""Topluluk modelini kule yaratığına çevirir: sade ağ (binek/hafif.mjs) → elle okunan eklemler → katı içinde jeodezik ağırlık → hareket.py klipleri → GLB.
 python3 model.py izgara ad…   eklem okumak için ızgaralı ön/yan görüntü (/root/kule/r/iz_ad.jpg)
 python3 model.py yap ad…      oyunun GLB'si (oyun/assets/kule/ad.glb)
Yüksek ayrıntılı ağın yüzey yönü, aynı uv üzerinde sade ağın normal dokusuna pişer. Birim: modelin boyu 1'dir; ayak altı y=0."""
import sys,os,glob,numpy as np,cv2
B=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[B,B+'/../binek'];import glb,iskelet
from PIL import Image,ImageDraw
from scipy.spatial import cKDTree
import model_veri as MV,hareket,yont,importlib.util as iu
_s=iu.spec_from_file_location('binek_doku',B+'/../binek/doku.py');doku=iu.module_from_spec(_s);_s.loader.exec_module(doku)
GEL,SADE,R='/root/kule/gel/','/root/kule/sade/','/root/kule/r/';CIK=B+'/../../../oyun/assets/kule/'
def al(f,yon=0,bas=None):
    d=glb.oku(f);P=d['P']
    if yon:a=np.radians(yon);M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);P=P@M.T;d['N']=d['N']@M.T
    lo,hi=bas if bas is not None else (P.min(0),P.max(0));c=(lo+hi)/2;s=1/(hi[1]-lo[1]);d['P']=(P-[c[0],lo[1],c[2]])*s;d['bas']=(lo,hi);return d
def temiz(ad):
    """pişmiş yüzey: {P,N,U,I,renk,nor,orm,isik}; eksen ve ölçü sade() ile aynıdır"""
    import pisir;m=MV.M[ad];y=m.get('yon',0);ay=m.get('ayna');bas=al(SADE+ad+'.glb',y)['bas'];g=ham(ad);o=pisir.YENI+ad+'.npz';h=None if os.path.exists(o) else al(g,y,bas)
    if h and ay:h=ayna(h)
    def cevir(P):
        if y:a=np.radians(y);P=P@np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]).T
        lo,hi=bas;c=(lo+hi)/2;P=(P-[c[0],lo[1],c[2]])/(hi[1]-lo[1]);return (P*[-1,1,1],True) if ay else (P,False)
    return pisir.pisir(ad,g,m.get('ucy',m['uc'] or 12000),m.get('tex',2048),h,cevir)
def ham(ad):return glob.glob(GEL+'*'+MV.M[ad]['f']+'*.glb')[0]
def ayna(d):d['P']=d['P']*[-1,1,1];d['N']=d['N']*[-1,1,1];d['I']=d['I'][:,[0,2,1]];return d
def sade(ad):d=al(SADE+ad+'.glb',MV.M[ad].get('yon',0));return ayna(d) if MV.M[ad].get('ayna') else d
def izgara(ad,px=900):
    d=sade(ad);S,N,U,_=glb.ornek(d['P'],d['I'],d['N'],d['U'],900000);C=glb.renkler(d['renk'],U)*1.5;lo,hi=S.min(0),S.max(0);im=Image.new('RGB',(px*2,px));J=eklem(ad) if 'J' in MV.M[ad] else None
    for i,y in enumerate(('on','yan')):
        g,f=glb.bak(S,N,C,y,px,(lo,hi));q=ImageDraw.Draw(g,'RGBA')
        for v in np.arange(-1.6,1.61,.05):
            k=(0,0,0,130) if abs(v*10-round(v*10))<1e-6 else (0,0,0,40)
            for a,b,t in(((-9,v,0),(9,v,0),'y'),((v,-9,0),(v,9,0),'x')) if y=='on' else (((0,v,-9),(0,v,9),'y'),((0,-9,v),(0,9,v),'z')):
                a,b=f(a),f(b);q.line([tuple(a),tuple(b)],fill=k)
                if k[3]>50:q.text((2,a[1]-11) if t=='y' else (a[0]+2,px-12),'%.1f'%v,fill=(150,0,0,255))
        if J:
            p={a:x for a,_,x in J}
            for a,u,x in J:
                if u:q.line([tuple(f(p[u])),tuple(f(x))],fill=(0,255,255,230),width=3)
            for a,u,x in J:z=f(x);q.ellipse([z[0]-4,z[1]-4,z[0]+4,z[1]+4],fill=(255,0,255,255))
        im.paste(g,(px*i,0))
    if MV.M[ad].get('ust'):
        for k,(a,b) in enumerate(MV.M[ad]['ust']):
            q=(S[:,1]>a)&(S[:,1]<b);g,f=glb.bak(S[q],N[q],C[q],'ust',px,(lo,hi));D=ImageDraw.Draw(g,'RGBA')
            for v in np.arange(-.5,.51,.05):
                for u,w in(((-9,0,v),(9,0,v)),((v,0,-9),(v,0,9))):u,w=f(u),f(w);D.line([tuple(u),tuple(w)],fill=(0,0,0,130 if abs(v*10-round(v*10))<1e-6 else 40))
            for v in np.arange(-.5,.51,.1):D.text((f((v,0,0))[0]+2,px-12),'%.1f'%v,fill=(150,0,0,255));D.text((2,f((0,0,v))[1]-11),'z%.1f'%v,fill=(150,0,0,255))
            g.save(R+f'ust_{ad}_{k}.jpg',quality=88)
    im.save(R+f'iz_{ad}.jpg',quality=88);print(ad,len(d['I']),S.min(0).round(2),S.max(0).round(2))
# ---------------------------------------------------------------- iskelet
_orn={}
def derin(ad,x,y):
    """z verilmeyen eklem: modelin o noktadaki en kalabalık öbeğinin orta derinliği"""
    if ad not in _orn:d=sade(ad);_orn[ad]=glb.ornek(d['P'],d['I'],d['N'],d['U'],400000)[0]
    S=_orn[ad];r=.018
    while 1:
        z=np.sort(S[np.hypot(S[:,0]-x,S[:,1]-y)<r,2])
        if len(z)>60:break
        r*=1.3
    b=np.split(z,np.where(np.diff(z)>.035)[0]+1);b=max(b,key=len);return float((b[0]+b[-1])/2)
def eklem(ad):
    """[ad, üst, konum]. J sözlüğü: gövde (y,z) ya da (x,y,z); uzuvlar sol (+x) verilir, sağ ayrıca verilmezse aynalanır."""
    J=MV.M[ad]['J'];v=lambda q:np.array((q if q[2] is not None else (q[0],q[1],derin(ad,q[0],q[1]))) if len(q)==3 else (0,*q),float);K=[['Kok',None,np.zeros(3)]];a=lambda n,u,q:K.append([n,u,v(q)]);dort=MV.M[ad].get('tur')=='dort'
    a('Kalca','Kok',J['kalca']);a('Bel','Kalca',J['bel']);a('Gogus','Bel',J['gogus']);u='Gogus'
    for i,q in enumerate(J['boyun']):n='Boyun'+('' if i==0 else str(i+1));a(n,u,q);u=n
    a('Bas',u,J['bas'])
    if 'cene' in J:a('Cene','Bas',J['cene'])
    for s in 'LR':
        m=lambda L:[v(q)*([1,1,1] if s=='L' or L is J.get('kolR') or L is J.get('bacakR') or L is J.get('kanR') or any(L is b for b in J.get('bckR',[])) else [-1,1,1]) for q in L]
        kl=J.get('kol'+s,J.get('kol'))
        if kl is not None:
            q=m(kl);a('Omuz_'+s,'Gogus',q[0]);a('Kol_'+s,'Omuz_'+s,q[1]);a('On_'+s,'Kol_'+s,q[2]);a('El_'+s,'On_'+s,q[3]);a('Par_'+s,'El_'+s,q[4]);dort or a('Par2_'+s,'Par_'+s,q[4]+(q[4]-q[3])*.62)
        if 'kol2' in J:[a(n+s,(u+s if u!='Gogus' else u),x) for n,u,x in zip(('Kol2_','On2_','El2_','Pa2_'),('Gogus','Kol2_','On2_','El2_'),m(J['kol2']))]
        for i,b in enumerate(J.get('bck'+s,[])):q=m(b);a(f'K{i+1}_{s}','Kalca' if b[0][2]<J.get('bolme',-1) else 'Gogus' if b[0][2]>J.get('bolme2',9) else 'Bel',q[0]);a(f'D{i+1}_{s}',f'K{i+1}_{s}',q[1]);a(f'E{i+1}_{s}',f'D{i+1}_{s}',q[2])
        bc=J.get('bacak'+s,J.get('bacak'))
        if bc is not None:q=m(bc);a('But_'+s,'Kalca',q[0]);a('Bld_'+s,'But_'+s,q[1]);a('Ayak_'+s,'Bld_'+s,q[2]);a('Tir_'+s,'Ayak_'+s,q[3])
        if 'kan' in J:
            q=m(J.get('kanR',J['kan']) if s=='R' else J['kan']);
            for i,x in enumerate(q[:-1]):a(f'Kan{i+1}_{s}',f'Kan{i}_{s}' if i else 'Gogus',x)
    for i,q in enumerate(J.get('kuy',[])[:-1]):a(f'Kuy{i+1}',f'Kuy{i}' if i else 'Kalca',q)
    return K
def parcalar(ad,K):
    """ağırlık için kemik doğruları: (kemik, baş, uç)"""
    J=MV.M[ad]['J'];dort=MV.M[ad].get('tur')=='dort';p={k[0]:k[2] for k in K};co={};[co.setdefault(k[1],[]).append(k[0]) for k in K];o=[]
    uc=lambda n,y:p[n]+np.array(y,float)
    for n,u,x in K:
        if n=='Kok':continue
        t=None
        if n=='Kalca':t=(p['Kalca']+p['Bel'])/2;o.append((n,p['Kalca']+(p['Kalca']-t)*.5,t));continue
        if n=='Bel':t=p['Gogus']
        elif n=='Gogus':t=p.get('Boyun',p['Bas'])
        elif n.startswith('Boyun'):t=p[[c for c in co[n] if c[:2] in('Bo','Ba')][0]]
        elif n=='Bas':t=np.array(J['tepe'] if len(J['tepe'])==3 else (0,*J['tepe']),float)
        elif n=='Cene':t=np.array(J['ceneuc'] if len(J['ceneuc'])==3 else (0,*J['ceneuc']),float)
        elif n[:-1]=='Par_' and dort:q=p['El_'+n[-1]];t=x+(x-q)*J.get('parmak',.8)
        elif n[:-1]=='Pa2_':q=p['El2_'+n[-1]];t=x+(x-q)*2.2
        elif n[0]=='E' and n[1].isdigit():t=np.array(J['bck'+n[-1]][int(n[1])-1][3],float)
        elif n[:-1]=='Par2_':q=p['Par_'+n[-1]];t=x+(x-q)*J.get('parmak',1.)
        elif n[:-1]=='Tir_':t=x+np.array([0,-x[1]*.5,J.get('tirnak',.07)])
        elif n[:3]=='Kan':
            q=J.get('kanR',J['kan']) if n[-1]=='R' else J['kan'];i=int(n[3]);t=np.array([*q[i][:2],q[i][2] if q[i][2] is not None else derin(ad,q[i][0]*(1 if n[-1]=='L' or 'kanR' in J else -1),q[i][1])],float)*([1,1,1] if n[-1]=='L' or 'kanR' in J else [-1,1,1])
        elif n[:3]=='Kuy':t=np.array(J['kuy'][int(n[3])] if len(J['kuy'][int(n[3])])==3 else (0,*J['kuy'][int(n[3])]),float)
        else:t=p[co[n][0]]
        o.append((n,x,t))
    return o
def agirlik(ad,d,K):
    m=MV.M[ad];L=parcalar(ad,K);v=iskelet.Vok(d,m.get('coz',.009),m.get('kp',1));KK=[[n,None,a,b] for n,a,b in L];W=iskelet.agirlik(d,KK,v,m.get('us',2.4));adl=[k[0] for k in K];X=np.zeros((len(W),len(K)));
    for i,(n,_,_) in enumerate(L):X[:,adl.index(n)]+=W[:,i]
    P=d['P']
    if 'ayir' in m:# gövdeye ya da bacağa değen ön kol ve el: yarıçapa bölünmüş uzaklık kime yakınsa köşe onundur
        q=m['ayir'];KL=[x for x in L if x[0][:3] in('On_','El_','Par')];GV=[x for x in L if x[0][:4] in('But_','Bld_') or x[0] in('Kalca','Bel','Gogus')]
        def uz(x):n,a,b=x;w=b-a;t=np.clip(((P-a)@w)/(w@w),0,1);return np.linalg.norm(P-a-t[:,None]*w,axis=1)
        ka=np.min([uz(x)/q.get(x[0][:3],q['kol']) for x in KL],0);gv=np.min([uz(x)/(q['but'] if x[0][0]=='B' and x[0][1]!='e' else q['gov']) for x in GV],0);al_=np.isin(adl,[x[0] for x in KL]);kb=(ka<1)&(ka<gv);kol=al_|np.array([a[:4]=='Kol_' for a in adl])
        X[np.ix_(~kb,al_)]*=.0;X[np.ix_(kb,~kol)]=0;t=X.sum(1)==0;X[t,adl.index('Gogus')]=1;X/=X.sum(1,keepdims=True);d['kop']=(kb,ka,gv)
    if 'kbay' in m:# ele değen uyluk: kolun ve bacağın kalınlığına bölünmüş uzaklık kime yakınsa köşe onundur
        uz=lambda x:np.linalg.norm(P-x[1]-np.clip(((P-x[1])@(x[2]-x[1]))/((x[2]-x[1])@(x[2]-x[1])),0,1)[:,None]*(x[2]-x[1]),axis=1);KL=[x for x in L if x[0][:3] in('On_','El_','Par')];BC=[x for x in L if x[0][:4] in('But_','Bld_') or x[0]=='Kalca'];ka=np.min([uz(x) for x in KL],0)/m['kbay'][0];B_=np.stack([uz(x)/m['kbay'][1 if x[0][0]=='B' and x[0]!='Bel' else 2] for x in BC],1);bc=B_.min(1);ko=np.array([x[:3] in('On_','El_','Par') for x in adl]);kol=np.array([x[:4]=='Kol_' for x in adl]);by=np.array([x[:4] in('But_','Bld_') or x=='Kalca' for x in adl]);b=(bc<ka)&(X[:,ko].sum(1)>.05);X[np.ix_(b,ko)]=0;z=b&(X.sum(1)<.2);X[z]=0;X[np.flatnonzero(z),[adl.index(BC[i][0]) for i in B_[z].argmin(1)]]=1;c=(ka<bc)&(ka<1.1)&(X[:,by].sum(1)>.05);X[np.ix_(c,by)]=0;z=c&(X.sum(1)<.2);K_=np.stack([uz(x) for x in KL],1);X[z]=0;X[np.flatnonzero(z),[adl.index(KL[i][0]) for i in K_[z].argmin(1)]]=1;X/=X.sum(1,keepdims=True)
    for pr,on in(('kolr',('On_','El_','Par')),('bacr',('But','Bld','Aya','Tir'))):# pelerin ve etek: kolun ya da bacağın uzağındaki köşe ona bağlanamaz
        if pr not in m:continue
        ko=np.array([x[:3] in on for x in adl]);uz=lambda x:np.linalg.norm(P-x[1]-np.clip(((P-x[1])@(x[2]-x[1]))/((x[2]-x[1])@(x[2]-x[1])),0,1)[:,None]*(x[2]-x[1]),axis=1);KL=[x for x in L if x[0][:3] in on];GV=[x for x in L if x[0][:3]=='Kuy' or x[0] in('Gogus','Bel','Kalca')]+([x for x in L if x[0][:4] in('But_','Bld_')] if pr=='kolr' and not m.get('bacr') else []);uk=np.min([uz(x) for x in KL],0)>m[pr];X[np.ix_(uk,ko)]=0;t=X.sum(1);b=uk&(t<.15);en=np.argmin([uz(x) for x in GV],0);X[b]=0;X[np.flatnonzero(b),[adl.index(GV[i][0]) for i in en[b]]]=1;X/=X.sum(1,keepdims=True)
    if 'bez' in m:# pelerinin elle gösterilen parçası yalnız pelerin kemiklerine bağlıdır
        k=m['bez'](P);GV=[x for x in L if x[0][:3]=='Kuy'];D=np.stack([np.linalg.norm(P-x[1]-np.clip(((P-x[1])@(x[2]-x[1]))/((x[2]-x[1])@(x[2]-x[1])),0,1)[:,None]*(x[2]-x[1]),axis=1) for x in GV],1);D=np.exp(-(D-D.min(1,keepdims=True))/.03);D/=D.sum(1,keepdims=True);X[k]=0
        for i,x in enumerate(GV):X[k,adl.index(x[0])]=D[k,i]
    for kr in m.get('kati',[]):# katı parça: {b: kemik, a,c: doğru, r: yarıçap, n: düzlem normali, t: düzlem kalınlığı}
        a,c=np.array(kr['a'],float),np.array(kr['c'],float);w=c-a;t=np.clip(((P-a)@w)/(w@w),0,1);q=P-a-t[:,None]*w;k=np.linalg.norm(q,axis=1)<kr['r']
        if 'n' in kr:n=np.array(kr['n'],float);n/=np.linalg.norm(n);k&=np.abs(q@n)<kr['t']
        if 'kos' in kr:k&=kr['kos'](P)
        X[k]=0;X[k,adl.index(kr['b'])]=1
    kt=X.max(1)>=1;o,w=iskelet.duzle(P,d['I'],X,m.get('yum',5))
    if m.get('kati'):o[kt,0]=X[kt].argmax(1);w[kt]=[1,0,0,0]
    if MV.M[ad].get('tur')!='dort':# ele değen bacak, etek ya da karşı el: aradaki ince üçgenler kesilir
        dm=np.array(adl)[X.argmax(1)];al=np.zeros(len(dm),int);onk=lambda a:a[:3] in('El_','Par') or a[:3]=='On_'
        for i,t in enumerate('LR'):al[[onk(a) and a[-1]==t for a in dm]]=i+1;al[[a[:4] in('But_','Bld_','Ayak','Tir_') and a[-1]==t for a in dm]]=4+i
        al[np.isin(dm,['Kalca','Bel']) | np.array([a[:3] in('Kuy','Kan') for a in dm])]=3;f=al[d['I']];kol=((f==1)|(f==2)).any(1);bas=(f>=3).any(1);iki=(f==1).any(1)&(f==2).any(1);k=(kol&bas)|iki;d['I']=d['I'][~k];print(ad,'kesilen köprü',int(k.sum()))
    if 'kop' in d:# kolu gövdeye bağlayan ince perde üçgenleri kesilir
        kb,ka,gv=d['kop'];ust=X[:,[a[:4]=='Kol_' or a[:5]=='Omuz_' for a in adl]].sum(1)>.25;I=d['I'];a=kb[I];kes=a.any(1)&~a.all(1)&~ust[I].any(1);d['I']=I[~kes];print(ad,'kesilen perde',kes.sum())
    return o,w
# ---------------------------------------------------------------- doku
def dokular(ad,d):
    m=MV.M[ad];px=m.get('tex',2048);F=lambda x:x.astype('f4')/255;a=F(d['renk'])
    if 'renk' in m:a=np.clip(m['renk'](a,doku),0,1)
    l=a@np.array([.3,.59,.11],'f4');nor=F(d['nor'])
    if d['orm'].size:o=F(d['orm'])
    else:# doku yoksa: koyu ve girintili yer kapalı, parlak yer hafif cilalı
        k=cv2.GaussianBlur(l,(0,0),px/90);ao=np.clip(.62+.38*l/np.maximum(k,.03),.35,1);o=np.stack([ao,np.clip(.86-.28*l,.45,.95),np.zeros_like(l)],2)
    if 'puruz' in m:o[...,1]=np.clip(o[...,1]*m['puruz'][0]+m['puruz'][1],.1,1)
    o[...,2]*=m.get('metal',1.);E=np.zeros_like(a);H,S,V=doku.hsv(a)
    for mm,g,smin,vmin,guc in m.get('isik',[]):E+=a*((1-doku.yum(doku.fark(H,mm),g*.7,g*1.15))*doku.yum(S,smin*.8,smin*1.15)*doku.yum(V,vmin*.8,vmin*1.25)*guc)[...,None]
    E=np.clip(E,0,1);E=np.clip(E+cv2.GaussianBlur(E,(0,0),px/340)*.3,0,1);E[E<.025]=0;return a,nor,o,E
def dq(q):
    x,y,z,w=q.T;return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(-1,3,3)
def pozla(an,kl,us,P,o,w,K):
    """klibin verilen anlarında köşe konumları (an × köşe × 3)"""
    ts,Q,X=an[kl];X=X['Kalca'];ix=np.clip(np.round(np.array(us)*(len(ts)-1)).astype(int),0,len(ts)-1);n=len(ix);p={k[0]:k[2] for k in K};M={};T={};adl=[k[0] for k in K]
    for a,u,x in K:
        R_=dq(Q[a][ix]) if a in Q else np.tile(np.eye(3),(n,1,1))
        if u is None:M[a],T[a]=R_,np.tile(x,(n,1)).astype(float)
        else:M[a]=M[u]@R_;T[a]=T[u]+(M[u]@((X[ix] if a=='Kalca' else np.tile(x-p[u],(n,1)))[:,:,None]))[:,:,0]
    V=np.zeros((n,len(P),3),'f4')
    for j in range(o.shape[1]):
        for b in np.unique(o[:,j]):k=np.flatnonzero((o[:,j]==b)&(w[:,j]>0));a=adl[b];V[:,k]+=(np.einsum('nij,kj->nki',M[a],P[k]-p[a])+T[a][:,None])*w[k,j][None,:,None]
    return V
def kesik(d,m):
    if 'kes' in m:k=m['kes'](d['P']);d['I']=d['I'][~k[d['I']].any(1)]
def gerik(ad,an,d,o,w,K,oran=3.2,boy=.055,kirp=90):
    """hareket ederken uzayan perde üçgenleri kesilir; kopan kırıntılar da gider"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    P,I=d['P'],d['I'];E=[(0,1),(1,2),(2,0)];L0=np.stack([np.linalg.norm(P[I[:,a]]-P[I[:,b]],axis=1) for a,b in E],1);k=np.zeros(len(I),bool)
    for kl in an:
        if kl=='_ek':continue
        for V in pozla(an,kl,np.linspace(.08,.92,7),P,o,w,K):L=np.stack([np.linalg.norm(V[I[:,a]]-V[I[:,b]],axis=1) for a,b in E],1);k|=((L>L0*oran)&(L>boy)).any(1)
    _,t=np.unique(np.round(P*60000).astype('i8'),axis=0,return_inverse=True);t=t.ravel();F=t[I];n=t.max()+1;bil=lambda F:connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)),directed=False)[1];c0=bil(F);s0=np.bincount(c0[F[:,0]],minlength=n);G=F[~k];c1=bil(G);s1=np.bincount(c1[G[:,0]],minlength=n);kir=(s1[c1[F[:,0]]]<kirp)&(s0[c0[F[:,0]]]>=kirp)&~k if k.any() else k;d['I']=I[~(k|kir)];print(ad,'gerilen',int(k.sum()),'kırıntı',int(kir.sum()))
def zemin(ad,an,d,o,w,K):
    """ölürken gövde yere girmez, havada da kalmaz: kalça, ağın o karedeki en alt noktasına göre kaydırılır"""
    ts,Q,X=an['death'];X=X['Kalca'];n=len(ts);ix=np.flatnonzero(~np.isin(o[np.arange(len(o)),w.argmax(1)],[i for i,k in enumerate(K) if k[0][:3] in('El_','Par','On_')]));ix=np.random.default_rng(1).choice(ix,min(3500,len(ix)),False);P,o,w=d['P'][ix],o[ix],w[ix];adl=[k[0] for k in K];p={k[0]:k[2] for k in K};M={};T={}
    for a,u,x in K:
        R_=dq(Q[a]) if a in Q else np.tile(np.eye(3),(n,1,1))
        if u is None:M[a],T[a]=R_,np.tile(x,(n,1)).astype(float)
        else:M[a]=M[u]@R_;T[a]=T[u]+(M[u]@((X if a=='Kalca' else np.tile(x-p[u],(n,1)))[:,:,None]))[:,:,0]
    V=np.zeros((n,len(ix),3))
    for j in range(o.shape[1]):
        for b in np.unique(o[:,j]):
            k=np.flatnonzero(o[:,j]==b);a=adl[b];V[:,k]+=(np.einsum('nij,kj->nki',M[a],P[k]-p[a])+T[a][:,None])*w[k,j][None,:,None]
    en=np.percentile(V[:,:,1],.6,axis=1);u=ts/ts[-1];s=np.clip((u-.45)/.2,0,1);kay=np.where(en<-.012,-.012-en,0)*np.clip(u/.3,0,1);kay=np.where(u>.45,(1-s)*kay+s*(-.012-en),kay);kay=np.convolve(np.pad(kay,3,'edge'),np.ones(7)/7,'valid');X[:,1]+=kay;print(ad,'ölüm zemini',np.round(en[[n//2,-1]],3))
def uzak(d,o,b8,oran=(.5,.27,.13)):
    """uzak görünüm seviyeleri: biçim yalnız konuma göre sadeleşir; her üçgenin üç köşesi dokunun tek parçasından okur, böylece yüzey çizilmez"""
    import struct,subprocess
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    P,N,U,I=d['P'],d['N'],d['U'],d['I'];_,ilk,ters=np.unique(np.round(P*60000).astype('i8'),axis=0,return_index=True,return_inverse=True);ters=ters.ravel();F=ters[I];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];V=P[ilk]
    os.system(f'cp {B}/uzak.mjs /tmp/gltf/');open('/tmp/gltf/_u.bin','wb').write(struct.pack('<II',len(V),len(F))+V.astype('<f4').tobytes()+F.astype('<u4').tobytes());subprocess.run(['node','uzak.mjs','_u.bin','_c.bin',*[str(int(len(I)*q)) for q in oran]],cwd='/tmp/gltf',check=True);b=open('/tmp/gltf/_c.bin','rb').read();at=0;L=[]
    n=len(P);pc=connected_components(coo_matrix((np.ones(len(I)*2),(np.r_[I[:,0],I[:,1]],np.r_[I[:,1],I[:,2]])),shape=(n,n)),directed=False)[1]
    S,sn,su,t=glb.ornek(P,I,N,U,350000);S=np.r_[S,P];sn=np.r_[sn,N];su=np.r_[su,U];c=np.r_[pc[I[t,0]],pc];k1=cKDTree(np.c_[S,sn*.05]);k2=cKDTree(np.c_[S,c*10.])
    for q in oran:
        m=struct.unpack_from('<I',b,at)[0];T=np.frombuffer(b,'<u4',m*3,at+4).reshape(-1,3).astype(int);at+=4+12*m;X=V[T];fn=yont.nrm(np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]));ch=c[k1.query(np.c_[X.mean(1),fn*.05],workers=-1)[1]];j=k2.query(np.c_[X.reshape(-1,3),np.repeat(ch,3)*10.],workers=-1)[1];uv=su[j];T=T.ravel()
        an=np.c_[T,np.round(uv*4096).astype(int)];_,il,te=np.unique(an,axis=0,return_index=True,return_inverse=True);v=ilk[T[il]];Nv=np.zeros_like(V);a=np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]);[np.add.at(Nv,T.reshape(-1,3)[:,z],a) for z in range(3)];L.append((P[v],yont.nrm(Nv)[T[il]],uv[il],te.reshape(-1,3),o[v],b8[v]))
    print('uzak',[(len(x[3]),len(x[0])) for x in L]);return L
def yap(ad):
    m=MV.M[ad];d=temiz(ad);K=eklem(ad);o,w=agirlik(ad,d,K)
    class Y:kemik=K
    hareket.T_[ad]=(getattr(hareket,m['hr'][0]),*m['hr'][1:]) if 'hr' in m else hareket.T_[ad];an=hareket.kur(ad,Y);kesik(d,m);gerik(ad,an,d,o,w,K,m.get('gerik',3.2),kirp=m.get('kirp',90));zemin(ad,an,d,o,w,K);T=dokular(ad,d)
    b8=np.round(w*255).astype(int);b8[:,0]+=255-b8.sum(1);o=np.where(b8==0,0,o);yont.glb_yaz(ad,CIK+ad+'.glb',d['P'],d['N'],d['U'],d['I'],o,b8,[(k[0],k[1],k[2]) for k in K],T,m.get('tex',2048),an,1.,uzak(d,o,b8))
if __name__=='__main__':
    for a in sys.argv[2:]:{'izgara':izgara,'yap':yap}[sys.argv[1]](a)
