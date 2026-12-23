from parca import *
def cam(g,x,yon=1.,don=0.):
    """Silah uzayı → dünya: y=kabza ekseni, x=ağız (parmak yönü), z=avuç."""
    X=g['d']*np.cos(don)+g['n']*np.sin(don);Y=g['g']*yon;X=un(X-Y*(X@Y));Z=np.cross(X,Y);return np.stack([X,Y,Z],0),g['c']
def yerlestir(s,ob,x,kemik=None,but=600,yon=1.,don=0.,kay=0.):
    R,c=cam(s.G[x],x,yon,don);P=np.array([v.co for v in ob.data.vertices]);P[:,1]+=kay;ob.data.vertices.foreach_set('co',(c+P@R).astype('f4').ravel());ob.data.update();
    if np.linalg.det(R)<0: ob.data.flip_normals()
    return s.reg(ob,kemik or {'l':'LeftHand','r':'RightHand'}[x],but)
def torna(ad,prof,mt,n=24,sx=1.,sz=1.,bur=None):
    p=np.array(prof,float);a=np.linspace(0,2*np.pi,n,endpoint=False);P=np.stack([p[:,:1]*np.cos(a)*sx,np.repeat(p[:,1:],n,1),p[:,:1]*np.sin(a)*sz],-1)
    if bur: P=P*np.array([1,1,1])*1.;k=1+bur(a[None],p[:,1:]);P[...,0]*=k;P[...,2]*=k
    V,F,U=izgara(P,True);ob=ekle(ad,V,F,np.array(U)*[2,8],mt);return ob
def agiz(ad,y,w,t,cx,mt,tek=True,oluk=0.,n=15,cent=0.,rn=None):
    """Bilenmiş ağız; kenarında kullanım çentikleri."""
    x=np.linspace(-1,1,n);yy=np.interp(np.linspace(0,1,len(y)*3),np.linspace(0,1,len(y)),y);w,t,cx=[np.interp(yy,y,v) for v in (w,t,cx)];pr=np.where(x>.40,(1-x)/.60,1.) if tek else 1-np.abs(x)**2.2;pr=np.where(x<-.90,(1+x)/.10,pr) if tek else pr;pr=pr*(1-oluk*np.exp(-((x+.35)/.20)**4))
    ce=np.zeros(len(yy))
    if cent: r=np.random.default_rng(rn or 1);[np.add(ce,cent*r.uniform(.4,1)*np.exp(-((yy-c)/.004)**2),out=ce) for c in r.uniform(yy[0]+.1,yy[-1]-.03,9)]
    X=cx[:,None]+w[:,None]*x;X=X-ce[:,None]*(x>.75);Z=t[:,None]*pr;Y=np.repeat(yy[:,None],n,1);P=np.concatenate([np.stack([X,Y,Z],-1),np.stack([X,Y,-Z],-1)[:,::-1][:,1:-1]],1);V,F,U=izgara(P,True);F=list(F)+[tuple(range(P.shape[1]-1,-1,-1)),tuple(range(len(V)-P.shape[1],len(V)))];U=list(U)+[(0,0)]*(2*P.shape[1]);ob=ekle(ad,V,F,np.array(U)*[2,8],mt,True);q=ob.modifiers.new('e','EDGE_SPLIT');q.split_angle=.45;return ob
def malz():
    return dict(celik=boya('celik','5d6368','8d9499',12,(.24,.42),1,.35,120,0,'1c1a18',.45,'d5dade','4a2c1a'),tunc=boya('tunc','6d5530','8c6f41',14,(.28,.55),1,.4,200,0,'17110a',.5,'d8b878'),demir2=boya('demir2','2f3134','4b4e51',8,(.40,.62),1,.9,70,0,'121010',.5,'c9ced2','4a2a1a'),demir=boya('demir','35373a','54575a',12,(.38,.62),1,.7,90,0,'14110f',.55,'9a9ea2','53301b'),agac=boya('agac','2e1a0e','573419',7,(.38,.62),0,.7,160,0,'120a06',.4,'8a5a32'),sap=boya('sap','1f1712','3c2c20',30,(.7,.9),0,.9,120,60,kirm=.4),kizil=boya('puskul','5a1410','861f18',9,(.8,.95),0,.5,300,120))
