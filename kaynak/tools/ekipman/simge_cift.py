"""Çift el silah simgeleri, oyundaki GLB'lerden. python3 simge_cift.py SILAH_KLASORU ÇIKTI"""
import sys,os
a=sys.argv;k=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'simge_nin.py')).read()
k=k.replace("SK,ZK,out=sys.argv[1:4]","SK,out=sys.argv[1:3];ZK=SK").replace("L=[(f'{SK}/nin_h{t}.glb','silah',t) for t in range(14)]+[(f'{SK}/nin_y{t}.glb','yay',t) for t in range(14)]+[(f'{ZK}/nin_armor_t{t}.glb','zirh',t) for t in range(14)]","L=[(f'{SK}/war_c{t}.glb','silah',t) for t in range(14)]").replace("{out}/nin_{tur}_t{t}.webp","{out}/war_cift_t{t}.webp")
# Uzun sap küçük karede ağzı silmesin: kadraj ağıza ve elin olduğu yere oturur.
k=k.replace("else:co.location=","else:\n        Q=sorted(P,key=lambda p:p.x+p.z);n=len(Q);Q=[p for p in P if p.x+p.z>-.42];lo=[min(p[i] for p in Q) for i in range(3)];hi=[max(p[i] for p in Q) for i in range(3)];co.location=")
exec(k)
