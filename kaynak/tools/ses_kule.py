"""Kor Kulesi sesleri: ses_haydut.py yardımcıları ve aynı CC0 kayıtlar; iki üç katmanlı, taş salon yankılı. python3 ses_kule.py KAYNAK"""
import sys,os
K_=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses_haydut.py')).read();exec(K_[:K_.index('# tür: hız')])
B=lambda k:sorted(glob.glob(Q+'w/Samples/'+k+'*'))[0]
RG=np.random.default_rng(7)
def salon(y,sn=1.1,g=.16):# sönümlü gürültüyle taş salon yankısı
    n=int(sn*SR);ir=RG.standard_normal(n)*np.exp(-np.linspace(0,7.5,n));ir=np.convolve(ir,np.ones(9)/9,'same');ir[0]=0;N=len(y)+n;f=1<<int(np.ceil(np.log2(N)));w=np.fft.irfft(np.fft.rfft(y,f)*np.fft.rfft(ir,f),f)[:N];w/=np.abs(w).max()+1e-9;o=np.zeros(N);o[:len(y)]=y;return o+w*g*np.abs(y).max()
def kaydet(ad,L,sure,rms=-17,sn=1.1,g=.16,kb=80):
    y=np.zeros(int(sure*SR))
    for x,at,gn in L:i=int(at*SR);x=x[:max(0,len(y)-i)];y[i:i+len(x)]+=x*gn
    k=int(.12*SR);y[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2
    if sn:y=salon(y,sn,g)
    e=y[np.abs(y)>.02];y*=10**(rms/20)/(np.sqrt((e**2).mean())+1e-6);y=np.tanh(y*1.2)/1.2;y*=min(1,.93/np.abs(y).max());k=int(.2*SR);y[-k:]*=np.linspace(1,0,k)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',f'{kb}k',OUT+ad+'.mp3'],input=y.astype(np.float32).tobytes(),check=True)
idx=json.load(open(OUT+'index.json'))
for k in [k for k in idx if k.startswith('ku_')]:del idx[k]
def koy(ad,L,**o):
    for i,(k,s) in enumerate(L):kaydet(f'{ad}_{i}',k,s,**o)
    idx[ad]=[f'{ad}_{i}.mp3' for i in range(len(L))]
def kirp(x):k=np.flatnonzero(np.abs(x)>.05);return x[max(0,k[0]-300):k[-1]+2500]
ND=lambda s,h,lp,hz:al(B('490166'),.2,s,h,hz,lp)
R1=lambda k:R(k)
# tür: (hız, tiz sınırı, vuruş, acı, ölüm, kükreme, ek katman)
T={'mahkum':(.86,5200,[Y('scream_01'),I('human_04'),Y('breath')],[I('grunt_06'),Y('hurt_04')],[I('die_02')],[Y('scream_02')],'zincir'),
 'gardiyan':(.56,4600,[I('roar_05'),B('528839'),I('human_08')],[I('grunt_07'),B('344010')],[B('571386')],[B('728185')],'zincir'),
 'tazi':(.78,7800,[B('277058'),B('332176'),B('743297')],[Y('hurt_01'),B('344010')],[B('343919')],[Y('howl')],''),
 'anatazi':(.52,6500,[B('743297'),B('332176'),B('705208')],[B('344010'),B('343919')],[B('571386')],[Y('howl')],'kor'),
 'cellat':(.66,5200,[Y('troll_01'),I('human_03'),B('344004')],[I('grunt_08'),Y('troll_03')],[I('die_01')],[Y('roar_02')],''),
 'bascellat':(.48,4600,[Y('troll_02'),B('728185'),I('roar_04')],[I('grunt_07'),I('grunt_09')],[B('571386')],[I('roar_06')],'demir'),
 'muhafiz':(.50,2800,[I('grunt_09'),I('monster_13')],[I('grunt_06')],[I('die_04')],[I('monster_11')],'tas'),
 'kordev':(.42,3600,[I('roar_05'),B('571386')],[I('grunt_07')],[B('571386')],[I('roar_06')],'tas'),
 'gozcu':(1.12,8800,[Y('scream_02'),I('monster_15'),Y('alien_03')],[Y('hurt_02'),Y('hurt_05')],[Y('scream_01')],[Y('scream_02')],''),
 'kankanat':(.60,7600,[I('monster_15'),B('675443'),Y('scream_01')],[Y('hurt_03'),B('343919')],[B('571386')],[Y('scream_02')],'kor'),
 'iblis':(.60,5600,[Y('roar_01'),B('516829'),Y('troll_01')],[B('344010'),I('monster_11')],[I('roar_06')],[B('516829')],''),
 'orskiran':(.46,4600,[B('528839'),B('516829'),I('roar_04')],[I('grunt_08'),B('344010')],[B('571386')],[I('roar_05')],'demir'),
 'surungen':(.94,7000,[Y('monster_02'),I('attack_02'),Y('spit_02')],[Y('hurt_05'),Y('grunt_03')],[I('die_03')],[Y('monster_04')],''),
 'binkol':(.54,6600,[I('bug_08'),B('705208'),I('monster_09')],[I('bug_10'),B('743297')],[I('roar_06')],[Y('roar_03')],'bocek'),
 'golge':(.62,4200,[Y('breath'),I('breath_02'),Y('scream_01')],[Y('ooh')],[Y('scream_02')],[I('breath_02')],'ruzgar'),
 'fener':(.44,4200,[Y('scream_02'),B('475483'),Y('ooh')],[Y('scream_01'),I('grunt_06')],[B('571386')],[Y('howl')],'ruzgar'),
 'efendi':(.40,4800,[B('528839'),B('728185'),B('516829')],[B('344010'),I('grunt_07')],[B('571386')],[B('705208')],'kor'),
 # 301: çeşit yaratıkları
 'gezgin':(.90,6800,[Y('hurt_01'),Y('monster_05'),Y('alien_02')],[Y('hurt_03'),Y('grunt_02')],[I('die_03')],[Y('scream_01')],''),
 'golge2':(.78,5400,[M('Attack6'),M('Attack10'),I('human_02')],[M('Hit6'),M('Hit17')],[M('Death5')],[M('InhumanGrowl5')],'demir'),
 'cehennem':(.60,6400,[B('332176'),B('743297'),B('675443')],[B('344010'),Y('hurt_04')],[B('343919')],[B('675443')],'zincir'),
 'demirdiken':(.74,7200,[I('monster_16'),Y('alien_04'),B('743297')],[I('monster_10'),Y('hurt_05')],[I('die_04')],[Y('roar_03')],'tas'),
 'ogre':(.54,5000,[I('attack_03'),Y('troll_02'),B('344004')],[I('grunt_09'),Y('troll_03')],[B('571386')],[Y('roar_01')],''),
 'saman':(.72,6000,[M('InhumanAttack2'),I('human_05'),M('InhumanAttack4')],[M('InhumanHit1'),I('human_06')],[M('InhumanDeath2')],[M('InhumanMoan2')],''),
 'gargoyl':(.70,6000,[I('monster_12'),Y('alien_06'),B('675443')],[Y('monster_06'),Y('hurt_02')],[I('monster_14')],[I('monster_17')],'tas'),
 'diken':(.58,5600,[Y('roar_02'),I('monster_18'),I('attack_03')],[Y('monster_07'),Y('grunt_05')],[Y('roar_03')],[Y('roar_01')],''),
 'maymun':(1.05,9000,[Y('scream_01'),I('monster_19'),I('alien_07')],[Y('hurt_02'),Y('monster_03')],[Y('hurt_03')],[I('monster_20')],''),
 'ucurum':(.66,5600,[M('InhumanAttack1'),M('InhumanAttack3'),Y('breath')],[M('InhumanHit1'),I('breath_02')],[M('InhumanDeath1')],[M('InhumanGrowl1')],'ruzgar'),
 'korkanat':(.52,5200,[B('528839'),B('743297'),M('InhumanGrowl2')],[B('344010'),I('grunt_08')],[M('InhumanDeath3')],[B('705208')],'kor'),
 'bocek':(.72,8200,[Y('bug_03'),I('bug_05'),B('811205')],[I('bug_07'),Y('bug_02')],[I('bug_12')],[I('alien_08')],'bocek'),
 'akrep':(.84,8600,[B('811205'),Y('scream_02'),I('bug_06')],[I('bug_10'),Y('hurt_04')],[Y('scream_02')],[M('InhumanMoan')],'bocek'),
 'kese':(.60,5200,[Y('spit_01'),I('slime_02'),Y('burp_01')],[I('slime_01'),I('slime_03')],[I('slime_04')],[Y('burp_02')],''),
 'karabasan':(.88,8800,[Y('scream_02'),Y('scream_01'),I('breath_02')],[Y('ooh'),Y('hurt_05')],[Y('scream_01')],[Y('scream_02')],'ruzgar'),
 'revenant':(.64,7000,[I('monster_15'),I('alien_09'),B('675443')],[I('alien_10'),Y('hurt_03')],[I('monster_08')],[Y('alien_01')],'ruzgar'),
 'sovalye':(.62,4600,[I('human_07'),M('Attack12'),I('human_03')],[M('Hit19'),I('grunt_07')],[I('die_01')],[M('InhumanGrowl6')],'demir'),
 'derin':(.50,4200,[Y('burble_01'),B('705208'),I('monster_13')],[Y('burble_02'),I('monster_11')],[I('roar_06')],[Y('howl')],'')}
def ek(t,n,s):
    if t=='zincir':return [(al(R(f'chain_0{1+n%3}'),0,s,.8,120,8000),.05,.34)]
    if t=='tas':return [(al(P(f'debris-{1+n%4}'),0,s,.62,50,5200),.0,.62)]
    if t=='demir':return [(al(C(f'metal_0{3+n%5}'),0,.8,.55,80,6000),.02,.30)]
    if t=='kor':return [(ND(s,.6,3600,60),.0,.34)]
    if t=='ruzgar':return [(al(B('146932'),.5,s+.4,.7,70,3000),.0,.45)]
    if t=='bocek':return [(al(I(f'bug_{11+n%3}'),0,s,.7,120,7000),.0,.45)]
    return []
for t,(h,lp,vu,ac,ol,kuk,e) in T.items():
    iri=h<.65
    for ne,L,us,rm in (('vur',vu,1.5,-18),('aci',ac,1.0,-19),('ol',ol,2.6,-17),('kuk',kuk,2.9 if iri else 2.0,-16)):
        K_=[]
        for i,f in enumerate(L):
            x=kirp(al(f,.03,us,h,50,lp));g=[(x,.0,1.),(kirp(al(f,.03,us,h*.62,38,lp*.42)),.015,.60 if iri else .32)]
            if ne in('ol','kuk')and iri:g.append((kirp(al(f,.03,us,h*.80,45,lp*.7)),.10,.45))
            if ne!='aci':g+=ek(e,i,min(us,len(x)/SR+.2))
            K_.append((g,min(us+.5,len(x)/SR+.35)))
        koy(f'ku_{t}_{ne}',K_,rms=rm,sn=1.5 if ne in('ol','kuk')else .8,g=.20 if ne in('ol','kuk')else .12,kb=80 if iri else 72)
pt=lambda h=1.,lp=3500,s=1.4:al(B('745549'),0,s,h,32,lp)
# darbeler
koy('ku_yer',[([(boom(h,3000,1.5),.0,1.),(pt(h*.8,2200),.01,.7),(al(P(f'debris-{i+1}'),0,1.3,.75,60,7000),.05,.75),(al(B('560510'),.05,1.5,.8,50,6000),.06,.5)],1.5) for i,h in enumerate((.62,.55,.70))],rms=-14,sn=1.6,g=.20)
koy('ku_patla',[([(boom(.45,3600,2.),.0,1.),(pt(.5,3000,2.2),.0,1.),(ND(2.,.5,5200,50),.05,.6),(al(B('371091'),0,1.2,.5,90,8000),.02,.45),(al(B('560510'),0,2.2,.6,40,6000),.1,.7)],2.4)],rms=-13,sn=2.2,g=.24,kb=96)
koy('ku_darbe',[([(al(B('399183'),0,.5,h,45,5200),.0,1.),(al(B('355052'),0,.5,h*.9,90,7000),.01,.35),(boom(h,1600,.5),.0,.5)],.5) for h in(.85,.74,.95)],rms=-15,sn=.5,g=.08)
koy('ku_etvur',[([(al(B('411122'),0,.42,h,70,7600),.0,.9),(al(B('355052'),0,.35,h*1.1,140,8000),.015,.32),(al(B('507131'),0,.35,h*.85,50,3600),.0,.6)],.42) for h in(.92,1.04,.82,.98)],rms=-17,sn=.35,g=.06)
koy('ku_tasvur',[([(al(R(f'stones_0{i+1}'),0,.5,.85,90,9000),.0,.9),(al(C(f'metal_0{i+4}'),0,.5,.9,200,9000),.0,.28),(al(B('399183'),0,.4,.7,45,3000),.0,.7)],.5) for i in range(4)],rms=-17,sn=.5,g=.09)
koy('ku_tas',[([(al(P(f'debris-{i+1}'),0,1.8,.55,45,6000),.0,1.),(al(B('560510'),.05,2.,.62,40,5200),.02,.9),(al(R('stones_03'),0,1.2,.6,60,7000),.18,.6),(boom(.5,1600,1.),.0,.55)],2.) for i in(0,2)],rms=-15,sn=1.6,g=.2)
koy('ku_zincir',[([(al(R(f'chain_0{i+1}'),0,1.3,.72,90,8500),.0,1.),(al(R(f'chain_0{(i+1)%3+1}'),0,1.2,.86,120,9000),.16,.7),(al(C('metal_07'),0,.9,.5,70,5000),.05,.28)],1.5) for i in range(3)],rms=-17,sn=1.3,g=.17)
koy('ku_nefes',[([(ND(2.5,.62,6000,45),.0,1.),(ND(2.5,.95,9000,120),.05,.45),(al(B('516829'),0,2.,.40,40,2200),.0,.55),(al(B('687010'),0,1.,.6,60,6000),.0,.5)],2.4)],rms=-15,sn=1.2,g=.13,kb=96)
koy('ku_kor',[([(al(B('687010'),0,1.4,h,60,7000),.0,1.),(ND(1.3,.7,4200,60),.1,.5),(boom(.7,1200,.8),.0,.35)],1.5) for h in(.7,.85)],rms=-17,sn=1.2,g=.15)
koy('ku_kanat',[([(al(B('420668'),0,.6,.55,50,4200),.0,1.),(al(B('146932'),.6,1.2,1.1,70,4200),.0,.7)],1.1),([(al(B('420668'),0,.6,.48,50,4000),.0,1.),(al(B('146932'),1.2,1.2,1.2,70,4200),.0,.7)],1.1)],rms=-17,sn=.8,g=.12)
koy('ku_kapi',[([(al(C('slam_05'),0,1.4,.42,35,4200),1.5,1.),(al(R('chain_02'),0,1.6,.6,80,7000),.0,.55),(al(R('chain_03'),0,1.6,.55,80,7000),.55,.6),(al(C('door_open'),0,2.,.45,50,4000),.1,.6),(al(R('stones_02'),0,1.,.5,50,6000),1.5,.5)],2.9)],rms=-16,sn=2.,g=.22)
koy('ku_titre',[([(al(B('560510'),.2,2.6,.42,28,1500),.0,1.),(al(P('debris-3'),0,1.5,.6,60,6000),.7,.45),(al(B('467777'),.3,2.6,.6,30,900),.0,.8)],2.8)],rms=-16,sn=1.6,g=.18)
koy('ku_can',[([(al(B('611113'),0,3.,.24,50,5200),.0,1.),(al(B('611113'),0,3.,.16,40,2600),.0,.8),(al(C('gong_01'),0,2.6,.55,40,3600),.0,.55)],3.)],rms=-17,sn=2.4,g=.25)
koy('ku_gok',[([(al(B('467777'),s,3.4,h,30,4200),.0,1.)],3.3) for s,h in((.0,.85),(1.4,.7))],rms=-16,sn=1.2,g=.10)
koy('ku_ruzgar',[([(al(B('146932'),.0,3.2,h,60,3200),.0,1.)],3.1) for h in(.7,.9)],rms=-21,sn=1.4,g=.2)
koy('ku_inilti',[([(al(Y('ooh'),0,1.6,.55,60,2400),.0,.8),(al(I('human_04'),0,1.8,.5,60,2000),.25,.7)],2.1),([(al(Y('scream_01'),0,2.,.48,60,1900),.0,1.)],2.1),([(al(I('die_02'),0,2.,.55,60,2000),.0,1.)],2.1)],rms=-22,sn=2.4,g=.40)
koy('ku_ors',[([(al(C('metal_07'),0,1.,.8,120,8500),.0,1.),(al(C('metal_07'),0,1.,.78,120,8500),.62,.8),(al(C('metal_07'),0,1.,.82,120,8500),1.24,.9)],2.2)],rms=-19,sn=1.8,g=.24)
json.dump(idx,open(OUT+'index.json','w'));print(len(idx),sum(len(v) for k,v in idx.items() if k.startswith('ku_')),'kule sesi')
