import bpy,numpy as np,json,sys
sys.path.insert(0,'/tmp/nin')
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
HED=46000
bpy.ops.wm.open_mainfile(filepath='/tmp/nin/kaynak.blend');o=[x for x in bpy.data.objects if x.type=='MESH'][0]
me=o.data;n=len(me.vertices);v=np.empty(n*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);S=.935
v=v*S;v[:,2]+=.9514120221138*S;me.vertices.foreach_set('co',v.ravel());me.update()
# blender: x, -z(ön -y), y(üst z)
X,Y,Z=v[:,0],v[:,2],-v[:,1]
det=np.zeros(n)                       # 1 = çok sadeleşebilir, 0 = koru
det[:]=1
det[(Y>1.50)&(Z>-.02)&(abs(X)<.095)]=.985   # yüz ve perçem
det[(Y<.90)&(abs(X)>.33)&(Y>.74)]=.985      # eller
det[(Y>1.45)&(Z<-.02)]=1
g=o.vertex_groups.new(name='d')
for w in np.unique(det):
    if w>0:g.add(np.nonzero(det==w)[0].tolist(),float(w),'REPLACE')
bpy.context.view_layer.objects.active=o
m=o.modifiers.new('d','DECIMATE');m.ratio=HED/len(me.polygons);m.vertex_group='d';m.vertex_group_factor=1.0;m.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier='d');o.vertex_groups.clear();me=o.data
n=len(me.vertices);v=np.empty(n*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);P=np.stack([v[:,0],v[:,2],-v[:,1]],1)
yuz=((P[:,1]>1.50)&(P[:,2]>-.02)&(abs(P[:,0])<.095)).sum();el=((P[:,1]<.90)&(abs(P[:,0])>.33)).sum();print('sade',n,len(me.polygons),'yuz',yuz,'el',el)
J={}
def cift(k,p):J['Left'+k]=(p[0],p[1],p[2]);J['Right'+k]=(-p[0],p[1],p[2])
J.update(Hips=(0,1.0,.008),Spine=(0,1.095,.018),Spine1=(0,1.185,.020),Spine2=(0,1.285,.004),Neck=(0,1.452,-.042),Head=(0,1.540,-.036),HeadTop_End=(0,1.70,-.020),headfront=(0,1.540,.064))
cift('Shoulder',(.030,1.408,-.022));cift('Arm',(.150,1.402,-.018));cift('ForeArm',(.236,1.180,-.024));cift('Hand',(.352,.968,.018))
cift('UpLeg',(.086,.925,.006));cift('Leg',(.118,.515,.026));cift('Foot',(.140,.122,-.016));cift('ToeBase',(.147,.034,.075))
F=dict(Index=((.403,.870,.061),(.389,.775,.062)),Middle=((.406,.872,.038),(.392,.765,.038)),Ring=((.402,.870,.016),(.386,.774,.017)),Pinky=((.396,.868,-.004),(.379,.797,-.001)))
UC={}
for f,(a,b) in F.items():
    a=np.array(a);b=np.array(b);L=[0,.44,.73];cv=np.array([.004,0,0])
    for i,t in enumerate(L):cift(f'Hand{f}{i+1}',tuple(a+(b-a)*t+cv*np.sin(np.pi*t)))
    UC[f]=b
for i,p in enumerate([(.366,.932,.040),(.357,.893,.074),(.354,.862,.086)]):cift(f'HandThumb{i+1}',p)
UC['Thumb']=np.array((.353,.832,.091))
for i,p in enumerate([(0,1.748,-.074),(0,1.722,-.126),(0,1.640,-.137),(0,1.560,-.134),(0,1.485,-.136),(0,1.425,-.139)]):J[f'ponytail_{i}']=p
# kuşak uçları
from scipy.spatial import cKDTree
E=np.array([e.vertices[:] for e in me.edges]);el_=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1);G=coo_matrix((el_,(E[:,0],E[:,1])),(n,n)).tocsr()
def uc(c):
    d=np.linalg.norm(P-np.array(c),axis=1);k=np.argsort(d)[:60];return k[np.argmin(P[k,1])]
