"""Offline edit. Pass a folder containing Freesound HQ previews by numeric ID.
CC0 Nox_Sound 474651 and randbsoundbites 868443. No retuning or layers."""
from pathlib import Path
import subprocess as sp,sys
from functools import lru_cache
from scipy.signal import butter,sosfilt
import numpy as np
sr=44100
@lru_cache(None)
def read(n):
    return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(Path(sys.argv[1])/f'{n}.mp3'),'-ar',str(sr),'-ac','1','-f','f32le','-']),'<f4')

for name,n,start,end in [
    ('v1',474651,1290,1760),('v2',474651,2390,2800),
    ('v3',474651,85,668),('guclu',474651,4620,5210),
    ('guclu2',474651,3450,4180),('aci',868443,336,837),
    ('olum',868443,2470,3100)]:
    x=read(n)[start*sr//1000:end*sr//1000]
    x=sosfilt(butter(2,[70,10000],fs=sr,btype='bandpass',output='sos'),x)
    a,b=int(.006*sr),int(.052*sr)
    x[:a]*=np.linspace(0,1,a)
    x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2
    x*=min((.127 if name.startswith('guclu') else .109)/np.std(x),.86/max(abs(x)))
    sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','160k',
            '-metadata',f'comment=CC0 https://freesound.org/s/{n}/ edited excerpt',
            'oyun/assets/sfx/kd272v9_war_'+name+'.mp3'],input=x.astype('<f4').tobytes(),check=True)
