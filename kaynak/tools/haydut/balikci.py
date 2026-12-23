"""Balıkçı ustaları: Yelkor'da Salih, Tanyeli'nde Hiro. Özgün giysi; gövde MakeHuman CC0."""
from hyd3 import *
def salih():
    s=H(dict(kas=.62,kilo=.60,yas=.98),{'head/head-age-incr':1.1,'nose/nose-scale-horiz-incr':.4,'cheek/l-cheek-bones-incr':.5,'eyebrows/eyebrows-trans-down':.3},kes=.35,c='a87a58',kizar=.6,kir=.05,kirli=.15,sakal=0.,gogus_kil=0)
    r=np.random.default_rng(201);m=malz();kr=kum('krem','8f8368','b7ab8c',kirm=.35);pn=kum('pantolon','3a4147','555e64',kirm=.45);de=der('deri','3a2414','64422a');ye=der('yelekd','2f3a34','4d5a4c');yn=kum('yun','5a3a26','7d553a',kirm=.3)
    s.salvar(pn,(.012,.050,.082,.062,.038,.020,.013),buyu=.10);kaftan(s,kr,kr,kol=2.75);yelek(s,ye,.30,.020,1.0,1.75,.03,1300,.006,16,2.)
    s.kemer(de,-.036,.034,.028,.009,320);s.toka(m['tunc'],.040,o=.042);s.etek(kr,.0,.16,20,340,.014,.06,380,.010,.003,.0)
    s.atki(yn,((-.026,.030,2),(.004,.024,4)),700)
    for x in 'lr': s.halka('kolkivrim','kol',x,-.02,.14,.014,kr,200,8,.004)
    s.bileklik(de,de);s.ayakkabi(de,de,0,460,.014);[s.halka('cizme','baldir',x,.42,.98,[.012+.004*(k in(0,1)) for k in range(10)],de,320,10,.005) for x in 'lr']
    s.sapka(hasir_mat('hasir','a88a55','cbb078'),der('kenar','4b3520','6b4e30'),.265,.100,-.10,ip=de,sivri=.8);b=sac_mat('sacm',('8f8a80','e2ddd0'),60,3);s.sac(b,de,r,150,0);s.sakal(sac_mat('sakalm',('8f8a80','e6e1d4'),34,8),r,240,(.060,.085,.024),.0,90,.7,.05,60,.040,.010);return s
def hiro():
    s=H(dict(kas=.70,kilo=.42,yas=.62),{**ASY,'head/head-oval':.4,'cheek/l-cheek-bones-incr':.6,'eyes/l-eye-corner2-up':.3},kes=.35,c='b0825c',kizar=.35,kir=.05,kirli=.35,sakal=0.,gogus_kil=0)
    r=np.random.default_rng(202);m=malz();ci=desenli(kum('civit','1c2c4e','2f4672',kirm=.25),s.M,d_dalga,'8fa6c4');be=kum('beyaz','a49c8a','cfc7b4',kirm=.3);gr=kum('gri','4a4a46','65655f',kirm=.35);de=der('deri','2c1b12','4d3322')
    s.salvar(gr,(.012,.048,.078,.056,.032,.016,.012),paca=-3.6,buyu=.09);kaftan(s,ci,be,kol=3.1);s.etek(ci,.0,.26,8,352,.016,.09,460,.012,.004,.02)
    s.kusak(be,-.030,.036,.012,520,5);s.uc(be,((.05,.24,.024,0.),(.08,.20,.022,1.)),0.);s.sargi(be,t0=.10,tur=12,off=.004);s.ayakkabi(de,de,0,420,.008)
    for x in 'lr': s.halka('kolsargi','kol',x,.42,.97,.006,be,320,18,.003,lambda v,h:.0045*((v*6+h)%1),2,1.)
    s.sapka(hasir_mat('hasir','a38a58','c9b27e'),der('kenar','3a2918','574028'),.31,.150,-.08,ip=de,sivri=1.05);s.sac(sac_mat('sacm',('1a1816','5a564e'),60,3),de,r,130,0);s.sakal(sac_mat('sakalm',('26221e','6a645a'),30,8),r,90,(.030,.020,.010),0,50,.4,.035,40,.022,.008);return s
if __name__=='__main__':
    import traceback,pickle
    for a in sys.argv[1:]:
        S=sahne()
        try: s=globals()[a]();print('parca',len(s.par),round(time.time()-T0),flush=True);pickle.dump(dict(V=s.V,W=s.W,J=s.J,nb=s.nb,F=s.F,kiris=getattr(s,'kiris',None),kx=getattr(s,'kiris_x',None),G=s.G),open(f'/tmp/hyd/{a}.pkl','wb'));kisa(a,s)
        except Exception: traceback.print_exc();print('HATA',a,flush=True)
