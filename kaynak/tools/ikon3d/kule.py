# Kor Kulesi simgeleri: dört patron sandığı ve Kule Özü. python3 uret.py kule /tmp/ikon_kule/s ; python3 paketle.py /tmp/ikon_kule
from lib import *
from sandik import sandik as SAN
from malzeme import kristaller as KRI
def ozu():
    KRI('#ff6a1e',True,6);d=DEMIR(renk='#3a3230')
    for r,z in((.62,-.30),(.50,.02)):tup([(cos(a)*r,sin(a)*r,z+.05*sin(a*2)) for a in [k/36*2*pi for k in range(36)]],.045,d,10,kapali=True)
    for k in range(6):a=k/6*2*pi;kure((cos(a)*.62,sin(a)*.62,-.30+.05*sin(a*2)),.07,d,alt=3)
def sn(c,t,sv,b='yelkor'):return lambda:SAN(b,c,1,t,sv)
IS={'s_kp_kule1':(sn('#c86a3a',101,.3),(-.42,-1,.42)),'s_kp_kule2':(sn('#ff6a24',102,.6),(-.42,-1,.42)),'s_kp_kule3':(sn('#7a4a8a',103,.8),(-.42,-1,.42)),'s_kp_efendi':(sn('#d81e0c',104,1.,'gulcan'),(-.42,-1,.42)),'mz_kule_ozu':(ozu,(0,-1,.2))}
