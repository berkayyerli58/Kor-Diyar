"""Bir tasarımı uygun bedenlere diker: python3 dik.py <kostüm>_<sınıf> [...]
Kostüm: (tasarım dosyası, bedenler, palet adı ya da yok, takım süsü ya da yok)"""
import sys,importlib,kit
import os
from kit import uret
from palet import P,SUS,esle
E,K_=('war','mag'),('nin','spi')
TAS=dict(kor_zirh=('mag50',E,0,0),gok_zirh=('war50',E,0,0),bicici_zirh=('bicici',E,0,0),melek_zirh=('nin50',K_,0,0),goksel_zirh=('spi50',K_,0,0),
 buz_zirh=('mag50',E,'buz_e',0),gunes_zirh=('war50',E,'gunes_e','gunes'),yilan_zirh=('war50',E,'yilan_e','yilan'),bosluk_zirh=('nin50',E,'bosluk_k','bosluk'),ay_zirh=('spi50',E,0,0),melek_erkek=('nin50',E,0,0),
 bicici_kiz=('bicici',K_,0,0),buz_kiz=('mag50',K_,'buz_e',0),kor_kiz=('mag50',K_,0,0),gunes_kiz=('war50',K_,'gunes_e','gunes'),yilan_kiz=('war50',K_,'yilan_e','yilan'),gok_kiz=('war50',K_,0,0),bosluk_kiz=('nin50',K_,'bosluk_k','bosluk'))
YENI=dict(yilan_zirh='yilan',yilan_kiz='yilan',buz_zirh='buz',buz_kiz='buz',bosluk_zirh='ametist',bosluk_kiz='ametist',zincir_zirh='zincir_',zincir_kiz='zincir_')
if __name__=='__main__':
    for a in sys.argv[1:]:
        t,c=a.rsplit('_',1)
        if t not in TAS or t in YENI:
            # yeni tasarımlar: <ad>_zirh erkek, <ad>_kiz kadın; aynı fonksiyon
            import tasarimlar;kit.ESLE[0]=None;uret(c,0,getattr(tasarimlar,YENI.get(t) or t.rsplit('_',1)[0]),ad=a);continue
        d,_,p,s_=TAS[t];m=importlib.import_module(d)
        def giy(s,m=m,p=p,s_=s_):
            kit.ESLE[0]=esle(P[p]) if p else None
            m.giy(s)
            if s_:
                q=kit.ESLE[0];kit.ESLE[0]=None;SUS[s_](s);kit.ESLE[0]=q
        # pişirme sırasında da aynı palet geçerli kalır; süs boyaları renklerini kurulurken okur
        uret(c,0,giy,ad=a);kit.ESLE[0]=None
