import sys,numpy as np;from PIL import Image,ImageDraw;import glb,norm
def sayfa(t,isaret=None,px=620):
    d=norm.al(t);S,N,U,_=glb.ornek(d['P'],d['I'],d['N'],d['U'],420000);C=glb.renkler(d['renk'],U);lo,hi=S.min(0),S.max(0);im=Image.new('RGB',(px*3,px+16),(20,20,24))
    for i,y in enumerate(('yan','ust','on')):
        g,f=glb.bak(S,N,C,y,px,(lo,hi));q=ImageDraw.Draw(g,'RGBA')
        L=(hi-lo).max()
        for v in np.arange(-1.2,2.2,.1):
            k=(0,0,0,110) if abs(v*5-round(v*5))<1e-6 else (0,0,0,38);yz=round(v,1)
            if y=='yan':h=[((0,v,-9),(0,v,9)),((0,-9,v),(0,9,v))]
            elif y=='ust':h=[((v,0,-9),(v,0,9)),((-9,0,v),(9,0,v))]
            else:h=[((-9,v,0),(9,v,0)),((v,-9,0),(v,9,0))]
            for j,(a,b) in enumerate(h):
                a,b=f(a),f(b);q.line([tuple(a),tuple(b)],fill=k)
                if k[3]>50:
                    p=f(h[j][0]);p=(2,p[1]-11) if abs(a[1]-b[1])<1 else (p[0]+2,px-12)
                    q.text(p,str(yz),fill=(120,0,0,255))
        if isaret:isaret(t,q,f)
        im.paste(g,(px*i,16))
    ImageDraw.Draw(im).text((4,2),t+'  YAN(burun solda, y yukari, z yatay) | UST | ON',fill=(255,255,90));return im
if __name__=='__main__':
    L=sys.argv[2:];im=[sayfa(t) for t in L];o=Image.new('RGB',(im[0].width,im[0].height*len(im)));[o.paste(x,(0,x.height*i)) for i,x in enumerate(im)];o.save(sys.argv[1],quality=88)
