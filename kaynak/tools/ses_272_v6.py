"""Offline edit of licensed performances. Input HQ preview files named by Freesound ID.
See ASSET_LICENSES.json for authors, source pages and licenses. No pitching or layering."""
from pathlib import Path
import numpy as np
import subprocess as sp,sys
from scipy.signal import butter,sosfilt
from functools import lru_cache

src=Path(sys.argv[1])
dst=Path('oyun/assets/sfx')
sr=44100
@lru_cache(None)
def get(n):
    file=src/(str(n)+('.wav' if n==416838 else '.mp3'))
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(file),'-ar',str(sr),'-ac','1','-f','f32le','-'])
    return np.frombuffer(raw,'<f4').astype(float)

def export(name,n,a,b):
    x=get(n)[a*sr//1000:b*sr//1000].copy()
    assert len(x)>=(b-a)*sr//1000-1
    x=sosfilt(butter(2,[105 if name.startswith('nin') else 85,9100],fs=sr,btype='bandpass',output='sos'),x)
    fade=int(sr*.008)
    x[:fade]*=np.sin(np.linspace(0,np.pi/2,fade))**2
    fade=int(sr*.038)
    x[-fade:]*=np.cos(np.linspace(0,np.pi/2,fade))**2
    x*=min(.118/np.std(x),.84/np.max(abs(x)))
    sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','160k',str(dst/('kd272v6_'+name+'.mp3'))],input=x.astype('<f4').tobytes(),check=True)

for name,a,b in [('v1',3010,3430),('v2',4900,5300),('guclu',5580,6010),
                 ('guclu2',6040,6500),('aci',12055,12430),('olum',8040,8830),('nefes',2400,2680)]:
    export('nin_'+name,482814,a,b)
export('mag_guclu',695382,5,691)
export('mag_guclu2',695381,10,965)
export('mag_olum',416838,135,820)
