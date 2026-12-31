"""Savaşçının eski gömleğinden kesim çizgisinin üstünde kalan yaka ve omuz köşelerini bulur (oyun bunları kostümün altında koyu iç yakaya çevirir).
python3 ic_yaka.py  →  game_kostum.js içindeki KD_IC_YAKA satırını yazar: köşe sıraları (fark, 36 tabanı) ve boyanacak koyu dokunun uv'si."""
import json,struct,io,os,re,numpy as np
from PIL import Image
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
def oku():
    d=open(K+'/oyun/assets/chars/meshy_warrior.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];p=j['meshes'][0]['primitives'][0]
    def ac(i):a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];return np.frombuffer(b,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][im['bufferView']];T=np.array(Image.open(io.BytesIO(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')).astype(int)
    P=ac(p['attributes']['POSITION']).astype(float);U=ac(p['attributes']['TEXCOORD_0']).astype(float);I=ac(p['indices']).reshape(-1,3).astype(int);h,w=T.shape[:2];C=T[np.clip((U[:,1]*h).astype(int),0,h-1),np.clip((U[:,0]*w).astype(int),0,w-1)];return P,U,I,C
Z0=-.035
def bul():
    P,U,I,C=oku();L=C.mean(1);r=np.hypot(P[:,0],P[:,2]-Z0);alt=(P[:,1]>1.30)&(P[:,1]<1.437);sac=L<25;k=alt&~sac&((L<100)|(r>.074))&(P[:,2]<.050-(P[:,1]-1.36)*1.15);q=np.where(sac&(P[:,1]>1.5)&(P[:,1]<1.6))[0];uv=U[q[len(q)//2]];return P,U,I,C,k,uv
def uygula(P,U,k,uv):
    P,U=P.copy(),U.copy();x,z=P[k,0],P[k,2]-Z0;r=np.hypot(x,z);t=np.minimum(r,.070+.10*np.maximum(0,r-.070));f=t/np.maximum(r,1e-6);P[k,1]-=np.maximum(0,r-.070)*.55;P[k,0]=x*f;P[k,2]=z*f+Z0;U[k]=uv;return P,U
if __name__=='__main__':
    P,U,I,C,k,uv=bul();s=np.where(k)[0];b36=lambda n:(b36(n//36) if n>35 else '')+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36];y=' '.join(b36(int(v)) for v in np.diff(np.r_[0,s]));f=K+'/kaynak/src/game_kostum.js';m=open(f).read();yeni="const KD_IC_YAKA={n:%d,uv:[%.5f,%.5f],k:'%s'};"%(len(P),uv[0],uv[1],y);m,n=re.subn(r"const KD_IC_YAKA=\{[^}]*\};",lambda _:yeni,m);open(f,'w').write(m);print('köşe',len(s),'yazıldı' if n else 'SATIR YOK',len(yeni))
