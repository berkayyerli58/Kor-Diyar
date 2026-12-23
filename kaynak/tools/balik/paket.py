"""/tmp/bi altındaki çizimleri kırpar, gölge ekler, oyuna koyar."""
import cv2,numpy as np,glob,os
o='/home/claude/kor-diyar/oyun/assets/balik/';t=0
for f in glob.glob('/tmp/bi/*.png'):
    a=cv2.imread(f,-1).astype('f4')/255;al=a[...,3];y,x=np.where(al>.06);y0,y1,x0,x1=y.min(),y.max()+1,x.min(),x.max()+1;s=int(max(y1-y0,x1-x0)*1.08)+2;c=np.zeros((s,s,4),'f4');h,w=y1-y0,x1-x0;yy,xx=(s-h)//2,(s-w)//2;k=a[y0:y1,x0:x1].copy();k[...,:3]*=k[...,3:];c[yy:yy+h,xx:xx+w]=k;c=cv2.resize(c,(128,128),interpolation=cv2.INTER_AREA)
    g=cv2.GaussianBlur(np.roll(c[...,3],3,0),(0,0),2.2)*.55;A=c[...,3]+g*(1-c[...,3]);B=c[...,:3]/np.maximum(A,1e-4)[...,None];cv2.imwrite(o+'i_'+os.path.basename(f)[:-4]+'.webp',(np.clip(np.dstack([B,A]),0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,88]);t+=os.path.getsize(o+'i_'+os.path.basename(f)[:-4]+'.webp')
print(t//1024,'KB')
