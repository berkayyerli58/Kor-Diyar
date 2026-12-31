"""Modeli yerine oturtur: burun +z, ayna düzlemi x=0, taban y=0, boy (z) ortalı."""
import json,numpy as np,glb
from liste import M
YON=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'yon.json')))
def al(t):
    d=glb.oku(f'/root/binek/hafif/{M[t]}.glb');P=d['P'];P=P-(P.min(0)+P.max(0))/2;a,c=np.radians(YON[t][0]),YON[t][1];R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
    # örneklemede kullanılan orta nokta yüzey örneğindendi; fark ihmal edilir
    P=P@R.T-[c,0,0];d['P']=P-[0,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2];d['N']=d['N']@R.T;return d
