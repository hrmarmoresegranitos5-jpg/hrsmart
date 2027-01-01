# As 4 cenas dele sentado, falando com quem assiste. Guarda em fl/*.json onde está a boca em cada quadro (a boca mexe depois, em monta_fala.py).
# Uso: python3 fala.py t = um quadro de cada cena em ft/ · python3 fala.py f s1,s3,s2,s4 = grava tudo em fl/, um quadro sim e outro não
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cenario import *
from bpy_extras.object_utils import world_to_camera_view as wc
SH={'s1':(230,(.95,-6.3,3.75),(1.45,-5.2,3.95),(1.95,-.3,3.56),(2.0,-.3,3.78),54),
    's2':(150,(-.35,-4.7,3.55),(.25,-4.8,3.75),(1.9,-.35,3.72),(1.95,-.35,3.77),55),
    's3':(90,(2.35,-4.35,4.0),(2.2,-3.85,4.05),(2.02,-.3,3.80),(2.02,-.3,3.84),54),
    's4':(190,(3.5,-5.7,3.35),(2.7,-6.1,3.6),(1.95,-.3,3.58),(1.98,-.3,3.63),52)}
def act(sh,t):
    a=actor(9.4+t);n=lambda f,p=0:math.sin(t*f+p)
    lean=[-1+1.3*n(1.9),2.2*n(1.3),0];head=[1.6*n(2.7)+1.2*n(4.3,1),3.2*n(1.15,.5),5*n(.8)]
    L0,LF,LA=(-1.95,-1.75,4.55),(0,.3,1),(-.35,-.8,.45);R0,RF,RA=(1.12,-.72,4.02),(0,-.18,-1),(-.12,-1,-.08)
    hL=kf(t,(0,L0))+[0,0,0];fL,aL,hR,fR,aR=LF,LA,np.array(R0),RF,RA;sl='o'
    open_=((-2.35,-1.7,5.0),(.15,-.75,.65),(-.35,-.35,.85))
    if sh=='s1':
        g=[(0,(-1.25,-1.45,4.0)),(.5,(-1.25,-1.45,4.0)),(1.0,open_[0]),(2.6,open_[0]),(3.2,(-1.55,-1.95,4.7)),(4.4,(-1.7,-1.9,4.85)),(5.0,open_[0]),(8.5,open_[0])]
        hL=kf(t,*g);fL=kf(t,(0,(0,-.2,-1)),(.5,(0,-.2,-1)),(1.0,open_[1]),(2.6,open_[1]),(3.2,(.3,.55,.6)),(4.4,(.3,.55,.6)),(5.0,open_[1]));aL=kf(t,(0,(.1,-1,-.05)),(.5,(.1,-1,-.05)),(1.0,open_[2]),(2.6,open_[2]),(3.2,(-.2,-.5,.8)),(4.4,(-.2,-.5,.8)),(5.0,open_[2]))
        hR=kf(t,(0,R0),(4.8,R0),(5.4,(2.3,-1.65,4.9)),(7.2,(2.3,-1.65,4.9)),(7.8,R0));fR=kf(t,(0,RF),(4.8,RF),(5.4,(-.15,-.75,.65)),(7.2,(-.15,-.75,.65)),(7.8,RF));aR=kf(t,(0,RA),(4.8,RA),(5.4,(.35,-.35,.85)),(7.2,(.35,-.35,.85)),(7.8,RA));head[2]+=kf(t,(0,0),(3.0,0),(3.6,-8),(4.8,-8),(5.6,0))[()]
    if sh=='s2':
        b=.22*abs(n(2.6));hL=np.array((-1.9,-1.85,4.75))+[.1*n(1.3),0,b];fL,aL=(.35,.35,.7),(-.25,-.45,.85);hR=kf(t,(0,R0),(2.6,R0),(3.1,(2.2,-1.7,4.9)),(6,(2.2,-1.7,4.9)));fR=kf(t,(2.6,RF),(3.1,(-.35,.2,.8)));aR=kf(t,(2.6,RA),(3.1,(.25,-.45,.85)));head[2]+=-14
    if sh=='s3':
        hR=kf(t,(0,(1.45,-1.78,4.2)),(.45,(1.25,-1.60,4.38)));fR,aR=(-.05,1,-.05),(-.93,.10,.30);hL,fL,aL=np.array((-1.12,-.72,4.02)),(0,-.18,-1),(.12,-1,-.08);head[0]+=kf(t,(0,0),(.9,9),(1.8,8),(2.6,0))[()];lean[0]+=kf(t,(0,0),(.9,5),(1.8,5),(2.6,0))[()]
    if sh=='s4':
        w=((-2.5,-1.55,5.1),(2.5,-1.55,5.1));hL=kf(t,(0,(-1.6,-1.7,4.4)),(.6,w[0]),(2.7,w[0]),(3.3,(-1.5,-2.15,5.0)),(4.6,(-1.55,-2.15,5.05)),(5.1,(-2.35,-1.75,5.15)));hR=kf(t,(0,(1.6,-1.7,4.4)),(.6,w[1]),(2.7,w[1]),(3.3,R0))
        fL=kf(t,(0,(.2,.3,.8)),(.6,(.25,-.8,.4)),(2.7,(.25,-.8,.4)),(3.3,(1,0,-.2)),(4.6,(1,0,-.2)),(4.9,(0,-1,0)));aL=kf(t,(0,(-.2,-.5,.8)),(.6,(-.5,-.2,.8)),(2.7,(-.5,-.2,.8)),(3.3,(.12,-1,.12)),(4.6,(.12,-1,.12)),(5.1,(.05,-.05,1)))
        fR=kf(t,(0,(-.2,.3,.8)),(.6,(-.25,-.8,.4)),(2.7,(-.25,-.8,.4)),(3.3,RF));aR=kf(t,(0,(.2,-.5,.8)),(.6,(.5,-.2,.8)),(2.7,(.5,-.2,.8)),(3.3,RA));sl='o' if t<4.72 else 't';head[2]+=8
    a.update(lean=tuple(lean),head=tuple(head),handL=(tuple(hL),tuple(fL),tuple(aL)),handR=(tuple(hR),tuple(fR),tuple(aR)),shapeL=sl,shapeR='o',poleL=(-.9,.35,-.75),poleR=(.9,.35,-.75));return a
