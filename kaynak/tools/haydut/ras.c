#include <math.h>
// UV rasterleştirici: üçgen köşe özniteliklerini (k kanal) dokuya yazar
void ras(const float*uv,const float*at,int nt,int k,int S,float*out,unsigned char*m){
 for(int t=0;t<nt;t++){const float*u=uv+t*6;const float*a=at+t*3*k;float x0=u[0]*S,y0=(1-u[1])*S,x1=u[2]*S,y1=(1-u[3])*S,x2=u[4]*S,y2=(1-u[5])*S;float d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(d)<1e-9)continue;
  int X0=floorf(fminf(x0,fminf(x1,x2)))-2,X1=ceilf(fmaxf(x0,fmaxf(x1,x2)))+2,Y0=floorf(fminf(y0,fminf(y1,y2)))-2,Y1=ceilf(fmaxf(y0,fmaxf(y1,y2)))+2;if(X0<0)X0=0;if(Y0<0)Y0=0;if(X1>=S)X1=S-1;if(Y1>=S)Y1=S-1;
  float pad=2.f/ (sqrtf(fabsf(d))+1e-3f);
  for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){float px=x+.5f,py=y+.5f;float b=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d,c=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d,a0=1-b-c;int in=a0>=0&&b>=0&&c>=0;if(!in&&(a0<-pad||b<-pad||c<-pad))continue;int i=y*S+x;if(!in&&m[i])continue;if(in&&m[i]==2)continue;m[i]=in?2:1;for(int q=0;q<k;q++)out[i*k+q]=a0*a[q]+b*a[k+q]+c*a[2*k+q];}}
}
