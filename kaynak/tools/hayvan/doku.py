# doku.py orijinal.glb son.glb : UV adalarının dışını en yakın renkle doldurur, dokuları yeniden yazar
import sys,json,struct,numpy as np,cv2,io
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def load(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride') or 0;w=np.dtype(t).itemsize*c
    if s and s!=w: return np.lib.stride_tricks.as_strided(np.frombuffer(b,'u1',s*(a['count']-1)+w,o),(a['count'],w),(s,1)).copy().view(t).reshape(-1,c)
    return np.frombuffer(b,t,a['count']*c,o).reshape(-1,c)
j,b=load(sys.argv[1]);p=j['meshes'][0]['primitives'][0];uv=acc(j,b,p['attributes']['TEXCOORD_0']).astype('f8');ix=acc(j,b,p['indices']).reshape(-1,3)
KE=int(sys.argv[4]) if len(sys.argv)>4 else 5;S=2048;m=np.zeros((S,S),'u1');pt=np.round(uv*S*16).astype('i4')
for t in pt[ix]: cv2.fillConvexPoly(m,t,255,8,4)
m=cv2.erode(m,np.ones((KE,KE),'u1'))
_,lab=cv2.distanceTransformWithLabels((m==0).astype('u1')*255,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
ys,xs=np.nonzero(m);lut=np.zeros(lab.max()+1,'i8');lut[lab[ys,xs]]=ys*S+xs;near=lut[lab]
mat=j['materials'][p['material']];T=lambda o:j['textures'][o['index']].get('source',j['textures'][o['index']].get('extensions',{}).get('EXT_texture_webp',{}).get('source')) if o else None
slots={'b':T(mat['pbrMetallicRoughness'].get('baseColorTexture')),'m':T(mat['pbrMetallicRoughness'].get('metallicRoughnessTexture')),'n':T(mat.get('normalTexture'))}
out={}
for k,i in slots.items():
    if i is None: continue
    v=j['bufferViews'][j['images'][i]['bufferView']];im=Image.open(io.BytesIO(b[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB').resize((S,S),Image.LANCZOS);a=np.asarray(im).reshape(-1,3)[near.ravel()].reshape(S,S,3)
    q=1024 if k=='b' else 512;f=io.BytesIO();Image.fromarray(cv2.resize(a,(q,q),interpolation=cv2.INTER_AREA)).save(f,'WEBP',quality=90 if k=='b' else 86,method=6);out[k]=f.getvalue()
J,B=load(sys.argv[2]);P=J['meshes'][0]['primitives'][0];used=[];nb=bytearray();views=[]
def put(x,**k):
    while len(nb)%4: nb.append(0)
    views.append({'buffer':0,'byteOffset':len(nb),'byteLength':len(x),**k});nb.extend(x);return len(views)-1
acs=[]
def put_acc(i,tgt):
    a=dict(J['accessors'][i]);x=acc(J,B,i);a.update(bufferView=put(np.ascontiguousarray(x).tobytes(),target=tgt),byteOffset=0);acs.append(a);return len(acs)-1
prim={'attributes':{k:put_acc(P['attributes'][k],34962) for k in('POSITION','NORMAL','TEXCOORD_0')},'indices':put_acc(P['indices'],34963),'material':0}
G={'asset':{'version':'2.0','generator':'KorDiyar'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':'hayvan'}],'meshes':[{'primitives':[prim]}],'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],'images':[],'textures':[]}
idx={}
for k,x in out.items(): G['images'].append({'mimeType':'image/webp','bufferView':put(x)});G['textures'].append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':len(G['images'])-1}}});idx[k]={'index':len(G['textures'])-1}
r=mat['pbrMetallicRoughness'];M={'pbrMetallicRoughness':{'metallicFactor':r.get('metallicFactor',1) if 'm' in idx else 0,'roughnessFactor':r.get('roughnessFactor',1)}}
if 'b' in idx: M['pbrMetallicRoughness']['baseColorTexture']=idx['b']
if 'm' in idx: M['pbrMetallicRoughness']['metallicRoughnessTexture']=idx['m']
if 'n' in idx: M['normalTexture']=idx['n']
G['materials']=[M];G['accessors']=acs;G['bufferViews']=views
while len(nb)%4: nb.append(0)
G['buffers']=[{'byteLength':len(nb)}];s=json.dumps(G,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
o=struct.pack('<III',0x46546c67,2,28+len(s)+len(nb))+struct.pack('<II',len(s),0x4e4f534a)+s+struct.pack('<II',len(nb),0x4e4942)+bytes(nb)
open(sys.argv[3],'wb').write(o);print(sys.argv[3],len(o)//1024,'KB',list(out),'kaplama %d%%'%(100*(m>0).mean()))
