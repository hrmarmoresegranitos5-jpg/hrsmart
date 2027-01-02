// Cortina de poeira: rolos em volume iluminados pelo sol do jogo (a luz da direita, da esquerda e de cima vem gravada em arte/poeira.webp).
// Uma chamada de desenho só. Carregar por último, depois de veiculo_real.js.
(()=>{const NMAX=320,Q=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const P=Array.from({length:NMAX},()=>({v:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0,dur:1,ini:1,fim:2,al:0,c:[0,0,0],k:0,ro:0,gr:0,ch:0,d:0}));let prox=0;
 const g=new THREE.InstancedBufferGeometry(),q=new THREE.CircleGeometry(.541,8,Math.PI/8);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 const at=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(NMAX*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a},iP=at('iP',4),iC=at('iC',4),iK=at('iK',3),iV=at('iV',3);
 const tx=new THREE.TextureLoader().load('arte/poeira.webp');tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;
 const U={tx:{value:tx},L:{value:new THREE.Vector3(0,1,0)},cs:{value:new THREE.Color(1,1,1)},ca:{value:new THREE.Color(.4,.4,.45)},pe:{value:1}};
 const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute vec4 iP,iC;attribute vec3 iK;attribute vec3 iV;uniform vec3 L;uniform float pe;varying vec2 vU,vG;varying vec4 vC;varying vec4 vL;varying float vY;
void main(){float s=sin(iK.y),c=cos(iK.y);vec2 p=position.xy*iP.w,r=vec2(p.x*c-p.y*s,p.x*s+p.y*c);vec4 m=viewMatrix*vec4(iP.xyz,1.);float d=-m.z;m.xy+=r;
 // rolo novo sai esticado no rumo da roda e vai arredondando: vira esteira, não bolinha
 {vec3 h=(viewMatrix*vec4(iV,0.)).xyz;float l=length(h);if(l>.01){vec2 e=length(h.xy)>.001?normalize(h.xy):vec2(0.,1.);m.xyz+=h*dot(r,e)/max(iP.w,.1);}}
 // sobe um pouco na tela para não entrar no chão, e chega para a frente para não cortar na lataria
 float wy=dot(viewMatrix[1].xyz,m.xyz-viewMatrix[3].xyz);vY=(wy-iK.z)/max(iP.w*.30,.12);
 vec2 cel=vec2(mod(iK.x,4.),3.-floor(iK.x/4.));vG=uv;vU=(uv*.94+.03+cel)*.25;
 vec3 l=normalize((viewMatrix*vec4(L,0.)).xyz);vec2 lr=vec2(l.x*c+l.y*s,-l.x*s+l.y*c);vL=vec4(max(lr.x,0.),max(-lr.x,0.),lr.y*.5+.5,max(-l.z,0.));
 vC=iC;vC.a*=smoothstep(1.2,mix(5.,8.,pe),d);if(vC.a<.012)m=vec4(0.,0.,9.,1.);gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform sampler2D tx;uniform vec3 cs,ca;varying vec2 vU,vG;varying vec4 vC;varying vec4 vL;varying float vY;
void main(){float a=texture2D(tx,vec2(vU.x*.5+.5,vU.y)).r;a=pow(a,1.3)*vC.a*smoothstep(-.35,1.,vY)*(1.-smoothstep(.30,.5,length(vG-.5)));if(a<.006)discard;vec3 t=.34+.66*texture2D(tx,vec2(vU.x*.5,vU.y)).rgb;
 // sol de lado e de cima, e o contraluz que acende a beirada fina
 float so=t.r*vL.x+t.g*vL.y+t.b*vL.z*.85+vL.w*(1.-a)*.55;vec3 c=vC.rgb*(cs*(so*.52+.20)+ca*(.62+.38*t.b));gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`});
 const malha=new THREE.Mesh(g,mat);malha.frustumCulled=false;malha.renderOrder=9;malha.visible=false;malha.name='cortina';CENA.add(malha);
 // fora da corrida não sobra poeira parada no ar
 malha.onBeforeRender=()=>{if(JOGO.est=='menu'){for(const p of P)p.v=0;g.instanceCount=0;malha.visible=false}};
 function rolo(x,y,z,vx,vy,vz,ini,fim,dur,al,c,ch){const p=P[prox];prox=(prox+1)%lim();const e=.90+Q()*.2;Object.assign(p,{v:dur,t:0,dur,x,y,z,vx,vy,vz,ini,fim,al,k:Q()*16|0,ro:Q()*6.28,gr:(Q()-.5)*.5,ch,sx:vx/.6*1.3,sz:vz/.6*1.3});p.c[0]=c[0]*e;p.c[1]=c[1]*e;p.c[2]=c[2]*e}
 const lim=()=>[90,210,NMAX][window.NIVEL?.()??1]||170;
 const ac_={o:new WeakMap(),s:new Map()},ac={get:k=>(k&&typeof k=='object'?ac_.o:ac_.s).get(k),set:(k,v)=>(k&&typeof k=='object'?ac_.o:ac_.s).set(k,v)},luzChao=()=>{const k=VEIC.chao?.();return k?[k.r*2.04,k.g*2.28,k.b*2.6]:[.72,.52,.38]};
 // solta por metro andado, assim a cortina não abre buraco quando corre
 function solta_(id,passo,met,fn){let t=(ac.get(id)??Q())+met/passo,n=0;while(t>=1&&n++<5){t--;fn(n)}ac.set(id,t%1)}
 function solta(dt){const J=JOGO.J;if(!J||JOGO.est!='corrida')return;const niv=window.NIVEL?.()??1,v=Math.abs(J.v||0),pp=niv==2?1:niv==1?1.45:2.4,m=J.m;
  if(!J.ar&&!J.agua&&!JOGO.AC&&v>2.5){const s=Math.sin(J.a),c=Math.cos(J.a),col=luzChao(J.s),lat=Math.abs(J.lat||0),esc=J.esc||0,f=cl((v-2)/20,0,1),de=cl(lat/6+esc,0,1.2);
   m.rodas.forEach((w,i)=>{if(!w.toca)return;const tras=w.z<0;if(!tras&&niv==0)return;solta_('j'+i,(tras?.5:2.2)*pp*(m.duas?.62:1)*(.6+v/42)/(1+de*.6),v*dt,n=>{const x=J.x+w.x*c+w.z*s,z=J.z-w.x*s+w.z*c,y=m.g.position.y+(w.s||0),k=m.duas?.95:1,ar=.42+.28*f,l=(w.x>0?1:-1)*(m.duas?Q()-.5:.4+Q()*1.3)-(J.lat||0)*.25,at=Q()*v*dt;
     rolo(x-s*(w.raio*.8+at)+(Q()-.5)*.5,y+.10+Q()*.3,z-c*(w.raio*.8+at)+(Q()-.5)*.2,J.vx*ar+c*l,.7+Q()*1.1+f*.9,J.vz*ar-s*l,.62*k*(.6+Q()*1.1),(2.9+Q()*2.3+de*.9)*k,(tras?1.5:.6)+Q()*.9,(tras?.54:.24)*(.45+.55*f+de*.25),col,y)})})
  // véu rasteiro: junta os rolos numa esteira só
   if(v>7)solta_('veu',(niv==2?1.7:niv?2.6:5)/(1+de*.5),v*dt,()=>{const l=(Q()-.5)*(m.duas?.5:1.9),at=1.6+Q()*v*dt;rolo(J.x-s*at+c*l,m.g.position.y+.15+Q()*.2,J.z-c*at-s*l,J.vx*.30,.35+Q()*.5,J.vz*.30,1.5*(m.duas?.7:1),(4.2+Q()*1.8)*(m.duas?.7:1),1.5+Q()*.8,.20+.18*f,col,m.g.position.y)})}
  // quem corre na frente deixa a cortina comprida, que se vê de longe
  let n=0;for(const r of JOGO.riv||[]){if(!r.g.visible)continue;const d=Math.hypot(r.x-J.x,r.z-J.z),vr=Math.abs(r.v||0);if(d>170||vr<4||n++>=(niv==2?3:niv?2:1))continue;const y=r.g.position.y,s=Math.sin(r.a||0),c=Math.cos(r.a||0),col=luzChao(r.s||J.s);
   solta_(r,3.4*pp,vr*dt,()=>{const l=Q()-.5;rolo(r.x-s*1.7+c*l*1.6,y+.3,r.z-c*1.7-s*l*1.6,s*vr*.32+c*l*2,.9+Q()*1.3,c*vr*.32-s*l*2,.9,3.6+Q()*2.4,2.6+Q()*1.6,.50,col,y)})}}
 const vista=new THREE.Vector3();let folga=1;
 function anda(dt){const cam=JOGO.cam,vis=[],c0=cam.position;cam.getWorldDirection(vista);const fo=1/Math.tan(cam.fov*Math.PI/360),area=1/(4*(cam.aspect||1)),teto=[.35,.8,1.3][window.NIVEL?.()??1]??.8;let cobre=0;for(const p of P){if(p.v<=0)continue;p.v-=dt;if(p.v<=0)continue;p.t+=dt;const fr=Math.exp(-2.6*dt);p.vx*=fr;p.vz*=fr;p.vy*=Math.exp(-1.5*dt);p.x+=(p.vx+.7)*dt;p.y+=p.vy*dt;p.z+=(p.vz+.3)*dt;p.ro+=p.gr*dt/(1+p.t*2);p.d=(p.x-cam.position.x)**2+(p.y-cam.position.y)**2+(p.z-cam.position.z)**2;const fr_=(p.x-c0.x)*vista.x+(p.y-c0.y)*vista.y+(p.z-c0.z)*vista.z,tm=p.ini+(p.fim-p.ini)*.8;if(fr_<1.1)continue;{const J=JOGO.J;p.fr=1;if(J&&JOGO.camK!=2){const ux=J.x-c0.x,uz=J.z-c0.z,L=Math.hypot(ux,uz)||1,px=p.x-c0.x,pz=p.z-c0.z,ao=(px*ux+pz*uz)/L,la=Math.abs(px*uz-pz*ux)/L;if(ao<L+1){const w=(J.m.duas?.75:1.25)*Math.max(.35,ao/L)+tm*.32,k=cl((la-w*.55)/(w*.9),0,1);p.fr=.30+.70*k*k*(3-2*k)}}}p.co=Math.min(1.2,tm*tm*fo*fo/(fr_*fr_)*area*.74);cobre+=p.co;vis.push(p)}
  // teto de tela coberta: passou dele, os rolos grudados na câmera clareiam e somem primeiro
  folga+=(Math.min(1,teto/Math.max(cobre,.01))-folga)*Math.min(1,dt*6);
  vis.sort((a,b)=>b.d-a.d);let i=0;for(const p of vis){const k=p.t/p.dur,T=p.ini+(p.fim-p.ini)*(1-Math.exp(-3.4*k))*1.03,g_=folga<.98&&p.co>.10?Math.max(0,1-(1-folga)*2.2*Math.min(1,p.co/.45)):1,a=p.al*p.fr*g_*Math.min(1,p.t*9)*Math.pow(1-k,1.25);if(a<.012)continue;iP.setXYZW(i,p.x,p.y+T*.18,p.z,T);iC.setXYZW(i,p.c[0],p.c[1],p.c[2],a);iK.setXYZ(i,p.k,p.ro,p.ch);{const e=.052*Math.exp(-p.t*1.6);iV.setXYZ(i,p.sx*e,0,p.sz*e)}i++}
  g.instanceCount=i;malha.visible=i>0;if(i)for(const b of[iP,iC,iK,iV]){b.needsUpdate=true}
  const u=VEIC.ceu?.();if(!sol)CENA.traverse(o=>{if(o.isDirectionalLight&&!sol)sol=o});if(!u||!sol)return;const no=u.noc.value;U.L.value.copy(u.sol.value).normalize();U.cs.value.copy(sol.color).lerp(BR,.45).multiplyScalar(no?.28:1.12);U.ca.value.copy(u.meio.value).lerp(u.base.value,.6).multiplyScalar(no?.5:.40)}
 const BR=new THREE.Color(1,1,1);let sol=null;const am=animaMaq;
 // uma vez por quadro, junto com o desenho do carro
 VEIC.poeira={P,U,malha,passo:dt=>{solta(dt);anda(dt)},limpa:()=>P.forEach(p=>p.v=0)};
 animaMaq=function(o,e,dt){const r=am(o,e,dt);if(o.minha&&dt>0&&!window.PAUSA_)VEIC.poeira.passo(Math.min(dt,.05));return r};
})();
