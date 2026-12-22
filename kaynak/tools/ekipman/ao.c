// Doku başına ortam gölgesi: her pikselin yüzeydeki yerinden ışın atılır. gcc -O3 -march=native -ffast-math -shared -fPIC -o ao.so ao.c -lm -lpthread
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef struct{float lo[3],hi[3];int a,n;}Nd;
static Nd*nd;static int nn;static int*ti;static float*T,*ce;static float *TP,*TN;static float*out;static int S,NR;static float RM;
static int build(int a,int n){int k=nn++;Nd*q=nd+k;for(int c=0;c<3;c++){q->lo[c]=1e9;q->hi[c]=-1e9;}
 float cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};
 for(int i=a;i<a+n;i++)for(int v=0;v<3;v++)for(int c=0;c<3;c++){float x=T[ti[i]*9+v*3+c];if(x<q->lo[c])q->lo[c]=x;if(x>q->hi[c])q->hi[c]=x;}
 for(int i=a;i<a+n;i++)for(int c=0;c<3;c++){float x=ce[ti[i]*3+c];if(x<cl[c])cl[c]=x;if(x>ch[c])ch[c]=x;}
 q->a=a;q->n=n;if(n<=4)return k;int ax=0;for(int c=1;c<3;c++)if(ch[c]-cl[c]>ch[ax]-cl[ax])ax=c;float m=(cl[ax]+ch[ax])/2;int i=a,j=a+n-1;while(i<=j){if(ce[ti[i]*3+ax]<m)i++;else{int t=ti[i];ti[i]=ti[j];ti[j]=t;j--;}}
 int l=i-a;if(l==0||l==n)return k;nd[k].n=0;build(a,l);int r=build(a+l,n-l);nd[k].a=r;return k;}
static float hit(const float*o,const float*d){float best=RM;int st[64],sp=0;st[sp++]=0;float iv[3]={1/(fabsf(d[0])<1e-9f?1e-9f:d[0]),1/(fabsf(d[1])<1e-9f?1e-9f:d[1]),1/(fabsf(d[2])<1e-9f?1e-9f:d[2])};
 while(sp){int k=st[--sp];Nd*q=nd+k;float t0=0,t1=best;for(int c=0;c<3;c++){float a=(q->lo[c]-o[c])*iv[c],b=(q->hi[c]-o[c])*iv[c];if(a>b){float t=a;a=b;b=t;}if(a>t0)t0=a;if(b<t1)t1=b;}if(t0>t1)continue;
  if(!q->n){st[sp++]=q->a;st[sp++]=k+1;continue;}
  for(int i=q->a;i<q->a+q->n;i++){float*p=T+ti[i]*9;float e1[3],e2[3],s[3];for(int c=0;c<3;c++){e1[c]=p[3+c]-p[c];e2[c]=p[6+c]-p[c];s[c]=o[c]-p[c];}
   float h[3]={d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]};float det=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(fabsf(det)<1e-13f)continue;float f=1/det,u=f*(s[0]*h[0]+s[1]*h[1]+s[2]*h[2]);if(u<0||u>1)continue;
   float g[3]={s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]};float v=f*(d[0]*g[0]+d[1]*g[1]+d[2]*g[2]);if(v<0||u+v>1)continue;float t=f*(e2[0]*g[0]+e2[1]*g[1]+e2[2]*g[2]);if(t>.0008f&&t<best)best=t;}}
 return best;}
