"""Topluluk eşyalarını kule eşyasına çevirir (Meshy Topluluğu, CC0; dosyaları kullanıcı indirdi). python3 esya.py ad…
 tas: Mühür Taşı (oyundaki klipleriyle) · halka: geçit · taht · mangal · kaya. Birim metre, taban y=0."""
import sys,numpy as np
import model as Mo,yont,pisir
E={'tas':('Infernal_Peak',9000,4.3,1536),'e_halka':('Ring_of_Fire',11000,6.9,1536),'e_taht':('Infernal_Throne',12000,8.2,2048),'e_mangal':('Lava_Crown',4200,1.75,1024),'e_kaya':('Emberstones',999999,1.5,1024)}
def tas_anim(P):
    K=[('Kok',None,np.zeros(3)),('Govde','Kok',np.array([0,.9,0.]))];fps=30;s=lambda u:u*u*(3-2*u);q=lambda ax,a:np.array([*(np.asarray(ax,float)/np.linalg.norm(ax)*np.sin(a/2)),np.cos(a/2)]);o={}
    def kl(ad,T,f):
        n=int(T*fps);ts=np.linspace(0,T,n+1);Q={'Kok':np.tile([0,0,0,1.],(n+1,1)),'Govde':np.tile([0,0,0,1.],(n+1,1))};X={'Kok':np.zeros((n+1,3)),'Govde':np.tile([0,.9,0],(n+1,1)).astype(float)}
        for j in range(n+1):f(j/n,j,Q,X)
        o[ad]=(ts,Q,X)
    kl('idle',4.,lambda u,j,Q,X:None)
    def hit(u,j,Q,X):Q['Govde'][j]=q((1,0,.5),.022*np.sin(u*24)*(1-u))
    def roar(u,j,Q,X):k=np.sin(np.pi*u);Q['Govde'][j]=q((1,0,1),.014*np.sin(u*80)*k);X['Kok'][j]=[.02*np.sin(u*95)*k,0,.02*np.cos(u*83)*k]
    def death(u,j,Q,X):k=s(min(1,u*1.25));t=np.sin(u*90)*(1-u)*.03;X['Kok'][j]=[t,-4.6*max(0,(u-.25)/.75)**1.7,-t];Q['Govde'][j]=q((-.6,0,1),-.34*k)
    kl('hit',.5,hit);kl('roar',1.6,roar);kl('death',1.8,death);o['_ek']=dict(gait=dict(walk=1,run=2),klip=dict(roar='roar',hit='hit',death='death'));return K,o
def yap(ad):
    f,uc,boy,px=E[ad];g=Mo.glob.glob(Mo.GEL+'*'+f+'*.glb')[0];h=Mo.al(g);lo,hi=h['bas'];c=(lo+hi)/2;d=pisir.pisir(ad,g,uc,px,h,lambda P:((P-[c[0],lo[1],c[2]])/(hi[1]-lo[1]),False));F=lambda x:x.astype('f4')/255;a=F(d['renk'])
    if d['isik'].size:em=F(d['isik'])
    else:H,S,V=Mo.doku.hsv(a);em=a*((1-Mo.doku.yum(Mo.doku.fark(H,12),22,36))*Mo.doku.yum(S,.5,.8)*Mo.doku.yum(V,.45,.8)*1.3)[...,None]
    P=d['P']*boy;K,an=tas_anim(P) if ad=='tas' else ([('Kok',None,np.zeros(3))],None);n=len(P);J=np.zeros((n,4),int);W=np.zeros((n,4),int);W[:,0]=255
    if ad=='tas':k=np.clip((P[:,1]-.75)/.5,0,1);b=(k*255).round().astype(int);J[:,1]=1;W[:,0]=255-b;W[:,1]=b;J=np.where(W==0,0,J)
    uz=Mo.uzak(d,J,W) if ad=='tas' else ();uz=[(V*boy,*q) for V,*q in uz];yont.glb_yaz(ad,Mo.CIK+ad+'.glb',P,d['N'],d['U'],d['I'],J,W,K,(a,F(d['nor']),F(d['orm']),np.clip(em,0,1)),px,an,1.,uz);print(ad,len(d['I']),P.min(0).round(2),P.max(0).round(2))
for a in sys.argv[1:] or E:yap(a)
