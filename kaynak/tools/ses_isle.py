import subprocess,numpy as np,json,os
SR=44100;W='w/Samples/';M='r/sounds/lavender-cc0-sounds/MMRetroArcadeSoundsPack1_0_5/Vocal/m4a/';C='r/sounds/lavender-cc0-sounds/80-CC0-creature-SFX/';C2='r/sounds/lavender-cc0-sounds/80-CC0-creature-sfx-2/'
OUT='/home/claude/kor-diyar/oyun/assets/sfx/'
import glob
g=lambda p:sorted(glob.glob(W+p+'*'))[0]
# kategori: (dosya, en uzun süre, aralık başı ya da None, hız)
K={
 'nida_e':[(M+'Attack6.m4a',.34,None,1),(M+'Attack7.m4a',.36,None,1),(g('547209'),.32,None,1),(M+'Attack4.m4a',.32,None,.94)],
 'nida_eb':[(M+'Attack2.m4a',.56,None,.94),(M+'Attack3.m4a',.62,None,.94),(M+'Attack4.m4a',.58,None,.94)],
 'nida_k':[(g('218908__martian__female-grunts-breaths_a'),.33,None,1),(g('218908__martian__female-grunts-breaths_b'),.28,None,1),(M+'Attack10.m4a',.27,None,.92),(M+'Attack12.m4a',.27,None,.92)],
 'nida_kb':[(M+'Attack11.m4a',.36,None,.9),(M+'Attack9.m4a',.34,None,.92),(g('344004'),.42,None,1)],
 'aci_e':[(g('166944__qubodup__grunts-of-pain-by-military-soldiers_a'),.5,None,1),(g('166944__qubodup__grunts-of-pain-by-military-soldiers_b'),.5,None,1),(g('547209'),.32,None,.94)],
 'aci_k':[(g('344004'),.36,None,1.05),(M+'Hit17.m4a',.4,None,.92),(g('218908__martian__female-grunts-breaths_a'),.33,None,1.06)],
 'sv_kedi':[(g('343919'),.55,.28,1),(g('743297'),.5,None,1),(g('675443'),.55,None,1.15),(g('705208'),.5,1.0,1.1)],
 'sv_ot':[(C+'grunt_03.ogg',.42,None,1),(C+'grunt_01.ogg',.5,.3,1),(g('571386'),.55,.8,1.1),(g('442906'),.34,.2,.72)],
 'sv_orum':[(g('811205__thekingofgeeks360__insects-madagascar-hissing-cockroach-several-hisses_c'),.40,None,.8),(g('811205__thekingofgeeks360__insects-madagascar-hissing-cockroach-several-hisses_d'),.32,None,.8),(g('811205__thekingofgeeks360__insects-madagascar-hissing-cockroach-several-hisses_a'),.36,None,.75)],
 'sv_olu':[(C2+'monster_18.ogg',.6,None,1),(C2+'monster_16.ogg',.55,None,.95),(C2+'monster_15.ogg',.38,None,1)],
 'sv_darbe':[(g('799658'),.22,None,1),(g('411122'),.20,.28,1),(g('399183'),.22,None,1)],
}
idx=json.load(open(OUT+'index.json'))
for k,L in K.items():
    names=[]
    for i,(f,T,bas,hiz) in enumerate(L):
        af=f'asetrate={SR}*{hiz},aresample={SR}' 
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-af',f'aresample={SR},'+af+(',highpass=f=95,lowpass=f=9500' if not k.startswith('sv_') else ',highpass=f=60,lowpass=f=8500'),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
        n=441;e=np.array([np.sqrt((x[j:j+n]**2).mean()) for j in range(0,len(x)-n,n)])
        s=int(bas/hiz*SR) if bas is not None else max(0,int(np.argmax(e>e.max()*.22))-1)*n
        x=x[s:s+int(T*SR)]
        # yumuşak sıkıştırma: tepeyi kırmadan gövdeyi öne alır
        env=np.sqrt(np.convolve(x*x,np.ones(882)/882,'same'))+1e-5;x=x*(env/env.max())**-.28
        a=int(.006*SR);b=min(len(x)//2,int(.11*SR));x[:a]*=np.linspace(0,1,a);x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2
        r=np.sqrt((x**2).mean());x*=10**(-17/20)/r;pk=np.abs(x).max();x=np.where(np.abs(x)>.7,np.sign(x)*(.7+.25*np.tanh((np.abs(x)-.7)/.25)),x) if pk>.95 else x
        nm=f'{k}_{i}.mp3';subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',OUT+nm],input=x.astype(np.float32).tobytes(),check=True);names.append(nm)
    idx[k]=names
json.dump(idx,open(OUT+'index.json','w'))
