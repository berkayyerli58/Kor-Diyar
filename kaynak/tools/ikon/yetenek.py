"""Yetenek ikonları: J. W. Bjerk'in "Painterly Spell Icons" resimlerinden (CC-BY 3.0) dört aşamalı tablo.
Sütunlar: öğrenilen, Master, Grand Master, Perfect Master. python3 yetenek.py ../../../oyun/assets/ui"""
import sys,os,json,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kaynak'); O=sys.argv[1]; S=128
M=dict(hammer='rock-orange',crack='rock-plain',rage='slice-orange',giant='explosion-red',crescent='slice-sky',storm='wind-red',soulcut='slice-spirit',dance='wind-sky',sword='enchant-blue',
 shadowstep='haste-royal',poison='fog-acid',claw='wild-orange',moon='horror-eerie',arrow='needles-acid',arrows='fire-arrows-jade',bomb='explosion-orange',eye='evil-eye-eerie',target='enchant-jade',
 flame='fireball-red',crystal='ice-blue',bolt='lightning-blue',meteor='fire-arrows',elements='enchant-magenta',soulburst='explosion-magenta',chainic='lightning-magenta',darkorb='light-magenta',void='wind-magenta',
 sun='beam-orange',holy='air-burst-sky',kutsama='protect-blue',dragonstorm='haste-fire',dragonflame='beam-red',ayhalesi='enchant-royal',basic='slice-spirit')
def a(f): return np.asarray(Image.open(os.path.join(K,f)).convert('RGB').resize((S,S),Image.LANCZOS),np.float32)/255
def frame(n,lo,hi):
    f=np.asarray(Image.open(os.path.join(K,n)).convert('RGBA').resize((S,S),Image.LANCZOS),np.float32)/255; l=np.clip(f[...,:3].mean(-1)*1.55,0,1)[...,None]; return np.array(lo)*(1-l)+np.array(hi)*l,f[...,3:]
FR=[frame('frame-0-grey.png',(.10,.07,.04),(.62,.44,.24)),frame('frame-1-grey.png',(.12,.14,.18),(.93,.97,1.)),frame('frame-5-grey.png',(.22,.11,.01),(1.,.84,.38)),frame('frame-9-grey.png',(.24,.02,.02),(1.,.62,.24))]
y,x=np.mgrid[0:S,0:S]/(S-1)*2-1; r=np.hypot(x,y); an=np.arctan2(y,x)
sat=lambda q,v:np.clip(q.mean(-1,keepdims=True)*(1-v)+q*v,0,1); scr=lambda p,q:1-(1-p)*(1-np.clip(q,0,1))
out=Image.new('RGB',(S*4,S*len(M)))
for i,(k,n) in enumerate(M.items()):
    p=a(f'{n}-3.png').reshape(-1,3); w=(p.max(1)-p.min(1))**2*p.max(1)+1e-5; hue=(p*w[:,None]).sum(0)/w.sum(); hue=np.clip(hue/hue.max(),0,1) # büyünün kendi rengi
    for g in range(4):
        q=a(f'{n}-{min(g+1,3)}.png')
        if k=='basic': q=sat(q,.25)
        if g==0: q=sat(q,.82)*.90
        if g==2: q=np.clip(q*1.06,0,1)
        if g==3: # en üst aşama: aynı resmin üstünde ışıyan mühür, ışın tacı ve kıvılcım
            seal=np.clip(a('runes-orange-3.png').max(-1,keepdims=True)**1.6*hue,0,1); m=np.clip((r-.42)/.35,0,1)[...,None]; q=scr(q,seal*.62*m); ray=np.clip(np.cos(an*8),0,1)**22*np.exp(-((r-.62)/.36)**2)*.55; q=scr(q,ray[...,None]*(q.reshape(-1,3).max(0)*.6+.4))
            b=np.asarray(Image.fromarray((q*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)),np.float32)/255; q=scr(q,np.clip(b-.45,0,1)*.75); q=np.clip((sat(q,1.12)-.03)*1.05,0,1)
        q=q*(1-.38*np.clip(r-.72,0,1)[...,None]); c,al=FR[g]; q=q*(1-al)+c*al
        out.paste(Image.fromarray((np.clip(q,0,1)*255+.5).astype(np.uint8)),(g*S,i*S))
out.save(os.path.join(O,'yetenekler.webp'),quality=84,method=6); json.dump(dict(size=S,idx={k:i for i,k in enumerate(M)}),open(os.path.join(O,'yetenekler.json'),'w'))
used=sorted({f'{n}-{g}.png' for n in M.values() for g in (1,2,3)}|{'runes-orange-3.png'}|{f'frame-{j}-grey.png' for j in (0,1,5,9)})
print(out.size,os.path.getsize(os.path.join(O,'yetenekler.webp'))//1024,'KB',' '.join(used) if '-l' in sys.argv else '')
