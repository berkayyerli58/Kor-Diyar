"""Recover authored texture data from user GLBs without replacing source or runtime mesh.
Usage: python tools/pack_model_maps.py ORIGINAL.glb output.kdm
Needs Pillow. Each map retains its channel identity and original UVs.
"""
import json, struct, io, sys
from pathlib import Path
from PIL import Image
def pack(src, dest):
    with open(src,'rb') as f:
        h=f.read(20); assert h[:4]==b'glTF'
        j=json.loads(f.read(struct.unpack_from('<I',h,12)[0])); f.read(8); offset=f.tell()
        m=j['materials'][j['meshes'][0]['primitives'][0].get('material',0)]
        p=m['pbrMetallicRoughness']; parts=[]; records=[]; pos=0
        for key,info,dim,quality in [
            ('map',p.get('baseColorTexture'),1024,85),
            ('normalMap',m.get('normalTexture'),768,90),
            ('metalnessMap',p.get('metallicRoughnessTexture'),512,92),
            ('aoMap',m.get('occlusionTexture'),512,92),
            ('emissiveMap',m.get('emissiveTexture'),768,90)]:
            if not info: continue
            # Do not remap UV sets or transforms silently.
            if info.get('texCoord',0)!=0 or info.get('extensions'): continue
            t=j['textures'][info['index']]; v=j['bufferViews'][j['images'][t['source']]['bufferView']]
            f.seek(offset+v.get('byteOffset',0)); im=Image.open(io.BytesIO(f.read(v['byteLength']))).convert('RGB')
            original=im.size; im.thumbnail((dim,dim),Image.Resampling.LANCZOS); b=io.BytesIO()
            im.save(b,'WEBP',quality=quality,method=5); data=b.getvalue()
            records.append(dict(key=key,offset=pos,length=len(data),width=im.width,height=im.height,original=list(original)))
            parts.append(data); pos+=len(data)
        meta=json.dumps(dict(version=1,maps=records,normalScale=m.get('normalTexture',{}).get('scale',1),occlusionStrength=m.get('occlusionTexture',{}).get('strength',1),baseColorFactor=p.get('baseColorFactor',[1,1,1,1]),metallicFactor=p.get('metallicFactor',1),roughnessFactor=p.get('roughnessFactor',1)),separators=(',',':')).encode()
        Path(dest).write_bytes(b'KDM1'+struct.pack('<I',len(meta))+meta+b''.join(parts))
        print(Path(dest).name, pos, [(x['key'],x['width']) for x in records],flush=True)
if __name__=='__main__':pack(*sys.argv[1:3])
