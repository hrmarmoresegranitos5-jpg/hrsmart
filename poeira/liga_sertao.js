// Plantas e construções do sertão feitas no Blender: troca só o desenho e o material das peças que já existem
{const arte0=carregaArte;carregaArte=async TP=>{await arte0(TP);await new Promise(r=>setTimeout(r));
 if(Glb.tem('plantas')){const mt=new THREE.MeshLambertMaterial({map:Glb.mapa('plantas'),alphaTest:.42,side:THREE.DoubleSide,vertexColors:true});mt.onBeforeCompile=matPlanta.onBeforeCompile;
  for(const k of['sombra','sombra_','seca','seca_','moita','moita_','moita2','moita2_','buriti','buriti_']){const g=Glb.no('plantas',k,'#fff','#fff');if(!g)continue;
   const p=g.attributes.position,b=new Float32Array(p.count);let h=0;for(let i=0;i<p.count;i++)h=Math.max(h,p.getY(i));for(let i=0;i<p.count;i++)b[i]=clamp((p.getY(i)/h-.15)*1.1,0,1);g.setAttribute('bal',new THREE.BufferAttribute(b,1));
   if(!TP[k])tipo(k,g,mt,200,false);TP[k].i.geometry=g;TP[k].i.material=mt}}
 if(Glb.tem('sertao')){const mt=new THREE.MeshLambertMaterial({map:Glb.mapa('sertao'),vertexColors:true});
  for(const k of['igreja','posto','caixa','cisterna','pedra','pedra_','cercaV','cercaV_','tronco','mandacaru','mandacaru_','xique','xique_'])if(TP[k]){const g=Glb.no('sertao',k,'#fff','#fff');if(g){TP[k].i.geometry=g;TP[k].i.material=mt}}}}}
