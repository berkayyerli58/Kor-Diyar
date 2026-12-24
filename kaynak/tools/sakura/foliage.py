"""Sakura bitki dokuları: gerçek yaprak/çiçek biçimlerinden katmanlı olarak çizilir (özgün, dış kaynak yok)."""
import cairocffi as C, numpy as np, math, random, cv2, os, sys
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../oyun/assets/sakura');os.makedirs(OUT,exist_ok=True)
R=random.Random(7)
def gbw(a,k,sg):
    p=8;return cv2.GaussianBlur(np.pad(a,p,mode='wrap'),k,sg)[p:-p,p:-p]
def surf(w,h):
    s=C.ImageSurface(C.FORMAT_ARGB32,w,h);return s,C.Context(s)
def arr(s):
    a=np.frombuffer(s.get_data(),np.uint8).reshape(s.get_height(),s.get_stride()//4,4).copy();return a
def dilate_rgb(a,it=24):
    """saydam pikselleri komşu renkle doldur: mip kenarlarında koyu hale oluşmasın"""
    al=a[...,3:4].astype(np.float32)/255;rgb=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0).clip(0,255)
    acc=rgb*al;w=al.copy();cur=acc;cw=w
    for k in range(6):
        s=2**(k+1)+1;b=cv2.blur(cur,(s,s));bw=cv2.blur(cw,(s,s))[...,None] if cw.ndim==3 else cv2.blur(cw,(s,s))
        if bw.ndim==2:bw=bw[...,None]
        m=(w<=.003);acc=np.where(m,b,acc);w=np.where(m,bw,w);cur,cw=acc,w
    out=(acc/np.maximum(w,1e-4)).clip(0,255);return np.dstack([out,a[...,3]]).astype(np.uint8)
