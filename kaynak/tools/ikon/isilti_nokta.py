"""Çanta parıltısının yıldızları nereye konur (263): simgenin parlak, metal ve kenara yakın noktaları.
python3 isilti_nokta.py   ->  src/game_isilti_veri.js  (ad: "xxyy" yüzdeleri, en fazla 6 nokta)"""
import glob,os,re
import numpy as np
from PIL import Image,ImageFilter
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');U=K+'/../oyun/assets/ui/';D={}
for f in sorted(glob.glob(U+'*.webp')):
    ad=os.path.basename(f)[:-5]
    if not re.match(r'(war|mag|spi|nin)_(silah|cift|yay|zirh)_t\d+$|ic_(kask|kalkan|kolye|bilezik|ayak)_t\d$',ad):continue
    im=Image.open(f).convert('RGBA');w,h=im.size;a=np.asarray(im).astype(np.float32)/255;al=a[...,3];Y=np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(1.6)).convert('L')).astype(np.float32)/255
    ic=np.asarray(im.getchannel('A').filter(ImageFilter.MinFilter(5))).astype(np.float32)/255;ken=np.asarray(im.getchannel('A').filter(ImageFilter.MinFilter(15))).astype(np.float32)/255
    s=Y*(ic>.9)*(1+.35*(ken<.5));P=[];ay=.17*min(w*1.6,h);yy,xx=np.mgrid[0:h,0:w]
    for _ in range(6):
        y,x=np.unravel_index(int(np.argmax(s)),s.shape)
        if s[y,x]<.22:break
        P.append((x,y));s=np.where((xx-x)**2+(yy-y)**2<ay*ay,0,s)
    D[ad]=''.join('%02d%02d'%(min(99,round(100*x/w)),min(99,round(100*y/h))) for x,y in P)
open(K+'/src/game_isilti_veri.js','w').write('/* tools/ikon/isilti_nokta.py üretir: simge adı → parlak noktalar (xxyy, yüzde) */\nconst KD_ISIL_NOKTA=Object.freeze({'+','.join(k+":'"+v+"'" for k,v in D.items())+'});\n');print(len(D),min(len(v) for v in D.values()))
