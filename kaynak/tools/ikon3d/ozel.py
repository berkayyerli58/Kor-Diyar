# Balıkçılık eşyaları, özel malzemeler ve pazar paketi
from lib import *
import malzeme as Z,sandik as SN,esya as ES
O=lambda:list(bpy.context.scene.objects)
def cevher(met,mr,taskoyu='#39373a',koz=False):
    m=TAS(taskoyu,bump=.9,bolcek=8);kaya(.86,m,17,14,6,.18,(1.08,.92,.84));t=O()[-1];random.seed(4);bpy.context.view_layer.update()
    x=KOR(met,1.0) if koz else mat('mt',met,1,**dict(pur=mr,purn=.1,bump=.3,bolcek=11,kir=.6,asin=.7,asinc='#ffffff'))
    for i in range(26):
        a=random.uniform(-pi,.15)-.08;h=random.uniform(-.75,.85);d=V((cos(a)*math.sqrt(1-h*h),sin(a)*math.sqrt(1-h*h),h));r=t.ray_cast(d*3,-d)
        if not r[0]:continue
        b=random.uniform(.06,.19)
        if koz:q=kaya(b*.9,x,i+3,7,3,.1,(1.2,1.2,.7))
        else:q=kaya(b,x,i+3,9,2,.05);q.data.shade_flat();pah(q,.007,1,12)
        q.location=r[1]*.965
    if koz:
        for i in range(9):
            a=random.uniform(-2.7,-.4);h=random.uniform(-.5,.6);P=[]
            for k in range(9):
                a+=random.uniform(.02,.13);h+=random.uniform(-.09,.09);d=V((cos(a)*math.sqrt(max(0,1-h*h)),sin(a)*math.sqrt(max(0,1-h*h)),h));r=t.ray_cast(d*3,-d)
                if r[0]:P.append(r[1]*1.004)
            if len(P)>4:tup(bez(P,18),lambda t:.022*sin(pi*t)+.003,x,6)
def kristal_kume(c,tohum):
    b=MUCEVHER(c,ior=1.45,fres=(kar(c,'#000000',.62),kar(c,'#ffffff',.40),.35));random.seed(tohum);kristal(1.7,.30,b,(0,0,-.9),(.18,-.05,1),tohum)
    for i in range(7):a=i/7*2*pi+.3;kristal(random.uniform(.6,1.1),random.uniform(.13,.21),b,(cos(a)*.20,sin(a)*.20,-.9),(cos(a)*.85,sin(a)*.6,1),tohum*7+i)
def olta_tas():
    tasla('#0f8a86',.92,.62,8,p=(0,0,0),rot=(pi/2,0,0),m=.16);a=ALTIN();tup([(x,-.02,z) for x,z in [(cos(t)*.93,sin(t)*.93) for t in [(j+.5)/8*2*pi for j in range(8)]]],.055,a,12,kapali=True)
    P=bez([(.10,-.33,.42),(.10,-.36,.05),(.09,-.36,-.22),(-.06,-.36,-.38),(-.22,-.36,-.26),(-.24,-.36,-.10)],40);tup(P,.034,a,12);tup([P[-1],P[-1]+V((.0,0,.03)),P[-1]+V((.09,0,-.05))],[.034,.045,.004],a,10);tup([(.10+cos(t)*.055,-.33,.47+sin(t)*.055) for t in [k/20*2*pi for k in range(20)]],.018,a,8,kapali=True)
def kese(c,dolu=None):
    m=mat('ks',c,0,**dict(pur=.75,sheen=.25,kir=.7,kirr=kar(c,'#000000',.88),desen=orgu(100,.6),leke=(kar(c,'#ffffff',.08),kar(c,'#000000',.45),3)));n=120;vs=[];fs=[];PR=[(0,-.86),(.42,-.84),(.66,-.66),(.76,-.34),(.70,.02),(.48,.32),(.24,.50),(.20,.56),(.26,.62),(.42,.80),(.50,.92)]
    P=bez([(r,0,z) for r,z in PR],60)
    for p in P:
        k=.02+.10*max(0,1-abs(p.z-.58)*2.4);
        for j in range(n):a=j/n*2*pi;r=max(0,p.x)*(1+k*cos(a*11+p.z*1.5)*(.4+p.x)+.05*noise.noise(V((cos(a)*1.5,sin(a)*1.5,p.z*2))));vs.append((cos(a)*r,sin(a)*r,p.z+.03*sin(a*3)*(p.z>.7)))
    for i in range(len(P)-1):
        for j in range(n):fs.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    degis(ag(vs,fs,m),'SOLIDIFY',thickness=.025);ip=mat('ip','#c89a4a',0,**dict(pur=.6,bump=.5,bolcek=60,kir=.6))
    for z in(.53,.575):tup([(cos(a)*.245,sin(a)*.245,z+.012*sin(a*2)) for a in [k/40*2*pi for k in range(40)]],.028,ip,8,kapali=True)
    for s in(-1,1):P=bez([(s*.03,-.25,.55),(s*.16,-.36,.50),(s*.22,-.46,.26),(s*.17,-.60,.06)],20);tup(P,.022,ip,8);kure(tuple(P[-1]),.045,ip,alt=3)
    a=dolu or ALTIN();b=levha([(p.x,p.y) for p in bez([(x,z,0) for x,z in [(-.26,0),(-.10,.11),(.10,.09),(.20,.02),(.32,.13),(.30,0),(.32,-.13),(.20,-.02),(.10,-.09),(-.10,-.11),(-.26,0)]],40)][:-1],.05,a,.018);yer(b,(0,-.80,-.32),(-.10,0,0));tup([(x,-.79,z-.32) for x,z in daire(.38,50)],.016,a,8,kapali=True)
