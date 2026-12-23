"""Yetenek ve nal sesleri: CC0 kayıtlardan katman katman. python3 ses_yetenek.py KAYNAK"""
import subprocess,numpy as np,json,sys,glob
SR=44100;Q=sys.argv[1]+'/';OUT='/home/claude/kor-diyar/oyun/assets/sfx/'
W=lambda k:sorted(glob.glob(Q+'w/Samples/'+k+'*'))[0]
C=lambda k:sorted(glob.glob(Q+'r/sounds/lavender-cc0-sounds/100-CC0-SFX/'+k+'.ogg'))[0]
R=lambda k:sorted(glob.glob(Q+'r/sounds/lavender-cc0-sounds/80-CC0-RPG-SFX/'+k+'.ogg'))[0]
P=lambda k:sorted(glob.glob(Q+'r/sounds/plinkfx/*/'+k+'.ogg'))[0]
K=lambda k:sorted(glob.glob(Q+'r/sounds/**/'+k+'.ogg',recursive=True))[0]
S=lambda k:OUT+k+'.mp3'
def al(f,bas=0,sure=9,hiz=1.,hp=40,lp=12000):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-af',f'aresample={SR},asetrate={int(SR*hiz)},aresample={SR},highpass=f={hp},lowpass=f={lp}','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    x=x[int(bas/hiz*SR):][:int(sure*SR)]; n=min(len(x)//2,int(.09*SR)); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2; a=min(80,len(x)); x[:a]*=np.linspace(0,1,a); return x/(np.abs(x).max()+1e-6)
def yaz(ad,L,sure,rms=-18):
    y=np.zeros(int(sure*SR),np.float32)
    for x,at,g in L: i=int(at*SR); x=x[:len(y)-i]; y[i:i+len(x)]+=x*g
    n=int(.18*SR) if sure>.4 else int(.03*SR); y[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
    # kısa yankı: açık alanda tok kuyruk
    if sure>.4:
        for d,g in ((.047,.16),(.083,.11),(.131,.07)): k=int(d*SR); y[k:]+=y[:-k]*g
    e=y[np.abs(y)>.02]; y*=10**(rms/20)/(np.sqrt((e**2).mean())+1e-6); y=np.tanh(y*1.15)/1.15; y*=min(1,.93/np.abs(y).max())
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',OUT+ad+'.mp3'],input=y.astype(np.float32).tobytes(),check=True)
v=lambda h=1.,lp=9000:al(S('swing_4'),0,.6,h,120,lp)
boom=lambda h=1.,lp=3500,s=1.1:al(W('587183'),.10,s,h,35,lp)
G={
 # savaşçı: çelik, hava yarığı, toprak
 'sk_kiyamet':([(v(.8),.0,.55),(boom(.85),.36,1.),(al(W('442769'),0,.7,.8),.35,.45),(al(P('debris-1'),0,.8,.9),.42,.30)],1.35),
 'sk_celik':([(v(1.1),.02,.6),(v(1.2),.20,.7),(v(1.3),.36,.75),(v(1.05),.54,.8),(al(W('471147'),.15,.8,1.),.05,.35)],1.1),
 'sk_ofke':([(v(1.),.05,.6),(al(W('442769'),0,.6,1.),.20,.5),(v(1.12),.24,.6),(al(W('442769'),0,.6,1.12),.38,.5),(v(.85),.42,.8),(al(W('52458'),.30,.9,.9),.56,.6)],1.25),
 'sk_dev':([(v(.7),.12,.7),(boom(.72,2600,1.3),.45,1.),(al(C('metal_07'),0,.7,.8),.45,.55),(al(P('debris-2'),0,.9,.8),.52,.35)],1.5),
 'sk_hava':([(al(W('175957'),.25,.9,1.),.0,.55),(al(W('146932'),1.0,1.5,1.25,150,5000),.15,.75),(al(C('bell_03'),.1,1.2,1.3),.45,.22)],1.6),
 # büyücü: boşluk uğultusu, buz, pençe, ateş, rün
 'sk_kure':([(al(P('portal-1'),.1,.8,1.3,40,2600),.0,.85),(al(P('curse-1'),0,.8,.8,40,3000),.05,.5),(al(R('spell_01'),0,.7,.8),.22,.6)],.95),
 'sk_kure_v':([(boom(1.05,2200,.9),.0,1.),(al(P('curse-3'),0,.8,.7,40,2500),.02,.6),(al(C('glass_03'),0,.4,.6,200,5000),.0,.18)],1.05),
 'sk_buz':([(al(P('ice-1'),0,.8,.85,200,9000),.0,.45),(v(1.3),.18,.5),(al(C('glass_01'),0,.6,.8,300,9000),.33,.75),(al(W('406217'),.9,.6,1.2,400,8000),.36,.4)],1.05),
 'sk_pence':([(v(.95),.24,.8),(v(1.1),.36,.8),(v(.85),.48,.95),(al(P('curse-2'),0,1.,.75,40,2600),.0,.55),(al(W('411122'),.28,.2,.8),.50,.6)],1.1),
 'sk_alev':([(al(R('spell_fire_04'),0,.9,.9),.0,.75),(al(P('fireball-2'),0,.9,.8,60,5000),.20,.6),(boom(1.15,3000,.8),.46,.75)],1.25),
 'sk_run':([(al(C('gong_01'),0,1.2,.75,60,4000),.0,.45),(al(P('enchant-1'),0,1.3,.7,100,6000),.08,.5),(al(R('spell_02'),0,1.,.8),.10,.5)],1.5),
 # ay ışığı: çan, rüzgâr, tel, gong
 'sk_ilahi':([(v(1.),.05,.45),(al(C('bell_01'),0,1.2,.9),.33,.6),(boom(1.2,2400,.7),.33,.7),(al(P('harp-1'),0,1.2,1.),.36,.28)],1.4),
 'sk_yel':([(al(W('146932'),1.1,.9,1.6,200,7000),.0,.8),(v(1.25),.26,.8),(al(C('bell_02'),0,.5,.8),.33,.28),(al(P('dispel-1'),0,.8,.8),.33,.35)],1.1),
 'sk_kutsa':([(al(P('harp-2'),0,1.5,.85),.0,.6),(al(C('bell_03'),.1,1.6,.8),.35,.5),(al(P('enchant-3'),0,1.4,.8),.30,.35)],1.9),
 'sk_ejder':([(al(C('gong_02'),0,1.2,.7,40,4000),.0,.7),(al(S('roar_5'),0,1.1,.75),.02,.7),(boom(.7,1800,1.4),.0,.9)],1.6),
 'sk_hale':([(al(C('bell_01'),0,1.3,1.15),.05,.5),(al(P('sparkle-2'),0,.8,.8),.25,.3),(al(W('146932'),1.2,1.,1.4,250,6000),.0,.4)],1.4),
}
idx=json.load(open(OUT+'index.json'))
for k,(L,s) in G.items(): yaz(k,L,s); idx[k]=[k+'.mp3']
# nal: taşta kuru ve tınlayan, toprakta boğuk; pati: yumuşak basış
for i in range(4):
    w=al(K(f'footstep_wood_00{i}'),0,.12,1.45+.05*i,260,3800); c=al(K(f'footstep_concrete_00{i}'),0,.10,1.1,180,6500); t=al(P(f'step-heavy-{i+1}'),0,.16,.8,45,420)
    yaz(f'nal_tas_{i}',[(w,.0,1.),(al(C('wooden_02'),.02,.10,1.7,400,5000),.0,.6),(c,.004,.7),(t,.0,.07)],.17,-17); yaz(f'nal_ot_{i}',[(t,.0,.35),(al(K(f'footstep_wood_00{i}'),0,.10,.95,160,1500),.0,1.),(al(P(f'step-grass-{i+1}'),0,.16,.9,300,5000),.01,.22)],.19,-17); yaz(f'pati_{i}',[(t,.0,.9),(al(P(f'step-sand-{i+1}'),0,.18,.8,150,3000),.01,.45)],.22,-19)
for k in ('nal_tas','nal_ot','pati'): idx[k]=[f'{k}_{i}.mp3' for i in range(4)]
json.dump(idx,open(OUT+'index.json','w'))
