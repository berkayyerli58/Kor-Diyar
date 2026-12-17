"""Prepare original Meshy character exports for Kor Diyar. Requires numpy, scipy, Pillow.
Usage: python prepare_meshy.py /path/to/export-directory /path/to/oyun/assets/chars
Original exports are never overwritten.
"""
import argparse, copy, glob, io, json, math, struct
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation as R

class GLB:
    def __init__(self,path):
        raw=Path(path).read_bytes()
        magic,version,total=struct.unpack_from('<III',raw,0)
        assert (magic,version,total)==(0x46546c67,2,len(raw)),path
        n,t=struct.unpack_from('<II',raw,12); assert t==0x4e4f534a
        self.j=json.loads(raw[20:20+n]); at=20+n
        m,t=struct.unpack_from('<II',raw,at); assert t==0x004e4942
        bin=raw[at+8:at+8+m]
        self.views=[bytearray(bin[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]) for v in self.j['bufferViews']]
        self.nodes=self.j['nodes']; self.joints=self.j['skins'][0]['joints']
        self.names={self.nodes[i]['name'].split(':')[-1]:i for i in self.joints}
        self.parent={ch:i for i,n in enumerate(self.nodes) for ch in n.get('children',[])}
    def arr(self,idx):
        a=self.j['accessors'][idx]; v=self.j['bufferViews'][a['bufferView']]
        typ={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4',5122:'<i2'}[a['componentType']]
        count={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        assert not v.get('byteStride') and not a.get('sparse')
        return np.frombuffer(self.views[a['bufferView']],dtype=typ,count=a['count']*count,offset=a.get('byteOffset',0)).reshape(-1,count)
    def add(self,arr,typ):
        a=np.ascontiguousarray(arr,dtype='<f4').reshape(len(arr),-1)
        n=len(self.views);self.views.append(bytearray(a.tobytes()))
        self.j['bufferViews'].append({'buffer':0,'byteLength':a.nbytes})
        o={'bufferView':n,'componentType':5126,'count':len(a),'type':typ,'min':a.min(0).tolist(),'max':a.max(0).tolist()}
        idx=len(self.j['accessors']);self.j['accessors'].append(o);return idx
    def q(self,i):return R.from_quat(self.nodes[i].get('rotation',[0,0,0,1]))
    def worldq(self,i):return self.worldq(self.parent[i])*self.q(i) if i in self.parent else self.q(i)
    def tr(self,i):return np.array(self.nodes[i].get('translation',[0,0,0]))
    def matrix(self,i):
        n=self.nodes[i];m=np.eye(4);m[:3,:3]=self.q(i).as_matrix()@np.diag(n.get('scale',[1,1,1]));m[:3,3]=self.tr(i)
        return self.matrix(self.parent[i])@m if i in self.parent else m
    def clip(self,name,trs):
        a={'name':name,'channels':[],'samplers':[]}
        for i,path,t,val in trs:
            t=np.asarray(t).reshape(-1,1);val=np.asarray(val).reshape(len(t),-1)
            n=len(a['samplers']);a['samplers'].append({'input':self.add(t,'SCALAR'),'output':self.add(val,'VEC4' if path=='rotation' else 'VEC3'),'interpolation':'LINEAR'});a['channels'].append({'sampler':n,'target':{'node':i,'path':path}})
        return a
    def original(self,name):
        return next(a for a in self.j['animations'] if a['name']==name)
    def optimize(self):
        before=sum(map(len,self.views))
        mat=self.j['materials'][0];color=self.j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
        for idx,im in enumerate(self.j['images']):
            bv=im['bufferView'];img=Image.open(io.BytesIO(self.views[bv])).convert('RGB')
            img.thumbnail((2048,2048) if idx==color else (1024,1024),Image.Resampling.LANCZOS)
            out=io.BytesIO();img.save(out,'JPEG',quality=92 if idx==color else 95,subsampling=0,optimize=True)
            self.views[bv]=bytearray(out.getvalue());im['mimeType']='image/jpeg'
        return before
    def write(self,path):
        bin=bytearray()
        for v,data in zip(self.j['bufferViews'],self.views):
            v['byteOffset']=len(bin);v['byteLength']=len(data);v['buffer']=0;bin.extend(data);bin.extend(bytes((-len(bin))%4))
        self.j['buffers']=[{'byteLength':len(bin)}]
        js=json.dumps(self.j,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
        raw=struct.pack('<III',0x46546c67,2,12+8+len(js)+8+len(bin))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(bin),0x004e4942)+bin
        Path(path).write_bytes(raw)
        return len(raw)

def clean(g,a,name):
    # Keep only rotations of the original skeleton and hip vertical motion.
    # Constant non-root translations are binding lengths, never animation.
    tracks=[]
    for c in a['channels']:
        i=c['target']['node'];path=c['target']['path'];s=a['samplers'][c['sampler']]
        times=g.arr(s['input']).copy();values=g.arr(s['output']).copy()
        if i not in g.joints:continue
        tag=g.nodes[i]['name'].split(':')[-1]
        if path=='rotation':
            if tag in ('headfront','HeadTop_End'):continue
            tracks.append((i,path,times,values))
        elif path=='translation' and tag=='Hips':
            # preserve root-relative vertical bob, remove horizontal root travel
            values[:,0]=g.tr(i)[0];values[:,2]=g.tr(i)[2]
            tracks.append((i,path,times,values))
    return g.clip(name,tracks)

def idle(g):
    times=[0,1,2]; tracks=[]
    for i in g.joints:
        tag=g.nodes[i]['name'].split(':')[-1]
        q=g.q(i)
        if tag in ('LeftArm','RightArm'):
            # Relax A-pose arms toward vertical without using rejected Idle clip.
            side=1 if tag=='LeftArm' else -1
            axis=g.worldq(i).inv().apply([0,0,1])
            q=q*R.from_rotvec(axis*math.radians(-side*18))
        tracks.append((i,'rotation',times,[q.as_quat()]*3))
    hip=g.names['Hips'];p=g.tr(hip);tracks.append((hip,'translation',times,[p,p,p]))
    return g.clip('idle',tracks)

def ride(g):
    # Static seated pose: hips forward, knees bent and legs gently spread.
    t=[0,1];tracks=[]
    for i in g.joints:
        tag=g.nodes[i]['name'].split(':')[-1];q=g.q(i)
        rot=None
        if tag in ('LeftUpLeg','RightUpLeg'):
            sign=1 if tag=='LeftUpLeg' else -1
            rot=R.from_euler('xz',[-65,sign*22],degrees=True)
        elif tag in ('LeftLeg','RightLeg'):rot=R.from_euler('x',80,degrees=True)
        elif tag in ('LeftFoot','RightFoot'):rot=R.from_euler('x',-15,degrees=True)
        elif tag in ('LeftArm','RightArm'):
            sign=1 if tag=='LeftArm' else -1;rot=R.from_euler('xz',[-24,-sign*12],degrees=True)
        if rot is not None:
            w=g.worldq(i);q=q*w.inv()*rot*w
        tracks.append((i,'rotation',t,[q.as_quat()]*2))
    hip=g.names['Hips'];p=g.tr(hip);tracks.append((hip,'translation',t,[p,p]))
    return g.clip('ride',tracks)

def transfer(src,dst,a,name):
    """Rest-frame retarget of named humanoid bones. Preserve destination bone lengths."""
    tracks=[]
    for c in a['channels']:
        i=c['target']['node'];tag=src.nodes[i].get('name','').split(':')[-1]
        if tag not in dst.names or tag in ('headfront','HeadTop_End') or tag.startswith('Bone_'):continue
        k=dst.names[tag];path=c['target']['path'];s=a['samplers'][c['sampler']]
        t=src.arr(s['input']).copy();v=src.arr(s['output']).copy()
        if path=='rotation':
            # Conjugate each local animation delta into the destination rest frame.
            sQ=src.q(i);dQ=dst.q(k);basis=dst.worldq(k).inv()*src.worldq(i)
            values=(dQ*basis*sQ.inv()*R.from_quat(v)*basis.inv()).as_quat()
            # maintain quaternion hemisphere continuity for linear interpolation
            for n in range(1,len(values)):
                if np.dot(values[n-1],values[n])<0:values[n]*=-1
            tracks.append((k,path,t,values))
        elif path=='translation' and tag=='Hips':
            p=dst.tr(k);scale=abs(p[1]/max(1e-5,src.tr(i)[1]))
            values=np.repeat(p[None,:],len(v),axis=0);values[:,1]+=(v[:,1]-src.tr(i)[1])*scale
            tracks.append((k,path,t,values))
    return dst.clip(name,tracks)

def main(inp,out):
    files={'war':'*east_asian_warrior*','asn':'*Shadow_Lotus*','mag':'*Kael_Veyr*','spi':'*character_30k_biped*'}
    models={k:GLB(next(Path(inp).glob(p+'.glb'))) for k,p in files.items()}
    aliases={
      'war':{'atk1':'Charged_Upward_Slash','atk2':'Sword_Judgment','atk3':'Triple_Combo_Attack','power':'Sword_Shout','cast':'Sword_Shout','block':'Sword_Parry','jumpatk':'Sword_Judgment','kick':'Charged_Upward_Slash','hit':'Hit_Reaction','draw':'Sword_Parry'},
      'asn':{'atk1':'Female_Bow_Charge_Left_Hand','atk2':'Female_Bow_Charge_Left_Hand','atk3':'Female_Bow_Charge_Left_Hand','draw':'Female_Bow_Charge_Left_Hand','cast':'Female_Bow_Charge_Left_Hand','power':'Female_Bow_Charge_Left_Hand','kick':'Female_Bow_Charge_Left_Hand','jumpatk':'Female_Bow_Charge_Left_Hand','hit':'Hit_Reaction','death':'Dead'},
      'mag':{'atk1':'mage_soell_cast','atk2':'mage_soell_cast_1','atk3':'mage_soell_cast_2','cast':'Charged_Spell_Cast','power':'mage_soell_cast_3','kick':'mage_soell_cast_1','jumpatk':'mage_soell_cast_2','block':'Charged_Spell_Cast','hit':'Hit_Reaction','death':'Dead','draw':'Charged_Spell_Cast'},
      'spi':{}
    }
    out=Path(out);out.mkdir(parents=True,exist_ok=True)
    # Generate all before replacing the original animation arrays.
    final={}
    for k,g in models.items():
        clips=[idle(g),ride(g),clean(g,g.original('Running'),'run'),clean(g,g.original('Walking'),'walk')]
        cache={}
        for dst,src in aliases[k].items():
            if src not in cache:cache[src]=clean(g,g.original(src),dst)
            a=copy.deepcopy(cache[src]);a['name']=dst;clips.append(a)
        if k=='war':clips.append(transfer(models['mag'],g,models['mag'].original('Dead'),'death'))
        if k=='spi':
            src=models['mag'];cache={}
            for name,original in aliases['mag'].items():
                if original not in cache:cache[original]=transfer(src,g,src.original(original),name)
                a=copy.deepcopy(cache[original]);a['name']=name;clips.append(a)
        if k=='asn':
            # Anatomically verified chain under head, not face/spine/hand joints.
            for i in range(10,16):
                node=g.names.get(f'Bone_{i:03}')
                if node is not None:g.nodes[node]['name']=f'ponytail_{15-i}'
        final[k]=clips
    names={'war':'warrior','asn':'assassin','mag':'mage','spi':'spirit'}
    for k,g in models.items():
        g.j['animations']=final[k];before=g.optimize()
        size=g.write(out/f'meshy_{names[k]}.glb')
        print(k,round(before/1048576,2),'->',round(size/1048576,2),'MiB', [c['name'] for c in final[k]])
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('input');p.add_argument('output');a=p.parse_args();main(a.input,a.output)
