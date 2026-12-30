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
 ('war_v1',166944,'b',38,302,7500),
 ('war_v2',166944,'a',172,467,7800),
 ('war_guclu',166944,'b',4,553,8300),
 ('war_guclu2',166944,'a',20,530,8200),
 ('war_nefes',166944,'b',305,544,6500),
 ('nin_v2',218309,'',0,255,7300),
 ('spi_v1',252224,'',41,310,7800),
 ('spi_v2',344010,'',65,326,7400),
 ('spi_guclu',344003,'b',634,998,7700),
 ('spi_guclu2',344010,'',81,534,7100),
 ('spi_nefes',252224,'',278,594,6900),
 ('spi_aci',344003,'a',660,915,7300),
 ('spi_olum',252224,'',8,647,7300),
]
for name,number,take,start,end,cut in cuts:
    path,=src.glob(f'{number}__*{take}.*')
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(path),'-ar',str(sr),'-ac','1','-f','f32le','-'])
    x=np.frombuffer(raw,'<f4')[start*sr//1000:end*sr//1000].astype(float)
    x=sosfilt(butter(2,[85,cut],fs=sr,btype='bandpass',output='sos'),x)
    envelope=np.sqrt(np.maximum(0,uniform_filter1d(x*x,sr//42)))
    x*=np.maximum(.14,envelope/envelope.max())**(-.22)
    attack=int(sr*(.016 if start>55 else .006))
    release=int(sr*.064)
    x[:attack]*=np.sin(np.linspace(0,np.pi/2,attack))**2
    x[-release:]*=np.cos(np.linspace(0,np.pi/2,release))**2
    x*=min(.12/np.std(x),.86/np.max(abs(x)))
    sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','128k',str(dst/('kd272_'+name+'.mp3'))],input=x.astype('<f4').tobytes(),check=True)