def tilsim():
    a=ALTIN();levha(daire(.62),.14,a,.05);o=levha(daire(.50),.06,mat('mn','#05504e',.3,**dict(pur=.16,coat=1,coatr=.04,leke=('#0a7470','#022a2a',4))),.02);o.location.y=-.05
    tup([(x,-.075,z) for x,z in daire(.55)],.035,a,10,kapali=True);b=levha([(p.x,p.y) for p in bez([(x,z,0) for x,z in [(-.36,0),(-.12,.17),(.14,.13),(.24,.03),(.40,.18),(.36,0),(.40,-.18),(.24,-.03),(.14,-.13),(-.12,-.17),(-.36,0)]],50)][:-1],.09,a,.035);b.location.y=-.10
    for i in range(4):tup([(-.05+.075*i,-.155,z) for z in(-.07,0,.07)],.010,a,6)
    tasla('#ff5a2a',.035,.04,8,p=(-.23,-.15,.03),rot=(pi/2,0,0),m=.4)
    for i in range(20):t=i/20*2*pi;kure((cos(t)*.62,0,sin(t)*.62),.040,a,alt=2)
    tup([(cos(t)*.09,0,.73+sin(t)*.09) for t in [k/20*2*pi for k in range(20)]],.030,a,10,kapali=True);ip=mat('ip','#8e1a14',0,**dict(pur=.6,bump=.6,bolcek=50,kir=.6))
    for s in(-1,1):tup(bez([(0,0,.80),(s*.16,.02,1.04),(s*.42,.05,1.34)],16),.034,ip,10)
def yuzuk():
    g=GUMUS(aod=.08);torna([(.60,-.17),(.67,-.19),(.72,-.10),(.73,0),(.72,.10),(.67,.19),(.60,.17),(.585,0),(.60,-.17)],g,110).rotation_euler=(pi/2,0,0)
    for z in(-.13,.13):tup([(cos(a)*.725,z,sin(a)*.725) for a in [k/60*2*pi for k in range(60)]],.022,g,8,kapali=True)
    for i in range(18):# dalga işlemesi
        a=pi/2+.55+i*.28;tup([(cos(a+x*1.3)*.735,z,sin(a+x*1.3)*.735) for x,z in spiral((0,0),.095,1.3,1,0)],.013,g,6)
    tasla('#1450e0',.34,.36,12,p=(0,0,.90),m=.16);tup([(cos(a)*.35,sin(a)*.35,.90) for a in [k/40*2*pi for k in range(40)]],.045,g,10,kapali=True);torna([(.18,.64),(.30,.76),(.36,.88)],g,40)
    for i in range(6):a=i/6*2*pi;tup([(cos(a)*.36,sin(a)*.36,.80),(cos(a)*.36,sin(a)*.36,.98),(cos(a)*.27,sin(a)*.27,1.03)],[.045,.04,.03],g,8)
def anahtar(altin):
    m=ALTIN() if altin else mat('pas','#7a4a30',1,**dict(pur=.6,purn=.15,leke=('#8a5a3c','#4a200e',5),bump=.7,bolcek=16,kir=.9,asin=.6,asinc='#c8a890'))
    tup([(0,0,-.95),(0,0,.42)],.075,m,20)
    for z in(.38,.28,-.62):tup([(cos(a)*.085,sin(a)*.085,z) for a in [k/24*2*pi for k in range(24)]],.035,m,10,kapali=True)
    d=levha([(.02,-.92),(.40,-.92),(.40,-.80),(.28,-.80),(.28,-.74),(.42,-.74),(.42,-.62),(.24,-.62),(.24,-.54),(.02,-.54)],.10,m,.025)
    if altin:
        for a in range(4):t=a/4*2*pi+pi/4;tup([(cos(t)*.27+cos(q)*.17,0,.74+sin(t)*.27+sin(q)*.17) for q in [k/30*2*pi for k in range(30)]],.045,m,10,kapali=True)
        tasla('#18c8b0',.17,.20,8,p=(0,-.06,.74),rot=(pi/2,0,0),m=.45);tup([(x,-.05,.74+z) for x,z in daire(.18,30)],.035,m,10,kapali=True)
    else:tup([(cos(q)*.27,0,.68+sin(q)*.27) for q in [k/40*2*pi for k in range(40)]],.066,m,14,kapali=True)
    for o in O():
        if o.type=='MESH':o.matrix_world=Matrix.Rotation(.75,4,'Y')@o.matrix_basis
