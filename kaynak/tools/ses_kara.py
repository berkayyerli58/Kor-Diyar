"""Kara Büyücü sesleri: oyundaki CC0 kayıtlardan yeniden katmanlanır (ses_yetenek.py çıktıları). python3 ses_kara.py"""
import subprocess,numpy as np,json,os
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../oyun/assets/sfx/')
idx=json.load(open(OUT+'index.json'));F=lambda k,i=0:OUT+idx[k][i%len(idx[k])]
def al(k,i=0,bas=0,sure=9,hiz=1.,hp=40,lp=12000,ters=False):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',F(k,i),'-ac','1','-af',f'aresample={SR},asetrate={int(SR*hiz)},aresample={SR},highpass=f={hp},lowpass=f={lp}','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    x=x[int(bas/hiz*SR):][:int(sure*SR)]
    if ters:x=x[::-1].copy()
    n=max(2,min(len(x)//2,int(.09*SR)));x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2;a=min(200,len(x));x[:a]*=np.linspace(0,1,a);return x/(np.abs(x).max()+1e-6)
def yaz(ad,L,sure,rms=-18):
    y=np.zeros(int(sure*SR),np.float32)
    for x,at,g in L:
        i=int(at*SR);x=x[:len(y)-i];y[i:i+len(x)]+=x*g
    n=int(.2*SR);y[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
    e=y[np.abs(y)>.02];y*=10**(rms/20)/(np.sqrt((e**2).mean())+1e-6);y=np.tanh(y*1.1)/1.1;y*=min(1,.92/np.abs(y).max())
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',OUT+ad+'.mp3'],input=y.astype(np.float32).tobytes(),check=True);idx[ad]=[ad+'.mp3']
T=.96 # hareket temposu; vuruş anları game_karabuyu.js ile aynıdır
# ateş: avuçta toplanma, tutuşma, avuçtan ayrılma
yaz('sk_ates_c',[(al('spell',0,0,.7,.8,60,5000,True),.05,.45),(al('fire',1,0,.7,.85,80,5000),.28,.55),(al('sk_alev',0,.1,.9,1.15,60,7000),.60*T,.8),(al('swing',2,0,.4,1.25,200,9000),.74*T,.45)],1.45)
yaz('sk_ates_at',[(al('fire',2,0,.45,1.35,160,8000),0,.9),(al('swing',1,0,.3,1.4,300,9000),0,.35)],.5,-20)
# koruma: derin uğultu, basınç, açılma
yaz('sk_koruma',[(al('sk_kure',0,0,.9,.55,30,1800,True),0,.75),(al('sk_run',0,0,1.4,.55,35,2600),.12,.6),(al('hy_yer',0,0,.9,.7,30,1600),.50*T,.95),(al('sk_kure_v',0,0,1.1,.75,35,3200),.50*T,.6),(al('magic',1,0,.9,.6,120,5000),.54*T,.30)],1.7)
# taş: derin toplanma, güçlü fırlatma, ağır patlama
yaz('sk_tas',[(al('sk_kure',0,0,1.,.62,35,2400,True),0,.85),(al('gem',1,0,.6,.5,120,4000),.10,.22),(al('swing',3,0,.5,.72,80,7000),.58*T,.85),(al('sk_kure',0,.2,.6,.9,50,4200),.62*T,.7)],1.2)
yaz('sk_tas_v',[(al('sk_kure_v',0,0,1.2,.70,30,2800),0,1.),(al('hy_yer',1,0,.9,.8,30,2200),0,.8),(al('shatter',1,0,.6,.7,200,6500),.02,.30)],1.3)
# vuruş: kısa ve hızlı
yaz('sk_vurus',[(al('sk_kure',0,.25,.35,1.35,80,5500),.04,.6),(al('swing',0,0,.4,1.15,150,9000),.17,.75)],.6)
yaz('sk_vurus_v',[(al('sk_kure_v',0,0,.45,1.25,50,4500),0,.9),(al('spell',1,0,.35,1.1,200,7000),0,.3)],.55,-19)
# alev: ayak dibinde toplanma ve yerden patlama
yaz('sk_alev_t',[(al('fire',4,0,.6,.75,60,4000,True),0,.7),(al('swing',4,0,.4,.85,120,7000),.28,.5)],.62,-20)
yaz('sk_alev_v',[(al('sk_alev',0,.2,1.1,.8,40,6500),0,1.),(al('hy_yer',0,0,.8,.95,30,2600),0,.75),(al('fire',5,0,.9,.8,80,6000),.10,.5)],1.35)
# hayalet: ruh fısıltısı ve rüzgâr
yaz('sk_hayalet',[(al('sk_yel',0,0,1.,.62,150,4500),0,.7),(al('sv_olu',0,0,.9,.75,150,2600,True),.02,.35),(al('swing',2,0,.4,.95,180,7000),.27,.5)],1.1)
yaz('sk_hayalet_v',[(al('sk_yel',0,0,.8,.8,150,5500),0,.6),(al('sk_kure_v',0,0,.8,.95,45,3000),0,.65),(al('sv_olu',1,0,.8,.8,200,3000),.03,.32)],1.0)
json.dump(idx,open(OUT+'index.json','w'))
