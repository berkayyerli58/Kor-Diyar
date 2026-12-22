import json,struct,numpy as np,cv2
def read(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); return j,b[28+n:]
def jpg(a,q): return cv2.imencode('.jpg',(np.clip(a[...,::-1],0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,q])[1].tobytes()
def webp(a,q): return cv2.imencode('.webp',(np.clip(a[...,::-1],0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()
def merge(parts):
    P,N,T,A,I=[],[],[],[],[];o=0
    for p in parts: P.append(p['P']);N.append(p['N']);T.append(p['T']);A.append(p.get('A'));I.append(p['I']+o);o+=len(p['P'])
    return np.concatenate(P),np.concatenate(N),np.concatenate(T),(np.concatenate(A) if A[0] is not None else None),np.concatenate(I)
def write(out,parts,maps,name,src=None,q=(82,78,78),emis=None):
    ppm,col,rm,nor=maps; P,N,T,A,I=merge(parts); G=0.5*(P[I[:,0]]+P[I[:,1]]); ok=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)>1e-10; I=I[ok]
    views=[];acc=[];buf=b''
    def add(d,t=None):
        nonlocal buf
        while len(buf)%4: buf+=b'\0'
        views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(d),**({'target':t} if t else {}))); buf+=d; return len(views)-1
    def ac(a,ct,ty,t=34962,mm=False,norm=False):
        d=dict(bufferView=add(a.tobytes(),t),componentType=ct,count=len(a) if a.ndim>1 or ty=='SCALAR' else len(a),type=ty)
        if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        if norm:d['normalized']=True
        acc.append(d);return len(acc)-1
    at=dict(POSITION=ac(P.astype('<f4'),5126,'VEC3',mm=True),NORMAL=ac(N.astype('<f4'),5126,'VEC3'),TEXCOORD_0=ac(T.astype('<f4'),5126,'VEC2'))
    j=dict(asset=dict(version='2.0',generator='Kor Diyar ekipman'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name=name,mesh=0)])
    if A is not None:
        k=np.argsort(-A,1)[:,:4]; w=np.take_along_axis(A,k,1); w=w/w.sum(1,keepdims=True); k[w<1e-4]=0
        at['JOINTS_0']=ac(k.astype('u1'),5121,'VEC4');at['WEIGHTS_0']=ac(w.astype('<f4'),5126,'VEC4')
        s,b=read(src); sk=s['skins'][0]; av=s['accessors'][sk['inverseBindMatrices']];bv=s['bufferViews'][av['bufferView']];o=bv.get('byteOffset',0)+av.get('byteOffset',0); ibm=np.frombuffer(b[o:o+av['count']*64],'<f4').reshape(-1,16).copy()
        j['nodes']=json.loads(json.dumps(s['nodes']));j['scenes']=s['scenes'];j['scene']=s.get('scene',0)
        for n in j['nodes']:
            if 'mesh' in n:n['mesh']=0;n['name']=name
        sk=dict(sk);d=dict(bufferView=add(ibm.tobytes()),componentType=5126,count=len(ibm),type='MAT4');acc.append(d);sk['inverseBindMatrices']=len(acc)-1;j['skins']=[sk]
    idx=ac(I.reshape(-1).astype('<u4' if len(P)>65535 else '<u2'),5125 if len(P)>65535 else 5123,'SCALAR',34963)
    h=lambda a,n:cv2.resize(a,(n,n),interpolation=cv2.INTER_AREA); S=col.shape[0]
    im=[webp(col,q[0]),webp(h(rm,S//2),q[1]),webp(nor,q[2])]
    j.update(images=[dict(bufferView=add(x),mimeType='image/webp') for x in im],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'],textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(3)],
     materials=[dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=1),metallicFactor=1,roughnessFactor=1),normalTexture=dict(index=2,scale=1),occlusionTexture=dict(index=1))],
     meshes=[dict(name=name,primitives=[dict(attributes=at,indices=idx,material=0)])],accessors=acc,bufferViews=views)
    while len(buf)%4: buf+=b'\0'
    j['buffers']=[dict(byteLength=len(buf))]; t=json.dumps(j,separators=(',',':')).encode(); t+=b' '*(-len(t)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+buf); return len(P),len(I),ppm,(28+len(t)+len(buf))//1024
