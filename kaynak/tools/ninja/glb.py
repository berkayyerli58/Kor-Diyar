import sys,json;sys.path.insert(0,'/tmp/nin')
from gl import *
D=json.load(open('isk.json'));z=np.load('mesh.npz');JN=D['JN'];nodes=D['nodes'];J={k:np.array(v) for k,v in D['J'].items()};PA=D['PA'];RW={k:np.array(v) for k,v in D['RW'].items()}
js,Bs=yukle('/home/claude/kor-diyar/oyun/assets/chars/meshy_spirit.glb');sj=js['skins'][0]['joints'];pp=parents(js);nm=lambda i:js['nodes'][i]['name'].split(':')[-1]
I=acc(js,Bs,js['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);SR={nm(q):(lambda M:M[:3,:3]/np.linalg.norm(M[:3,:3],axis=0))(np.linalg.inv(I[k])) for k,q in enumerate(sj)};SP={nm(q):np.linalg.inv(I[k])[:3,3] for k,q in enumerate(sj)}
def slerp(q,t,T):
    t=np.clip(t,T[0],T[-1]);i=np.clip(np.searchsorted(T,t)-1,0,max(len(T)-2,0));
    if len(T)==1:return np.repeat(q[:1],len(t),0)
    u=((t-T[i])/np.maximum(T[i+1]-T[i],1e-9))[:,None];a=q[i];b=q[i+1]
    if q.shape[1]==4:b=np.where((a*b).sum(1,keepdims=True)<0,-b,b)
    r=a*(1-u)+b*u;return r/np.linalg.norm(r,axis=1,keepdims=True) if q.shape[1]==4 else r
out=[];sc=J['Hips'][1]/SP['Hips'][1]
for an in js['animations']:
    ch={(c['target']['node'],c['target']['path']):an['samplers'][c['sampler']] for c in an['channels']}
    dur=max(js['accessors'][s['input']]['max'][0] for s in an['samplers']);t=np.linspace(0,dur,max(2,int(round(dur*24))+1));W={};HP=None;res={}
    for q in sj:
        k=nm(q);nd=js['nodes'][q];s=ch.get((q,'rotation'));r=slerp(acc(js,Bs,s['output']).astype(float),t,acc(js,Bs,s['input'])[:,0].astype(float)) if s else np.repeat(np.array(nd.get('rotation',[0,0,0,1.]))[None],len(t),0)
        p=pp.get(q);W[k]=(W[nm(p)]@qm(r)) if p in sj else qm(r)
        if k=='Hips':
            s=ch.get((q,'translation'));HP=slerp(acc(js,Bs,s['output']).astype(float),t,acc(js,Bs,s['input'])[:,0].astype(float)) if s else np.repeat(np.array(nd['translation'],float)[None],len(t),0)
    TW={}
    for k in JN:
        p=PA[k]
        if k in SR and k not in('HeadTop_End','headfront'):
            # RW zaten kaynak ekseninden hizalandı; gövde kemiklerinde kaynak eğikliği çıkarılır
            TW[k]=W[k]@SR[k].T@(RW[k] if k in('Hips','Spine','Spine1','Spine2','Neck','Head') else SR[k])
            l=TW[k] if not p else np.swapaxes(TW[p],1,2)@TW[k];res[k]=mq(l)
        else:TW[k]=TW[p]@(RW[p].T@RW[k])
    hp=(HP-SP['Hips']*100)*sc+J['Hips']*100
    out.append((an['name'],t,res,hp))
buf=bytearray();bv=[];ac=[]
def ekle(a,typ,target=None,norm=False,mm=False):
    while len(buf)%4:buf.append(0)
    a=np.ascontiguousarray(a);bv.append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,**({'target':target} if target else {})});buf.extend(a.tobytes());ct={np.dtype(v):k for k,v in CT.items()}[a.dtype]
    ac.append({'bufferView':len(bv)-1,'componentType':ct,'count':len(a),'type':typ,**({'normalized':True} if norm else {}),**({'min':np.atleast_1d(a.min(0)).tolist(),'max':np.atleast_1d(a.max(0)).tolist()} if mm else {})});return len(ac)-1
f=np.float32
w=np.round(z['WG']*65535).astype(int);w[:,0]+=65535-w.sum(1)
at={'POSITION':ekle(z['P'].astype(f),'VEC3',34962,mm=True),'NORMAL':ekle(z['N'].astype(f),'VEC3',34962),'TEXCOORD_0':ekle(z['UV'].astype(f),'VEC2',34962),'JOINTS_0':ekle(z['JI'].astype(np.uint8),'VEC4',34962),'WEIGHTS_0':ekle(w.astype(np.uint16),'VEC4',34962,norm=True)}
ii=ekle(z['I'].astype(np.uint16 if len(z['P'])<65536 else np.uint32),'SCALAR',34963)
ib=ekle(np.array(D['IB']).reshape(-1,16).astype(f),'MAT4')
ans=[]
for name,t,res,hp in out:
    ti=ekle(t.astype(f),'SCALAR',mm=True);S=[];C=[]
    for k,q in res.items():
        q=q.copy()
        for x in range(1,len(q)):
            if q[x]@q[x-1]<0:q[x]*=-1
        S.append({'input':ti,'output':ekle(q.astype(f),'VEC4'),'interpolation':'LINEAR'});C.append({'sampler':len(S)-1,'target':{'node':JN.index(k)+1,'path':'rotation'}})
    S.append({'input':ti,'output':ekle(hp.astype(f),'VEC3'),'interpolation':'LINEAR'});C.append({'sampler':len(S)-1,'target':{'node':1,'path':'translation'}});ans.append({'name':name,'samplers':S,'channels':C})
im=[]
for p in('b.jpg','m.jpg','n.jpg'):
    d=np.frombuffer(open(p,'rb').read(),np.uint8);
    while len(buf)%4:buf.append(0)
    bv.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d)});buf.extend(d.tobytes());im.append({'bufferView':len(bv)-1,'mimeType':'image/jpeg'})
nd=nodes+[{'name':'ninja','mesh':0,'skin':0}]
g={'asset':{'version':'2.0','generator':'Kor Diyar ninja rig'},'scene':0,'scenes':[{'nodes':[len(nd)-1,0]}],'nodes':nd,'meshes':[{'name':'Mesh_0','primitives':[{'attributes':at,'indices':ii,'material':0}]}],'skins':[{'joints':list(range(1,len(JN)+1)),'inverseBindMatrices':ib,'skeleton':1}],
 'materials':[{'name':'ninja','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':1},'metallicFactor':1,'roughnessFactor':1},'normalTexture':{'index':2}}],'textures':[{'source':k,'sampler':0} for k in range(3)],'samplers':[{'magFilter':9729,'minFilter':9987}],'images':im,'animations':ans,'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':0}]}
while len(buf)%4:buf.append(0)
g['buffers'][0]['byteLength']=len(buf);js_=json.dumps(g,separators=(',',':')).encode();js_+=b' '*(-len(js_)%4)
open('ninja.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js_)+len(buf))+struct.pack('<II',len(js_),0x4E4F534A)+js_+struct.pack('<II',len(buf),0x004E4942)+bytes(buf));print('glb',28+len(js_)+len(buf))
