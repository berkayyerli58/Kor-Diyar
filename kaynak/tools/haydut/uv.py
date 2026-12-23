import sys;sys.path.insert(0,'/tmp/hyd')
from ten import *
M=kur(dict(kas=1.,kilo=.5,yas=.3));o,m=harita(M,1024);n=(o-o.reshape(-1,3).min(0))/np.ptp(o.reshape(-1,3),0);A=(n*255).astype('u1')
for k in ('lips','face','eyelids','aureolae','fingernails','ears'): t=mask(k,1024);print(k,t.min(),t.max(),t.mean());A[t<.5 if t.mean()>.5 else t>.5]=(255,255,255)
cv2.imwrite('/tmp/hyd/uv.jpg',A);V=M['V0']
for g in ('joint-l-eye','joint-mouth','joint-neck','joint-l-shoulder','joint-l-elbow','joint-l-hand','joint-l-upper-leg','joint-l-knee','joint-l-ankle','joint-head','joint-pelvis','joint-spine-1','joint-spine-2','joint-spine-3','joint-l-finger-3-1','joint-l-finger-3-4'):
    f=[q for q,a in zip(M['F'],M['G']) if a==g]
    if f: i=np.unique(f);print(g,V[i].mean(0).round(2),M['V'][i].mean(0).round(2))