def go(sh,frames,out,w=608,spp=4):
    N_,p0,p1,a0,a1,l=SH[sh];bk=sorted({f+d for f in frames for d in(-1,0,1)});G=bake.__globals__
    rig._last.clear();[o.animation_data_clear() for o in bpy.data.objects];[c.animation_data_clear() for c in list(bpy.data.curves)+list(bpy.data.cameras)]
    bake([f+300 for f in bk]) # números e feixes parados no final
    for f in bk:
        t=f/FPS;rig.pose(P,act(sh,t),f+300);k=f/N_;k=k*k*(3-2*k)*.6+k*.4;p=V(p0).lerp(V(p1),k)+V((.02*math.sin(t*1.7),0,.015*math.sin(t*2.3)));a=V(a0).lerp(V(a1),k);q=(a-p).to_track_quat('-Z','Y').to_quaternion() if 0 else (a-p).to_track_quat('-Z','Y');co.location=p;co.rotation_quaternion=q;cam.lens=l;cam.dof.focus_distance=(V((2.02,-.55,4.1))-p).length
        for n in('location','rotation_quaternion'):co.keyframe_insert(n,frame=f+300)
        cam.keyframe_insert('lens',frame=f+300);cam.dof.keyframe_insert('focus_distance',frame=f+300)
    setup(w,w*1080//608*0+w*16//9//2*2,spp);cam.dof.use_dof=True;cam.dof.aperture_fstop=.9;os.makedirs(out,exist_ok=True);J=f'{out}/{sh}.json';info=json.load(open(J)) if os.path.exists(J) else {}
    for f in frames:
        pth=f'{out}/{sh}_{f:04d}.png'
        if os.path.exists(pth):continue
        s.frame_set(f+300);fx(10.6+f/FPS*.9);fl.energy=0
        h=P['head'].matrix_world;m=wc(s,co,h@V((0,-1.72,.70)));e=wc(s,co,h@V((1,-1.72,.70)));d=wc(s,co,h@V((0,-1.72,-.30)));info[str(f)]=[m.x,1-m.y,e.x-m.x,m.y-e.y,d.x-m.x,m.y-d.y]
        s.render.filepath=os.path.abspath(f'{out}/tmpf.png');z=time.time();bpy.ops.render.render(write_still=True);os.rename(f'{out}/tmpf.png',pth);json.dump(info,open(J,'w'));print('F',sh,f,round(time.time()-z,1),flush=True)
if __name__=='__main__':
    if sys.argv[1]=='t':
        for sh,fs in(('s1',(50,)),('s2',(120,)),('s3',(35,)),('s4',(45,))):go(sh,list(fs),'ft',405,5)
    else:
        for sh in sys.argv[2].split(','):go(sh,list(range(0,SH[sh][0]+1,2)),'fl')
