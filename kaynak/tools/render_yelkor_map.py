"""Terrain preview based on the JS terrain function (not an imagined screenshot).
Run node tests/yelkor.test.cjs --heightmap first, then this script from kaynak/."""
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LightSource, LinearSegmentedColormap
from matplotlib.patches import Circle
d=json.loads(Path('/tmp/yelkor-height.json').read_text());n=d['W'];a=np.array(d['values']).reshape(n,n)
cmap=LinearSegmentedColormap.from_list('yelkor',['#2e4536','#72825a','#8b9469','#75796b','#565b59','#ada99a'])
shade=LightSource(azdeg=315,altdeg=36).shade(a,cmap=cmap,vert_exag=1.65,dx=1400/(n-1),dy=1400/(n-1),blend_mode='soft',vmin=0,vmax=260)
fig,ax=plt.subplots(figsize=(10,10),dpi=128,facecolor='#191713')
fig.subplots_adjust(left=.04,right=.96,bottom=.045,top=.92)
ax.imshow(shade,extent=(-700,700,700,-700),interpolation='bilinear')
# Render the same route network and river centerline used by the game.
river=np.array([p for p in d['river'] if abs(p[1])<=520]);ax.plot(river[:,0],river[:,1],color='#223e4b',linewidth=11,solid_capstyle='round',zorder=2);ax.plot(river[:,0],river[:,1],color='#6fabb1',linewidth=7.8,zorder=3)
for r in d['roads']:
 p=np.array(r['points']);w=3.8 if r['id']=='front' else 2.8 if r['id'] in ('east','north','meadow') else 2
 ax.plot(p[:,0],p[:,1],color='#524936',linewidth=w+1.8,solid_capstyle='round',zorder=4);ax.plot(p[:,0],p[:,1],color='#e2c99a',linewidth=w,solid_capstyle='round',zorder=5)
for b in d['bridges']:
 ax.plot([b['cx']-b['half'],b['cx']+b['half']],[b['z'],b['z']],color='#3b3026',linewidth=6,zorder=6);ax.plot([b['cx']-b['half'],b['cx']+b['half']],[b['z'],b['z']],color='#d2baa1',linewidth=3.2,zorder=7)
v=d['v'];ax.add_patch(Circle((v['x'],v['z']),v['r'],facecolor='#78513d',edgecolor='#e2b481',linewidth=2,alpha=.9,zorder=8))
# Village footprint, anonymized existing outer/inner building rings; not a rendering of building art.
for ring,nr in [(37,7),(55,7),(79,16)]:
 for i in range(nr):
  t=2*np.pi*(i+.2)/nr
  if any(abs(np.angle(np.exp(1j*(t-g))))<.19 for g in [0,np.pi/2,np.pi,3*np.pi/2]):continue
  ax.scatter(v['x']+ring*np.sin(t),v['z']+ring*np.cos(t),marker='s',s=18 if ring==79 else 28,c='#dfb48d',edgecolors='#483c2e',linewidths=.45,zorder=9)
ax.text(v['x'],v['z']+2,'YELKOR',color='#fff0ce',fontsize=14,ha='center',va='center',weight='bold',zorder=10)
ax.text(v['x'],v['z']+24,'42 m • Hisar',color='#fff0ce',fontsize=8,ha='center',va='center',zorder=10)
for f in d['fields']:
 ax.text(f['x'],f['z']+38,f['name'],ha='center',va='center',fontsize=10,color='#fcf2db',weight='bold',bbox={'boxstyle':'round,pad=.25','fc':'#22271dbb','ec':'none'},zorder=11)
for f in d.get('landmarks',[]):
 ax.scatter(f['x'],f['z'],marker='D',s=30,c='#edc98b',edgecolors='#4b3526',linewidths=1,zorder=12)
 offsets={'hisar':(8,-30),'tapinak':(54,-25),'magara':(-30,-24),'iskele':(79,-20)}
 dx,dz=offsets[f['id']]
 ax.annotate(f['name'],(f['x'],f['z']),xytext=(f['x']+dx,f['z']+dz),fontsize=8.2,color='#ffe9bd',weight='bold',ha='center',arrowprops={'arrowstyle':'-','color':'#cdb18b','lw':.7},bbox={'boxstyle':'round,pad=.24','fc':'#241e18df','ec':'none'},zorder=12)
