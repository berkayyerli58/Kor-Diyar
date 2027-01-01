"""Pet simgeleri: binek simgesinden, takım renginde yuva zemini ve sol altta pati mührü. oyun/assets/ui/ic_pet_<kimlik>.webp"""
import re,os;from PIL import Image,ImageDraw,ImageFilter
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..');U=K+'/oyun/assets/ui/'
T=re.findall(r"^ (\w+):\{n:'.*?col:0x(\w{6})",open(K+'/kaynak/src/game_pet.js').read(),re.M)
assert len(T)==26
for t,c in T:
    N=256;r=tuple(int(c[i:i+2],16) for i in(0,2,4));im=Image.open(U+f'kos_{t}_binek.webp').convert('RGBA');b=im.getbbox();im=im.crop(b);s=min(206/im.width,206/im.height);im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    z=Image.new('RGBA',(N,N));g=Image.new('L',(N,N));ImageDraw.Draw(g).ellipse((34,48,222,236),fill=150);g=g.filter(ImageFilter.GaussianBlur(26));z.paste(Image.new('RGBA',(N,N),r+(255,)),(0,0),g)
    p=Image.new('RGBA',(N,N));x,y=(N-im.width)//2,(N-im.height)//2;p.paste(im,(x,y),im);go=Image.new('RGBA',(N,N),(0,0,0,0));go.paste((0,0,0,200),(0,0),p.split()[3]);z.alpha_composite(go.filter(ImageFilter.GaussianBlur(5)),(0,3));z.alpha_composite(p)
    q=Image.new('RGBA',(288,288));D=ImageDraw.Draw(q);D.ellipse((12,12,276,276),fill=(20,14,9,238),outline=(206,164,96,255),width=14);a=tuple(int(v*.55+255*.45) for v in r)+(255,)
    D.ellipse((92,138,196,226),fill=a)
    for e in((52,104,100,164),(94,62,140,130),(148,62,194,130),(188,104,236,164)):D.ellipse(e,fill=a)
    z.alpha_composite(q.resize((78,78),Image.LANCZOS),(6,172));z.save(U+f'ic_pet_{t}.webp',quality=88,method=6)