def inci(c,tuz=False):
    k=mat('kb','#6a6258',0,**dict(pur=.7,bump=.9,bolcek=9,kir=.8,leke=('#8a8072','#3a332c',5)));s=mat('sd','#d8ccd0',.15,**dict(pur=.22,coat=1,coatr=.05,sss=.15,leke=('#f0e4e8','#a8b8c8',3),bump=.08,bolcek=6,kir=.5,kirr='#5a4048'))
    for ust in(0,1):
        N=96;H=22;v=[]
        for i in range(H+1):
            q=i/H
            for j in range(N+1):
                a=pi*(j/N)*1.06-.09;rb=1+.035*cos(j/N*pi*26)*q;x=cos(a)*q*1.02*rb;y=-(sin(a)*q*1.0*rb)+.45;v.append((x,y,-.30*(1-q*q)**.8+.020*cos(j/N*pi*26)*q))
        F=[(i*(N+1)+j,i*(N+1)+j+1,(i+1)*(N+1)+j+1,(i+1)*(N+1)+j) for i in range(H) for j in range(N)]
        for m,e in((s,0),(k,-.035)):
            o=ag([(x,y,z+e) for x,y,z in v],F,m);o.location=(0,0,-.22)
            if ust:o.matrix_world=Matrix.Translation((0,.45,-.18))@Matrix.Rotation(-1.12,4,'X')@Matrix.Translation((0,-.45,0))@Matrix.Scale(-1,4,(0,0,1))
    if tuz:
        t=mat('tz','#e8dce8',.1,**dict(pur=.4,sss=.3,bump=.8,bolcek=40,coat=.5));kaya(.42,t,3,3,5,.10,(1.15,1,.62)).location=(0,-.12,-.18);random.seed(1)
        for i in range(60):kure((random.gauss(0,.34),-.12+random.gauss(0,.28),-.32+random.uniform(0,.10)),random.uniform(.012,.03),t,alt=1)
    elif c:kure((0,-.14,-.10),.32,mat('inci',c,.10 if c!='#1a1820' else .55,**dict(pur=.13,coat=1,coatr=.03,sss=.25,sssr=(.5,.4,.4),sheen=.3)),alt=5)
def cizme():
    A,B,K,c=ES.tema(4);d=DERI('#4a3524',pur=.75,bump=.9,leke=('#5e4632','#1e140c',3));n=len(O());ES.bot(0,d,B,K,c);
    for u in(0,1,2,3):pass
    ip=mat('ip','#a08a68',0,**dict(pur=.8));y=mat('ys','#4a6a26',0,**dict(pur=.6,sss=.2,sheen=.4))
    for i in range(5):
        z=.62-.20*i
        for s in(-1,1):tup([(s*.13,-.20-.012*i,z),(-s*.10,-.245-.012*i,z-.16)],.014,ip,6)
    random.seed(2)
    for i in range(6):x=random.uniform(-.2,.2);P=bez([(x,-.22,1.0),(x+.03,-.30,.72),(x-.05,-.31,.4-.1*(i%3)),(x+.05,-.34,.05)],14);tup(P,lambda t:.030*(1-t)+.004,y,8,duz=(1.8,.4))
def konserve():
    m=mat('kn','#7a5a48',1,**dict(pur=.5,purn=.15,leke=('#9a948c','#6e2e12',3),bump=.45,bolcek=13,kir=.9,asin=.7,asinc='#d8d0c4'));P=[(0,-.72),(.52,-.72),(.55,-.68)]
    for i in range(24):P.append((.52+.018*cos(i*pi/2),-.62+i*.050))
    P+=[(.55,.62),(.56,.66),(.52,.68),(.49,.64),(.49,-.60),(0,-.60)];torna(P,m,80);k=torna([(0,0),(.40,.0),(.44,.03),(.50,.0),(.52,.03),(.50,.06),(.44,.05),(0,.03)],m,70);k.location=(.22,.34,1.02);k.rotation_euler=(1.0,.35,0);torna([(0,.30),(.485,.30)],mat('sv','#120a06',0,**dict(pur=.1,coat=1)),50)
