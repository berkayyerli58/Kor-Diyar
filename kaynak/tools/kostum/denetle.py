"""python3 denetle.py [--onar] [ad ...]  (ad verilirse üretim klasöründeki asıl dosyalar; paketlenmiş dosyalar paketlenmeden önce denetlenir)
Kostüm dosyalarını oyunun kabul ölçütleriyle denetler: sonlu ve birim normal, sonlu konum/UV, ağırlık toplamı."""
import sys,glob,os,json,struct,numpy as np
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../oyun/assets/kostum/');kotu=0;AD=[a for a in sys.argv[1:] if a[0]!='-'];L=['/root/isler/kostum/cikti/'+a+'.glb' for a in AD] or sorted(glob.glob(D+'*.glb'))
for f in L:
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
    if 'EXT_meshopt_compression' in j.get('extensionsUsed',[]):continue
    def ac(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];w=np.dtype(t).itemsize*k;s=v.get('byteStride',w) or w;o=v.get('byteOffset',0)+a.get('byteOffset',0);r=np.frombuffer(b,'u1',s*(a['count']-1)+w,o);r=np.lib.stride_tricks.as_strided(r,(a['count'],w),(s,1)).copy().view(t).astype(float);return r/{'<u2':65535,'u1':255,'<i2':32767,'i1':127}[t] if a.get('normalized') else r
    for m in j['meshes']:
        for p in m['primitives']:
            H=[];q={k:ac(i) for k,i in p['attributes'].items()}
            for k,v in q.items():
                if not np.isfinite(v).all():H.append(k+' sonsuz')
            l=np.linalg.norm(q['NORMAL'],axis=1);H+=['normal %d'%(np.abs(l-1)>.05).sum()] if (np.abs(l-1)>.05).any() else []
            if 'WEIGHTS_0' in q and (np.abs(q['WEIGHTS_0'].sum(1)-1)>.02).any():H.append('ağırlık')
            k=~(np.abs(l-1)<=.05)
            if k.any() and '--onar' in sys.argv:
                # bozuk normal, komşu üçgenlerin yönüyle değiştirilir
                P=q['POSITION'];I=ac(p['indices']).reshape(-1,3).astype(int);f_=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);f_/=np.maximum(np.linalg.norm(f_,axis=1,keepdims=True),1e-12);G=np.zeros_like(P);[np.add.at(G,I[:,i],f_) for i in range(3)];G[np.linalg.norm(G,axis=1)<1e-3]=[0,1,0];G/=np.linalg.norm(G,axis=1,keepdims=True)
                a=j['accessors'][p['attributes']['NORMAL']];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5122:'<i2',5120:'i1'}[a['componentType']];w=np.dtype(t).itemsize*3;s=v.get('byteStride',w) or w;o=28+n+v.get('byteOffset',0)+a.get('byteOffset',0);D2=bytearray(d);m_={'<f4':1,'<i2':32767,'i1':127}[t]
                for i in np.where(k)[0]:D2[o+i*s:o+i*s+w]=(np.round(G[i]*m_) if m_>1 else G[i]).astype(t).tobytes()
                d=bytes(D2);open(f,'wb').write(d);print('onarıldı',os.path.basename(f),int(k.sum()));continue
            if H:kotu+=1;print(os.path.basename(f),H)
print('dosya',len(L),'hatalı',kotu)
