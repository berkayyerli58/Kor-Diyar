"""Üretim malzemeleri ve kader parşömenleri: simge modelleri. python3 malzeme.py ÇIKTI"""
from silah2 import *
def parsomen(s,kagit,cubuk,mum,bag):
    y=np.linspace(-.42,.42,14); [s.lathe([(r*(1+.05*np.sin(v*30)),v) for v in y],kagit,26,c=(x,0,z)) for r,x,z in ((.105,0,0),(.082,.075,.055))]
    for v in (-.42,.42):
        for x,z in ((0,0),(.075,.055)): g=np.sign(v); s.lathe([(.090,v),(.030,v+g*.012),(.024,v+g*.05),(.048,v+g*.075),(.038,v+g*.115),(0,v+g*.13)],cubuk,16,c=(x,0,z))
    [s.tube(arc((0,0),.112,0,2*np.pi,40)[:-1][:,[0,2,1]]+np.array([0,v,0]),.013,bag,7,True) for v in (-.05,.05)]
    s.stud([-.02,0,-.112],[0,0,-1],s.A(1),mum,.085,.45,22); s.tube(arc((-.02,0),.062,0,2*np.pi,30)[:-1]+np.array([0,0,-.140]),.007,mum,6,True)
    for i in range(6): h=i*np.pi/3; s.spike([-.02,0,-.146],[np.cos(h),np.sin(h),-.05],s.A(1),mum,.014,.050,5,flat=.5)
def kader(s): parsomen(s,B.cloth('d9c39a','brocade','8a6238',.10,.85),m('5a3a24',.4,.6,'scroll'),m('a01c24',.35,.4,None,False),B.cloth('7a1f2a'))
def kader_kutsal(s): parsomen(s,B.cloth('f4ecd8','scroll','d8a83e',.10,.75),m('e6bb58',.2,.7,'scroll'),m('f0c860',.18,.6,None,False),B.cloth('3f8fc0','scroll','e8f6ff'))
def buz_kristal(s):
    a,b=crystal('4db4ff','ffffff'),crystal('a4e2ff','ffffff'); s.gemc((0,.05,0),.17,a,2.6,6)
    for i in range(7): h=i*2*np.pi/7; s.spike([np.cos(h)*.06,-.28,np.sin(h)*.06],[np.cos(h)*.8,.9+.3*(i%2),np.sin(h)*.8],s.A(1),b if i%2 else a,.060,.34+.12*(i%3),6,rows=5)
    sv=m('dbe6ee',.18,.6,None,False); s.lathe([(0,-.40),(.10,-.38),(.13,-.32),(.09,-.27),(0,-.26)],sv,8)
def mamut_dis(s):
    iv=m('e6dabd',.38,.4,'ridge',False,'9c8458',.05);bz=m('8a6a3a',.28,.8,'scroll',dark='2c1c0a',scale=.05); t=np.linspace(0,1,40);a=-1.9+t*3.1; L=np.stack([.36*np.cos(a),.36*np.sin(a),.10*t],1); s.tube(L,.085*(1-t)**.55+.003,iv,18); 
    for i in (2,6): s.tube(arc((0,0),.092*(1-i/40)**.5,0,2*np.pi,26)[:-1]@np.array([[np.cos(a[i]),np.sin(a[i]),0],[0,0,1],[0,0,0]])+L[i],.014,bz,7,True)
def buzul_cekirdek(s):
    a=crystal('1f7fd8','ffffff');b=crystal('c4f0ff','ffffff');s.gemc((0,0,0),.20,b,1.15,10); R_=np.random.default_rng(4)
    for i in range(22): v=unit(R_.normal(0,1,3)); s.spike(v*.14,v,s.A(1),a if i%3 else b,.050,.16+.12*R_.random(),6,rows=5)
def orumcek_parca(s):
    gd,bk,cr=m('d8a240',.22,.7,'scroll',dark='5a360a',scale=.05),m('1a1512',.3,.9,None,False),crystal('ff4a2a','ffe0b0'); t=np.linspace(0,1,18)
    s.tube(np.stack([-.30+.34*t,-.34+.62*np.sin(t*1.7),0*t],1),.070*(1-.45*t),bk,12); s.tube(np.stack([.04+.24*np.sin(t*1.9),.275-.62*t**1.5,.02*t],1),.052*(1-t)**.6+.002,gd,12); s.gemc((.04,.28,0),.060,cr,1.1,10)
    for i in range(6): s.spike([-.26+.05*i,-.20+.085*i,.04*(-1)**i],[-.8,.6,.3*(-1)**i],s.A(1),gd,.016,.085,6)
    [s.lathe([(.070-.010*i,-.012),(.082-.010*i,0),(.070-.010*i,.012)],gd,16,c=(-.22+.10*i,-.16+.18*i,0)) for i in range(3)]
def saf_kor(s):
    ro,cr=m('2a2220',.7,.4,None,False),crystal('ff7a1a','fff4c8'); s.gemc((0,0,0),.21,cr,1.25,9); R_=np.random.default_rng(9)
    for i in range(13): v=unit(R_.normal(0,1,3)); s.gemc(tuple(v*.17),.085+.03*R_.random(),ro,1.2,5)
def kader_muhur(s):
    gd,bk,cr=m('e2b550',.18,.7,None,False),m('1c1a22',.26,.9,'scroll',False,None,.09,'e8c060'),crystal('7a2cff','ffffff'); rot=np.array([[1,0,0],[0,0,-1],[0,1,0]],float).T
    s.lathe([(0,-.045),(.34,-.045),(.37,-.02),(.37,.02),(.34,.045),(0,.045)],bk,44,rot=rot); 
    for z in (-.052,.052): s.tube(arc((0,0),.345,0,2*np.pi,60)[:-1]+np.array([0,0,z]),.018,gd,8,True); s.tube(arc((0,0),.20,0,2*np.pi,44)[:-1]+np.array([0,0,z]),.010,gd,7,True); s.gemc((0,0,z),.085,cr,1.2,8); [s.spike([np.cos(h)*.09,np.sin(h)*.09,z],[np.cos(h),np.sin(h),0],s.A(1),gd,.020,.115 if i%2 else .20,5,flat=.5) for i,h in enumerate(np.arange(8)*np.pi/4)]
    for i in range(12): h=i*np.pi/6; s.spike([np.cos(h)*.36,np.sin(h)*.36,0],[np.cos(h),np.sin(h),0],s.A(1),gd,.026,.075,6,flat=.6)
for i,k in enumerate(('kader','kader_kutsal','buz_kristal','mamut_dis','buzul_cekirdek','orumcek_parca','saf_kor','kader_muhur')):
    s=W2();globals()[k](s)
    for p in s.parts:p['A']=None
    print(k,write(f'{O}/{k}.glb',s.parts,B.bake(s.parts,768,i,.05),k))
