"""Run from repository root with a directory of Freesound HQ previews named by ID.
See ASSET_LICENSES.json. Only fades, filtering and level changes, no pitch shift."""
import sys,subprocess as sp
from pathlib import Path
from functools import lru_cache
import numpy as np
from scipy.signal import butter,sosfilt
sr=44100
@lru_cache(None)
def read(n):
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(Path(sys.argv[1])/f'{n}.mp3'),
                         '-ac','1','-ar',str(sr),'-f','f32le','-'])
    return np.frombuffer(raw,'<f4')
def export(name,start,end):
    mage=name.startswith('mag')
    n=731509 if mage else 511023
    x=read(n)[start*sr//1000:end*sr//1000]
    x=sosfilt(butter(2,[85,5400 if mage else 8750],fs=sr,btype='bandpass',output='sos'),x)
    a,b=int(sr*.012),int(sr*.065)
    x[:a]*=np.linspace(0,1,a)
    x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2
    x*=min((.078 if mage else .11)/np.std(x),.83/max(abs(x)))
    credit=('SoundBiterSFX https://freesound.org/s/731509/ CC BY 4.0 https://creativecommons.org/licenses/by/4.0/' if mage else
            'ale-batec https://freesound.org/s/511023/ CC0')+' excerpt, EQ, level and fades'
    sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','160k','-metadata','comment='+credit,
            f'oyun/assets/sfx/kd272v8_{name}.mp3'],input=x.astype('<f4').tobytes(),check=True)
for name,start,end in [('v1',3925,4250),('v2',2020,2340),('v3',5330,5710),
                       ('guclu',9020,9440),('guclu2',16630,17035),
                       ('nefes',31270,31690),('aci',27870,28170),('olum',32770,34050)]:
    export('war_'+name,start,end)
export('mag_guclu',32690,32990)
export('mag_guclu2',37060,37390)
