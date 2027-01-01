"""Açık ağızları kapatır: alt çene, ağız köşesindeki menteşe çevresinde yukarı döner. Dokuya ve üst çeneye dokunulmaz; geçiş yanak ve gerdan boyunca yumuşaktır.
Satır: merkez (x,y,z), baş yönü (derece; +x'e doğru artı), menteşe (ileri, yukarı), kapanma açısı, üst çizgi açısı, alt çizgi açısı, gerdan başı ve sonu açısı, yarıçap, yarı en"""
import numpy as np
A=dict(
 kurt=[((.09,.76,.93),33.7,(.02,-.01),36,-52,-72,-112,-150,.26,.13)],
 sovalye=[((.06,.72,.94),18.4,(-.01,-.08),57,-34,-46,-105,-160,.24,.13)],
 bosluk=[((0,.33,.41),0,(-.06,-.012),13,-6,-14,-60,-110,.16,.10)],
 diken=[((-.035,.70,.81),-4.4,(-.06,-.09),47,-14,-4,-75,-130,.30,.15)],
 kuzgun=[((.025,.615,.65),12.8,(0,-.08),48,-26,-44,-105,-150,.20,.11)],
 bicici=[((-.05,.50,.74),-9.5,(0,-.05),58,-14,-36,-100,-140,.19,.10)],
 seytan=[((-.06,1.035,.87),-15.3,(-.01,-.05),9,-14,-22,-80,-120,.24,.10),((-.38,.905,.675),-63,(-.02,0),20,-21,-30,-95,-135,.24,.10),((.245,.845,.87),8,(-.02,0),29,-19,-32,-95,-135,.24,.10)])
yum=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
def kapat(ad,d,P=None):
    P=d['P'] if P is None else P;P=P.copy();N=d['N'].copy()
    for c,yaw,(hf,hy),aci,ust,alt,g0,g1,R,en in A.get(ad,[]):
        a=np.radians(yaw);sf=np.array([np.sin(a),0,np.cos(a)]);sx=np.array([np.cos(a),0,-np.sin(a)]);Q=P-np.array(c);f=Q@sf-hf;x=Q@sx;y=Q[:,1]-hy
        r=np.hypot(f,y);t=np.degrees(np.arctan2(y,f));t=np.where(t>90,t-360,t)# aşağı ve geri: eksi
        w=yum((ust-t)/max(1e-3,ust-alt))*(1-yum((g0-t)/(g0-g1)))*(1-yum((r-R*.8)/(R*.35)))*(1-yum((abs(x)-en)/(en*.35)))
        q=np.radians(aci)*w;s,k=np.sin(q),np.cos(q);nf,ny=f*k-y*s,f*s+y*k;P+=((nf-f)[:,None])*sf;P[:,1]+=ny-y
        n0,n1=N@sf,N[:,1].copy();mf,my=n0*k-n1*s,n0*s+n1*k;N+=((mf-n0)[:,None])*sf;N[:,1]+=my-n1
    return P,N