def odun():
    m=AHSAP('#4a3322',(.8,8,8),bump=.8,bolcek=9,pur=.7);y=mat('ys','#3e6420',0,**dict(pur=.8,sheen=.5,sss=.1,bump=.9,bolcek=26));P=bez([(-1.0,0,-.22),(-.4,.02,-.04),(.2,-.02,.06),(1.0,.0,.34)],50);tup(P,lambda t:.215+.03*sin(t*17)+.02*sin(t*31),m,40);ic=mat('ic','#a07a4e',0,**dict(pur=.7,damar=('#5a3a1e',7,(1,1,1)),damarb=.3));
    for p,d in((P[0],-1),(P[-1],1)):tup([p+(P[1]-P[0]).normalized()*d*.004,p+(P[1]-P[0]).normalized()*d*.012],.19,ic,40)
    tup(bez([P[32],P[32]+V((.10,-.10,.30)),P[32]+V((.05,-.14,.56))],16),lambda t:.085*(1-.5*t),m,18);random.seed(5)
    for i in range(26):p=P[random.randint(4,40)];a=random.uniform(.5,2.3);o=kaya(random.uniform(.05,.14),y,i,2,3,.35,(1.4,1,.6));o.location=p+V((random.uniform(-.05,.05),-cos(a)*.18,sin(a)*.20))
def sise():
    c=mat('cm','#2e8a58',0,**dict(pur=.02,trans=.55,ior=1.45,coat=1,fres=('#083a20','#9ae8b8',.06)));PR=[(.02,-.92),(.36,-.94),(.40,-.88),(.40,-.10),(.36,.12),(.18,.36),(.13,.50),(.13,.66)];o=torna([(p.x,p.z) for p in bez([(r,0,z) for r,z in PR],50)],c,72);bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>.50+.13*sin(math.atan2(v.co.y,v.co.x)*3)],context='VERTS');bm.to_mesh(o.data);bm.free();degis(o,'SOLIDIFY',thickness=.04);random.seed(3)
    for i,(x,y,z) in enumerate(((.62,-.2,-.88),(-.58,-.3,-.90),(.44,-.55,-.92),(-.36,-.6,-.92))):L=[(cos(a)*random.uniform(.10,.20),sin(a)*random.uniform(.10,.20)) for a in [k/5*2*pi for k in range(5)]];q=levha(L,.04,c,.006,1);yer(q,(x,y,z),(1.2,random.uniform(-.5,.5),random.uniform(0,3)))
    e=mat('et','#b8a078',0,**dict(pur=.9,bump=.6,leke=('#c8b088','#6a4a28',4)));N=30;v=[(cos(-pi/2+(j/N-.5)*2.3)*.445,sin(-pi/2+(j/N-.5)*2.3)*.445,z+.02*sin(j*1.7)) for z in(-.62,-.22) for j in range(N+1)];ag(v,[(j,j+1,N+2+j,N+1+j) for j in range(N)],e)
def yosun():
    random.seed(7)
    for i in range(17):
        a=i/17*2*pi;x=cos(a)*random.uniform(.02,.30);y=sin(a)*random.uniform(.02,.25);h=random.uniform(.9,1.7);b=random.uniform(.25,.75);m=mat('y',kar('#2e5a1e','#6a8a2a',random.random()),0,**dict(pur=.28,sss=.25,sssr=(.2,.5,.1),coat=.7,bump=.3,bolcek=10));P=[V((x+cos(a)*b*t*t+.09*sin(t*9+i),y+sin(a)*b*t*t,-.9+h*t)) for t in [k/26 for k in range(27)]];tup(P,lambda t:(.075*sin(pi*min(1,t*.85+.12)))*(1+.25*sin(t*40))+.004,m,10,duz=(1.9,.35))
    kaya(.36,TAS('#4a4840'),3,8,4,.2,(1.3,1,.45)).location=(0,0,-.92)
def harita():
    m=mat('ph','#c8a468',0,**dict(pur=.85,bump=.4,bolcek=20,leke=('#dcbc84','#8a6030',3),kir=.5,kirr='#4a2a10'));n=70;v=[];F=[];yz=lambda u,w:V((u*1.0,.07*sin(u*4+w*2)+.10*(u*u)+.05*sin(w*5),w*.78))
    for i in range(n+1):
        for j in range(n+1):v.append(yz(-1+2*j/n,-1+2*i/n))
    for i in range(n):
        for j in range(n):
            u=-1+2*(j+.5)/n;w=-1+2*(i+.5)/n;k=.10*noise.noise(V((u*4,w*4,1)))+.05*noise.noise(V((u*11,w*11,4)))
            if max(abs(u),abs(w))>.92+k or (u-.95)**2+(w-.9)**2<.16+k:continue
            a=i*(n+1)+j;F.append((a,a+1,a+n+2,a+n+1))
    o=ag(v,F,m);degis(o,'SOLIDIFY',thickness=.03);mu=mat('mu','#3a1e0e',0,**dict(pur=.8));kr=mat('kr','#a01810',0,**dict(pur=.7));q=lambda u,w:yz(u,w)+V((0,-.025,0));T=bez([(-.72,-.45,0),(-.45,.05,0),(-.1,-.1,0),(.15,.35,0),(.45,.0,0),(.50,-.38,0)],60)
    for i in range(0,58,4):tup([q(T[k].x,T[k].y) for k in range(i,min(60,i+3))],.017,mu,6)
    for s in(-1,1):tup([q(.50-.12,-.38-.15*s),q(.50,-.38),q(.50+.12,-.38+.15*s)],.026,kr,8)
    for cx,cz in((-.55,.50),(-.30,.62),(-.72,.36)):tup([q(cx-.13,cz-.08),q(cx,cz+.12),q(cx+.13,cz-.08)],.014,mu,6)
    tup([q(-.05+.11*cos(t),-.62+.11*sin(t)) for t in [k/24*2*pi for k in range(24)]],.011,mu,6,kapali=True)
    for a in range(4):t=a*pi/2;tup([q(-.05,-.62),q(-.05+.17*cos(t),-.62+.17*sin(t))],lambda t:.022*(1-t)+.002,mu,6)
