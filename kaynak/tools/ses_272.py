"""Offline Foley edits. Run from repo root with numpy and ffmpeg."""
from pathlib import Path
from functools import lru_cache
import subprocess as sp
import json
import numpy as np

root = Path('oyun/assets/sfx')
index = root/'index.json'
groups = json.loads(index.read_text())
sr = 32000
rng = np.random.default_rng(272)

@lru_cache(None)
def read(name):
    raw = sp.check_output(['ffmpeg','-loglevel','error','-i',str(root/(name+'.mp3')),
                           '-ac','1','-ar',str(sr),'-f','f32le','-'])
    x = np.frombuffer(raw, '<f4')
    peak = np.max(np.abs(x))
    start = max(0, np.argmax(np.abs(x) > peak*.09)-80)
    return x[start:]/peak

def layer(name, gain=1, delay=0, speed=1, decay=10):
    pos = (t-delay)*sr*speed
    x = read(name)
    return gain*np.interp(pos,np.arange(len(x)),x,left=0,right=0)*np.exp(-decay*(t-delay))

def save(key,x):
    if i==0: groups[key]=[]
    name=f'{key}_{i}.mp3'
    groups[key].append(name)
    x *= np.minimum(1,t*1800)*np.clip((t[-1]-t)*75,0,1)
    x = .77*x/np.max(np.abs(x))
    sp.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1',
            '-i','-',*(['-af','treble=f=4000:g=-3'] if key.startswith('akce') else []),
            '-b:a','96k',str(root/name)],input=x.astype('<f4').tobytes(),check=True)

for i in range(3):
    for tier,count in enumerate([1,2,4,7,11]):
        t=np.arange(int(sr*(.20+tier*.055)))/sr
        x=layer('coin2_'+str(i),1,0,1.24-.095*tier,14)
        for j in range(1,count):
            x+=layer('coin_'+str(j%2),.65,j*.022+rng.uniform(0,.012),rng.uniform(.86,1.35),21)
        save('akce'+str(tier),x)
    t=np.arange(int(sr*.29))/sr
    save('kemik',layer('wood_'+str(i),1,0,1.48,18)+layer('stonehit_'+str(i),.47,.012,1.33,19))
    save('kabuk',layer('stonehit_'+str(i),1,0,.88,12)+layer('metal_'+str(i),.33,.009,.81,24))
    save('kirik',layer('shatter_'+str(i),.7,0,1.21,9)+layer('stonehit_'+str(i),1,0,1.06,15))
    save('yaytel',layer('swing_'+str(i),.55,.009,1.48,9)+layer('wood_'+str(i),.7,0,1.72,31)
         +.25*np.sin(2*np.pi*(172*t-145*t*t))*np.exp(-27*t))
    t=np.arange(int(sr*.45))/sr
    resonance=sum(np.sin(2*np.pi*f*t)*np.exp(-d*t)*a for f,d,a in
                  [(520,9,.38),(1167,13,.24),(1672,17,.17),(2820,21,.1)])
    save('canvur',layer('metal_'+str(i),1,0,1.16,19)+resonance)
index.write_text(json.dumps(groups,ensure_ascii=False))
