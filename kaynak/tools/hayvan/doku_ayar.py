"""Hayvan renk dokusunu oyunun ışığına uydurur. Model ve UV değişmez.
Kullanım: python3 doku_ayar.py kaynak.glb hedef.glb us kazanc taban doygunluk
  red_fox .72 .94 .035 .70   (gölge açılır, turuncu soluklaşır)
  fawn    1.0 .84 .010 .56   (parlak turuncu yerine doğal karaca kahvesi)
  red_bull 1.0 .90 .010 .78"""
import sys,json,struct,io
import numpy as np
from PIL import Image
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n+8;bi=j['images'][0]['bufferView'];V=j['bufferViews']
j['images'][0]['mimeType']='image/jpeg'
al=lambda v:b[o+v.get('byteOffset',0):][:v['byteLength']]
a=np.asarray(Image.open(io.BytesIO(al(V[bi]))).convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255
l=(a@np.array([.2126,.7152,.0722]))[...,None]
U,K,T,D=map(float,sys.argv[3:7]);yeni=np.maximum(l,1e-4)**U*K+T
c=a/np.maximum(l,1e-3)*yeni;c=yeni+(c-yeni)*D
c=c*np.array([1.02,1.0,.95]);k=io.BytesIO();Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(k,'JPEG',quality=90)
P=[al(v) for v in V];P[bi]=k.getvalue();B=b''
for v,p in zip(V,P):
    v['byteOffset']=len(B);v['byteLength']=len(p);B+=p+b'\0'*(-len(p)%4)
j['buffers'][0]['byteLength']=len(B);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
open(sys.argv[2],'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B)
