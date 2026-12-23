import sys,os
from cena import *
M=materiais();p=int(sys.argv[1])
for i in range(p,29,2):
    a=i/28;f=f'q/s{i:02d}.png'
    if os.path.exists(f): continue
    monta(a,M,900,780,32,CORTE);rende(AQ+'q/tmp%d.png'%p);os.rename('q/tmp%d.png'%p,f);print('OK',i,flush=True)