def ates():
    random.seed(3);m=AHSAP('#3a2416',(1,8,8),kir=.9)
    for i in range(6):a=i/6*2*pi+.2;tup(bez([(cos(a)*.78,sin(a)*.78,-.66),(cos(a)*.35,sin(a)*.35,-.42),(cos(a)*-.10,sin(a)*-.10,-.18)],12),.115,AHSAP('#3a2416',(4,4,4)),18)
    for i in range(13):a=i/13*2*pi;o=kaya(random.uniform(.15,.21),TAS('#5a5650'),i,8,4,.15,(1.1,1,.8));o.location=(cos(a)*.92,sin(a)*.92,-.72)
    kz=KOR('#ff3204',1.2)
    for i in range(12):a=random.uniform(0,6.28);r=random.uniform(0,.4);kaya(random.uniform(.06,.13),kz,i,7,3,.15).location=(cos(a)*r,sin(a)*r,-.60)
    for i in range(16):
        a=i/16*2*pi;r=random.uniform(.0,.32);h=random.uniform(.6,1.0)*(1.55-r*2.6);x,y=cos(a)*r,sin(a)*r;c=('#ff5a06','#ff2e02','#ff8a10')[i%3];P=[V((x*(1-.6*t)+.10*sin(t*6+i)*t,y*(1-.6*t),-.55+h*1.05*t)) for t in [k/20 for k in range(21)]];fm=bpy.data.materials.new('f');fm.use_nodes=True;n=fm.node_tree.nodes;l=fm.node_tree.links;e=n.new('ShaderNodeEmission');e.inputs[0].default_value=rgb(c);e.inputs[1].default_value=1.15;tr=n.new('ShaderNodeBsdfTransparent');mx=n.new('ShaderNodeMixShader');lw=n.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35;l.new(lw.outputs[1],mx.inputs[0]);l.new(e.outputs[0],mx.inputs[1]);l.new(tr.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],n.get('Material Output').inputs[0]);tup(P,lambda t:.17*sin(pi*(t**.62))**1.1*(1-.2*t)+.004,fm,16)
    isik((0,-.1,0),60,'#ff8a3a',.3)
def bicakb():
    m=CELIK(asin=.9);L=[(-.10,-.02),(.13,-.02),(.15,.45),(.12,.86),(.02,1.12),(-.09,1.22),(-.10,.8)];levha(L,.07,m,.032,1);a=AHSAP('#5e3418',(8,8,1));h=levha([(p.x,p.y) for p in bez([(x,z,0) for x,z in [(-.10,-.04),(.13,-.04),(.15,-.30),(.12,-.60),(.17,-.86),(.02,-.96),(-.12,-.88),(-.09,-.60),(-.13,-.30),(-.10,-.04)]],50)][:-1],.17,a,.06,4);kutu((.015,0,-.03),(.28,.20,.09),BRONZ(),.025)
    for z in(-.24,-.48,-.72):kure((.02,-.085,z),.034,BRONZ(),(1,.5,1),3)
    for o in O():
        if o.type=='MESH':o.matrix_world=Matrix.Rotation(.75,4,'Y')@o.matrix_basis
def buzkristal():
    b=BUZ('#a8defc');random.seed(9)
    for i in range(18):
        z=1-2*(i+.5)/18;a=i*2.4;r=math.sqrt(1-z*z);d=(cos(a)*r,sin(a)*r,z);kristal(random.uniform(.7,1.05),random.uniform(.11,.18),b,(0,0,0),d,i)
    kure((0,0,0),.30,KOR('#58b8ff',1.6),alt=3)
