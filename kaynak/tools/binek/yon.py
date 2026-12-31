import sys,json,numpy as np;from scipy.spatial import cKDTree;from liste import M;import glb
out={}
for t,ad in M.items():
    d=glb.oku(f'/root/binek/hafif/{ad}.glb');S,N,U,_=glb.ornek(d['P'],d['I'],d['N'],d['U'],14000);S=S-(S.min(0)+S.max(0))/2
    # gövde: ağırlık merkezine yakın noktalar daha önemli; ayna düzlemi x=c
    en=(9,0,0);w=np.exp(-((S[:,[0,2]]-np.median(S[:,[0,2]],0))**2).sum(1)/.5)
    def puan(a,c):
        ca,sa=np.cos(a),np.sin(a);x=S[:,0]*ca+S[:,2]*sa-c;z=-S[:,0]*sa+S[:,2]*ca;A=np.c_[x,S[:,1],z];q,_=cKDTree(A).query(A[::3]*[-1,1,1]);return (np.minimum(q,.08)*w[::3]).sum()/w[::3].sum()
    for a in np.radians(np.arange(-90,90,6)):
        ca,sa=np.cos(a),np.sin(a);x0=np.median(S[:,0]*ca+S[:,2]*sa)
        for c in (x0-.05,x0,x0+.05):
            p=puan(a,c)
            if p<en[0]:en=(p,a,c)
    for ad_,dc in ((np.radians(3),.025),(np.radians(1.5),.012),(np.radians(.7),.006),(np.radians(.35),.003)):
        for _ in range(3):
            b=en
            for i in(-1,0,1):
                for j in(-1,0,1):
                    p=puan(b[1]+i*ad_,b[2]+j*dc)
                    if p<en[0]:en=(p,b[1]+i*ad_,b[2]+j*dc)
    out[t]=[round(float(np.degrees(en[1])),2),round(float(en[2]),4)];print(t,ad,round(en[0],4),out[t],flush=True)
json.dump(out,open('/root/binek/yon.json','w'))
