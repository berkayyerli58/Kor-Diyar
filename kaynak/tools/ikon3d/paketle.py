# python3 paketle.py <render klasörü> : kırpar, 192 px webp yapar, oyun/assets altına koyar
import sys,os,glob,json
from PIL import Image,ImageFilter
K=os.path.dirname(os.path.abspath(__file__));A=os.path.join(K,'../../../oyun/assets/');R=sys.argv[1];T=0
def yaz(f,ad,px=192,q=88):
    global T
    i=Image.open(f).convert('RGBA');b=i.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox();i=i.crop(b);s=int(max(i.size)*1.05);z=Image.new('RGBA',(s,s));z.paste(i,((s-i.width)//2,(s-i.height)//2));z=z.resize((px,px),Image.LANCZOS);al=z.getchannel('A');z=z.convert('RGB').filter(ImageFilter.UnsharpMask(1.1,55,2)).convert('RGBA');z.putalpha(al);z.save(A+ad+'.webp',quality=q,method=6);T+=os.path.getsize(A+ad+'.webp')
for f in glob.glob(R+'/m/*.png'):n=os.path.basename(f)[:-4];yaz(f,'ui/'+(n if n.startswith('mz_') else 'mz_'+n))
for f in glob.glob(R+'/s/*.png'):yaz(f,'ui/sn_'+os.path.basename(f)[2:-4])
for f in glob.glob(R+'/g/*.png')+glob.glob(R+'/e/*.png'):yaz(f,'ui/'+os.path.basename(f)[:-4])
for f in glob.glob(R+'/o/*.png'):n=os.path.basename(f)[:-4];yaz(f,('balik/' if n.startswith('i_') else 'ui/')+n)
J=json.load(open(K+'/pasif_kaynak.json'));S=128;E=Image.open(K+'/pasif_kaynak.png').convert('RGBA');W=E.resize((E.width*2,E.height*2),Image.LANCZOS)
for n,i in J.items():
    f=f'{R}/p/{n}.png'
    if os.path.exists(f):q=Image.open(f).convert('RGBA').resize((S,S),Image.LANCZOS);W.paste(q,(i%8*S,i//8*S))
W.save(A+'ui/skills.webp',quality=88,method=6);print(T//1024,'KB',os.path.getsize(A+'ui/skills.webp')//1024)
