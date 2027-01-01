# Esqueleto simples: pose(P, q) põe tronco, cabeça, braços e pernas por cinemática inversa. STAND mostra todos os campos.
import math,numpy as np
from mathutils import Vector as V,Matrix as Mx,Euler
R=math.radians
def ik(a,b,l,pole):   # dois ossos iguais
    d=b-a;L=max(d.length,1e-4);
    if L>2*l*.999:b=a+d*(2*l*.999/L);d=b-a;L=d.length
    h=math.sqrt(max(l*l-L*L/4,0));u=d/L;p=pole-u*pole.dot(u);p=p.normalized() if p.length>1e-5 else V((0,-1,0));return (a+b)/2+p*h,b
def orient(z,front):   # eixo Z ao longo de z, -Y olhando para front
    z=z.normalized();y=-(front-z*front.dot(z));y=y.normalized() if y.length>1e-5 else V((0,1,0));x=y.cross(z);return Mx((x,y,z)).transposed()
S=.275
def pose(P,q,key=None):
    """q: root(x,y,z) yaw lean(x,y,z graus) crouch head(x,y,z) handL/R (alvo no corpo, frente, eixo) footL/R (alvo no root, pitch, yaw) squash"""
    W=Mx.Translation(q['root'])@Mx.Rotation(R(q['yaw']),4,'Z')@Mx.Scale(S,4)
    sq=q.get('sq',0);piv=V((0,0,2.9-q.get('crouch',0)))+V(q.get('hip',(0,0,0)));l=q['lean']
    B=W@Mx.Translation(piv)@Euler((R(l[0]),R(l[1]),R(l[2])),'XYZ').to_matrix().to_4x4()@Mx.Diagonal((1+sq*.5,1+sq*.5,1-sq,1))@Mx.Translation((0,0,-2.9))
    h=q['head'];H=B@Mx.Translation((0,0,6.5))@Euler((R(h[0]),R(h[1]),R(h[2])),'YXZ').to_matrix().to_4x4()
    out={'torso':B,'head':H};cur={}
    Bi=B.to_3x3().normalized();Wi=W.to_3x3().normalized()
    for s,n in((-1,'L'),(1,'R')):
        sh=B@V((s*1.32,0,5.75));t,fr,ax,*wd=q['hand'+n];wd=wd[0] if wd else 0;t=(B@V(t)).lerp(V(q['world'+n][0]),wd) if wd else B@V(t);pole=Bi@V(q.get('pole'+n,(s*.9,.5,-.7)));e,t2=ik(sh,t,1.55*S,pole)
        sp=Bi@V(ax);ff=Bi@V(fr)
        if wd:sp=sp.normalized().lerp(V(q['world'+n][1]).normalized(),wd);ff=ff.normalized().lerp(V(q['world'+n][2]).normalized(),wd)
        out['hand'+n]=Mx.Translation(t2)@orient(sp,ff).to_4x4()@Mx.Scale(S,4);cur['arm'+n]=(sh,e,t2+ (t2-e).normalized()*.02,sp.normalized())
        hp=B@V((s*.78,0,2.75));f,pt,yw=q['foot'+n];ft=W@V(f);k,f2=ik(hp,ft,1.18*S,Wi@V(q.get('knee'+n,(s*.35,-1,.1))))
        F=Mx.Translation(f2)@W.to_3x3().normalized().to_4x4()@Mx.Rotation(R(yw),4,'Z')@Mx.Rotation(R(pt),4,'X')@Mx.Scale(S,4);out['shoe'+n]=F;cur['leg'+n]=(hp,k,f2,None)
    for k_,o in P['hands'].items():
        o.hide_render=q['shape'+k_[0]]!=k_[1]
        if key is not None:o.keyframe_insert('hide_render',frame=key)
    P['handL']=P['hands']['L'+q['shapeL']];P['handR']=P['hands']['R'+q['shapeR']]
    for n,m in out.items():
        o=P[n];o.rotation_mode='QUATERNION';lo,ro,sc=m.decompose()
        if n in _last and ro.dot(_last[n])<0:ro=-ro
        _last[n]=ro;o.location=lo;o.rotation_quaternion=ro;o.scale=sc
        for o in ([h for k_,h in P['hands'].items() if k_[0]==n[4]] if n.startswith('hand') else [P[n]]):
            o.rotation_mode='QUATERNION';o.location=lo;o.rotation_quaternion=ro;o.scale=sc
            if key is not None:[o.keyframe_insert(a,frame=key) for a in('location','rotation_quaternion','scale')]
    for n,(a,e,b,ax) in cur.items():
        c=P[n].data;c.bevel_depth=S;pts=[a,a.lerp(e,.72)+(e-(a+b)/2)*.10,b.lerp(e,.72)+(e-(a+b)/2)*.10,b];sp=c.splines[0].bezier_points
        for i,p in enumerate(sp):
            T=(pts[min(i+1,3)]-pts[max(i-1,0)])*(.17 if 0<i<3 else .3);p.co=pts[i];p.handle_left=pts[i]-T;p.handle_right=pts[i]+T
            if key is not None:[p.keyframe_insert(k,frame=key) for k in('co','handle_left','handle_right')]
    return out
_last={}
STAND=dict(root=(0,0,0),yaw=0,lean=(0,0,0),crouch=0,head=(0,0,0),handL=((-2.25,-1.35,4.6),(0,-1,0),(0,0,1)),handR=((2.15,-.1,3.3),(0,-1,0),(-.25,-.1,-1)),footL=((-1.0,0,.95),0,-24),footR=((1.0,0,.95),0,24),shapeL='o',shapeR='c')
