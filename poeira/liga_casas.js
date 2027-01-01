// Casas do povoado feitas no Blender: troca só o desenho e o material, e cria a versão leve para longe.
// Carregar depois de modelos3d.js e arte.js e antes de jogo.js. Precisa em MODELOS: veiculo_casas.
{const arte0=carregaArte;carregaArte=async TP=>{await arte0(TP);await new Promise(r=>setTimeout(r));if(!Glb.tem('casas'))return;const mt=new THREE.MeshLambertMaterial({map:Glb.mapa('casas'),vertexColors:true});
 // parede (faixa do reboco na folha de texturas): barro respingado no pé, água escorrida do beiral, reboco caído com tijolo de adobe à mostra e tinta queimada de sol. O desenho depende do lugar, então não se repete
 mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCa;varying vec2 vSe;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvCa=position;vSe=vec2(0.);\n#ifdef USE_INSTANCING\nvSe=fract(instanceMatrix[3].xz*vec2(.137,.071))*57.;\n#endif`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vCa;varying vec2 vSe;${RUIDO}`).replace('#include <color_fragment>',`#include <color_fragment>
{float pa=step(.378,vMapUv.y)*step(vMapUv.y,.652),te=step(vMapUv.y,.372),h=vCa.y,x=vCa.x+vCa.z*1.37;vec2 q=vec2(x,h)+vSe;float idade=.35+.65*hh(floor(vSe*3.1)+2.);
 if(pa>.5){float n1=nn(q*.9)*.55+nn(q*2.7)*.3+nn(q*8.)*.15,g=nn(q*23.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.06,1.,.92),.10+.22*nn(q*.35+9.));
  float es=nn(vec2(q.x*5.5,vSe.y+h*.16))*.6+nn(vec2(q.x*15.,vSe.x+h*.3))*.4;diffuseColor.rgb*=1.-smoothstep(.50,.80,es)*smoothstep(.9,2.9,h)*(.34*idade);
  float cai=n1+.20*smoothstep(1.3,.1,h)+.06*(g-.5),bu=smoothstep(.70,.725,cai*(.86+.22*idade)),bo=smoothstep(.655,.70,cai*(.86+.22*idade))-bu;
  vec2 tj=vec2(x/.34,h/.13);tj.x+=.5*step(1.,mod(tj.y,2.));vec2 ft=fract(tj);float ju=smoothstep(.0,.09,ft.x)*smoothstep(1.,.91,ft.x)*smoothstep(.0,.16,ft.y)*smoothstep(1.,.84,ft.y);vec3 ad=mix(vec3(.27,.19,.125),mix(vec3(.43,.255,.15),vec3(.52,.335,.21),hh(floor(tj))),ju)*(.78+.44*g);
  diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.38*bo),ad,bu);
  float ba=smoothstep(.95,.05,h+(nn(vec2(q.x*1.6,3.))-.5)*.75+(nn(q*6.)-.5)*.22);float pi=smoothstep(.70,.80,nn(q*11.))*smoothstep(1.5,.25,h);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.305,.185)*(.75+.5*g),clamp(ba*.80+pi*.6,0.,.88));
 }else if(te>.5){float m=smoothstep(.52,.78,nn(vCa.xz*.8+vSe)*.6+nn(vCa.xz*3.1+vSe)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.47,.43),m*.65*idade);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.36,.24),.16*nn(vCa.xz*.5+vSe.yx));}
 else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.22,.13),smoothstep(.55,.05,h)*.45);}`)};mt.customProgramCacheKey=()=>'casas2';
 for(const k of['casa0','casa1','casa2','casa3','casa4','casa5','casaBr'])if(TP[k]){const g=Glb.no('casas',k,'#fff','#fff'),l=Glb.no('casas',k+'_','#fff','#fff');if(g){TP[k].i.geometry=g;TP[k].i.material=mt}if(l&&!TP[k+'_'])tipo(k+'_',l,mt,30,false)}}}
