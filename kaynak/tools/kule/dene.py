"""Hareket denemesi: python3 dene.py ad → GLB'deki modele klipleri yazıp küçük kareler çeker (yeniden yontmadan)."""
import sys,importlib,hareket,numpy as np
def sina(ad):
    m=importlib.import_module(ad);import yont
    # yalnız kemikler gerek: hacim işlemlerini atla
    for f in('cap','tas','gur','parca','boynuz','ciz','oy','levha','goz','on'):setattr(yont.Yontu,f,(lambda *a,**k:np.zeros((40,3))) if f!='on' else (lambda *a,**k:0.))
    yont.Hacim.__init__=lambda s,lo,hi,h:s.__dict__.update(o=yont.A(*lo),h=h,n=np.array([1,1,1]),D=np.zeros((1,1,1),'f4'),M=np.zeros((1,1,1),'u1'))
    return m.yap() if ad!='anatazi' else m.yap()
if __name__=='__main__':
    for ad in sys.argv[1:]:
        try:
            y=sina(ad);o=hareket.kur(ad,y);print(ad,o['_ek']['gait'],{k:(len(v[0]),round(float(v[0][-1]),2)) for k,v in o.items() if k!='_ek'},'nan' if any(np.isnan(q).any() for k,v in o.items() if k!='_ek' for q in v[1].values()) else 'tamam')
        except Exception as e:import traceback;traceback.print_exc();print('HATA',ad)
