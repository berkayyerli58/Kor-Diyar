# İşleme ve oyma desenleri (özgün, kodla çizilir). Beyaz: altın iplik / kabartma.
from PIL import Image,ImageDraw,ImageFilter
import math
def spiral(c,r,tur,yon=1,bas=0,n=60):return [(c[0]+math.cos(bas+yon*t/n*tur*2*math.pi)*r*(1-t/n*.86),c[1]+math.sin(bas+yon*t/n*tur*2*math.pi)*r*(1-t/n*.86)) for t in range(n+1)]
def ciz(d,P,w):
    for i,(a,b) in enumerate(zip(P,P[1:])):d.line([a,b],fill=255,width=max(1,int(w*(1-.45*i/len(P)))),joint='curve')
def yaprak(d,x,y,a,L,w):
    P=[];n=14
    for s in(1,-1):
        for i in range(n+1):
            t=i/n if s>0 else 1-i/n;q=math.sin(math.pi*t**.8)*w*s;P.append((x+math.cos(a)*L*t-math.sin(a)*q,y+math.sin(a)*L*t+math.cos(a)*q))
    d.polygon(P,fill=255)
def palmet(d,x,y,r,a0=-math.pi/2):
    for k in range(-3,4):yaprak(d,x,y,a0+k*.42,r*(1-.09*abs(k)),r*.13)
    d.ellipse([x-r*.13,y-r*.13,x+r*.13,y+r*.13],fill=255)
    for s in(-1,1):ciz(d,spiral((x+s*r*.62*abs(math.sin(a0)),y+r*.34),r*.30,1.3,s,-math.pi/2),r*.09)
def bordur(d,W,H,y0,h,adim):
    k=h*.10;d.rectangle([0,y0,W,y0+k],fill=255);d.rectangle([0,y0+h-k,W,y0+h],fill=255);d.rectangle([0,y0+k*1.9,W,y0+k*2.3],fill=255);d.rectangle([0,y0+h-k*2.3,W,y0+h-k*1.9],fill=255);n=max(1,round(W/adim));A=W/n;m=y0+h/2
    for i in range(n):
        x=A*(i+.5);s=1 if i%2 else -1;ciz(d,spiral((x,m+s*h*.05),h*.22,1.5,s,0 if s>0 else math.pi),h*.065);yaprak(d,x-A*.5,m,s*.5,A*.34,h*.055);yaprak(d,x-A*.42,m-s*h*.10,-s*1.1,h*.22,h*.05);d.ellipse([x-A*.5-h*.05,m-h*.05,x-A*.5+h*.05,m+h*.05],fill=255)
def ortu(ad,W=2048,H=1024,tur='kadim'):
    """u: önden arkaya, v: sırttan (0) eteğe (1)"""
    i=Image.new('L',(W,H),0);d=ImageDraw.Draw(i);bordur(d,W,H,int(H*.83),int(H*.13),H*.17)
    j=Image.new('L',(H,W),0);e=ImageDraw.Draw(j);bordur(e,H,W,int(W*.012),int(H*.12),H*.17);bordur(e,H,W,W-int(W*.012)-int(H*.12),int(H*.12),H*.17);j=j.rotate(90,expand=True);t=Image.new('L',(W,H),0);t.paste(j.crop((0,0,W,int(H*.83))),(0,0));i=Image.composite(Image.new('L',(W,H),255),i,t);d=ImageDraw.Draw(i)
    s=H*.155
    for r in range(5):
        for c in range(int(W/s)+1):
            x=(c+.5*(r%2))*s+s*.4;y=s*.55+r*s*.98
            if x<W*.10 or x>W*.90 or y>H*.76:continue
            if tur=='lider':
                for a in range(4):yaprak(d,x,y,a*math.pi/2,s*.24,s*.045);yaprak(d,x,y,a*math.pi/2+math.pi/4,s*.16,s*.03)
                d.ellipse([x-s*.05,y-s*.05,x+s*.05,y+s*.05],fill=255)
            else:
                d.line([(x,y-s*.30),(x+s*.30,y),(x,y+s*.30),(x-s*.30,y),(x,y-s*.30)],fill=255,width=int(s*.030));palmet(d,x,y+s*.08,s*.17)
    i.save(ad)
def metal(ad,W=1024,H=1024):
    """zırh plakası oyması: kenar bordürü ve ortada akan kıvrım"""
    i=Image.new('L',(W,H),0);d=ImageDraw.Draw(i);k=int(W*.018)
    for q in(.02,.095):d.rectangle([W*q,H*q,W*(1-q),H*(1-q)],outline=255,width=k)
    n=9
    for a in range(n):
        for (x,y,b) in((W*(.13+.74*(a+.5)/n),H*.057,0),(W*(.13+.74*(a+.5)/n),H*.943,math.pi),(W*.057,H*(.13+.74*(a+.5)/n),math.pi/2),(W*.943,H*(.13+.74*(a+.5)/n),-math.pi/2)):ciz(d,spiral((x,y),W*.024,1.2,1 if a%2 else -1,b),W*.008)
    for s in(-1,1):
        for y,r in((.27,.12),(.47,.145),(.70,.12)):
            c=(W*(.5+s*.17),H*y);ciz(d,spiral(c,W*r,1.6,s,-math.pi/2),W*.018)
            for q in range(5):b=q*1.25;yaprak(d,c[0]+math.cos(b)*W*r,c[1]+math.sin(b)*W*r,b+s*.9,W*.075,W*.016)
    palmet(d,W*.5,H*.24,W*.12);palmet(d,W*.5,H*.80,W*.11,math.pi/2);d.line([(W*.5,H*.26),(W*.5,H*.78)],fill=255,width=k)
    i.filter(ImageFilter.GaussianBlur(1.2)).save(ad)
if __name__=='__main__':
    import sys;o=sys.argv[1];ortu(o+'/d_kadim.png');ortu(o+'/d_lider.png',tur='lider');metal(o+'/d_metal.png');b=Image.new('L',(2048,512),0);bordur(ImageDraw.Draw(b),2048,512,60,392,410);b.save(o+'/d_serit.png')
