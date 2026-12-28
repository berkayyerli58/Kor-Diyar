"""Ay Işığı'nın on iki beceri sesi ve isabetleri. Oyundaki ücretsiz kayıtlardan katmanlanır; dışarıdan yeni dosya gerekmez. python3 tools/ses_ay.py"""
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
from functools import partial
T=lambda ad,L,sure,rms=-18,yanki=1.: A.__setitem__(ad,[yaz(ad,L,sure,rms,yanki)])
can=lambda t,g,hiz=.8,sure=1.2: (al('sk_hale',0,sure,hiz,160,7000,.004),t,g) # çanın tınısı
kivil=lambda t,g,hiz=1.0: (al('gem_%d'%(int(hiz*10)%4),0,.5,hiz,700,11000,.002),t,g)
cit=lambda t,g,hiz=1.0: (al('stonehit_%d'%(int(t*50)%4),0,.12,2.1*hiz,1800,12000,.001),t,g) # elektrik çıtırtısı
# bırakma anları: src/game_ay_hareket.js
h=.38;T('ai_tilsim',[(al('book_0',0,.5,1.25,300,9000),.06,.35),(al('swing_2',0,.5,1.25,200,7000),h-.08,.8),(al('sk_yel',0,.7,1.1,200,6000,.03),h,.42),(al('fire_1',0,.5,1.3,200,6000,.02),h,.25)],.95,-20)
T('ai_tilsimvur',[(al('fire_0',0,.7,.95,70,6500),0,.8),(al('hit_1',0,.4,.75,50,3200),0,.6),(al('sk_ejder',0,.7,1.15,90,5000,.01),.01,.45),kivil(.03,.18,1.2)],.85,-18)
h=.52;T('ai_darbe',[(al('swing_4',0,.7,.72,70,4200),h-.16,.65),can(h-.04,.40,.74),(al('sk_ejder',0,1.6,.86,45,5200,.02),h,.95),(al('roar_2',0,1.0,1.05,120,4200,.03),h+.05,.42),(al('fire_2',0,1.1,.8,60,4200,.05),h+.12,.40),(al('hy_yer_0',0,.7,.8,30,1600),h+.14,.40)],2.2,-18)
h=.80;T('ai_kukreme',[can(.14,.32,.62,1.3),(al('sk_kiyamet',0,.8,.70,40,1500,.35),.10,.34),(al('hy_yer_0',0,1.1,.56,24,1900),h,1),(al('stonehit_0',0,.6,.56,45,3000),h,.55),(al('shatter_2',0,1.,.52,45,2800),h+.03,.42),(al('roar_0',0,1.6,.72,55,4200,.04),h+.14,.95),(al('sk_ejder',0,1.6,.66,40,3600,.03),h+.12,.70),(al('fire_3',0,1.3,.68,60,3000,.08),h+.30,.36)],3.0,-17,1.5)
h=.62;T('ai_kutsama',[can(h-.10,.75,.92,1.5),(al('sk_kutsa',0,1.3,.90,120,6500,.10),.18,.55),(al('metal_1',0,.6,.72,300,5200),h,.16)],1.9,-20)
h=.51;T('ai_yansitma',[(al('swing_1',0,.4,1.15,250,7000),h-.10,.35),(al('shatter_3',0,.7,1.75,900,12000,.001),h,.65),(al('gem_1',0,.6,.9,500,11000),h+.02,.45),(al('gem_2',0,.6,1.2,700,12000),h+.13,.28),can(h,.35,1.15)],1.5,-20)
T('ai_yansidi',[(al('gem_0',0,.5,1.35,800,12000),0,.8),(al('metal_2',0,.4,1.35,700,9000),0,.4),(al('swing_3',0,.3,1.7,600,9000),.02,.30)],.5,-20,.7)
h=.70;T('ai_yardim',[(al('swing_4',0,.7,.9,120,5000),h-.35,.40),(al('sk_ejder',0,1.1,1.35,140,6500,.03),h-.05,.55),(al('roar_4',0,.7,1.55,300,6500,.03),h+.10,.26),can(h,.60,1.02,1.4),(al('sk_koruma',0,1.,.95,90,5200,.05),h+.10,.35)],2.1,-19)
h=.34;T('ai_at',[(al('swing_2',0,.4,1.5,400,9000),h-.09,.45),(al('stonehit_1',0,.2,1.8,900,12000,.001),h,1),(al('sk_ilahi',0,.6,1.35,250,9000,.002),h,.65),cit(h+.03,.6),cit(h+.07,.4,1.2),cit(h+.12,.3,.9)],.95,-19,.8)
T('ai_atvur',[(al('stonehit_2',0,.35,1.3,350,11000,.001),0,.9),(al('hit_2',0,.3,.9,70,4200),0,.5),cit(.03,.6),cit(.08,.45,1.3),cit(.14,.3,.8)],.55,-18,.7)
h=.78;T('ai_cagir',[(al('hy_yer_1',0,1.2,.42,22,500,.30),.18,.42),cit(.42,.20),cit(.55,.26,1.2),cit(.66,.32,.9),(al('stonehit_3',0,.4,1.05,250,11000,.001),h,1),(al('shatter_0',0,1.,.80,60,8000,.001),h,.75),(al('hy_yer_0',0,1.2,.48,22,1500),h+.01,1),(al('hy_agir_0',0,1.1,.5,24,900,.02),h+.18,.70),(al('hy_yer_1',0,1.2,.40,20,600,.10),h+.45,.45),cit(h+.10,.4),cit(h+.19,.3,1.3)],2.9,-17,1.9)
h=.46;T('ai_pence',[(al('hy_pencev_1',0,.5,1.0,200,8000),h-.12,.75),(al('swing_3',0,.4,1.25,250,8000),h-.08,.5),cit(h-.02,.5),(al('sk_ilahi',0,.5,1.2,300,8000,.003),h,.40)],.95,-19,.8)
T('ai_pencevur',[(al('blade_1',0,.35,1.2,300,9000,.001),0,.7),cit(0,.8),cit(.05,.5,1.2),(al('hit_0',0,.25,1.0,90,3600),0,.35)],.42,-19,.6)
h=.52;T('ai_sifa',[can(h-.06,.50,1.25,1.5),(al('sk_kutsa',0,1.4,1.18,200,8000,.18),.12,.70),(al('gem_3',0,.7,.72,400,9000,.03),h+.08,.28),(al('gem_1',0,.7,.95,500,9000,.03),h+.26,.20)],2.0,-21,1.6)
h=.48;T('ai_cabuk',[(al('sk_yel',0,1.1,1.15,150,8000,.06),h-.30,.85),(al('swing_0',0,.5,1.2,200,8000),h-.12,.45),(al('hy_savur_0',0,.6,1.3,200,7000),h+.04,.40),can(h,.22,1.5,.9)],1.4,-20)
h=.56;T('ai_saldiri',[(al('metal_3',0,.7,.86,300,8000,.02),h-.24,.38),can(h,.70,.70,1.3),(al('sk_hava',0,1.0,.95,90,6000,.03),h,.55),(al('hy_yer_0',0,.6,.85,35,1500),h+.18,.45),(al('effort_low_0',0,.4,.75,100,2600,.04),h+.12,.14)],1.8,-19)
p=OUT+'index.json';d=json.load(open(p));d.update(A);json.dump(d,open(p,'w'));print({k:len(v) for k,v in A.items()})