def cekirdek():
    b=BUZ('#8fd0ff');kaya(.62,b,4,16,5,.05).data.shade_flat();random.seed(4)
    for i in range(20):
        z=1-2*(i+.5)/20;a=i*2.4;r=math.sqrt(1-z*z);d=V((cos(a)*r,sin(a)*r,z));kristal(random.uniform(.30,.72),random.uniform(.07,.12),b,tuple(d*.42),d,i,6,.6)
    k=KOR('#4aa8ff',2.2)
    for i in range(3):
        P=[]
        for q in range(40):t=q/40*2*pi;v=V((cos(t),sin(t),0))*.80;v.rotate(Matrix.Rotation(1.1+i,3,'X')@Matrix.Rotation(i*1.3,3,'Y'));P.append(v)
        tup(P,.012,GUMUS(),6,kapali=True)
def parsomen(mum,ip):
    p=mat('p','#d8c094',0,**dict(pur=.85,bump=.35,bolcek=18,leke=('#e4d0a8','#9a7440',3),kir=.7,kirr='#4a2c12'));a=ALTIN();n=400
    P=[]
    for s in range(int(n)+1):t=s/n*2*pi*4.2;r=.30-.045*t/6.28*1.0;P.append((cos(t)*r,sin(t)*r))
    v=[];H=20
    for h in range(H+1):
        z=-.80+1.6*h/H
        for x,y in P:v.append((x,y,z+.025*noise.noise(V((x*4,y*4,z*3)))*(h in(0,H))*2))
    N=len(P);degis(ag(v,[(h*N+j,h*N+j+1,(h+1)*N+j+1,(h+1)*N+j) for h in range(H) for j in range(N-1)],p),'SOLIDIFY',thickness=.012)
    for s in(-1,1):tup([(0,0,s*.6),(0,0,s*.96)],.075,AHSAP('#3a1e10',(8,8,1)),16);o=torna([(.0,-.06),(.12,-.05),(.15,0),(.12,.05),(.07,.09),(.10,.15),(.06,.21),(0,.22)],a,28);o.location=(0,0,.90 if s>0 else -.90);o.rotation_euler=(0 if s>0 else pi,0,0)
    r=mat('r',ip,0,**dict(pur=.4,sheen=.5,kir=.6,desen=orgu(90,.4)));b=torna([(.315,-.10),(.330,-.09),(.330,.09),(.315,.10)],r,60)
    for s in(-1,1):
        Q=bez([(s*.06,-.33,-.04),(s*.16,-.40,-.34),(s*.22,-.36,-.66),(s*.32,-.42,-.84)],20);v=[]
        for q in Q:v+=[q+V((-.075,0,0)),q+V((.075,.02,0))]
        degis(ag(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(Q)-1)],r),'SOLIDIFY',thickness=.012)
    w=mat('mum',mum,0,**dict(pur=.3,sss=.3,coat=.8,coatr=.1,kir=.6,bump=.1));L=[(cos(t)*(.19+.014*sin(t*5)),sin(t)*(.19+.014*sin(t*3+1))) for t in [k/60*2*pi for k in range(60)]];o=levha(L,.09,w,.04,5);o.location=(0,-.36,0);o=levha(yildiz(8,.12,.05),.05,w,.02,1);o.location=(0,-.41,0);tup([(x,-.40,z) for x,z in daire(.145,40)],.012,w,8,kapali=True)
def kadermuhur():
    g=ALTIN();d=DEMIR();levha(daire(.72),.16,d,.05);tup([(x,-.06,z) for x,z in daire(.68)],.055,g,12,kapali=True);tup([(x,-.085,z) for x,z in daire(.42)],.024,g,10,kapali=True)
    for i in range(8):
        a=i/8*2*pi;u=V((cos(a),0,sin(a)));tup([u*.16+V((0,-.09,0)),u*.66+V((0,-.08,0))],lambda t:.034*(1-.5*t),g,8);tup([u*.72,u*.96],lambda t:.06*(1-t)+.004,g,12)
        a+=pi/8
        for s in(-1,1):tup([(cos(a)*.55+x,-.085,sin(a)*.55+z) for x,z in spiral((0,0),.085,1.3,s,a)],.011,g,6)
    tasla('#8a5aff',.22,.26,8,p=(0,-.12,0),rot=(pi/2,0,0),m=.5);tup([(x,-.11,z) for x,z in daire(.23,40)],.035,g,10,kapali=True)
def mamut():
    m=FILDISI('#dccaa0',damar=('#7a5a34',2.6,(3,3,3)),damarb=.35);P=bez([(-.85,0,-.50),(-.30,-.05,-.68),(.35,-.05,-.52),(.78,0,.02),(.80,.02,.60),(.58,.02,.95)],70);tup(P,lambda t:.235*(1-t)**.62+.006,m,30);b=BRONZ()
    for i,w in((3,.262),(7,.262),(20,.235)):
        T=(P[i+1]-P[i]).normalized();u=T.orthogonal().normalized();v=T.cross(u);tup([P[i]+(u*cos(a)+v*sin(a))*w*(1-i/70)**.62*1.06 for a in [k/40*2*pi for k in range(40)]],.034,b,10,kapali=True)