static void*work(void*p){long id=(long)p;for(int y=id;y<S;y+=2)for(int x=0;x<S;x++){int i=y*S+x;float*n=TN+i*3;if(n[0]==0&&n[1]==0&&n[2]==0)continue;
  float l=1/sqrtf(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]),N[3]={n[0]*l,n[1]*l,n[2]*l},A[3],B[3];if(fabsf(N[0])<.7f){A[0]=0;A[1]=N[2];A[2]=-N[1];}else{A[0]=-N[2];A[1]=0;A[2]=N[0];}l=1/sqrtf(A[0]*A[0]+A[1]*A[1]+A[2]*A[2]);for(int c=0;c<3;c++)A[c]*=l;
  B[0]=N[1]*A[2]-N[2]*A[1];B[1]=N[2]*A[0]-N[0]*A[2];B[2]=N[0]*A[1]-N[1]*A[0];float o[3];for(int c=0;c<3;c++)o[c]=TP[i*3+c]+N[c]*.0012f;float s=0;float j0=fmodf((x*.7548777f+y*.5698403f),1.f);
  for(int k=0;k<NR;k++){float u=(k+.5f)/NR,r=sqrtf(u),h=sqrtf(1-u),a=6.2831853f*fmodf(k*.6180340f+j0,1.f),ca=cosf(a)*r,sa=sinf(a)*r,d[3];for(int c=0;c<3;c++)d[c]=A[c]*ca+B[c]*sa+N[c]*h;float t=hit(o,d);s+=t>=RM?1:powf(t/RM,.6f);}
  out[i]=s/NR;}return 0;}
// P,N köşe; uv piksel; I üçgen
void bake(float*P,float*N,float*uv,int*I,int nt,int size,int rays,float rmax,float*res){S=size;NR=rays;RM=rmax;out=res;T=malloc(nt*36);ce=malloc(nt*12);ti=malloc(nt*4);nd=malloc(sizeof(Nd)*(nt*2+2));nn=0;TP=calloc(S*S*3,4);TN=calloc(S*S*3,4);
 for(int i=0;i<nt;i++){ti[i]=i;for(int c=0;c<3;c++){float s=0;for(int v=0;v<3;v++){float x=P[I[i*3+v]*3+c];T[i*9+v*3+c]=x;s+=x;}ce[i*3+c]=s/3;}}build(0,nt);
 for(int i=0;i<nt;i++){float*a=uv+I[i*3]*2,*b=uv+I[i*3+1]*2,*c=uv+I[i*3+2]*2;float D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(fabsf(D)<1e-9f)continue;int x0=floorf(fminf(a[0],fminf(b[0],c[0]))-1),x1=ceilf(fmaxf(a[0],fmaxf(b[0],c[0]))+1),y0=floorf(fminf(a[1],fminf(b[1],c[1]))-1),y1=ceilf(fmaxf(a[1],fmaxf(b[1],c[1]))+1);
  if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=S)x1=S-1;if(y1>=S)y1=S-1;if(x1-x0>S/2)continue;for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f,v=((px-a[0])*(c[1]-a[1])-(c[0]-a[0])*(py-a[1]))/D,w=((b[0]-a[0])*(py-a[1])-(px-a[0])*(b[1]-a[1]))/D,u=1-v-w;int in=u>=0&&v>=0&&w>=0;int k=(y*S+x)*3;
   float e=1.1f*(fabsf(b[0]-a[0])+fabsf(b[1]-a[1])+fabsf(c[0]-a[0])+fabsf(c[1]-a[1]))/fabsf(D);if(!in&&(fminf(u,fminf(v,w))<-e||TN[k]||TN[k+1]||TN[k+2]))continue;float q[3]={fmaxf(u,0),fmaxf(v,0),fmaxf(w,0)};float s=q[0]+q[1]+q[2];
   for(int c2=0;c2<3;c2++){TP[k+c2]=0;TN[k+c2]=0;for(int m=0;m<3;m++){TP[k+c2]+=q[m]/s*P[I[i*3+m]*3+c2];TN[k+c2]+=q[m]/s*N[I[i*3+m]*3+c2];}}}}
 pthread_t t[2];for(long i=0;i<2;i++)pthread_create(t+i,0,work,(void*)i);for(int i=0;i<2;i++)pthread_join(t[i],0);
 free(T);free(ce);free(ti);free(nd);free(TP);free(TN);}
