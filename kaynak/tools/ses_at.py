# At sesleri: kişneme ve homurtu freesound CC0 kayıtlarıdır (184503 madklown, 475483 o_ciz); ıslık kodla üretilir.
import subprocess,numpy as np,json
SR=44100;W='/tmp/seskaynak/w/Samples/';OUT='/home/claude/kor-diyar/oyun/assets/sfx/'
oku=lambda f,af='':np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-af',f'aresample={SR}'+af,'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
def yaz(ad,x,db=-18):
    a=int(.008*SR);b=min(len(x)//2,int(.16*SR));x[:a]*=np.linspace(0,1,a);x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2;r=np.sqrt((x**2).mean());x=x*10**(db/20)/r;pk=np.abs(x).max();x=x*min(1,.92/pk);subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',OUT+ad],input=x.astype(np.float32).tobytes(),check=True)
def islik(n):
    # iki notalı çağırma ıslığı: yükselip açılan perde, nefes gürültüsü, hafif titreme
    T=[(.0,.26,1500,2150),(.34,.50,1650,2650)] if n==0 else [(.0,.20,1900,1650),(.27,.56,1600,2500)];N=int(SR*(T[-1][0]+T[-1][1]+.25));y=np.zeros(N);rng=np.random.default_rng(n)
    for bas,sure,f0,f1 in T:
        m=int(sure*SR);t=np.arange(m)/SR;u=t/sure;f=f0+(f1-f0)*np.clip(u*1.7,0,1)**1.4-(f1-f0)*.35*np.clip((u-.72)/.28,0,1)**2;f*=1+.006*np.sin(2*np.pi*5.6*t)*u;ph=2*np.pi*np.cumsum(f)/SR;z=np.minimum(1,t/.025)*np.minimum(1,(sure-t)/.07);am=z*(1+.10*np.sin(2*np.pi*5.2*t+1))
        g=rng.normal(size=m);F=np.fft.rfft(g);fr=np.fft.rfftfreq(m,1/SR);F*=np.exp(-((fr-f.mean())/420)**2)+.10*np.exp(-((fr-5200)/2600)**2);g=np.fft.irfft(F,m);g/=np.abs(g).max();i=int(bas*SR);y[i:i+m]+=am*(np.sin(ph)+.055*np.sin(2*ph)+.018*np.sin(3*ph)+.16*g)
    for d,k in((.061,.20),(.113,.13),(.187,.08),(.27,.045)):y[int(d*SR):]+=k*y[:-int(d*SR)]
    return y*.5
x=oku(W+'184503__madklown__horse.wav',',highpass=f=140');yaz('at_kisne_0.mp3',x.copy());y=oku(W+'184503__madklown__horse.wav',f',asetrate={int(SR*.90)},aresample={SR},highpass=f=120');yaz('at_kisne_1.mp3',y)
s=oku(W+'475483__o_ciz__horsesnort_3.wav',',highpass=f=90');yaz('at_homur_0.mp3',s.copy(),-20);yaz('at_homur_1.mp3',oku(W+'475483__o_ciz__horsesnort_3.wav',f',asetrate={int(SR*1.08)},aresample={SR},highpass=f=90'),-20)
for i in(0,1):yaz(f'at_islik_{i}.mp3',islik(i),-20)
d=json.load(open(OUT+'index.json'));d.update(at_kisne=['at_kisne_0.mp3','at_kisne_1.mp3'],at_homur=['at_homur_0.mp3','at_homur_1.mp3'],at_islik=['at_islik_0.mp3','at_islik_1.mp3']);json.dump(d,open(OUT+'index.json','w'))
