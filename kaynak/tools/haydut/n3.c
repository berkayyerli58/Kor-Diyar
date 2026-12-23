#include <math.h>
void n3(const float*P,long n,const float*T,float f,int okt,float*o){float s=0,a=1;for(int i=0;i<okt;i++){s+=a;a*=.5f;}
#pragma omp parallel for
for(long k=0;k<n;k++){float v=0,a=1,ff=f;for(int i=0;i<okt;i++){float q[3],t[3];int b[3];for(int j=0;j<3;j++){q[j]=P[k*3+j]*ff+7.3f*i+64;b[j]=(int)floorf(q[j]);t[j]=q[j]-b[j];t[j]=t[j]*t[j]*(3-2*t[j]);}
 float r=0;for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++)r+=T[((b[0]+x)&31)*1024+((b[1]+y)&31)*32+((b[2]+z)&31)]*(x?t[0]:1-t[0])*(y?t[1]:1-t[1])*(z?t[2]:1-t[2]);v+=r*a;a*=.5f;ff*=2;}o[k]=v/s;}}
