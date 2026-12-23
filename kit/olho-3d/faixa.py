# pele de baixo (bochecha), para a capa em pé
import sys,cena
from cena import *
s0=cena.pele
import inspect
src=inspect.getsource(cena.pele).replace("folha(L,-4.4,-1)","folha(L,-7.5,-1)");exec(src,cena.__dict__)
M=materiais();monta(0,M,900,1280,32,None);c=bpy.context.scene.camera.data;c.sensor_fit='HORIZONTAL';c.shift_y=-250/900
r=bpy.context.scene.render;r.use_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=0,1,0,1
rende(AQ+'q/base.png')
