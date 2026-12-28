"""Ay Işığı simgelerinin kabartma figürleri: oyundaki ejderha modeli ve basit eşyalar pozlanıp gri kabartma olarak çizilir.
   python3 tools/ay/figur.py  →  tools/ikon/figur/ay*.png (sonra tools/ikon/yetenek.py)"""
import bpy,math,os,numpy as np,bmesh
from mathutils import Vector
B=os.path.dirname(os.path.abspath(__file__));O=os.path.join(B,'../ikon/figur');S=384
def ac():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(B,'ejderha.blend'))
    for o in bpy.data.objects: o.rotation_euler=(0,0,0)
def egri(P,n=400):
    P=np.array(P,float);t=np.linspace(0,len(P)-1.001,n);o=[]
    for q in t:
        i=int(q);u=q-i;b,c=P[i],P[i+1];a=P[i-1] if i else 2*b-c;e=P[i+2] if i+2<len(P) else 2*c-b;o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-e)*u*u+(3*b-a-3*c+e)*u**3))
    return np.array(o)
def buk(yol,bas,ol,cene,ust=(0,1,0),yelev=0):
    Y=egri(yol);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Y,axis=0),axis=1))];top=L[-1];at=lambda d:np.array([np.interp(d,L,Y[:,i]) for i in range(3)])
    bag={'bacak_on':-1.75,'pence_on':-1.75,'tuy_on':-1.75,'bacak_arka':-4.75,'pence_arka':-4.75,'tuy_arka':-4.75}
    for o in bpy.data.objects:
        if o.type!='MESH' or o.name not in ALT: continue
        cn=o.name in('cene','dil','alt_dis','sakal');ca,sa=math.cos(cene),math.sin(cene)
        for v in o.data.vertices:
            x,y,z=v.co
            if cn: a,b=y+.18,z-.16;y,z=-.18+a*ca-b*sa,.16+a*sa+b*ca
            s=bag.get(o.name,z);sb=min(s,0);d=bas*top+sb*ol;T=at(min(top,d+.05))-at(max(0,d-.05));T/=np.linalg.norm(T)+1e-9;X=np.cross(ust,T);X/=np.linalg.norm(X)+1e-9;U=np.cross(T,X);v.co=at(max(0,d))+(X*x+U*y+T*(z-sb))*ol*(1 if d>0 else 0)
def cek(ad,poz,hed,fov):
    m=bpy.data.materials.new('k');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.42,.42,.42,1);b.inputs['Roughness'].default_value=.42
    pa=bpy.data.materials.new('p');pa.use_nodes=True;b=pa.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.95,.95,.95,1);b.inputs['Roughness'].default_value=.5
    for o in bpy.data.objects:
        if o.type=='MESH':
            o.data.materials.clear();o.data.materials.append(pa if o.name in('goz','boynuz','ust_dis','alt_dis','isik') or 'pence' in o.name else m)
            for p in o.data.polygons:p.use_smooth=o.name!='cam'
            o.matrix_world=__import__('mathutils').Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.render.resolution_x=s.render.resolution_y=S;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.10,.10,1);s.view_settings.view_transform='Standard'
    for r,e in (((.75,-.45,.2),4.2),((1.2,.9,2.6),1.6)): l=bpy.data.lights.new('l','SUN');l.energy=e;l.angle=.12;q=bpy.data.objects.new('l',l);q.rotation_euler=r;s.collection.objects.link(q)
    c=bpy.data.cameras.new('c');q=bpy.data.objects.new('c',c);s.collection.objects.link(q);s.camera=q;g=lambda p:Vector((p[0],-p[2],p[1]));q.location=g(poz);q.rotation_euler=(g(hed)-g(poz)).to_track_quat('-Z','Y').to_euler();c.angle=math.radians(fov);s.render.filepath=os.path.join(O,ad+'.png');bpy.ops.render.render(write_still=True)
def mesh(ad,V,F): m=bpy.data.meshes.new(ad);m.from_pydata(V,[],F);m.update();o=bpy.data.objects.new(ad,m);bpy.context.scene.collection.objects.link(o);return o
def don(ad,R,n=28,x=0,z=0): V=[];F=[];[V.append((x+r*math.cos(6.2832*i/n),y,z+r*math.sin(6.2832*i/n))) for r,y in R for i in range(n)];[F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)) for j in range(len(R)-1) for i in range(n)];return mesh(ad,V,F)
def can(ad='can',k=1.,y0=0): # oyundaki Ay Çanı'nın sadeleşmiş boyu
    R=[(.0,-.44),(.036,-.38),(.02,-.33),(.018,-.1),(.02,.30),(.034,.32),(.03,.36),(.13,.41),(.135,.43),(.10,.49),(.088,.57),(.08,.61),(.05,.635),(.02,.66),(.03,.69),(0,.735)];return don(ad,[(r*k,y*k+y0) for r,y in R])
