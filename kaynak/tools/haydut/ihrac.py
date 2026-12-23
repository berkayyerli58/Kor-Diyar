"""Yüksek ayrıntılı modeli oyun modeline indirir: sadeleştirme, tek atlas, doku pişirme, iskelet, GLB."""
import sys;sys.path.insert(0,'/tmp/hyd')
from parca import *
import pickle,struct
def sec(*o):
    bpy.ops.object.select_all(action='DESELECT');[x.select_set(True) for x in o];bpy.context.view_layer.objects.active=o[0]
def uygula(o):
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));mt=list(o.data.materials);o.modifiers.clear();o.data=me
def ucgen(me): me.calc_loop_triangles();return len(me.loop_triangles)
def ihrac(ad,S=1536,boy=1.):
    bpy.ops.wm.open_mainfile(filepath=f'/tmp/hyd/{ad}.blend');D=pickle.load(open(f'/tmp/hyd/{ad}.pkl','rb'));sc=bpy.context.scene;V,W,J,nb=D['V'],D['W'],D['J'],D['nb'];obs=[o for o in sc.objects if o.type=='MESH' and 'but' in o];kart=[o for o in obs if o['tip']=='kart'];kat=[o for o in obs if o['tip']!='kart'];[bpy.data.objects.remove(o) for o in list(sc.objects) if o.type in('LIGHT','CAMERA')]
    for o in kat: uygula(o) if o['tip']!='ten' else None
    ten_=[o for o in kat if o['tip']=='ten'][0]
    # kumaş benzetiminde kopup düşen kırpıklar atılır
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    for o in kat:
        if not o.name.startswith(('yelek','kaftan')): continue
        me=o.data;E_=np.array([e.vertices[:] for e in me.edges]);n=len(me.vertices);_,L_=connected_components(coo_matrix((np.ones(len(E_)),(E_[:,0],E_[:,1])),(n,n)));c=np.bincount(L_);at=np.flatnonzero(c[L_]<c.max()*.2)
        if len(at): bm=__import__('bmesh').new();bm.from_mesh(me);bm.verts.ensure_lookup_table();__import__('bmesh').ops.delete(bm,geom=[bm.verts[i] for i in at],context='VERTS');bm.to_mesh(me);bm.free();print('kirpik',o.name,len(at),flush=True)
    # kapalı parçaların yüzü dışarı baksın (ters yüz pişirmede siyah çıkar)
    for o in kat:
        if o is ten_ or o.name.startswith('pencelevha') or not(o['kemik'] in('LeftHand','RightHand') or o.name.startswith(('sadak','kilif','ok','toka','dugum','topuz','tepe','dis','boynuz','maskekas','maskeyanak','zincir'))): continue
        me=o.data;me.calc_loop_triangles();P=np.array([v.co[:] for v in me.vertices]);T=np.array([t.vertices[:] for t in me.loop_triangles]);P=P-P.mean(0);v=np.einsum('ij,ij->i',P[T[:,0]],np.cross(P[T[:,1]],P[T[:,2]])).sum()
        if v<0: me.flip_normals();print('cevrildi',o.name,flush=True)
    # küçük parçalar birleşir
    gr={}
    for o in kat:
        if o is ten_: continue
        gr.setdefault((o['kemik'],o.data.materials[0].name if o['but']<=130 else o.name),[]).append(o)
    kat=[ten_]
    for k,l in gr.items():
        b=sum(o['but'] for o in l);
        if len(l)>1: sec(*l);bpy.ops.object.join()
        l[0]['but']=b;kat.append(l[0])
    # gizli ten yüzleri
    me=ten_.data;P=np.array([v.co for v in me.vertices]);ort=[BVHTree.FromPolygons([v.co[:] for v in o.data.vertices],[p.vertices[:] for p in o.data.polygons]) for o in kat[1:] if o['kemik'] in('oto','etek','Hips') or 'bez' in o.name or o.name.startswith(('salvar','ayak','yelek','kaftan','maske','sargi','bandana'))]
    N=np.array([v.normal for v in me.vertices]);ort_v=np.zeros(len(P),bool)
    for i in range(len(P)):
        for T in ort:
            h=T.ray_cast(Vector(P[i]+N[i]*.0004),Vector(N[i]),.075)
            if h[0] is not None: ort_v[i]=True;break
    kom=[[] for _ in P]
    for p in me.polygons:
        for a in p.vertices: kom[a]+=p.vertices[:]
    e=ort_v.copy()
    for _ in range(2): e=np.array([e[i] and all(e[j] for j in kom[i]) for i in range(len(P))])
    e|=(P[:,2]<P[:,2].min()+.10) # ayak
    low=[]
    for o in kat:
        if o is ten_:
            m=o.data.copy();bm=__import__('bmesh').new();bm.from_mesh(m);bm.verts.ensure_lookup_table();__import__('bmesh').ops.delete(bm,geom=[f for f in bm.faces if all(e[v.index] for v in f.verts)],context='FACES');bm.to_mesh(m);bm.free();o.modifiers.clear();o.modifiers.new('s','SUBSURF').render_levels=2;o.modifiers['s'].levels=2
        else: m=o.data.copy()
        q=bpy.data.objects.new('L_'+o.name,m);sc.collection.objects.link(q);t=ucgen(m);b=o['but']*(1.45 if o is ten_ else 1)
        if t>b:
            d=q.modifiers.new('d','DECIMATE');d.ratio=b/t;d.use_collapse_triangulate=True
            if o is ten_:
                g=q.vertex_groups.new(name='d');zb=J['Neck'][2]+.02;hl,hr=J['LeftHand'],J['RightHand']
                for v in m.vertices: c=np.array(v.co);w=.30 if c[2]>zb and c[1]<J['Head'][1]+.02 else .55 if c[2]>zb else .50 if min(np.linalg.norm(c-hl),np.linalg.norm(c-hr))<.16 else .75;g.add([v.index],w,'REPLACE')
                d.vertex_group='d';d.vertex_group_factor=1.
            uygula(q)
        q['h']=o.name;low.append(q)
    print('low',sum(ucgen(q.data) for q in low),len(low),round(time.time()-T0),flush=True)
    for q in low:
        if q['h']==ten_.name: continue
        while q.data.uv_layers: q.data.uv_layers.remove(q.data.uv_layers[0])
        q.data.uv_layers.new(name='UV');sec(q);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.002);bpy.ops.object.mode_set(mode='OBJECT')
    # doku yoğunluğu: alan ortalaması eşitlenir, yüz iki kat
    for q in low:
        m=q.data;m.calc_loop_triangles();P_=np.array([v.co for v in m.vertices]);uv=np.zeros(len(m.loops)*2,'f4');m.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);T_=np.array([t.vertices[:] for t in m.loop_triangles]);Lp=np.array([t.loops[:] for t in m.loop_triangles]);a3=np.linalg.norm(np.cross(P_[T_[:,1]]-P_[T_[:,0]],P_[T_[:,2]]-P_[T_[:,0]]),axis=1).sum();u=uv[Lp];d1=u[:,1]-u[:,0];d2=u[:,2]-u[:,0];a2=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]).sum();k=np.sqrt(a3/max(a2,1e-9))
        if q['h']==ten_.name:
            z=np.zeros(len(m.loops));
            for p in m.polygons:
                for l in p.loop_indices: z[l]=0
            bas=(uv[:,0]>.632)&(uv[:,1]>.14)&(uv[:,1]<.83);el=(uv[:,1]<.20)&(uv[:,0]<.78);uv=np.where(bas[:,None],uv*k*1.75+[3,0],uv*k*.95)
        else: uv=uv*k*(.80 if q['h'].startswith(('salvar','kaftan')) else .95)
        m.uv_layers[0].data.foreach_set('uv',uv.astype('f4').ravel())
    sec(*low);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin=.0035,margin_method='FRACTION');bpy.ops.object.mode_set(mode='OBJECT')
    # ---- pişirme
    im={k:bpy.data.images.new('P_'+k,S,S,alpha=False,float_buffer=False) for k in('n','c','r')};im['n'].colorspace_settings.name='Non-Color';im['r'].colorspace_settings.name='Non-Color'
    pm=bpy.data.materials.new('P');pm.use_nodes=True;pn=pm.node_tree.nodes.new('ShaderNodeTexImage')
    for q in low: q.data.materials.clear();q.data.materials.append(pm);q.data.polygons.foreach_set('material_index',[0]*len(q.data.polygons))
    hm=set(m for o in kat for m in o.data.materials if m);sc.render.engine='CYCLES';sc.cycles.samples=1;sc.cycles.use_denoising=False;B=sc.render.bake;B.use_selected_to_active=True;B.margin=6;B.use_clear=False;[setattr(o,'hide_render',True) for o in sc.objects]
    def gecis(k,tip,filt=None):
        pn.image=im[k];pm.node_tree.nodes.active=pn
        for q in low:
            o=bpy.data.objects[q['h']];o.hide_render=False;q.hide_render=False;sec(o,q);bpy.context.view_layer.objects.active=q;B.cage_extrusion=.004 if q['h']!=ten_.name else .010;B.max_ray_distance=.012 if q['h']!=ten_.name else .024;bpy.ops.object.bake(type=tip,use_clear=False,use_selected_to_active=True,margin=6,cage_extrusion=B.cage_extrusion,max_ray_distance=B.max_ray_distance);o.hide_render=True;q.hide_render=True
        print(k,round(time.time()-T0),flush=True)
    bg=np.ones(S*S*4,'f4').reshape(-1,4);bg[:,:3]=(.5,.5,1.);im['n'].pixels.foreach_set(bg.ravel());gecis('n','NORMAL')
    ek={}
    for m in hm:
        T=m.node_tree;Bs=T.nodes['Principled BSDF'];E=T.nodes.new('ShaderNodeEmission');out=[n for n in T.nodes if n.type=='OUTPUT_MATERIAL'][0];s=Bs.inputs['Base Color'];(T.links.new(s.links[0].from_socket,E.inputs[0]) if s.links else setattr(E.inputs[0],'default_value',s.default_value));T.links.new(E.outputs[0],out.inputs[0]);ek[m]=(T,Bs,E)
    gecis('c','EMIT')
    for m,(T,Bs,E) in ek.items():
        c=T.nodes.new('ShaderNodeCombineColor');c.inputs[0].default_value=1.
        for i,nm in((1,'Roughness'),(2,'Metallic')): s=Bs.inputs[nm];(T.links.new(s.links[0].from_socket,c.inputs[i]) if s.links else setattr(c.inputs[i],'default_value',s.default_value))
        T.links.new(c.outputs[0],E.inputs[0])
    gecis('r','EMIT')
    # ---- AO: bütün oyun modeli birlikte
    ao=bpy.data.images.new('P_ao',1024,1024,float_buffer=False);ao.colorspace_settings.name='Non-Color';ao.pixels.foreach_set(np.ones(1024*1024*4,'f4'));pn.image=ao
    for q in low+kart: q.hide_render=False
    sc.cycles.samples=20;w=bpy.data.worlds.get('w') or bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.35
    for q in low:
        if q['h'].startswith('goz'): continue
        sec(q);bpy.ops.object.bake(type='AO',use_clear=False,use_selected_to_active=False,margin=6)
    print('ao',round(time.time()-T0),flush=True)
    al=lambda i:(lambda a:(i.pixels.foreach_get(a),a.reshape(i.size[1],i.size[0],4)[::-1,:,:3])[1])(np.zeros(i.size[0]*i.size[1]*4,'f4'))
    C,Nm,R,A=al(im['c']),al(im['n']),al(im['r']),al(ao)[...,0];A=cv2.resize(cv2.GaussianBlur(A,(0,0),1.2),(S,S))
    # ---- örgü verisi
    bv=BVHTree.FromPolygons(V[:nb].tolist(),D['F']);KI={b:i for i,b in enumerate(KEM)}
    def agir(P,k,co_top=None):
        n=len(P);O=np.zeros((n,len(KEM)))
        def yakin():
            for i,p in enumerate(P):
                l,no,f,d=bv.find_nearest(Vector(p));q=D['F'][f];w=1/(np.linalg.norm(V[q]-np.array(l),axis=1)+1e-4)**2;O[i]=(W[q]*w[:,None]).sum(0)/w.sum()
        if k=='oto': yakin()
        elif k=='etek': z1,z0=P[:,2].max(),P[:,2].min();t=np.clip((J['Hips'][2]+.06-P[:,2])/.42,0,1)**.8*.80;sd=.5+.5*np.clip(P[:,0]/.10,-1,1);O[:,KI['Hips']]=1-t;O[:,KI['LeftUpLeg']]=t*sd;O[:,KI['RightUpLeg']]=t*(1-sd)
        elif k=='pelerin': y=P[:,2];a1=np.clip((J['Spine2'][2]+.06-y)/.22,0,1);a2=np.clip((J['Hips'][2]+.02-y)/.45,0,1)*.45;sd=.5+.5*np.clip(P[:,0]/.12,-1,1);O[:,KI['Spine2']]=1-a1;O[:,KI['Spine1']]=a1*.35*(1-a2);O[:,KI['Hips']]=a1*.65*(1-a2);O[:,KI['LeftUpLeg']]=a1*a2*sd;O[:,KI['RightUpLeg']]=a1*a2*(1-sd)
        elif k=='boyun': t=ss(J['Neck'][2]-.05,J['Neck'][2]+.05,P[:,2]);O[:,KI['Spine2']]=1-t*.7;O[:,KI['Neck']]=t*.7
        elif k=='kuyruk': t=ss(P[:,2].max(),P[:,2].min(),P[:,2])*.55;O[:,KI['Head']]=1-t;O[:,KI['Spine2']]=t
        else: O[:,KI[k]]=1
        return O
    def topla(L,uvsiz=False):
        PP,NN,UU,AA,II=[],[],[],[],[];o0=0
        for q in L:
            m=q.data;m.calc_loop_triangles();nl=len(m.loops);P_=np.array([v.co for v in m.vertices]);uv=np.zeros(nl*2,'f4');m.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);cn=np.array([c.vector for c in m.corner_normals]);vi=np.array([l.vertex_index for l in m.loops]);key=np.round(np.c_[vi,uv*8192,cn*40]).astype('i8');u,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();k=bpy.data.objects[q['h']]['kemik'] if 'h' in q else q['kemik'];Wv=agir(P_,k);PP.append(P_[vi[ix]]);NN.append(cn[ix]);UU.append(uv[ix]);AA.append(Wv[vi[ix]]);II.append(inv[np.array([t.loops[:] for t in m.loop_triangles])]+o0);o0+=len(ix)
        return [np.concatenate(x) for x in(PP,NN,UU,AA,II)]
    G1=topla(low);kart_t={}
    for o in kart: kart_t.setdefault(o.data.materials[0].name,[]).append(o)
    G2=topla(kart) if kart else None
    # saç dokuları yan yana tek dokuya
    adl=list(kart_t);T2=np.zeros((512,512*max(1,len(adl)),4),'f4')
    if kart:
        o0=0;yu=[]
        for i,nm in enumerate(adl): x=bpy.data.images[nm];a=np.zeros(512*512*4,'f4');x.pixels.foreach_get(a);T2[:,i*512:(i+1)*512]=a.reshape(512,512,4)[::-1]
        # kartların uv'si
        sira=[];[sira.append((len(np.unique(np.round(np.c_[[l.vertex_index for l in o.data.loops]],0),axis=0)),adl.index(o.data.materials[0].name))) for o in kart]
    pickle.dump(dict(G1=G1,kart=[(topla([o]),adl.index(o.data.materials[0].name)) for o in kart],T2=T2,C=(C*255).astype('u1'),N=(Nm*255).astype('u1'),R=(R*255).astype('u1'),A=(A*255).astype('u1'),J=J,kiris=D['kiris'],kx=D['kx'],G=D['G']),open(f'/tmp/hyd/{ad}_oyun.pkl','wb'));print('PISTI',ad,len(G1[4]),round(time.time()-T0),flush=True)