T=dict(uzun=uc((.066,.282,.14)),kisa=uc((-.017,.63,.14)),yan=uc((.215,.52,.06)));print({k:P[i].round(3).tolist() for k,i in T.items()})
D={k:dijkstra(G,directed=False,indices=i) for k,i in T.items()}
np.savez('d.npz',P=P,E=E,**{'D_'+k:d for k,d in D.items()})
json.dump(J,open('J.json','w'));json.dump({k:list(map(float,x)) for k,x in UC.items()},open('UC.json','w'))
# otomatik ağırlık: ana kemikler + parmaklar
PAR={}
def par(k):
    if k in('Hips',):return None
    if k.startswith('pony') :return 'Head' if k.endswith('0') else f'ponytail_{int(k[-1])-1}'
    c={'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','HeadTop_End':'Head','headfront':'Head'}
    if k in c:return c[k]
    s='Left' if k.startswith('Left') else 'Right';q=k[len(s):]
    c={'Shoulder':'Spine2','Arm':s+'Shoulder','ForeArm':s+'Arm','Hand':s+'ForeArm','UpLeg':'Hips','Leg':s+'UpLeg','Foot':s+'Leg','ToeBase':s+'Foot'}
    if q in c:return c[q]
    return s+'Hand' if q[-1]=='1' else s+q[:-1]+str(int(q[-1])-1)
son={'Head':(0,1.74,-.02),'LeftToeBase':(.150,.022,.150),'RightToeBase':(-.150,.022,.150),'ponytail_5':(0,1.37,-.140),'LeftHand':(.402,.875,.032),'RightHand':(-.402,.875,.032),'Hips':J['Spine'],'Spine2':J['Neck']}
for s,g_ in(('Left',1),('Right',-1)):
    for f in UC:son[f'{s}Hand{f}3']=tuple(np.array(UC[f])*[g_,1,1])
    for f in F:
        for i in(1,2):son[f'{s}Hand{f}{i}']=J[f'{s}Hand{f}{i+1}']
    for i in(1,2):son[f'{s}HandThumb{i}']=J[f'{s}HandThumb{i+1}']
    for a,b in(('Shoulder','Arm'),('Arm','ForeArm'),('ForeArm','Hand'),('UpLeg','Leg'),('Leg','Foot'),('Foot','ToeBase')):son[s+a]=J[s+b]
for a,b in(('Spine','Spine1'),('Spine1','Spine2'),('Neck','Head')):son[a]=J[b]
for i in range(5):son[f'ponytail_{i}']=J[f'ponytail_{i+1}']
B=lambda p:(p[0],-p[2],p[1])
ar=bpy.data.armatures.new('a');ao=bpy.data.objects.new('a',ar);bpy.context.scene.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
for k in J:
    if k in('HeadTop_End','headfront'):continue
    b=ar.edit_bones.new(k);b.head=B(J[k]);b.tail=B(son[k])
for k in J:
    if k in ar.edit_bones and par(k):ar.edit_bones[k].parent=ar.edit_bones[par(k)]
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);ao.select_set(True);bpy.context.view_layer.objects.active=ao
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
W=np.zeros((n,len(J)));K=list(J)
gi={g.index:K.index(g.name) for g in o.vertex_groups if g.name in K}
for x in me.vertices:
    for g in x.groups:
        if g.group in gi:W[x.index,gi[g.group]]=g.weight
print('agirliksiz',(W.sum(1)<.01).sum())
me.calc_loop_triangles();L=np.array([t.loops[:] for t in me.loop_triangles]);lv=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',lv);uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv)
nr=np.array([c.vector[:] for c in me.corner_normals]);nr=np.stack([nr[:,0],nr[:,2],-nr[:,1]],1)
np.savez('m.npz',P=P,W=W,K=np.array(K),L=L,lv=lv,uv=uv.reshape(-1,2),nr=nr,E=E,PAR=np.array([par(k) or '' for k in K]))
