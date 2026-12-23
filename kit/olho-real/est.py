import cv2,numpy as np
ref=cv2.imread('f/030.png');E=.75
def g(i): return cv2.GaussianBlur(cv2.resize(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),1.2)
r=g(ref);m=np.zeros_like(r);m[60:195,110:560]=255
W=np.eye(2,3,dtype='f4');H,L=ref.shape[:2]
for i in range(30,71):
    a=cv2.imread(f'f/{i:03d}.png')
    c,W=cv2.findTransformECC(r,g(a),W,cv2.MOTION_EUCLIDEAN,(3,120,1e-6),m,5)
    M=W.copy();M[:,2]*=4
    o=cv2.warpAffine(a,M,(L,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
    o=cv2.resize(o,None,fx=E,fy=E,interpolation=cv2.INTER_AREA);cv2.imwrite(f'f/e{i:03d}.png',o)
    if i%5==0: print(i,round(c,4),M[:,2].round(1))
