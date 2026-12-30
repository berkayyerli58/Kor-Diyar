"""Run from root with directory containing 368843.mp3 and 368842.mp3.
SkyRaeVoicing, Freesound, CC BY 3.0. See ASSET_LICENSES.json."""
import subprocess as sp
from pathlib import Path
import sys
import numpy as np
from scipy.signal import butter,sosfilt
from functools import lru_cache
sr=44100
@lru_cache(None)
def read(n):
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(Path(sys.argv[1])/f'{n}.mp3'),
                         '-ac','1','-ar',str(sr),'-f','f32le','-'])
    return np.frombuffer(raw,'<f4')

# Four separate nonverbal strikes, then distinct hurt and defeat.
for name,n,start,end in [
    ('v1',368843,258,552),('v2',368843,1012,1310),
    ('v3',368843,2615,2920),('guclu',368843,1698,2140),
    ('aci',368843,4470,4860),('olum',368842,769,1270)]:
    x=read(n)[start*sr//1000:end*sr//1000]
    x=sosfilt(butter(2,[96,9900],fs=sr,btype='bandpass',output='sos'),x)
    a,b=int(.006*sr),int(.035*sr)
    x[:a]*=np.linspace(0,1,a)
    x[-b:]*=np.linspace(1,0,b)
    x*=min(.108/np.std(x),.85/max(abs(x)))
    credit=f'SkyRaeVoicing, https://freesound.org/s/{n}/ CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ excerpt, EQ and fades'
    sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','160k','-metadata','comment='+credit,
            f'oyun/assets/sfx/kd272v7_nin_{name}.mp3'],input=x.astype('<f4').tobytes(),check=True)
