"""Uzak görünüm seviyelerini yan yana çizer: python3 seviye.py ad çıktı.jpg"""
import sys,os,numpy as np,cv2,film
B=os.path.dirname(os.path.abspath(__file__));F=film.Film(B+'/../../../oyun/assets/kule/'+sys.argv[1]+'.glb');e=F.j['scenes'][0]['extras']['kule'];h=e['boy'];o=[]
t=cv2.imdecode(np.frombuffer(b'','u1'),1) if 0 else None
def ciz(W):ol=W/(max(h,e['en']*1.5)*1.25);V,N,X=F.poz('idle',.2);return F.kare(V,N,W,W,.5,ol,np.array([0,h*.48,0]))
o=[ciz(620)]
for q in e.get('uzak',[]):F.V,F.N,F.UV,F.J,F.W=(F.ac(i) for i in q[:5]);F.J=F.J.astype(int);F.F=F.ac(q[5]).reshape(-1,3).astype(int);o.append(ciz(620))
cv2.imwrite(sys.argv[2],np.hstack(o),[1,90])