def orumcekp():
    A,B,K,c=ES.tema(5);P=bez([(-.70,0,-.95),(-.62,0,-.1),(-.35,-.04,.50),(.0,-.04,.72)],40);tup(P,lambda t:.15-.035*t,A,20);kure(tuple(P[-1]),.17,A,(1,1,1),4);Q=bez([(.0,-.04,.72),(.38,-.04,.62),(.66,-.02,.18),(.76,0,-.40),(.72,0,-.95)],44);g=ALTIN();tup(Q,lambda t:.135*(1-t)**.75+.004,g,20)
    for i in range(3,36,5):
        for s in(-1,1):p=P[i];tup([p,p+V((-.10,s*.05-.05,.10))*1.4],lambda t:.022*(1-t)+.002,B,6)
    for i in range(4,34,5):p=Q[i];tup([p,p+V((.13,-.05,.07))],lambda t:.026*(1-t)+.002,g,6)
    for i in(8,20,32):p=P[i];T=(P[i+1]-P[i]).normalized();u=T.orthogonal().normalized();v=T.cross(u);tup([p+(u*cos(a)+v*sin(a))*.15 for a in [k/30*2*pi for k in range(30)]],.026,K,8,kapali=True)
def safkor():
    m=TAS('#2a2422',bump=.8,bolcek=9);kure((0,0,0),.60,KOR('#ff5a00',1.0),alt=4);random.seed(11)
    for i in range(26):
        z=1-2*(i+.5)/26;a=i*2.4;r=math.sqrt(1-z*z);o=kaya(random.uniform(.24,.33),m,i,9,4,.12,(1,1,.62));d=V((cos(a)*r,sin(a)*r,z));o.location=d*.62;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    b=MUCEVHER('#ff7a1e',fres=('#a02000','#ff9a3a',.45))
    for i,d in enumerate(((.2,-.5,1),(-.5,-.5,.75),(.8,-.4,.35),(-.9,-.3,-.1),(.3,-.9,-.5))):kristal(.60,.12,b,tuple(V(d).normalized()*.55),d,i,6,.5)
    isik((0,-1.0,0),12,'#ff7a2a',.3)
def pazar():
    m=AHSAP('#6e4522',(.9,8,8));b=BRONZ();kz=mat('kz','#8e1a12',0,**dict(pur=.8,desen=orgu(100,.5),sheen=.2,kir=.6));kr=mat('kr','#d8c49a',0,**dict(pur=.8,desen=orgu(100,.5),kir=.6))
    kutu((0,0,-.42),(1.7,.9,.10),m);
    for x in(-.78,.78):
        for y in(-.38,.38):tup([(x,y,-.95),(x,y,.62)],.055,m,14)
    for z in(-.56,-.70,-.84):kutu((0,-.42,z),(1.66,.06,.12),m,.015)
    n=8
    for i in range(n):
        x0=-.98+1.96*i/n;x1=-.98+1.96*(i+1)/n;q=kz if i%2==0 else kr;v=[];M=16
        for k in range(M+1):
            t=k/M;y=.55-1.35*t;z=.98-.50*t-.10*sin(pi*t)
            for j in range(9):s=j/8;v.append((x0+(x1-x0)*s,y,z-.03*sin(pi*s)))
        for k in range(1,6):
            for j in range(9):s=j/8;v.append((x0+(x1-x0)*s,-.80-.01*k,.48-.045*k*(.35+.95*sin(pi*s))))
        R=M+6;degis(ag(v,[(k*9+j,k*9+j+1,(k+1)*9+j+1,(k+1)*9+j) for k in range(R-1) for j in range(8)],q),'SOLIDIFY',thickness=.02)
    random.seed(2)
    for i,(x,c) in enumerate(((-.60,'#c81e14'),(-.42,'#d8901e'),(-.52,'#b81a12'))):kure((x,-.18-.14*(i%2),-.28+.12*(i==2)),.10,mat('mv',c,0,**dict(pur=.25,coat=.6,sss=.1)),alt=4)
    for x,c in((-.12,'#b81410'),(.10,'#1a48d0'),(.32,'#1e9a3a')):
        torna([(0,-.0),(.085,.0),(.105,.05),(.10,.13),(.045,.19),(.04,.27),(.055,.28)],mat('sv',c,0,**dict(pur=.04,trans=.4,coat=1,fres=(kar(c,'#000000',.5),kar(c,'#ffffff',.5),.4))),32).location=(x,-.22,-.37);o=kure((x,-.22,-.08),.045,AHSAP('#a87848'),alt=3)
    a=ALTIN()
    for i in range(5):torna([(0,0),(.11,0),(.12,.02),(.11,.04),(0,.04)],a,28).location=(.60+random.uniform(-.02,.02),-.22,-.37+.045*i)
