"""Arayüz sesleri: tamamen üretilir (kayıt yok). Dövme metal tık, deri kapak, yuvaya oturma. python3 tools/ses_arayuz.py"""
import numpy as np,subprocess,json,os
S=44100;O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../oyun/assets/sfx/');R=np.random.default_rng(7)
def z(n):return np.arange(int(S*n))/S
def metal(d,F,s,g=1):t=z(d);return g*sum(a*np.sin(2*np.pi*f*t+p)*np.exp(-t/(s*k)) for f,a,p,k in F)
def his(d,lo,hi,s,g=1):
 t=z(d);n=np.fft.rfft(R.standard_normal(len(t)));f=np.fft.rfftfreq(len(t),1/S);n*=((f>lo)&(f<hi))/np.sqrt(np.maximum(f,60)/60);x=np.fft.irfft(n,len(t));return g*x/np.abs(x).max()*np.exp(-t/s)
def ek(*L):
 n=max(int(o*S)+len(x) for o,x in L);y=np.zeros(n)
 for o,x in L:i=int(o*S);y[i:i+len(x)]+=x
 return y
T=[(1870,.5,0,1),(3120,.35,1,.7),(4790,.2,2,.5),(6900,.1,3,.35)];K=[(420,.8,0,1),(980,.4,1,.6),(2150,.2,2,.4)]
A={'ui':[ek((0,metal(.09,T,.016)),(0,his(.05,900,9000,.006,.5))),ek((0,metal(.09,[(f*.94,a,p,k) for f,a,p,k in T],.015)),(0,his(.05,900,9000,.006,.5)))],
'ui_ac':[ek((0,his(.20,180,3200,.05,.7)),(.045,metal(.16,K,.030,.5)),(.05,his(.05,1200,8000,.008,.35)))],
'ui_kapat':[ek((0,his(.16,140,2200,.035,.8)),(.03,metal(.12,[(f*.8,a,p,k) for f,a,p,k in K],.022,.6)))],
'ui_koy':[ek((0,metal(.12,K,.02,.9)),(0,his(.08,300,5000,.012,.7)),(.028,metal(.08,T,.010,.25)))]}
A['ui_kure']=[ek((0,metal(.55,[(1318,.42,0,1),(2637,.26,1,.7),(3951,.13,2,.45),(5274,.06,3,.3)],.13)),(.05,metal(.50,[(1976,.24,0,1),(3952,.10,1,.6)],.12,.8)),(0,his(.05,2500,9000,.008,.12)))] # dolan küre: kısa billur
J=json.load(open(O+'index.json'))
for k,L in A.items():
 J[k]=[]
 for i,x in enumerate(L):
  x=x/np.abs(x).max()*.5;x[:44]*=np.linspace(0,1,44);x[-300:]*=np.linspace(1,0,300);ad=f'{k}_{i}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(S),'-ac','1','-i','-','-b:a','96k',O+ad],input=x.astype('<f4').tobytes(),check=True);J[k].append(ad)
json.dump(J,open(O+'index.json','w'))
