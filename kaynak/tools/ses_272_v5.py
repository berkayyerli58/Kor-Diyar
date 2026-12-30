"""Run from project root, passing WilhelmSFX Samples directory. No synthesized voices."""
from pathlib import Path
import sys, subprocess as sp
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.ndimage import uniform_filter1d

src=Path(sys.argv[1])
dst=Path('oyun/assets/sfx')
sr=44100
# Output, recording, source take, start/end ms, upper cutoff Hz.
cuts=[
 ('mag_v1',416839,'',62,320,7200),
 ('mag_v2',416838,'',177,442,6800),
 ('mag_guclu',391939,'',278,892,7400),
 ('mag_guclu2',416838,'',158,646,7500),
 ('mag_nefes',416838,'',413,657,6400),
 ('mag_aci',416839,'',52,443,7500),
 ('mag_olum',391939,'',446,1000,6800),
 ('nin_v1',170765,'',66,304,7600),
 ('nin_v2',170768,'',68,290,8100),
 ('nin_guclu',170765,'',65,476,7900),
 ('nin_guclu2',170768,'',256,533,8100),
 ('nin_nefes',425781,'',105,375,6900),
 ('nin_aci',318078,'',405,700,7100),
 ('nin_olum',384992,'',68,842,7300),
]
for name,number,take,start,end,cut in cuts:
    path,=src.glob(f'{number}__*{take}.*')
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(path),'-ar',str(sr),'-ac','1','-f','f32le','-'])
    x=np.frombuffer(raw,'<f4')[start*sr//1000:end*sr//1000].astype(float)
    # A short, quiet breath behind the take, without changing vocal pitch.
    if name.startswith('nin_v') or name.startswith('nin_guclu'):
        breath,=src.glob('425781__*')
        b=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(breath),'-ar',str(sr),'-ac','1','-f','f32le','-']),'<f4')[:len(x)]
        x+=b*(.19*np.std(x)/np.std(b))
    x=sosfilt(butter(2,[85,cut],fs=sr,btype='bandpass',output='sos'),x)
    envelope=np.sqrt(np.maximum(0,uniform_filter1d(x*x,sr//42)))
    x*=np.maximum(.14,envelope/envelope.max())**(-.22)
    attack=int(sr*(.016 if start>55 else .006))
    release=int(sr*.064)
    x[:attack]*=np.sin(np.linspace(0,np.pi/2,attack))**2
    x[-release:]*=np.cos(np.linspace(0,np.pi/2,release))**2
    x*=min(.12/np.std(x),.86/np.max(abs(x)))
    sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','128k',str(dst/('kd272v5_'+name+'.mp3'))],input=x.astype('<f4').tobytes(),check=True)
