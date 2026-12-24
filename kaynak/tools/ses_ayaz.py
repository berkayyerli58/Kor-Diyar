"""Ayaz Dağları yaratık sesleri: ses_haydut.py yardımcıları ve aynı CC0 kaynaklar. python3 ses_ayaz.py KAYNAK"""
import sys,os
K_=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ses_haydut.py')).read();exec(K_[:K_.index('# tür: hız')])
B=lambda k:sorted(glob.glob(Q+'w/Samples/'+k+'*'))[0]
T={'ay_tilki':(1.45,11000,[Y('barking_01'),Y('cute_03')],[Y('hurt_02'),Y('hurt_05')],[Y('hurt_03')]),
 'ay_kutup':(1.0,9000,[B('277058'),B('332176')],[Y('hurt_01'),Y('hurt_04')],[Y('howl')]),
 'ay_beyaz':(.84,8000,[B('332176'),B('743297'),B('277058')],[Y('hurt_04'),Y('hurt_02')],[Y('howl')]),
 'ay_alfa':(.70,7000,[B('743297'),B('343919'),B('332176')],[B('344010'),Y('hurt_01')],[Y('howl')]),
 'ay_fenrag':(.56,6500,[B('743297'),B('343919'),B('705208')],[B('344010'),B('728185')],[Y('howl')]),
 'ay_leopar':(1.16,9500,[B('743297'),B('675443')],[Y('hurt_03'),Y('hurt_05')],[B('343919')]),
 'ay_ayi':(.76,6000,[B('516829'),B('528839'),B('343919')],[B('344010'),I('grunt_08')],[B('571386')]),
 'ay_yavru':(1.35,8000,[B('571386'),I('roar_04')],[Y('hurt_01'),I('grunt_07')],[I('roar_06')]),
 'ay_mamut':(.62,5000,[B('571386'),I('roar_05')],[I('grunt_07'),B('344010')],[I('roar_06')]),
 'ay_thormak':(.48,4500,[B('571386'),I('roar_05'),B('528839')],[I('grunt_07'),B('344010')],[I('roar_06')]),
 'ay_geyik':(.82,8000,[B('475483'),I('grunt_07')],[I('grunt_08'),Y('hurt_01')],[B('571386')]),
 'ay_okuz':(.70,6000,[B('475483'),I('grunt_08'),B('344004')],[I('grunt_07'),B('344010')],[B('571386')]),
 'ay_tazi':(.66,7500,[B('332176'),B('743297'),B('277058')],[B('344010'),Y('hurt_01')],[B('343919')]),
 'ay_kaplan':(.88,8500,[B('675443'),B('516829'),B('743297')],[B('343919'),Y('hurt_04')],[B('571386')]),
 'ay_gergedan':(.58,5500,[B('475483'),I('roar_04'),B('343919')],[B('344010'),I('grunt_08')],[I('roar_06')]),
 'ay_trol':(.66,6500,[Y('troll_01'),Y('troll_02'),B('528839')],[Y('troll_03'),I('grunt_08')],[I('roar_06')]),
 'ay_agac':(.46,3200,[Y('troll_02'),I('roar_05')],[I('monster_11'),I('grunt_09')],[I('die_04')]),
 'ay_dev':(.55,5200,[B('528839'),I('human_08'),B('705208')],[M('Hit18'),B('343919')],[B('571386')]),
 'ay_zdev':(.60,4200,[M('Attack8'),B('528839'),I('human_04')],[M('Hit2'),B('344010')],[M('Death13')]),
 'ay_yagma':(.90,8500,[M('Attack7'),I('human_03'),M('Attack2')],[M('Hit12'),M('Hit4')],[M('Death5')]),
 'ay_balta':(.74,7000,[M('Attack8'),M('Attack5'),I('human_08')],[M('Hit24'),M('Hit15')],[M('Death8')]),
 'ay_nisan':(1.0,5000,[M('Attack11'),M('Attack4')],[M('Hit1'),M('Hit14')],[M('Death9')]),
 'ay_yeti':(.80,7000,[I('roar_04'),B('728185'),Y('roar_01')],[I('monster_11'),I('grunt_08')],[I('roar_06')]),
 'ay_grumar':(.54,5500,[Y('roar_02'),B('728185'),I('roar_05')],[I('monster_11'),B('343919')],[B('571386')]),
 'ay_donmus':(.72,3400,[I('grunt_06'),I('monster_15')],[I('die_01'),I('grunt_09')],[I('die_04')]),
 'ay_muhafiz':(.70,3000,[I('grunt_09'),M('Attack5')],[I('grunt_06'),M('Hit18')],[I('die_03')]),
 'ay_sovalye':(.62,3000,[I('monster_13'),M('Attack8')],[M('Hit2'),I('grunt_06')],[I('die_02')]),
 'ay_aerkon':(.52,3600,[I('human_08'),I('monster_13'),B('528839')],[M('Hit18'),I('die_01')],[B('571386')])}
idx=json.load(open(OUT+'index.json'))
def koy(ad,L):
    for i,(k,s) in enumerate(L): yaz(f'{ad}_{i}',k,s)
    idx[ad]=[f'{ad}_{i}.mp3' for i in range(len(L))]
for t,(h,lp,vu,ac,ol) in T.items():
    for ne,L in (('vur',vu),('aci',ac),('ol',ol)):
        R_=[]
        for f in L:
            x=al(f,.03,2.4 if ne=='ol' else 1.6,h,55,lp);k=np.flatnonzero(np.abs(x)>.05);x=x[max(0,k[0]-300):k[-1]+2500];R_.append(([(x,.0,1.)],len(x)/SR+.12))
        koy(f'{t}_{ne}',R_)
buz=B('371091');kup=B('406217')
koy('ay_buz',[([(al(buz,0,.9,h,200,9000),.0,.8),(al(kup,.4,.8,h*.9,120,7000),.03,.6)],.9) for h in (.8,1.,.66)])
koy('ay_golem_vur',[([(al(W('587183'),.10,.9,h,35,2600),.0,.7),(al(P('debris-%d'%(i+1)),0,.9,.7,60,6000),.0,.8),(al(I('grunt_09'),0,1.1,.5,40,2500),.0,.6)],1.1) for i,h in enumerate((.8,.7))])
koy('ay_golem_aci',[([(al(buz,0,.6,.7,150,7000),.0,.7),(al(P('debris-%d'%(i+1)),0,.6,.9,60,6000),.0,.7)],.6) for i in (0,1)])
koy('ay_golem_ol',[([(al(buz,0,1.4,.55,90,7000),.0,.9),(al(W('560510'),0,2.,.7,40,5000),.05,.9)],2.0)])
json.dump(idx,open(OUT+'index.json','w'));print(len(T),'tür')