def kabza(s,x,y0,y1,r,m,kay=0.,yon=1.,don=0.):
    yerlestir(s,torna('kabza',[(0,y0)]+[(r*(1+.10*np.sin(i*2.2)),y0+(y1-y0)*i/22) for i in range(23)]+[(0,y1)],m['sap'],16,1.1,.9),x,None,130,yon,don,kay)
def yay(s,m,b=1.,x='l'):
    """Bileşik ahşap yay; kiriş oyunda çizilir. Uçlar kaydedilir."""
    t=np.linspace(-1,1,61);y=t*.72*b;X=.050*np.cos(t*np.pi*.5)-.150*np.abs(t)**1.9+.075*np.clip(np.abs(t)-.80,0,1)/.2;L=np.stack([X-.040,y,0*t],1);ob=s.boru('yay',L,.0135-.0075*np.abs(t)**1.4,m['agac'],10,1.35);yerlestir(s,ob,x,None,560);kabza(s,x,-.055,.055,.0165,m)
    for q in(-.66,-.34,.34,.66): i=int((q+1)*30);o=torna('sar',[(.0,-.020),(.0145,-.019),(.0150,0),(.0145,.019),(0,.020)],m['kizil'],12,1,1.3);P=np.array([v.co for v in o.data.vertices])+L[i]*[1,0,0]+[0,L[i,1],0];o.data.vertices.foreach_set('co',P.astype('f4').ravel());yerlestir(s,o,x,None,60)
    R,c=cam(s.G[x],x);s.kiris=[(c+(L[i]+[-.004,0,0])@R) for i in (1,-2)];s.kiris_x=x
def ok_mesh(m,ad='ok',l=.74):
    o=torna(ad,[(0,0),(.0034,.002),(.0034,l-.05),(.0034,l-.045),(.009,l-.04),(.0,l)],m['agac'],6);return o
def sadak(s,mt,m,tuy,rng,ser=1.):
    c=s.J['Spine2']+np.array([.035,.165,-.02]);ax=un([-.40,-.05,1]);x=un(np.cross(ax,[0,1,0]));z=np.cross(x,ax);a=np.linspace(0,2*np.pi,32,endpoint=False);P=[]
    for t,r in ((-.27,.0),(-.27,.036),(-.255,.042),(-.1,.046),(.10,.049),(.185,.052),(.20,.056),(.205,.050),(.12,.046),(.0,.03)): P.append(c+ax*t+(np.cos(a)[:,None]*x*1.15+np.sin(a)[:,None]*z*.80)*r)
    V,F,U=izgara(np.array(P),True);o=ekle('sadak',V,F,np.array(U)*[4,5],mt);o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'Spine2',420)
    for t in(-.20,.15): Q=[c+ax*(t+d)+(np.cos(a)[:,None]*x*1.15+np.sin(a)[:,None]*z*.80)*(np.interp(t,[-.25,.2],[.043,.055])+.003) for d in(-.014,-.005,.005,.014)];V,F,U=izgara(np.array(Q),True);o=ekle('sadakbant',V,F,np.array(U)*[4,1],m['sap']);o.modifiers.new('k','SOLIDIFY').thickness=.003;s.reg(o,'Spine2',90)
    for i in range(9):
        p=c+x*rng.uniform(-.034,.034)+z*rng.uniform(-.024,.024);e=p+ax*(.30+.05*rng.random())+x*rng.uniform(-.015,.015);s.reg(s.boru('okg',np.linspace(p+ax*.05,e,3),.0032,m['agac'],5),'Spine2',20)
        for k in range(3): w=k*np.pi/3*2+rng.random();o_=np.cos(w)*x+np.sin(w)*z;q=np.linspace(0,1,6)[:,None];P=np.stack([e-ax*(.09*(1-q)+.004),e-ax*(.09*(1-q)+.004)+o_*(.017*np.sin(np.pi*np.clip(q*.85+.12,0,1))**.6)],1);V,F,U=izgara(P.reshape(6,2,3));s.reg(ekle('tuy',V,F,U,tuy),'Spine2',10)
    # göğüsten geçen kayış
    kc=s.J['Spine2']+np.array([0,.01,-.06]);n=6;s.serit('kayis',[kc+un([-.72,-.10,1])*d for d in np.linspace(-.016,.016,n)],[un([-.72,-.10,1])]*n,.004,mt,'oto',260,.004,2.,None,1,.34)