ac();ALT={o.name for o in bpy.data.objects}
# 1 · dalga gibi kıvrılıp öne atılan ejderha
buk([(-3.4,1.6,-3.2),(-2.0,2.1,-2.6),(-.8,1.2,-2.0),(-.9,.0,-1.2),(.3,-.5,-.6),(1.3,.3,-.2),(1.2,1.3,.5),(.7,1.5,1.3),(.5,1.1,2.2)],.86,.62,.42);cek('aydarbe',(3.9,1.5,6.6),(-.15,.62,-.2),37)
# 2 · açık çeneli baş
ac();buk([(0,-3,-3.2),(0,-1.6,-2.4),(0,-.7,-1.4),(0,-.2,-.3),(0,.0,1.2),(0,.0,2.6)],.62,1,.62);cek('aykukreme',(3.0,.75,4.2),(.1,.10,.95),39)
# 3 · ışıklı silaha dolanan ejderha
ac();buk([((.40+.012*q)*math.sin(-q*.52+2.0),-1.55+q*.112,(.40+.012*q)*math.cos(-q*.52+2.0)) for q in range(26)],.955,.36,.45);can('isik',2.35,-.05);cek("ayyardim",(.5,.5,7.0),(0,.42,0),22)
# 4 · mühürlü tılsım
ac();[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
V=[];F=[];nx,ny=8,26
for j in range(ny+1):
    for i in range(nx+1): u=i/nx-.5;v=j/ny;V.append((u*.95,v*2.5-1.25,.22*math.sin(v*5.2+.4)+.10*abs(u)*2))
for j in range(ny):
    for i in range(nx): a=j*(nx+1)+i;F.append((a,a+1,a+nx+2,a+nx+1))
o=mesh('isik',V,F);md=o.modifiers.new('s','SOLIDIFY');md.thickness=.045
def cubuk(p,q,w=.055):
    zz=lambda x,y:.22*math.sin((y+1.25)/2.5*5.2+.4)+.10*abs(x/.95)*2+.045;p,q=np.array(p),np.array(q);d=(q-p)/np.linalg.norm(q-p);n_=np.array([-d[1],d[0]])*w;K=[p+n_,p-n_]
    V=[];F=[];L=8
    for i in range(L+1): c=p+(q-p)*i/L;[V.append((c[0]+s*n_[0],c[1]+s*n_[1],zz(c[0],c[1])+h)) for s in(-1,1) for h in (0,.05)]
    for i in range(L): a=i*4;F+= [(a+1,a+3,a+7,a+5),(a,a+1,a+5,a+4),(a+2,a+6,a+7,a+3)]
    mesh('yazi',V,F)
for p,q in (((-.30,.92),(.30,.92)),((0,1.02),(0,.52)),((-.26,.70),(.26,.62)),((-.30,.40),(.30,.40)),((-.24,.40),(-.24,.02)),((.24,.40),(.24,.02)),((-.24,.20),(.24,.20)),((-.32,-.14),(.32,-.14)),((-.18,-.30),(.02,-.72)),((.20,-.30),(-.16,-.80)),((-.30,-.96),(.30,-.92))): cubuk(p,q)
for o in bpy.data.objects:
    if o.type=='MESH':
        for v in o.data.vertices: x,y=v.co.x,v.co.y;a=-.52;v.co.x=x*math.cos(a)-y*math.sin(a);v.co.y=x*math.sin(a)+y*math.cos(a)
cek('aytilsim',(1.2,.3,6.0),(0,0,0),27)
# 5 · güçlenen silah
ac();[bpy.data.objects.remove(o) for o in list(bpy.data.objects)];o=can('can',2.35,-.35)
for v in o.data.vertices: x,y=v.co.x,v.co.y;a=-.62;v.co.x=x*math.cos(a)-y*math.sin(a);v.co.y=x*math.sin(a)+y*math.cos(a)
cek('aysaldiri',(.5,.4,6.2),(0,0,0),27)
