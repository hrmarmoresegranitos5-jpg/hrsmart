# o mesmo olho antes do trabalho: sobrancelha falhada e com fios fora do desenho, cílios curtos e ralos
import sys
s=open('cena.py').read().split("CORTE=(")[0]
a=".88*sup*ga(d,.042)";assert a in s;s=s.replace(a,".22*sup*ga(d,.030)")
exec(s)
_f=fios
def fios(nome,L,mat):
    R=np.random.default_rng(21)
    if nome=='cilios':
        N=[]
        for i,(P,r) in enumerate(L):
            if R.random()<(.50 if i<225 else .35): continue
            N.append((P[0]+(P-P[0])*R.uniform(.44,.62),r*.72))
        L=N
    if nome=='sobrancelha':
        N=[]
        for P,r in L:
            u=(P[0,0]+1.95)/4.45; falha=.52+.30*ga(u-.40,.07)+.28*ga(u-.80,.12)+.15*(u<.12)
            if R.random()<falha: continue
            N.append((P[0]+(P-P[0])*R.uniform(.62,.9),r*.82))
        for P,r in [L[i] for i in R.choice(len(L),75,replace=False)]:
            u=(P[0,0]+1.95)/4.45
            if u<.15: continue
            Q=P[0]+(P-P[0])*R.uniform(.4,.65);dz=-abs(R.normal(.20,.13))-.12*(u>.5) if R.random()<.8 else R.uniform(.08,.16)
            y0=alt(Q[:,0],Q[:,2],0);Q[:,2]+=dz;Q[:,1]+=y0-alt(Q[:,0],Q[:,2],0);N.append((Q,r*.7))
        L=N
    return _f(nome,L,mat)
M=materiais();W,H,spp=map(int,sys.argv[1:4]);monta(0,M,W,H,spp,(.10,.97,.17,.88));rende(AQ+sys.argv[4]);print('OK')
