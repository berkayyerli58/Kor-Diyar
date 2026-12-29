from metal import *
K=112;B=28;KE=32  # köşe karesi, çerçeve çizgisi, kenar parçası (2x piksel)
def cizgiL(t,k=16):
 """üst-sol köşede dönen ince çift çerçeve"""
 def L(o,e):  # o: dış kenar, e: kalınlık
  a=[(K,o),(o+k,o),(o,o+k),(o,K),(o+e,K),(o+e,o+k+e*.42),(o+k+e*.42,o+e),(K,o+e)];return cokgen(K,K,[a])
 t.kat(L(B-2.6,9.4),2.0,.5,KOYU,golge=.5,tohum=5,ton=-.05)
 t.kat(L(B-.9,4.2),1.9,1.15,BRONZ,golge=.35,tohum=6,ton=.13)
def ust_sol():
 t=Tuval(K,K);cizgiL(t)
 # üst ve sol kenara yatan dövme kuşak
 t.kat([serit(egri((40,27),(66,20),(106,27.5)),9,(1.15,.12))],3.6,1.0,BRONZ,sirt=True,tohum=11,ton=0.06)
 t.kat([serit(egri((28,42),(22,62),(28.2,92)),8,(1.1,.12))],3.4,1.0,BRONZ,sirt=True,tohum=12,ton=0.03)
 # koyu alt diller
 t.kat([dil(38,32,-68,33,10,34)],4,1.0,CELIK,sirt=True,tohum=13,ton=-.10)
 t.kat([dil(31,40,158,33,10,-34)],4,1.0,CELIK,sirt=True,tohum=14,ton=-.12)
 # bronz alev dilleri
 t.kat([dil(40,34,-99,33,11.5,-26)],4.6,1.1,BRONZ,sirt=True,tohum=15,ton=0.11)
 t.kat([dil(33,41,189,31,11,26)],4.6,1.1,BRONZ,sirt=True,tohum=16,ton=0.05)
 t.kat([dil(39,39,-136,44,15,10)],5.6,1.15,BRONZ,sirt=True,tohum=17,ton=0.13)
 # bağlayan bilezik ve perçin
 t.kat([serit(egri((26,47),(38,38),(47,26)),8.5,(1,1))],2.4,1.1,BRONZ,tohum=18)
 t.kat([[(38,29.5),(46.5,38),(38,46.5),(29.5,38)]],2.6,1.2,KOYU,tohum=19)
 t.kat([[(38,33),(43,38),(38,43),(33,38)]],3.4,1.2,BORDO,sirt=True,tohum=20,ton=.05)
 return t.boya(.62,2.4)
def alt_sol():
 t=Tuval(K,K)
 def C():  # y ters: alt köşe
  return None
 # çizgi üst-sol için çizilir, sonra çevrilir; ışık doğru kalsın diye doğrudan alt köşe çizilir
 k=16
 def L(o,e):
  f=lambda x,y:(x,K-y);return cokgen(K,K,[[f(*q) for q in [(K,o),(o+k,o),(o,o+k),(o,K),(o+e,K),(o+e,o+k+e*.42),(o+k+e*.42,o+e),(K,o+e)]]])
 t.kat(L(B-2.6,9.4),2.0,.5,KOYU,golge=.5,tohum=5,ton=-.05);t.kat(L(B-.9,4.2),1.9,1.15,BRONZ,golge=.35,tohum=6,ton=.13)
 y=lambda v:K-v
 t.kat([serit(egri((28,y(44)),(23,y(62)),(28.2,y(84))),7,(1.1,.12))],3,1,BRONZ,sirt=True,tohum=31,ton=0.02)
 t.kat([serit(egri((42,y(27)),(62,y(22)),(88,y(27.6))),7,(1.1,.12))],3,1,BRONZ,sirt=True,tohum=32,ton=0.04)
 t.kat([dil(41,y(30),172,27,8,-30)],3.6,1,CELIK,sirt=True,tohum=33,ton=-.08)
 t.kat([dil(30,y(41),98,27,8,30)],3.6,1,CELIK,sirt=True,tohum=35,ton=-.08)
 t.kat([dil(39,y(39),135,34,12.5,0)],4.6,1.1,BRONZ,sirt=True,tohum=34,ton=0.10)
 t.kat([serit(egri((27,y(45)),(37,y(37)),(45,y(27))),7,(1,1))],2.2,1.1,BRONZ,tohum=36)
 t.kat([[(36,y(30)),(42,y(36)),(36,y(42)),(30,y(36))]],2.6,1.2,BRONZ,sirt=True,tohum=37,ton=0.03)
 return t.boya(.6,2.4)
