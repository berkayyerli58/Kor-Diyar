"""Ejderha başını kullanıcının sağladığı Meshy modelinden keser, sadeleştirir ve omuz parçası olarak saklar.
python3 ejder_bas.py kaynak.glb   → /root/isler/kostum/parca/ejder.npz (P,N,UV,I + renk/yüzey/kabartma dokuları)"""
import sys,numpy as np,cv2
from matplotlib.path import Path as Yol
sys.argv,_a=[sys.argv[0]],sys.argv
from meshy_silah import oku
(P,N,T,I),col,rm,nor=oku(_a[1]);print(len(I),col.shape)
px=lambda a:np.array([[-.38+(x-280)*.62/560,.30-(y-280)*.62/560] for x,y in a])
# kesim çizgisi yakın çekim karesinden (560 px = 0,62 birim): burun, boynuzlar ve pullu boyun içeride, yay kolu dışarıda
S=Yol(px([(100,300),(190,150),(290,60),(320,-40),(402,-60),(396,40),(372,70),(366,150),(392,215),(452,236),(540,215),(585,300),(560,430),(505,400),(470,470),(380,520),(372,420),(300,400),(300,530),(200,530),(120,420)]))
c=P[I].mean(1);q=S.contains_points(c[:,:2]);I=I[q];us=np.unique(I);mp=np.full(len(P),-1);mp[us]=np.arange(len(us));P,N,T,I=P[us],N[us],T[us],mp[I]
import bpy
# UV dikişleri korunarak sadeleştirme
me=bpy.data.meshes.new('e');me.from_pydata(P.tolist(),[],I.tolist());uv=me.uv_layers.new(name='u');uv.data.foreach_set('uv',T[I].reshape(-1).astype(np.float32));o=bpy.data.objects.new('e',me);bpy.context.scene.collection.objects.link(o);w=o.modifiers.new('w','WELD');w.merge_threshold=1e-6;m=o.modifiers.new('d','DECIMATE');m.ratio=9000/len(I)
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();L=e.loop_triangles;V=np.array([v.co for v in e.vertices]);F=np.array([t.vertices for t in L]);U=np.array([e.uv_layers[0].data[k].uv for t in L for k in t.loops]).reshape(-1,3,2)
# küçük kopuk parçalar atılır
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
_,lb=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(V),len(V))));k=np.bincount(lb[F[:,0]]);tut=k[lb[F[:,0]]]>60;F,U=F[tut],U[tut]
from scipy.spatial import cKDTree
_,i=cKDTree(P).query(V,k=6);Nn=N[i].mean(1);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
r=lambda a:cv2.resize(a,(2048,2048),interpolation=cv2.INTER_AREA);np.savez_compressed('/root/isler/kostum/parca/ejder.npz',P=V,N=Nn,I=F,U=U,col=r(col),rm=r(rm),nor=r(nor));print('üçgen',len(F),V.min(0),V.max(0))