def pala(s,m,x='r',b=1.):
    n=34;y=np.linspace(.065,1.0*b,n);k=(y-.065)/(1.0*b-.065);cx=.012-.125*k**2.2;w=.022+.036*ss(.12,.80,k);w=np.where(k>.84,w*np.clip(1-(np.clip(k-.84,0,1)/.16)**1.5,0,1),w)+.0006;yerlestir(s,agiz('pala',y,w,.0050-.0018*k,cx-w*.25,m['celik'],True,.35,17,.004,3),x,None,620);yerlestir(s,torna('balcak',[(0,.040),(.040,.041),(.052,.046),(.054,.052),(.050,.057),(0,.062)],m['tunc'],28,1.2,.85),x,None,150);kabza(s,x,-.15,.045,.0150,m);yerlestir(s,torna('topuzbas',[(0,-.188),(.014,-.186),(.022,-.174),(.021,-.162),(.014,-.150),(0,-.148)],m['tunc'],16),x,None,90)
def satir(s,m,x='r'):
    n=30;y=np.linspace(.085,.92,n);k=(y-.085)/.835;w=.044+.048*ss(0,.5,k);w=np.where(k>.90,w*(1-.30*((np.clip(k-.90,0,1))/.10)**2),w);yerlestir(s,agiz('satir',y,w,.0075+0*k,w-.026-.016*k**2,m['demir2'],True,0.,19,.007,5),x,None,560);yerlestir(s,torna('bilezik',[(0,.045),(.026,.047),(.030,.06),(.028,.085),(.020,.10),(0,.105)],m['demir'],14,1.35,.75),x,None,110);kabza(s,x,-.19,.05,.0165,m);a=np.linspace(0,2*np.pi,20,endpoint=False);L=np.stack([np.cos(a)*.026,-.215+np.sin(a)*.026,0*a],1);L=np.r_[L,L[:1]];yerlestir(s,s.boru('halka',L,.0055,m['demir'],8),x,None,120)
    for i,l in enumerate((.20,.15)): t=np.linspace(0,1,10);yerlestir(s,s.boru('puskul',np.stack([-.02-.04*t+.012*i,-.24-l*t,.018*np.sin(t*5+i)],1),.011*(1-.45*t),m['kizil'],6,.4),x,None,44)
