"""GLB yazımı: tek ağ, tek malzeme, renk+pürüz/metal/gölge+normal+ışıma, isteğe bağlı kumaş salınım ağırlığı."""
import json,struct,numpy as np,cv2
from yaz import read,webp,merge
def yaz_glb(out,parts,maps,name,src=None,q=(88,82,86,84),boy=(2048,1024,2048,1024)):
    ppm,col,rm,nor,em=maps;P,N,T,A,I=merge(parts);K=np.concatenate([np.asarray(p.get('kumas',np.zeros(len(p['P']))),float).reshape(-1) for p in parts])
    ok=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)>1e-10;I=I[ok];views=[];acc=[];buf=bytearray()
    def add(d,t=None):
        while len(buf)%4:buf.append(0)
        views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(d),**({'target':t} if t else {})));buf.extend(d);return len(views)-1
    def ac(a,ct,ty,t=34962,mm=False,norm=False):
        d=dict(bufferView=add(a.tobytes(),t),componentType=ct,count=len(a),type=ty)
        if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        if norm:d['normalized']=True
        acc.append(d);return len(acc)-1
    at=dict(POSITION=ac(P.astype('<f4'),5126,'VEC3',mm=True),NORMAL=ac(N.astype('<f4'),5126,'VEC3'),TEXCOORD_0=ac(T.astype('<f4'),5126,'VEC2'))
    if K.max()>0:at['_KUMAS']=ac(K.astype('<f4'),5126,'SCALAR')
    j=dict(asset=dict(version='2.0',generator='Kor Diyar kostum'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name=name,mesh=0)])
    if src:
        k=np.argsort(-A,1)[:,:4];w=np.take_along_axis(A,k,1);w=w/w.sum(1,keepdims=True);k[w<1e-4]=0;at['JOINTS_0']=ac(k.astype('u1'),5121,'VEC4');at['WEIGHTS_0']=ac(w.astype('<f4'),5126,'VEC4')
        s,b=read(src);sk=dict(s['skins'][0]);av=s['accessors'][sk['inverseBindMatrices']];bv=s['bufferViews'][av['bufferView']];o=bv.get('byteOffset',0)+av.get('byteOffset',0);ibm=np.frombuffer(b[o:o+av['count']*64],'<f4').reshape(-1,16).copy();j['nodes']=json.loads(json.dumps(s['nodes']));j['scenes']=s['scenes'];j['scene']=s.get('scene',0)
        for n in j['nodes']:
            if 'mesh' in n:n['mesh']=0;n['name']=name
        acc.append(dict(bufferView=add(ibm.tobytes()),componentType=5126,count=len(ibm),type='MAT4'));sk['inverseBindMatrices']=len(acc)-1;j['skins']=[sk]
    idx=ac(I.reshape(-1).astype('<u4' if len(P)>65535 else '<u2'),5125 if len(P)>65535 else 5123,'SCALAR',34963);h=lambda a,n:a if a.shape[0]==n else cv2.resize(a,(n,n),interpolation=cv2.INTER_AREA)
    im=[webp(h(col,boy[0]),q[0]),webp(h(rm,boy[1]),q[1]),webp(h(nor,boy[2]),q[2])];isi=em.max()>0.01
    if isi:im.append(webp(h(np.clip(em,0,1),boy[3]),q[3]))
    m=dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=1),metallicFactor=1,roughnessFactor=1),normalTexture=dict(index=2,scale=1),occlusionTexture=dict(index=1))
    if isi:m.update(emissiveTexture=dict(index=3),emissiveFactor=[1,1,1])
    j.update(images=[dict(bufferView=add(x),mimeType='image/webp') for x in im],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'],textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(len(im))],materials=[m],meshes=[dict(name=name,primitives=[dict(attributes=at,indices=idx,material=0)])],accessors=acc,bufferViews=views)
    while len(buf)%4:buf.append(0)
    j['buffers']=[dict(byteLength=len(buf))];t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+bytes(buf));return len(P),len(I),round(ppm),(28+len(t)+len(buf))//1024