def web(a,q,alfa=False): 
    a=np.clip(a,0,255).astype('u1');return cv2.imencode('.webp',cv2.cvtColor(a,cv2.COLOR_RGBA2BGRA if alfa else cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()
def glb(ad,out):
    D=pickle.load(open(f'/tmp/hyd/{ad}_oyun.pkl','rb'));Y=lambda P:np.stack([P[:,0],P[:,2],-P[:,1]],1);J=D['J'];z0=min(D['G1'][0][:,2].min(),9);A_=D['A'].astype('f4')/255;C=D['C'].astype('f4')*(.42+.58*A_**.9)[...,None];R=D['R'].astype('f4').copy();R[...,0]=A_*255;views=[];acc=[];buf=bytearray()
    def add(d,t=None):
        while len(buf)%4: buf.append(0)
        views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(d),**({'target':t} if t else {})));buf.extend(d);return len(views)-1
    def ac(a,ct,ty,t=34962,mm=False,norm=False):
        d=dict(bufferView=add(np.ascontiguousarray(a).tobytes(),t),componentType=ct,count=len(a),type=ty);mm and d.update(min=a.min(0).tolist(),max=a.max(0).tolist());norm and d.update(normalized=True);acc.append(d);return len(acc)-1
    sh=np.array([0,-z0,0])
    def prim(G,mat):
        P,N,U,W,I=G;P=Y(P)+sh;N=un(Y(N));U=np.stack([U[:,0],1-U[:,1]],1);k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w=w/w.sum(1,keepdims=True);b=np.round(w*255).astype(int);b[:,0]+=255-b.sum(1);k=np.where(b==0,0,k);return dict(attributes=dict(POSITION=ac(P.astype('<f4'),5126,'VEC3',mm=True),NORMAL=ac(np.c_[np.round(N*127),np.zeros(len(N))].astype('i1'),5120,'VEC3',norm=True) if 0 else ac(N.astype('<f4'),5126,'VEC3'),TEXCOORD_0=ac(U.astype('<f4'),5126,'VEC2'),JOINTS_0=ac(k.astype('u1'),5121,'VEC4'),WEIGHTS_0=ac(b.astype('u1'),5121,'VEC4',norm=True)),indices=ac(I.reshape(-1).astype('<u2' if len(P)<65536 else '<u4'),5123 if len(P)<65536 else 5125,'SCALAR',34963),material=mat)
    pr=[prim(D['G1'],0)];ks=D['kart']
    if ks:
        nt=D['T2'].shape[1]//512;PP=[[] for _ in range(5)];o0=0
        for G,i in ks: P,N,U,W,I=G;U=np.stack([(U[:,0]*.96+.02+i)/nt,U[:,1]],1);[a.append(x) for a,x in zip(PP,(P,N,U,W,I+o0))];o0+=len(P)
        PP=[np.concatenate(x) for x in PP];c=J['Head']+np.array([0,-.01,.07]);PP[1]=un(un(PP[1])*.35*np.sign((PP[1]*(PP[0]-c)).sum(1,keepdims=True)+1e-9)+un(PP[0]-c));pr.append(prim(PP,1))
    nodes=[dict(name='haydut',mesh=0,skin=0)];idx={}
    for b in KEM: idx[b]=len(nodes);p=EBEV[b];pos=Y(J[b][None])[0]+sh;o=Y(J[p][None])[0]+sh if p else np.zeros(3);nodes.append(dict(name='mixamorig:'+b,translation=(pos-o).tolist()))
    for b in KEM:
        if EBEV[b]: nodes[idx[EBEV[b]]].setdefault('children',[]).append(idx[b])
    ib=np.tile(np.eye(4,dtype='<f4'),(len(KEM),1,1))
    for i,b in enumerate(KEM): ib[i,3,:3]=-(Y(J[b][None])[0]+sh)
    ibm=ac(ib.reshape(-1,16),5126,'MAT4',None);im=[web(C,84),web(cv2.resize(R,(1024,1024),interpolation=cv2.INTER_AREA),80),web(cv2.resize(D['N'],(1536,1536),interpolation=cv2.INTER_AREA),86)]
    mats=[dict(name='haydut',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=1),metallicFactor=1,roughnessFactor=1),normalTexture=dict(index=2,scale=1.),occlusionTexture=dict(index=1),doubleSided=False)]
    if ks: im.append(web(D['T2']*255,82,True));mats.append(dict(name='haydut_sac',pbrMetallicRoughness=dict(baseColorTexture=dict(index=3),metallicFactor=0,roughnessFactor=.82),alphaMode='MASK',alphaCutoff=.26,doubleSided=True))
    g=lambda x:[float(v) for v in Y(np.array(x)[None])[0]];ex={}
    for x in 'lr': q=D['G'][x];ex[x]=dict(c=(np.array(g(q['c']))+sh).tolist(),d=g(q['d']),n=g(q['n']),g=g(q['g']))
    if D['kiris']: ex['kiris']=[(np.array(g(p))+sh).tolist() for p in D['kiris']];ex['kx']=D['kx']
    j=dict(asset=dict(version='2.0',generator='Kor Diyar haydut'),scene=0,scenes=[dict(nodes=[0,idx['Hips']])],nodes=nodes,skins=[dict(joints=[idx[b] for b in KEM],inverseBindMatrices=ibm,skeleton=idx['Hips'])],meshes=[dict(name='haydut',primitives=pr)],materials=mats,textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(len(im))],images=[dict(bufferView=add(x),mimeType='image/webp') for x in im],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'],accessors=acc,bufferViews=views,extras=dict(kavrama=ex))
    while len(buf)%4: buf.append(0)
    j['buffers']=[dict(byteLength=len(buf))];t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+bytes(buf));print('GLB',ad,sum(acc[p['indices']]['count']//3 for p in pr),(28+len(t)+len(buf))//1024,'KB',flush=True)
if __name__=='__main__':
    import traceback
    for a in sys.argv[1:]:
        try: ihrac(a);glb(a,f'/tmp/hyd/g/haydut_{a}.glb')
        except Exception: traceback.print_exc();print('HATA',a,flush=True)