def glaive(s,m,x='r'):
    """Uzun saplı geniş ağızlı savaş satırı: kancalı sırt, bilezikli sap, alt topuz."""
    n=36;y=np.linspace(1.02,1.62,n);k=(y-1.02)/.60;w=.036+.050*ss(0,.62,k);w=np.where(k>.74,w*np.clip(1-((k-.74)/.26)**1.7,0,1),w)+.0006
    yerlestir(s,agiz('glaive',y,w,.0085-.003*k,w-.030-.055*k**2.4,m['demir2'],True,.25,19,.006,9),x,None,620)
    yerlestir(s,torna('sapu',[(0,-.52)]+[(.0165+.0012*np.sin(i*1.3),-.52+1.56*i/40) for i in range(41)]+[(0,1.04)],m['agac'],16),x,None,260)
    yerlestir(s,torna('kovan',[(0,.90),(.022,.905),(.024,.94),(.030,.96),(.027,.99),(.031,1.02),(.030,1.055),(.018,1.07),(0,1.07)],m['demir'],20,1.25,.85),x,None,170)
    for q in(-.10,.30,.40,.62): yerlestir(s,torna('sar',[(0,q-.045)]+[(.0185+.0016*(i%2),q-.045+.09*i/12) for i in range(13)]+[(0,q+.045)],m['sap'],14),x,None,60)
    yerlestir(s,torna('topuz',[(0,-.60),(.020,-.595),(.030,-.565),(.028,-.535),(.020,-.515),(0,-.51)],m['demir'],16),x,None,80)
    for i,l in enumerate((.17,.13,.15)): t=np.linspace(0,1,10);yerlestir(s,s.boru('puskul',np.stack([-.030-.02*t+.016*i,.93-l*t,.016*np.sin(t*5+i*2)],1),.011*(1-.45*t),m['kizil'],6,.4),x,None,44)
def pence(s,m,mt):
    for x in 'lr':
        for o in(-.030,-.010,.010,.030):
            t=np.linspace(0,1,20);X=.0+.30*t;Z=-.052-.020*np.sin(t*np.pi*.9)+.070*t**2.3;w=.0135*(1-t)**.55+.0006;ob=s.boru('tirnak',np.stack([X-.02,o*(1+.30*t),Z],1),w,m['celik'],8,.42);yerlestir(s,ob,x,None,110)
        a=np.linspace(-.046,.046,9);P=np.array([[(-.045,y,-.047-.006*np.cos(y*30)) for y in a],[(.0,y,-.053-.006*np.cos(y*30)) for y in a],[(.040,y,-.050-.006*np.cos(y*30)) for y in a]]);V,F,U=izgara(P);ob=ekle('pencelevha',V,F,U,m['demir']);q=ob.modifiers.new('k','SOLIDIFY');q.thickness=.006;ob.modifiers.new('s','SUBSURF').render_levels=1;yerlestir(s,ob,x,None,90)
        kabza(s,x,-.050,.050,.0125,m)
        for y_ in(-.046,.046): yerlestir(s,s.boru('kol',np.array([[0,y_,0],[0,y_*1.05,-.02],[.0,y_,-.052]]),.0055,m['demir'],6),x,None,30)
def kanabo(s,m,x='r',b=1.):
    f=lambda a,y:.035*np.cos(a*8);yy=np.array([-.24,-.238,-.225,-.20,.10,.26,.55,.85,.98,1.02,1.03])*b;rr=np.array([0,.022,.030,.020,.022,.036,.054,.068,.066,.042,0]);yerlestir(s,torna('kanabo',list(zip(rr,yy)),m['agac'],32,1,1,f),x,None,420);kabza(s,x,-.18,.10,.0225,m)
    for y in(.30,.58,.92): r=np.interp(y*b,yy,rr);yerlestir(s,torna('cember',[(r*.9,y*b-.020),(r+.007,y*b-.018),(r+.008,y*b+.018),(r*.9,y*b+.020)],m['demir'],32),x,None,150)
    for j,y in enumerate(np.linspace(.36,.86,8)*b):
        if min(abs(y-q*b) for q in(.30,.58,.92))<.03: continue
        r=np.interp(y,yy,rr)
        for i in range(8): a=(i+.5*(j%2))*np.pi/4;d=np.array([np.cos(a),0,np.sin(a)]);c=np.array([d[0]*(r-.006),y,d[2]*(r-.006)]);e=un([-d[2],0,d[0]]);h=.040;P=[[c+(e*sx+np.array([0,1.,0])*sy)*.015*k+d*h*z for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))] for k,z in((1,0),(.72,.35),(.02,1.))];V,F,U=izgara(np.array(P),True);ob=ekle('diken',V,F,U,m['demir'],False);yerlestir(s,ob,x,None,18)
