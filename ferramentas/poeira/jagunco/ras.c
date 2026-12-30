#include <math.h>
#include <string.h>
// para cada pixel do atlas: posição, normal e peça
void ras(const float*U,const float*P,const float*N,const int*I,int nt,int W,float*pos,float*nor,int*id){
 for(int pass=0;pass<2;pass++)for(int t=0;t<nt;t++){const float*u=U+t*6;float x0=u[0]*W,y0=(1-u[1])*W,x1=u[2]*W,y1=(1-u[3])*W,x2=u[4]*W,y2=(1-u[5])*W;
  float d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(d)<1e-9)continue;float m=pass?0:1.6f;
  int a=floorf(fminf(x0,fminf(x1,x2))-m),b=ceilf(fmaxf(x0,fmaxf(x1,x2))+m),c=floorf(fminf(y0,fminf(y1,y2))-m),e=ceilf(fmaxf(y0,fmaxf(y1,y2))+m);if(a<0)a=0;if(c<0)c=0;if(b>W)b=W;if(e>W)e=W;
  for(int y=c;y<e;y++)for(int x=a;x<b;x++){float px=x+.5f,py=y+.5f;float w1=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d,w2=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d,w0=1-w1-w2;int k=y*W+x;
   if(pass){if(w0<-1e-4||w1<-1e-4||w2<-1e-4)continue;}
   else{if(id[k]>=0)continue;float s=fabsf(d);float h0=-w0*s/hypotf(x2-x1,y2-y1),h1=-w1*s/hypotf(x2-x0,y2-y0),h2=-w2*s/hypotf(x1-x0,y1-y0);if(h0>m||h1>m||h2>m)continue;}
   for(int q=0;q<3;q++){pos[k*3+q]=w0*P[t*9+q]+w1*P[t*9+3+q]+w2*P[t*9+6+q];nor[k*3+q]=w0*N[t*9+q]+w1*N[t*9+3+q]+w2*N[t*9+6+q];}id[k]=I[t];}}
}