def save(a,n,q=88):cv2.imwrite(f'{OUT}/{n}.webp',dilate_rgb(a),[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,os.path.getsize(f'{OUT}/{n}.webp')//1024,'KB')
def twig(c,x,y,a,L,w,depth,tips,col=(.23,.15,.12)):
    px,py=x,y;n=max(3,int(L/14))
    for i in range(n):
        a+=R.uniform(-.16,.16);nx,ny=px+math.cos(a)*L/n,py+math.sin(a)*L/n
        if not(26<nx<998 and 26<ny<1020):return
        c.set_source_rgba(*[v*R.uniform(.8,1.2) for v in col],1);c.set_line_width(max(1.4,w*(1-i/n*.55)));c.set_line_cap(1);c.move_to(px,py);c.line_to(nx,ny);c.stroke()
        px,py=nx,ny;tips.append((px,py,a))
        if depth and i and R.random()<(.34 if depth>1 else .2):twig(c,px,py,a+R.choice((-1,1))*R.uniform(.45,1.0),L*R.uniform(.36,.6),w*.55,depth-1,tips,col)
def flower(c,x,y,r,shade,tint):
    c.save();c.translate(x,y);c.rotate(R.uniform(0,6.28));c.scale(1,R.uniform(.52,1));rot=R.uniform(0,6.28)
    for k in range(5):
        c.save();c.rotate(rot+k*math.tau/5+R.uniform(-.07,.07));s=shade*R.uniform(.9,1.06)
        g=C.RadialGradient(0,0,r*.05,0,-r*.5,r*.95);b=[min(1,v*s) for v in tint]
        g.add_color_stop_rgba(0,b[0]*.86,b[1]*.52,b[2]*.62,1);g.add_color_stop_rgba(.4,b[0]*.98,b[1]*.88,b[2]*.92,1);g.add_color_stop_rgba(1,b[0],b[1],b[2],1)
        c.move_to(0,0);c.curve_to(-r*.62,-r*.28,-r*.56,-r*1.0,-r*.13,-r*1.02);c.line_to(0,-r*.86);c.line_to(r*.13,-r*1.02);c.curve_to(r*.56,-r*1.0,r*.62,-r*.28,0,0)
        c.set_source(g);c.fill_preserve();c.set_source_rgba(.62*s,.34*s,.42*s,.28);c.set_line_width(max(.6,r*.045));c.stroke();c.restore()
    for k in range(9):
        a=R.uniform(0,6.28);q=r*R.uniform(.2,.42);c.set_source_rgba(.78*shade,.42*shade,.5*shade,.8);c.set_line_width(max(.6,r*.04));c.move_to(0,0);c.line_to(math.cos(a)*q,math.sin(a)*q);c.stroke()
        c.set_source_rgba(.95*shade,.78*shade,.38*shade,1);c.arc(math.cos(a)*q,math.sin(a)*q,max(.8,r*.07),0,7);c.fill()
    c.restore()
def blossom():
    s,c=surf(1024,1024);tips=[]
    for a in (-.95,-1.57,-2.2):twig(c,512,1010,a+R.uniform(-.1,.1),R.uniform(720,860),11,2,tips)
    pts=[]
    for (x,y,a) in tips:
        if y>940:continue
        for _ in range(R.randint(2,4)):
            q=R.gauss(0,30);p=R.gauss(0,30);
            if 40<x+q<984 and 40<y+p<984:pts.append((x+q,y+p))
    R.shuffle(pts);pts=pts[:1150];n=len(pts)
    for i,(x,y) in enumerate(pts):
        z=i/n;sh=.60+.40*z;t=R.choice([(1,.86,.90),(1,.80,.86),(1,.91,.94),(.98,.74,.82)]);flower(c,x,y,R.uniform(19,29)*(.8+.25*z),sh,t)
    print('çiçek',n);save(arr(s),'blossom')
def mapleleaf(c,x,y,r,rot,col):
    c.save();c.translate(x,y);c.rotate(rot);c.scale(1,R.uniform(.6,1));A=[-2.25,-1.45,-.72,0,.72,1.45,2.25];Ls=[.42,.72,.93,1.06,.93,.72,.42];c.move_to(0,r*.12)
    for i,(a,l) in enumerate(zip(A,Ls)):
        tip=(math.sin(a)*r*l,-math.cos(a)*r*l)
        for sd in (-1,1):
            for f,wd in ((.45,.13),(.7,.085)) if sd<0 else ((.7,.085),(.45,.13)):
                bx,by=math.sin(a)*r*l*f,-math.cos(a)*r*l*f;px,py=math.cos(a)*r*wd*sd,math.sin(a)*r*wd*sd;c.line_to(bx+px,by+py)
            if sd<0:c.line_to(*tip)
        if i<6:m=(a+A[i+1])/2;c.line_to(math.sin(m)*r*.26,-math.cos(m)*r*.26)
    c.close_path();g=C.RadialGradient(0,0,r*.05,0,0,r);g.add_color_stop_rgba(0,*[v*1.12 for v in col],1);g.add_color_stop_rgba(1,*[v*.86 for v in col],1);c.set_source(g);c.fill()
    for a,l in zip(A,Ls):c.set_source_rgba(*[v*.55 for v in col],.55);c.set_line_width(max(.7,r*.028));c.move_to(0,0);c.line_to(math.sin(a)*r*l*.86,-math.cos(a)*r*l*.86);c.stroke()
    c.restore()
def maple():
    s,c=surf(1024,1024);tips=[]
    for a in (-1.0,-1.57,-2.15):twig(c,512,1010,a+R.uniform(-.1,.1),R.uniform(700,840),9,2,tips,(.2,.13,.1))
    pts=[(x+R.gauss(0,34),y+R.gauss(0,34)) for x,y,a in tips if y<950 for _ in range(R.randint(1,3))];R.shuffle(pts);pts=pts[:620];n=len(pts)
    for i,(x,y) in enumerate(pts):
        if not(48<x<976 and 48<y<976):continue
        v=(.56+.44*i/n)*R.uniform(.88,1.08);mapleleaf(c,x,y,R.uniform(30,46),R.uniform(-2.6,2.6)+math.pi,(min(1,v),min(1,v*R.uniform(.88,1)),min(1,v*R.uniform(.82,.98))))
    print('akçaağaç',n);save(arr(s),'maple')
def blade(c,x,y,a,L,w,bend,c0,c1):
    pts=[];px,py=x,y
    for i in range(13):
        t=i/12;pts.append((px,py,a,w*math.sin(math.pi*min(1,.12+t*.88))**.8*(1-t*.15)));a+=bend/12;px+=math.cos(a)*L/12;py+=math.sin(a)*L/12
    l=[(p[0]-math.sin(p[2])*p[3],p[1]+math.cos(p[2])*p[3]) for p in pts];r=[(p[0]+math.sin(p[2])*p[3],p[1]-math.cos(p[2])*p[3]) for p in pts][::-1]
    c.move_to(x,y);[c.line_to(*q) for q in l];[c.line_to(*q) for q in r];c.close_path();g=C.LinearGradient(x,y,px,py);g.add_color_stop_rgba(0,*c0,1);g.add_color_stop_rgba(1,*c1,1);c.set_source(g);c.fill()
    c.set_source_rgba(*[min(1,v*1.25) for v in c1],.45);c.set_line_width(max(.7,w*.16));c.move_to(x,y);[c.line_to(p[0],p[1]) for p in pts[:-1]];c.stroke()
def bamboo():
    s,c=surf(1024,1024);tips=[]
    for a in (-.7,-1.25,-1.9,-2.45):twig(c,512,1000,a,R.uniform(620,820),7,2,tips,(.42,.46,.24))
    T=[(x,y,a) for x,y,a in tips if y<930];R.shuffle(T);T=T[:150];n=len(T)
    for i,(x,y,a) in enumerate(T):
        for k in range(R.randint(2,4)):
            v=(.52+.48*i/n)*R.uniform(.85,1.1);g=(.46*v,.62*v,.24*v);h=(.62*v,.74*v,.33*v) if R.random()<.88 else (.78*v,.7*v,.36*v);blade(c,x,y,a+R.uniform(-1.1,1.1),R.uniform(88,150),R.uniform(7.5,11.5),R.uniform(.1,.9)*(1 if math.cos(a)>0 else -1),g,h)
    save(arr(s),'bamboo')
def meadow():
    """2x2 atlas: sazlık, susuki (gümüş ot), yaban çiçeği karışımı, süsen"""
    s,c=surf(1024,1024)
    def cell(ix,iy):c.save();c.rectangle(ix*512,iy*512,512,512);c.clip();c.translate(ix*512,iy*512)
    cell(0,0)
    for i in range(46):
        v=R.uniform(.62,1.02);x=256+R.gauss(0,52);blade(c,x,508,-1.57+(x-256)/420+R.uniform(-.14,.14),R.uniform(230,450),R.uniform(4,7),R.uniform(-.35,.35),(.26*v,.33*v,.13*v),(.55*v,.6*v,.27*v))
    for i in range(6):
        x=256+R.gauss(0,52);h=R.uniform(330,450);c.set_source_rgba(.42,.44,.22,1);c.set_line_width(4);c.move_to(x,508);c.line_to(x+R.uniform(-20,20),508-h);c.stroke();px,py=x,508-h
        c.set_source_rgba(.33,.2,.11,1);c.set_line_width(15);c.set_line_cap(1);c.move_to(px,py+10);c.line_to(px,py+66);c.stroke()
    c.restore();cell(1,0)
    for i in range(54):
        v=R.uniform(.66,1.06);x=256+R.gauss(0,40);blade(c,x,508,-1.57+(x-256)/260+R.uniform(-.2,.2),R.uniform(200,390),R.uniform(2.6,4.4),R.uniform(-.9,.9),(.42*v,.42*v,.2*v),(.76*v,.68*v,.42*v))
    for i in range(13):
        x=256+R.gauss(0,42);a=-1.57+(x-256)/330;h=R.uniform(330,440);px,py=x+math.cos(a)*h,508+math.sin(a)*h;c.set_source_rgba(.66,.56,.36,1);c.set_line_width(3);c.move_to(x,508);c.line_to(px,py);c.stroke()
        for k in range(34):
            t=R.random();q=R.uniform(.84,1);b=(a+R.uniform(-.55,.55));bx,by=px-math.cos(a)*t*82,py-math.sin(a)*t*82;c.set_source_rgba(.9*q,.84*q,.74*q,.92);c.set_line_width(2.6);c.move_to(bx,by);c.line_to(bx+math.cos(b)*30,by+math.sin(b)*30);c.stroke()
    c.restore();cell(0,1)
    for i in range(70):
        v=R.uniform(.6,1.05);x=256+R.gauss(0,78);blade(c,x,508,-1.57+R.uniform(-.4,.4),R.uniform(120,300),R.uniform(3,5.5),R.uniform(-.7,.7),(.22*v,.31*v,.11*v),(.45*v,.56*v,.22*v))
    for i in range(24):
        x=256+R.gauss(0,86);h=R.uniform(170,390);x2=x+R.uniform(-34,34);c.set_source_rgba(.3,.42,.17,1);c.set_line_width(3);c.move_to(x,508);c.curve_to(x,508-h*.5,x2,508-h*.6,x2,508-h);c.stroke()
        col=R.choice([(.98,.96,.9),(.96,.8,.3),(.72,.56,.86),(.95,.62,.7),(.98,.96,.9)]);r=R.uniform(12,19)
        for k in range(9):
            a=k*math.tau/9;c.save();c.translate(x2,508-h);c.scale(1,.72);c.rotate(a);q=R.uniform(.82,1.02);c.scale(r*.3,r*.62);c.arc(0,-1.15,1,0,7);c.restore();c.set_source_rgba(*[min(1,u*q) for u in col],1);c.fill()
        c.set_source_rgba(.85,.62,.16,1);c.arc(x2,508-h,r*.3,0,7);c.fill()
    c.restore();cell(1,1)
    for i in range(34):
        v=R.uniform(.62,1.05);x=256+R.gauss(0,42);blade(c,x,508,-1.57+(x-256)/330+R.uniform(-.1,.1),R.uniform(220,400),R.uniform(8,13),R.uniform(-.4,.4),(.18*v,.32*v,.16*v),(.38*v,.56*v,.3*v))
    for i in range(9):
        x=256+R.gauss(0,56);h=R.uniform(300,440);c.set_source_rgba(.28,.42,.2,1);c.set_line_width(6);c.move_to(x,508);c.line_to(x,508-h);c.stroke()
        for a,l in ((-.9,46),(.9,46),(0,40),(2.5,38),(-2.5,38)):
            v=R.uniform(.85,1.1);c.save();c.translate(x,508-h);c.rotate(a);g=C.LinearGradient(0,0,0,-l);g.add_color_stop_rgba(0,.86,.76,.35,1);g.add_color_stop_rgba(.25,.42*v,.28*v,.7*v,1);g.add_color_stop_rgba(1,.56*v,.42*v,.86*v,1);c.set_source(g);c.move_to(0,0);c.curve_to(-l*.45,-l*.4,-l*.3,-l,0,-l);c.curve_to(l*.3,-l,l*.45,-l*.4,0,0);c.fill();c.restore()
    c.restore();save(arr(s),'meadow')
def normal(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return ((n*.5+.5)*255).astype(np.uint8)
def thatch():
    N=1024;s,c=surf(N,N);c.set_source_rgb(.3,.25,.17);c.paint();hs,hc=surf(N,N);hc.set_source_rgb(.2,.2,.2);hc.paint()
    for row in range(9):
        y0=row*N/8
        for i in range(2600):
            x=R.uniform(0,N);y=y0-R.uniform(0,70);L=R.uniform(110,190);d=R.gauss(0,7);v=R.uniform(.55,1.08);t=R.choice([(.62,.53,.36),(.55,.48,.34),(.68,.6,.43),(.46,.42,.31),(.5,.5,.36)]);w=R.uniform(1.6,3.4)
            for ox in (-N,0,N):
                if -40<x+ox<N+40:
                    g=C.LinearGradient(0,y,0,y+L);g.add_color_stop_rgba(0,*[u*v*.62 for u in t],1);g.add_color_stop_rgba(1,*[u*v for u in t],1);c.set_source(g);c.set_line_width(w);c.move_to(x+ox,y);c.line_to(x+ox+d,y+L);c.stroke()
                    q=.35+.6*v*.6;hc.set_source_rgb(q,q,q);hc.set_line_width(w);hc.move_to(x+ox,y);hc.line_to(x+ox+d,y+L);hc.stroke()
    a=arr(s)[...,:3];h=arr(hs)[...,0].astype(np.float32)/255;moss=cv2.resize(gbw(np.random.default_rng(3).random((32,32)).astype(np.float32),(0,0),1.6),(N,N),interpolation=cv2.INTER_CUBIC);m=((moss-.53)/.05).clip(0,1)[...,None]*.42;a=(a*(1-m)+a*np.array([.62,1.02,.74])*m).clip(0,255).astype(np.uint8)
    cv2.imwrite(f'{OUT}/thatch_d.webp',a,[cv2.IMWRITE_WEBP_QUALITY,84]);n=normal(cv2.GaussianBlur(h,(0,0),.8),3.2);cv2.imwrite(f'{OUT}/thatch_n.webp',n[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,86])
def tiles():
    """kawara: geometriyle verilen oluklara ek olarak kiremit sıraları (diffuse+normal), 1 döşeme = 4x4 kiremit"""
    N=1024;rng=np.random.default_rng(5);q=N//4;yy,xx=np.mgrid[0:N,0:N].astype(np.float32);u=(xx%q)/q;v=(yy%q)/q;ix=(xx//q).astype(int);iy=(yy//q).astype(int)
    lap=np.clip((v-.0)/.07,0,1);H=.35+.42*v+.0*u;H=np.where(v<.05,H-.25*(1-v/.05),H);tone=rng.uniform(.8,1.12,(4,4))[iy,ix]
    n1=cv2.resize(gbw(rng.random((128,128)).astype(np.float32),(0,0),1.2),(N,N),interpolation=cv2.INTER_CUBIC);n2=gbw(rng.random((N,N)).astype(np.float32),(0,0),1.1);n1=(n1-n1.min())/(n1.max()-n1.min());n2=(n2-n2.min())/(n2.max()-n2.min())
    lich=((n1-.62)/.1).clip(0,1)*((n2-.45)/.1).clip(0,1)*.5
    b=(.20+.10*n1+.10*(n2-.5))*tone*(.62+.38*lap)*(1-.35*np.clip((v-.93)/.07,0,1));col=np.dstack([b*1.10,b*1.04,b*.98]);col=col*(1-lich[...,None])+np.array([.33,.40,.38])*lich[...,None]
    cv2.imwrite(f'{OUT}/kawara_d.webp',(col*255*1.35).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite(f'{OUT}/kawara_n.webp',normal(cv2.GaussianBlur(H+.05*n2+.03*n1,(0,0),1.3),11)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
def pine():
    """Tüy gibi açılan dallar: her ince dalın iki yanında kısa iğneler, dallar arasında gerçek boşluk."""
    s,c=surf(1024,1024);D=[]
    def dal(x,y,a,L,w,lv):
        n=max(4,int(L/16));P=[(x,y,a)]
        for i in range(n):
            a+=R.uniform(-.07,.07)+(.02 if math.cos(a)>0 else -.02)*(lv>0);x+=math.cos(a)*L/n;y+=math.sin(a)*L/n;P.append((x,y,a))
        D.append((P,w,lv))
        if lv<2:
            st=4 if lv==0 else 2
            for i in range(8 if lv==0 else 2,n,st):
                k=1-i/n*(.72 if lv==0 else .5);sd=1 if (i//st)%2 else -1
                if lv==0 or R.random()<.8:dal(P[i][0],P[i][1],P[i][2]+sd*R.uniform(.55,.85),(R.uniform(230,300) if lv==0 else R.uniform(62,92))*k,w*.5,lv+1)
    for a,L in ((-1.60,900),(-.92,760),(-2.24,760)):dal(512+R.uniform(-8,8),1000,a,L,10,0)
    D.sort(key=lambda d:R.random()+d[2]*.25);N=len(D)
    for q,(P,w,lv) in enumerate(D):
        v=(.62+.46*q/N)*R.uniform(.88,1.12)
        c.set_source_rgba(.33*v,.24*v,.16*v,1)
        for (x0,y0,_),(x1,y1,_) in zip(P,P[1:]):c.set_line_width(max(2,w));c.move_to(x0,y0);c.line_to(x1,y1);c.stroke()
        if lv==0:continue
        for (x0,y0,a),(x1,y1,_) in zip(P,P[1:]):
            for k in range(13):
                t=R.random();x,y=x0+(x1-x0)*t,y0+(y1-y0)*t;sd=R.choice((-1,1));b=a+sd*R.uniform(.35,.95);L=R.uniform(17,30)*(1.1 if lv==2 else .95);g=R.uniform(.80,1.22)*v
                if not(14<x+math.cos(b)*L<1010 and 14<y+math.sin(b)*L<1010):continue
                c.set_source_rgba(.33*g,.44*g,.24*g,1);c.set_line_width(R.uniform(2.4,3.8));c.set_line_cap(1);c.move_to(x,y);c.line_to(x+math.cos(b)*L,y+math.sin(b)*L);c.stroke()
        x,y,a=P[-1]
        for k in range(9):
            b=a+R.gauss(0,.4);L=R.uniform(22,38);g=R.uniform(.95,1.3)*v
            if 14<x+math.cos(b)*L<1010 and 14<y+math.sin(b)*L<1010:c.set_source_rgba(.38*g,.51*g,.27*g,1);c.set_line_width(3);c.move_to(x,y);c.line_to(x+math.cos(b)*L,y+math.sin(b)*L);c.stroke()
    save(arr(s),'pine')
if len(sys.argv)>1:
    for n in sys.argv[1:]:globals()[n]()
    sys.exit()
blossom();pine();maple();bamboo();meadow();thatch();tiles()