def kenar(yon):
 t=Tuval(K,K)
 def L(o,e):
  P={'u':[(0,o),(K,o),(K,o+e),(0,o+e)],'a':[(0,K-o-e),(K,K-o-e),(K,K-o),(0,K-o)],'s':[(o,0),(o+e,0),(o+e,K),(o,K)]}[yon];return cokgen(K,K,[P])
 t.kat(L(B-2.6,9.4),2.0,.5,KOYU,golge=.5,tohum=5,ton=-.05,pas=.6);t.kat(L(B-.9,4.2),1.9,1.15,BRONZ,golge=.35,tohum=6,ton=.13,pas=.6);im=t.boya(.62,2.4)
 return im.crop((40,0,40+KE,K)) if yon!='s' else im.crop((0,40,K,40+KE))
def pencere():
 S=2*K+KE;s=Image.new('RGBA',(S,S));us,al,ku,ka,ks=ust_sol(),alt_sol(),kenar('u'),kenar('a'),kenar('s')
 # sağ taraf aynalanır; ışık farkı için sağ hafif koyulaşır
 koyu=lambda im,k:Image.merge('RGBA',[c.point(lambda v:int(v*k)) for c in im.split()[:3]]+[im.split()[3]])
 s.paste(us,(0,0));s.paste(koyu(ayna(us),.90),(K+KE,0));s.paste(al,(0,K+KE));s.paste(koyu(ayna(al),.90),(K+KE,K+KE))
 s.paste(ku,(K,0));s.paste(ka,(K,K+KE));s.paste(ks,(0,K));s.paste(koyu(ayna(ks),.9),(K+KE,K));return s
if __name__=='__main__':
 p=pencere();p.save('/tmp/ui/pencere.png')
 bg=Image.new('RGB',(700,560),(74,84,66));d=ImageDraw.Draw(bg);d.rectangle((60,60,480,420),fill=(17,14,12))
 # 9 dilim denemesi
 def nine(im,box,dst):
  x0,y0,x1,y1=box;W,H=x1-x0,y1-y0
  def c(a,b,w,h):q=p.crop(a).resize((w,h));dst.paste(q,b,q)
  c((0,0,K,K),(x0,y0),K,K);c((K+KE,0,2*K+KE,K),(x1-K,y0),K,K);c((0,K+KE,K,2*K+KE),(x0,y1-K),K,K);c((K+KE,K+KE,2*K+KE,2*K+KE),(x1-K,y1-K),K,K)
  c((K,0,K+KE,K),(x0+K,y0),W-2*K,K);c((K,K+KE,K+KE,2*K+KE),(x0+K,y1-K),W-2*K,K);c((0,K,K,K+KE),(x0,y0+K),K,H-2*K);c((K+KE,K,2*K+KE,K+KE),(x1-K,y0+K),K,H-2*K)
 nine(p,(32,32,508,448),bg);s=Image.new('RGB',(1400+350,1120));s.paste(bg.resize((1400,1120),Image.LANCZOS),(0,0));s.paste(bg.resize((350,280),Image.LANCZOS),(1400,0));s.save('/tmp/ui/c.jpg',quality=92)
