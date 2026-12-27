"""Çift el silah ve Zihinsel Savaşçı sesleri. Oyundaki ücretsiz kayıtlardan katmanlanır; dışarıdan yeni dosya gerekmez. python3 tools/ses_cift.py"""
import subprocess,numpy as np,json,os
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../oyun/assets/sfx/')
def al(k,bas=0,sure=9,hiz=1.,hp=40,lp=12000,ac=.003):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',OUT+k+'.mp3','-ac','1','-af',f'aresample={SR},asetrate={int(SR*hiz)},aresample={SR},highpass=f={hp},lowpass=f={lp}','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    x=x[int(bas/hiz*SR):][:int(sure*SR)];n=min(len(x)//2,int(.10*SR));x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2;a=max(8,min(len(x)//2,int(ac*SR)));x[:a]*=np.linspace(0,1,a);return x/(np.abs(x).max()+1e-6)
def yaz(ad,L,sure,rms=-18,yanki=1.):
    y=np.zeros(int(sure*SR),np.float32)
    for x,at,g in L: i=int(at*SR);x=x[:len(y)-i];y[i:i+len(x)]+=x*g
    for d,g in ((.053,.15),(.097,.10),(.149,.06)): k=int(d*SR);y[k:]+=y[:-k]*g*yanki
    n=int(min(.22,sure*.3)*SR);y[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
    e=y[np.abs(y)>.02];y*=10**(rms/20)/(np.sqrt((e**2).mean())+1e-6);y=np.tanh(y*1.15)/1.15;y*=min(1,.93/np.abs(y).max())
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',OUT+ad+'.mp3'],input=y.astype(np.float32).tobytes(),check=True);return ad+'.mp3'
A={}
# ağır havayı yaran savuruş: geniş, pes, metal tını çok az
A['ce_savur']=[yaz(f'ce_savur_{i}',[(al(f'swing_{a}',0,.6,.62+.04*i,70,3800),0,1),(al(f'hy_savur_{i}',0,.6,.72,60,2600),.02,.65),(al(f'metal_{i}',0,.35,.55,500,3000),.10,.07)],.62,-19,.5) for i,a in enumerate((4,1,2))]
# gövdeye oturan darbe: tok et, zırh ve sap titreşimi
A['ce_vur']=[yaz(f'ce_vur_{i}',[(al(f'hit_{i}',0,.4,.74,45,3600),0,1),(al(f'hy_gurz_vur_{i}',0,.45,.82,45,3000),.004,.7),(al(f'metal_{i}',0,.4,.72,250,4200),.006,.24)],.50,-17,.6) for i in range(3)]
A['ce_yer']=[yaz(f'ce_yer_{i}',[(al(f'hy_yer_{i}',0,.8,.80,35,2400),0,1),(al(f'stonehit_{i}',0,.5,.70,60,3600),.01,.55),(al(f'stonehit_{i+2}',0,.4,1.1,300,6000),.11,.16)],.85,-17) for i in range(2)]
H=dict(irade=.66,sarsinti=.525,gok=.494,yaran=.621,ruh=.65,muhur=.992) # klip süresi × vuruş anı
h=H['irade'];A['ce_irade']=[yaz('ce_irade',[(al('metal_1',0,.4,.62,180,3600),.12,.28),(al('sk_koruma',0,1.2,.72,50,3200,.20),.10,.42),(al('metal_3',0,.6,.60,120,4200),h,.50),(al('hy_yer_0',0,.8,.95,35,1500),h,.80),(al('sk_hale',0,1.1,.62,90,3600,.02),h,.42)],1.75)]
h=H['sarsinti'];A['ce_sarsinti']=[yaz('ce_sarsinti',[(al('swing_4',0,.5,.60,70,2600),.16,.35),(al('hy_yer_0',0,.9,.70,30,2200),h,1),(al('stonehit_0',0,.6,.62,50,3400),h,.75),(al('shatter_1',0,.8,.55,60,2800),h+.02,.45),(al('stonehit_2',0,.4,.95,200,5000),h+.24,.20),(al('stonehit_3',0,.4,1.1,250,5000),h+.36,.14)],1.6)]
h=H['gok'];A['ce_gok']=[yaz('ce_gok',[(al('hy_savur_1',0,.5,.70,60,2400),.10,.35),(al('swing_4',0,.6,.72,80,4200),h-.10,.85),(al('sk_yel',0,.9,.70,90,4200,.02),h-.04,.55),(al('metal_2',0,.5,.66,250,4500),h,.24)],1.35)]
h=H['yaran'];A['ce_yaran']=[yaz('ce_yaran',[(al('hy_savur_0',0,.6,.62,60,2400),.28,.45),(al('hy_agir_0',0,.7,.80,40,2600),h,.75),(al('hy_yer_1',0,.9,.78,32,2200),h,1),(al('metal_0',0,.4,.60,200,3600),h,.22),(al('shatter_0',0,.8,.60,60,3200),h+.10,.42),(al('shatter_2',0,.8,.66,60,3200),h+.24,.34),(al('stonehit_1',0,.5,.80,120,4200),h+.38,.24)],1.75)]
h=H['ruh'];A['ce_ruh']=[yaz('ce_ruh',[(al('sk_kiyamet',0,.7,.70,50,1700,.25),.02,.30),(al('swing_4',0,.7,.55,60,3600),h-.13,1),(al('hy_savur_2',0,.7,.60,60,3000),h-.10,.7),(al('sk_ejder',0,1.2,.80,45,2600,.02),h,.52),(al('metal_3',0,.6,.58,250,4500),h+.01,.26)],1.75)]
h=H['muhur'];A['ce_muhur']=[yaz('ce_muhur',[(al('sk_kutsa',0,1.0,.55,60,2000,.25),.06,.26),*[(al(f'stonehit_{i%4}',0,.3,.9,150,3600),.24+.10*i,.13) for i in range(5)],(al('swing_4',0,.6,.55,60,2800),h-.20,.55),(al('hy_yer_0',0,1.1,.58,28,2000),h,1),(al('hy_agir_1',0,.9,.70,35,2400),h,.7),(al('shatter_3',0,1.,.50,50,2800),h+.02,.55),(al('sk_ejder',0,1.3,.62,40,1900),h+.02,.40),(al('shatter_1',0,.8,.70,80,3400),h+.30,.28),(al('hy_yer_1',0,.9,.68,30,1800),h+.40,.50)],2.6)]
p=OUT+'index.json';d=json.load(open(p));d.update(A);json.dump(d,open(p,'w'));print({k:len(v) for k,v in A.items()})
