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
# Klip süresi × vuruş anı (src/game_cift_el.js, KD_CE_M). Kükreme ve bağırış oyunda ayrı çalar (kdNida).
H=dict(irade=.66,sarsinti=.525,yaran=.621,ruh=.65,muhur=.992)
h=H['irade'];A['ce_irade']=[yaz('ce_irade',[(al('effort_low_0',0,.5,.60,90,2600,.05),.02,.30),(al('sk_kutsa',0,.9,.62,60,2600,.30),.12,.34),(al('sk_koruma',0,1.2,.72,50,3200,.20),.18,.30),(al('hy_yer_0',0,.9,.80,30,1500),h,.95),(al('sk_hale',0,1.2,.70,90,5200,.01),h,.62),(al('metal_3',0,.6,.60,120,4200),h+.01,.24),(al('sk_yel',0,.8,.55,80,2600,.02),h,.40)],1.9)]
h=H['sarsinti'];A['ce_sarsinti']=[yaz('ce_sarsinti',[(al('hy_savur_1',0,.4,.60,60,2200),.34,.28),(al('hy_yer_0',0,1.0,.60,26,1900),h,1),(al('hy_agir_0',0,.7,.62,30,1500),h,.75),(al('stonehit_0',0,.6,.62,50,3400),h+.005,.55),(al('shatter_1',0,.7,.50,50,2200),h+.02,.30),(al('stonehit_2',0,.4,.95,200,5000),h+.22,.17),(al('stonehit_3',0,.4,1.1,250,5000),h+.34,.12)],1.7)]
h=H['yaran'];pat=lambda t,g,z:[(al('hy_yer_1',0,.6,.78*z,34,2400),t,g),(al('sk_ejder',0,.5,1.0*z,60,3600,.01),t,g*.55),(al('shatter_0',0,.5,.62*z,80,3400),t+.01,g*.28)]
A['ce_yaran']=[yaz('ce_yaran',[(al('metal_1',0,.4,.58,180,3200),.10,.20),(al('hy_savur_0',0,.6,.60,60,2400),h-.24,.45),(al('metal_0',0,.4,.60,200,3600),h,.26),*pat(h,1,1),*pat(h+.13,.80,1.10),*pat(h+.26,.72,1.22)],1.85)]
h=H['ruh'];A['ce_ruh']=[yaz('ce_ruh',[(al('sk_kiyamet',0,.7,.70,50,1700,.25),.02,.32),(al('swing_4',0,.8,.50,55,3400),h-.13,1),(al('hy_savur_2',0,.8,.56,60,3000),h-.10,.7),(al('sk_ejder',0,1.3,.78,45,3000,.02),h,.50),(al('sk_yel',0,1.1,.62,120,5200,.03),h+.02,.55),(al('metal_3',0,.6,.58,250,4500),h+.01,.22)],1.9)]
h=H['muhur'];A['ce_muhur']=[yaz('ce_muhur',[(al('metal_1',0,.4,.52,120,2600),.10,.20),(al('sk_kutsa',0,1.0,.55,60,2000,.35),.22,.40),(al('swing_4',0,.6,.55,60,2800),h-.18,.55),(al('hy_yer_0',0,1.1,.54,26,2000),h,1),(al('hy_agir_1',0,.9,.66,32,2200),h,.8),(al('metal_2',0,.5,.55,160,3200),h,.22),(al('shatter_3',0,1.,.50,50,2800),h+.02,.45),(al('sk_ejder',0,1.3,.60,40,2100),h+.02,.45),(al('hy_yer_1',0,.8,.66,30,1500),h+.24,.40),(al('hy_yer_1',0,.8,.60,30,1100),h+.46,.22)],2.7,-17,1.9)]
p=OUT+'index.json';d=json.load(open(p));d.update(A);d.pop('ce_gok',None);json.dump(d,open(p,'w'));print({k:len(v) for k,v in A.items()})