ax.annotate('Hisar Yokuşu\n42 → 7 m',xy=(-112,188),xytext=(-280,285),color='#fff2d0',fontsize=11,weight='bold',arrowprops={'arrowstyle':'-','color':'#e1cba1'},bbox={'boxstyle':'round,pad=.28','fc':'#27211dcc','ec':'none'},zorder=12)
ax.text(415,-475,'Kuzey Sırtları',ha='center',fontsize=12,color='#ece0c9',weight='bold',zorder=11)
ax.text(-452,395,'Batı Sırtları',ha='center',fontsize=12,color='#ece0c9',weight='bold',zorder=11)
ax.text(225,-420,'Gümüş Irmak',rotation=78,color='#d9f5f1',fontsize=11,weight='medium',zorder=11)
ax.annotate('K',xy=(-628,-621),xytext=(-628,-565),ha='center',color='#f3e3c5',fontsize=12,weight='bold',arrowprops={'arrowstyle':'-|>','color':'#f3e3c5','lw':1.6},zorder=12)
ax.plot([400,600],[643,643],lw=2.4,color='#eedbb9');ax.text(500,625,'200 m',ha='center',color='#f4e7cb',fontsize=10)
ax.set_xlim(-700,700);ax.set_ylim(700,-700);ax.set_axis_off()
fig.text(.5,.96,'YELKOR  |  KIZIL HİSAR',ha='center',color='#f1dfbd',fontsize=24,weight='bold')
fig.text(.5,.935,'KOR DİYAR  •  ÖZGÜN ARAZİ PLANI',ha='center',color='#c6ab80',fontsize=10)
fig.text(.5,.012,'Oyun arazi verisinden üretilen topografik plan  ·  1.400 × 1.400 m',ha='center',color='#c6ab80',fontsize=9)
target=Path(__file__).resolve().parents[2]/'oyun/assets/ui/yelkor-harita.webp'
from PIL import Image
tmp='/tmp/yelkor-map.png';fig.savefig(tmp,dpi=128,facecolor=fig.get_facecolor());plt.close(fig)
Image.open(tmp).convert('RGB').save(target,quality=91)
print(target)

# Exact georeferenced canvas raster for both interactive maps. Every pixel is the
# same X/Z bounds as the game: left/top -700, right/bottom +700. No marginal frame.
from PIL import ImageDraw
out=2048
bg=Image.fromarray((np.clip(shade[:,:,:3],0,1)*255).astype(np.uint8)).resize((out,out),Image.Resampling.BICUBIC).convert('RGB')
# Draw in exact world pixel coordinates; labels and markers are engine-side.
dr=ImageDraw.Draw(bg)
def pix(x,z):return ((x+700)*out/1400,(z+700)*out/1400)
def path(points,c,w):dr.line([pix(x,z) for x,z,*_ in points],fill=c,width=max(1,round(w*out/1400)),joint='curve')
visible_river=[p for p in d['river'] if abs(p[1])<=520];path(visible_river,'#344f57',37);path(visible_river,'#60878d',30)
for r in d['roads']:
 path(r['points'],'#6d5d44',r['width']*2+2)
 path(r['points'],'#c4ad82',r['width']*2)
for b in d['bridges']:
 path([(b['cx']-b['half'],b['z']),(b['cx']+b['half'],b['z'])],'#514536',2*b['w']+3)
 path([(b['cx']-b['half'],b['z']),(b['cx']+b['half'],b['z'])],'#e0cfab',2*b['w'])
vx,vz=d['v']['x'],d['v']['z'];a=pix(vx-d['v']['r'],vz-d['v']['r']);b=pix(vx+d['v']['r'],vz+d['v']['r']);dr.ellipse([a,b],fill='#8d7960',outline='#e0c391',width=2)
for r in d['roads']:
 path(r['points'],'#6d5d44',r['width']*2+2);path(r['points'],'#c4ad82',r['width']*2)
# Central square only; building/service markers use live NPCW positions.
a=pix(vx-17,vz-17);b=pix(vx+17,vz+17);dr.ellipse([a,b],fill='#b5a890',outline='#eddbc1',width=1)
for b in d['bridges']:
 path([(b['cx']-b['half'],b['z']),(b['cx']+b['half'],b['z'])],'#514536',2*b['w']+3)
 path([(b['cx']-b['half'],b['z']),(b['cx']+b['half'],b['z'])],'#e0cfab',2*b['w'])
atlas=target.with_name('yelkor-relief.webp');bg.resize((1024,1024),Image.Resampling.LANCZOS).save(atlas,quality=88,method=6);print(atlas)
