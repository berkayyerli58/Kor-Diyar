# python3 uret.py <modul> <cikti klasörü> [ad ...]
import sys,time,importlib,traceback,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
M=importlib.import_module(sys.argv[1]);C=sys.argv[2];A=sys.argv[3:] or list(M.IS);PX=int(os.environ.get('PX','288'));OR=int(os.environ.get('OR','48'));os.makedirs(C,exist_ok=True)
for a in A:
    if os.environ.get('ATLA') and os.path.exists(f'{C}/{a}.png'):continue
    t=time.time();f,yon,*d=M.IS[a]
    try:lib.KORDUZ=a in('upstone','mz_saf_kor');lib.temiz(PX,OR,*getattr(M,'ISIK',()));f();lib.cek(f'{C}/{a}.png',yon,don=d[0] if d else 0);print(a,round(time.time()-t,1),flush=True)
    except Exception:print('HATA',a,traceback.format_exc()[-600:],flush=True)
