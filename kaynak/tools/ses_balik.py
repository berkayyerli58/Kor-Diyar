# Balıkçılık sesleri: su kabarcığı ve gürültü modeliyle üretilir (kayıt değildir).
import numpy as np,subprocess,os
from scipy.signal import butter,sosfilt,lfilter
sr=44100;r=np.random.default_rng(7);out='/home/claude/kor-diyar/oyun/assets/sfx/'
def bp(x,a,b,n=2): return sosfilt(butter(n,[a,b],'band',fs=sr,output='sos'),x)
def lp(x,a,n=2): return sosfilt(butter(n,a,'low',fs=sr,output='sos'),x)
def t(s): return np.arange(int(sr*s))/sr
def kabar(s,n,f0=500,f1=2200,bas=0.,yay=.3,g=1.):
    y=np.zeros(int(sr*s))
    for _ in range(n):
        f=np.exp(r.uniform(np.log(f0),np.log(f1)));d=.012+18/f*r.uniform(.5,1.3);u=t(min(.25,d*6));k=np.sin(2*np.pi*(f*u+f*r.uniform(.5,2.5)*u**2))*np.exp(-u/d)*np.minimum(1,u/.0015);i=int(sr*(bas+abs(r.normal(0,yay))));k=k[:max(0,len(y)-i)];y[i:i+len(k)]+=k*r.uniform(.3,1)*(600/f)**.5*g
    return y
def zarf(u,a,d): return np.minimum(1,u/a)*np.exp(-np.maximum(0,u-a)/d)
def sicra(s,g=1.,n=60,gov=1.):
    u=t(s);x=r.normal(0,1,len(u));y=bp(x,900,7000)*zarf(u,.012,.10)*.55*g+bp(x,250,900)*zarf(u,.02,.13)*.6*gov+lp(x,220)*zarf(u,.006,.06)*1.6*gov;return y+kabar(s,n,380,2600,.03,.16,.5)
def can(fs,s,d): u=t(s);return sum(np.sin(2*np.pi*f*np.maximum(0,u-b))*np.exp(-np.maximum(0,u-b)/dd)*(u>=b)*g for f,b,g,dd in fs)*1.
def yaz(ad,y,v=.8):
    y=y-y.mean();n=int(sr*.012);y[-n:]*=np.linspace(1,0,n);y=y/np.abs(y).max()*v;(y*32767).astype('<i2').tofile('/tmp/s.raw');subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(sr),'-ac','1','-i','/tmp/s.raw','-c:a','libmp3lame','-q:a','4',out+ad+'.mp3'],check=True)
for i in range(2):
    u=t(.42);x=r.normal(0,1,len(u));m=np.exp(-((u-.20)/.075)**2);f=np.interp(u,[0,.2,.42],[500,2600,900]);y=np.zeros(len(u));z1=z2=0.
    for k in range(len(u)):  # süpürülen bant
        g=2*np.sin(np.pi*f[k]/sr);z1+=g*(x[k]-z2-z1*.5);z2+=g*z1;y[k]=z1
    yaz(f'olta_savur_{i}',y*m,.6)
u=t(.75);h=np.interp(u,[0,.1,.75],[95,150,45]);faz=np.cumsum(h)/sr;tik=(np.diff(np.floor(faz),prepend=0)>0).astype(float);yaz('olta_makara_0',(bp(lfilter([1],[1,-.93],tik),1800,6500)*2+bp(r.normal(0,1,len(u)),3000,9000)*.05)*np.interp(u,[0,.03,.5,.75],[0,1,.7,0]),.42)
for i in range(3): yaz(f'olta_suya_{i}',sicra(.5,.45,22,.55)+kabar(.5,3,330,520,.02,.03,1.5),.62)
for i in range(3): yaz(f'olta_sicra_{i}',sicra(.9,1.,90,1.1),.8)
for i in range(3): yaz(f'olta_vur_{i}',kabar(.55,9,380,900,.02,.09,1.6)+sicra(.55,.25,14,.35)*.7,.75)
u=t(.9);g=np.zeros(len(u));p=0.
while p<.85: i=int(p*sr);g[i]=r.uniform(.4,1);p+=np.interp(p,[0,.9],[.034,.012])*r.uniform(.6,1.4)
y=sum(lfilter([1],[1,-2*.992*np.cos(2*np.pi*f/sr),.992**2],g)*a for f,a in((310,1),(740,.7),(1480,.45),(2350,.2)));yaz('olta_gergi_0',y*np.interp(u,[0,.15,.7,.9],[.3,1,.8,0]),.4)
for i in range(2): u=t(.8);x=r.normal(0,1,len(u));yaz(f'olta_cek_{i}',bp(x,500,3800)*np.sin(np.pi*u/.8)**1.5*(.6+.4*np.sin(2*np.pi*(5+i)*u))+kabar(.8,45,420,2000,.1,.3,.6),.6)
u=t(.65);tel=np.sin(2*np.pi*(520*u-160*u**2))*np.exp(-u/.10)*.6+np.sin(2*np.pi*(1040*u-380*u**2))*np.exp(-u/.06)*.3;yaz('olta_kacti_0',tel+np.r_[np.zeros(int(.09*sr)),sicra(.56,.5,25,.5)][:len(u)]*.8,.6)
yaz('olta_tuttu_0',sicra(1.1,.7,60,.7)*.7+can([(784,.10,.5,.32),(1175,.22,.45,.4),(1568,.22,.18,.3)],1.1,0)*.9,.7)
yaz('olta_nadir_0',can([(784,.0,.5,.5),(988,.12,.5,.5),(1175,.24,.5,.6),(1568,.38,.55,.9),(2352,.38,.18,.6),(3136,.40,.08,.4)],2.0,0)+np.r_[sicra(1.0,.6,60,.6)*.6,np.zeros(sr)][:int(2.0*sr)],.72)
import json;p=out+'index.json';d=json.load(open(p))
for f in sorted(os.listdir(out)):
    if f.startswith('olta_'): k=f.rsplit('_',1)[0];d.setdefault(k,[]);v='assets/sfx/'+f;ex=d['swing'][0];v=ex.rsplit('/',1)[0]+'/'+f if '/' in ex else f;v in d[k] or d[k].append(v)
json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'));print({k:v for k,v in d.items() if k.startswith('olta')},d['swing'][0])
