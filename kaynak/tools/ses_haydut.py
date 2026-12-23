"""Gülçan haydutlarının sesleri: her türün kendi nidası, acısı, ölümü ve silahı. python3 ses_haydut.py KAYNAK"""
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
M=lambda k:glob.glob(Q+'r/sounds/lavender-cc0-sounds/MMRetro*/Vocal/m4a/'+k+'.m4a')[0]
I=lambda k:sorted(glob.glob(Q+'r/sounds/lavender-cc0-sounds/80-CC0-creature-sfx-2/'+k+'.ogg'))[0]
Y=lambda k:sorted(glob.glob(Q+'r/sounds/lavender-cc0-sounds/80-CC0-creature-SFX/'+k+'.ogg'))[0]
# tür: hız (kalınlık), tiz sınırı, vuruş, acı, ölüm
T={'satir':(.84,8000,[M('Attack8'),M('Attack5'),M('Attack7')],[M('Hit11'),M('Hit24')],[M('Death16')]),
 'okcu':(.96,9000,[M('Attack9'),M('Attack11'),M('Attack4')],[M('Hit4'),M('Hit14')],[M('Death9')]),
 'pence':(.98,9000,[M('Attack1'),M('Attack6'),I('grunt_08')],[M('Hit3'),M('Hit21')],[M('Death2')]),
 'yagma':(.92,8500,[I('human_02'),I('human_03'),I('human_06')],[I('human_05'),I('human_07')],[M('Death11')]),
 'maske':(.94,1900,[M('Attack2'),M('Attack10'),M('Attack12')],[M('Hit9'),M('Hit6')],[M('Death3')]),
 'mizrak':(.77,7000,[M('Attack3'),M('Attack5'),W('90164')],[M('Hit15'),M('Hit12')],[M('Death8')]),
 'haydut':(1.02,9000,[M('Attack7'),I('human_01'),M('Attack10')],[M('Hit10'),M('Hit23')],[M('Death3')]),
 'reis':(.80,8000,[M('Attack5'),M('Attack4'),I('human_08')],[M('Hit2'),M('Hit24')],[M('Death1')]),
 'lider':(.88,7500,[I('human_07'),M('Attack8'),I('human_04')],[M('Hit18'),I('human_05')],[M('Death12')]),
 'sis':(.90,2600,[M('Attack3'),M('Attack9'),M('Attack2')],[M('Hit11'),M('Hit22')],[M('Death15')]),
 'nisan':(1.00,2400,[M('Attack11'),M('Attack12')],[M('Hit1'),M('Hit13')],[M('Death10')]),
 'suikast':(1.10,2200,[M('Attack10'),M('Attack12'),M('Attack9')],[M('Hit16'),M('Hit19')],[M('Death4')]),
 'cellat':(.68,1700,[M('Attack6'),W('344004'),M('Attack1')],[M('Hit3'),M('Hit21')],[M('Death13')]),
 'komutan':(.78,3000,[M('Attack8'),M('Attack7'),I('human_06')],[M('Hit24'),M('Hit14')],[M('Death16')]),
 'samuray':(.94,4200,[I('human_02'),M('Attack4'),I('human_06')],[I('human_07'),M('Hit4')],[M('Death14')]),
 'hortlak':(.74,3600,[I('grunt_06'),I('grunt_09')],[I('grunt_07'),I('die_01')],[I('die_04')]),
 'kmizrak':(.98,8000,[I('human_08'),I('human_03'),M('Attack2')],[M('Hit15'),M('Hit6')],[M('Death5')]),
 'oni':(.58,5000,[W('528839'),I('roar_04'),W('705208')],[W('343919'),I('grunt_08')],[I('roar_06')]),
 'oni2':(.72,6000,[I('roar_05'),W('728185'),I('grunt_08')],[W('344010'),I('grunt_07')],[W('571386')]),
 'general':(.72,2800,[I('human_08'),I('human_04'),M('Attack5')],[M('Hit18'),M('Hit2')],[M('Death7')]),
 'kurtpost':(.86,8000,[M('Attack3'),I('attack_01'),M('Attack5')],[M('Hit12'),M('Hit9')],[Y('howl')]),
 'tilki':(1.06,9000,[S('nida_k_0'),S('nida_k_2')],[S('aci_k_0'),S('aci_k_1')],[S('aci_k_2')]),
 'kunoici':(1.16,4000,[S('nida_k_1'),S('nida_k_3')],[S('aci_k_1'),S('aci_k_2')],[S('aci_k_0')]),
 'kappa':(.92,6000,[Y('burble_01'),Y('troll_02'),I('monster_09')],[Y('troll_01'),Y('burble_02')],[Y('troll_03')]),
 'gures':(.66,5000,[I('grunt_08'),M('Attack8'),I('human_08')],[M('Hit18'),M('Hit3')],[M('Death16')]),
 'tengu':(.90,9000,[Y('scream_01'),I('monster_12'),Y('monster_05')],[Y('hurt_03'),I('monster_10')],[Y('scream_02')]),
 'hsamuray':(.70,3200,[I('grunt_09'),I('monster_15')],[I('grunt_06'),I('die_03')],[I('die_02')]),
 'gaki':(1.04,8000,[Y('monster_02'),Y('monster_06'),I('monster_18')],[Y('hurt_01'),Y('hurt_04')],[I('monster_16')]),
 'rahip':(.80,3400,[I('human_04'),I('human_01'),M('Attack7')],[M('Hit11'),I('human_05')],[M('Death12')]),
 'karaoni':(.56,4800,[I('roar_05'),W('728185'),W('528839')],[I('monster_11'),W('344010')],[W('571386')]),
 'gorak':(.70,7000,[W('528839'),I('human_08'),M('Attack5')],[M('Hit2'),M('Hit24')],[M('Death13')]),
 'daigo':(.55,5200,[W('705208'),I('roar_04'),W('344004')],[W('343919'),I('grunt_07')],[I('roar_06')]),
 'kuro':(.74,2600,[M('Attack3'),M('Attack8'),I('monster_13')],[M('Hit14'),M('Hit22')],[M('Death7')]),
 'ryuzen':(.62,6000,[W('528839'),I('roar_05'),I('human_04')],[M('Hit18'),W('344010')],[W('571386')]),
 'gurz':(.70,6000,[W('528839'),W('344004'),M('Attack8')],[M('Hit18'),M('Hit2')],[M('Death7')])}