def sandikb(batik):
    if not batik:SN.sandik('yelkor','#38b8e0',0,5,.2);return
    SN.sandik('ayaz','#18d8b8',0,3,0)
    for o in O():# buz ve kar yok, yosun var
        if o.type=='MESH' and o.data.materials and o.data.materials[0].name.split('.')[0] in('buz','karl'):bpy.data.objects.remove(o)
        elif o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('gumus'):o.data.materials[0]=BRONZ(leke=('#6a7a52','#3a5a48',5))
        elif o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('kg'):o.data.materials[0]=AHSAP('#3a4434',(.9,8,8),pur=.4,coat=.5)
    random.seed(4);y=mat('ys','#3e6a22',0,**dict(pur=.4,sss=.2,coat=.5,bump=.5,bolcek=16))
    for i in range(9):x=random.uniform(-.9,.9);P=bez([(x,-.35,.93-.1*abs(x)),(x+.04,-.66,.72),(x-.05,-.74,.30),(x+.06,-.76,.0-random.uniform(0,.3))],20);tup(P,lambda t:.045*sin(pi*min(1,t*.8+.15))*(1+.2*sin(t*30))+.004,y,8,duz=(1.6,.35))
    for i in range(12):o=kaya(random.uniform(.05,.11),mat('mid','#a8a090',0,**dict(pur=.8,bump=1,bolcek=14)),i,5,3,.2,(1,1,.7));o.location=(random.uniform(-.95,.95),random.uniform(-.68,-.64),random.uniform(-.45,-.15))
v=(-.42,-1,.42);b=(0,-1,.35)
IS={'i_altin_cevher':(lambda:cevher('#e0a838',.24),b),'i_gumus_cevher':(lambda:cevher('#d4dce6',.22),b),'i_demir_cevher':(lambda:cevher('#8a7a72',.38,'#4a3a34'),b),'i_kor_parca':(lambda:cevher('#ff5a00',.3,'#221d1c',True),b),'i_kristal_parca':(lambda:kristal_kume('#8a3af0',3),(0,-1,.2)),'i_su_kristali':(lambda:kristal_kume('#1a9ae8',6),(0,-1,.2)),'i_olta_tas':(olta_tas,(-.2,-1,.15)),
 'i_balik_sandik':(lambda:sandikb(0),v),'i_batik_sandik':(lambda:sandikb(1),v),'i_balik_kese':(lambda:kese('#1e5a66'),(-.1,-1,.3)),'i_yem_nadir':(lambda:kese('#5a1e7a'),(-.1,-1,.3)),'i_balik_tilsim':(tilsim,(-.25,-1,.12)),'i_balik_yuzuk':(yuzuk,(-.35,-1,.35)),'i_batik_anahtar':(lambda:anahtar(True),(-.2,-1,.15)),'i_cop_anahtar':(lambda:anahtar(False),(-.2,-1,.15)),
 'i_cop_cizme':(cizme,(-1,-.72,.36)),'i_cop_konserve':(konserve,(-.1,-1,.42)),'i_cop_kumas':(lambda:Z.kumas('#5e4a3c'),(-.2,-1,.35)),'i_cop_odun':(odun,(-.2,-1,.35)),'i_cop_sise':(sise,(0,-1,.22)),'i_cop_yosun':(yosun,(0,-1,.2)),'i_harita_parca':(harita,(-.15,-1,.25)),
 'i_inci_beyaz':(lambda:inci('#f4ece8'),(0,-1,.55)),'i_inci_mavi':(lambda:inci('#4a86e0'),(0,-1,.55)),'i_inci_kirmizi':(lambda:inci('#c82a2a'),(0,-1,.55)),'i_inci_siyah':(lambda:inci('#1a1820'),(0,-1,.55)),'i_inci_altin':(lambda:inci('#e0a83a'),(0,-1,.55)),'i_inci_toz':(lambda:inci(None,True),(0,-1,.55)),'i_istiridye':(lambda:inci(None),(0,-1,.55)),
 'i_balik_ates':(ates,(0,-1,.35)),'i_balik_bicak':(bicakb,(-.25,-1,.15)),
 'mz_buz_kristal':(lambda:Z.kristaller('#b4e4ff',False,7),(0,-1,.2)),'mz_buzul_cekirdek':(cekirdek,(0,-1,.2)),'mz_kader':(lambda:parsomen('#8e1410','#8e1410'),(-.2,-1,.2),.55),'mz_kader_kutsal':(lambda:parsomen('#d89a2a','#1e4ab0'),(-.2,-1,.2),.55),'mz_kader_muhur':(kadermuhur,(-.25,-1,.15)),'mz_mamut_dis':(mamut,(0,-1,.12)),'mz_orumcek_parca':(orumcekp,(-.15,-1,.15)),'mz_saf_kor':(safkor,(0,-1,.2)),'pazar':(pazar,(-.35,-1,.30))}
ISIK=(.12,130)
