import sys,numpy as np;from PIL import Image;import izgara,norm,iskelet
RK={'b1':(255,60,60),'b2':(255,160,0),'b3':(255,255,0),'b4':(255,255,255)}
def yap(t):
    d=norm.al(t);K,v=iskelet.kur(d,t);print(t,len(K),v.m,flush=True)
    def ciz(t,q,f):
        for a,u,h,e in K:
            c=RK.get(a[:2],(0,255,120) if a[:2] not in('w1','w2','v1','v2') else (255,0,255));q.line([tuple(f(h)),tuple(f(e))],fill=c+(255,),width=3);p=f(h);q.ellipse([p[0]-3,p[1]-3,p[0]+3,p[1]+3],fill=(0,0,0,255))
    return izgara.sayfa(t,ciz,440)
if __name__=='__main__':
    im=[yap(t) for t in sys.argv[2:]];o=Image.new('RGB',(im[0].width,im[0].height*len(im)));[o.paste(x,(0,x.height*i)) for i,x in enumerate(im)];o.save(sys.argv[1],quality=86)