idx=json.load(open(OUT+'index.json'))
def koy(ad,L):
    for i,(k,s) in enumerate(L): yaz(f'{ad}_{i}',k,s)
    idx[ad]=[f'{ad}_{i}.mp3' for i in range(len(L))]
for t,(h,lp,vu,ac,ol) in T.items():
    for ne,L in (('vur',vu),('aci',ac),('ol',ol)):
        R_=[]
        for f in L:
            x=al(f,.03,1.9,h,70,lp);k=np.flatnonzero(np.abs(x)>.05);x=x[max(0,k[0]-300):k[-1]+2500];R_.append(([(x,.0,1.)],len(x)/SR+.12))
        koy(f'hy_{t}_{ne}',R_)
rg=np.random.default_rng(5);t=np.arange(int(.30*SR))/SR
def tel(f): return (sum(np.sin(2*np.pi*f*k*t*(1+.03*np.exp(-t*30)))*np.exp(-t*(16+9*k))/k for k in (1,2,3,5))).astype(np.float32)*np.minimum(1,t*900).astype(np.float32)
koy('hy_yay',[([(tel(f),.0,.55),(al(K('footstep_wood_00%d'%i),0,.08,1.6,200,5000),.0,.5),(al(S('swing_%d'%i),0,.30,1.7,500,9000),.01,.7)],.36) for i,f in enumerate((92,101,86))])
koy('hy_savur',[([(al(S('swing_%d'%i),0,.6,h,120,8000),.0,1.)],.42) for i,h in ((0,.92),(2,.86),(4,.98))])
koy('hy_pencev',[([(al(S('swing_%d'%i),0,.3,h,400,11000),.0,.9),(al(S('swing_%d'%((i+1)%5)),0,.3,h*1.15,500,12000),.05,.7)],.34) for i,h in ((1,1.35),(3,1.45),(0,1.55))])
koy('hy_agir',[([(al(S('swing_%d'%i),0,.9,h,50,3500),.0,1.)],.62) for i,h in ((4,.58),(2,.54))])
koy('hy_yer',[([(al(W('587183'),.10,1.,h,35,2600),.0,1.),(al(P('debris-%d'%(i+1)),0,.8,.85,60,6000),.05,.45),(al(P('step-heavy-%d'%(i+1)),0,.2,.7,40,900),.0,.6)],1.0) for i,h in enumerate((.95,.85))])
json.dump(idx,open(OUT+'index.json','w'))
