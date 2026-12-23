import sys,cv2,numpy as np
def cor(b):
    x=b.astype('f4')/255; l=x.mean(2,keepdims=True); x=l+(x-l)*.98
    x=np.clip(x,0,1); x=x*.62+.38*(x*x*(3-2*x)); x=np.clip((x-.012)/.955,0,1)
    n=np.random.default_rng(1).normal(0,.007,x.shape[:2]+(1,)); return (np.clip(x+n,0,1)*255+.5).astype('uint8')
if __name__=='__main__':
    for f in sys.argv[1:]: cv2.imwrite(f.replace('/r','/g'),cor(cv2.imread(f)))
