// Terra arrancada pela roda: torrão e pedrinha de verdade, com peso, que voam para trás, quicam e param no chão.
// Uma chamada de desenho só. Carregar por último, depois de veiculo_poeira.js.
(()=>{const N=140,Q=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),g=new THREE.IcosahedronGeometry(.5,1);
 // amassa o torrão, para não ficar bolinha
 {const p=g.attributes.position,h=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!h.has(k))h.set(k,.62+Q()*.55);const f=h.get(k);p.setXYZ(i,p.getX(i)*f*1.15,p.getY(i)*f*.72,p.getZ(i)*f)}
  // torrão de terra é redondo e escuro nas dobras, não é cristal
  const N=g.attributes.normal,C=new Float32Array(p.count*3),v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i));const l=v.length();v.normalize();N.setXYZ(i,v.x,v.y,v.z);C.fill(Math.min(1.1,Math.max(.45,l*2.1-.1)),i*3,i*3+3)}g.setAttribute('color',new THREE.BufferAttribute(C,3))}
 const M=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:'#fff',vertexColors:true}),N),cr=new THREE.Color(),m4=new THREE.Matrix4(),ps=new THREE.Vector3(),es=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();M.setColorAt(0,cr.set('#fff'));M.frustumCulled=false;M.count=0;M.name='torroes';M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);CENA.add(M);
 const P=[];const ac=[0,0,0,0];
 function nasce(x,y,z,vx,vy,vz,t,c,dur){if(P.length>=(window.NIVEL?.()==2?N:70))P.shift();P.push({x,y,z,vx,vy,vz,t,c,dur,a:Q()*6,b:Q()*6,wa:Q()*24-12,wb:Q()*24-12,q:0})}
 function solta(dt){const J=JOGO.J,niv=window.NIVEL?.()??1;if(!J||JOGO.est!='corrida'||niv==0||J.ar||J.agua||JOGO.AC)return;const m=J.m,v=Math.abs(J.v||0),s=Math.sin(J.a),c=Math.cos(J.a),k=VEIC.chao?.(),lat=Math.abs(J.lat||0),are=J.are||0;
  m.rodas.forEach((w,i)=>{if(!w.toca)return;const tras=w.z<0,pat=tras?cl((Math.abs(w.vr??v)-v)/8,0,1):0,ta=(cl((v-7)/22,0,1)*(tras?30:7)+pat*34+cl(lat/5,0,1.3)*(tras?24:12))*(1-are*.65)*(m.duas?1.1:.8);ac[i]=(ac[i]||0)+ta*dt*(niv==2?1:.55);
   while(ac[i]>1){ac[i]--;const f=Q(),l=(Q()-.5)*3-(J.lat||0)*.35+(w.x>0?.6:-.6)*(m.duas?0:1),r=.30+Q()*.35-pat*.4,gr=.022+Q()*Q()*Q()*.075,e_=.40+Q()*.42;
    nasce(J.x+w.x*c+w.z*s-s*w.raio*.7+(Q()-.5)*.2,m.g.position.y+(w.s||0)+.06+Q()*.15,J.z-w.x*s+w.z*c-c*w.raio*.7+(Q()-.5)*.2,J.vx*r+c*l-s*pat*5*f,1.6+f*3.4+v*.06+pat*1.6,J.vz*r-s*l-c*pat*5*f,gr,k?[k.r*e_,k.g*e_,k.b*e_]:[.3*e_,.14*e_,.07*e_],1.1+Q()*.9)}})}
 function anda(dt){const cam=JOGO.cam.position;let n=0;for(let i=P.length-1;i>=0;i--){const p=P[i];p.dur-=dt;if(p.dur<=0){P.splice(i,1);continue}
   if(p.q<3){p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.wa*dt;p.b+=p.wb*dt;if(p.vy<0){const h=chao(p.x,p.z)+p.t*.3;if(p.y<h){p.y=h;p.q++;const f=p.q>2||p.vy>-1?(p.q=3,0):.32;p.vy*=-f;p.vx*=.45;p.vz*=.45;p.wa*=.5;p.wb*=.5}}}
   const d=Math.hypot(p.x-cam.x,p.y-cam.y,p.z-cam.z);if(d<1.6||n>=N)continue;const t=p.t*2*cl(p.dur*5,0,1);m4.compose(ps.set(p.x,p.y,p.z),q.setFromEuler(e.set(p.a,p.b,0)),es.set(t,t,t));M.setMatrixAt(n,m4);M.setColorAt(n,cr.setRGB(...p.c));n++}
  M.count=n;M.visible=n>0;if(n){M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true}}
 M.onBeforeRender=()=>{if(JOGO.est=='menu'){P.length=0;M.count=0}};
 const ps0=VEIC.poeira.passo;VEIC.poeira.passo=dt=>{ps0(dt);solta(dt);anda(dt)};VEIC.torrao={P,M};
})();
