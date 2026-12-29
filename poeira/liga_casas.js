// Casas do povoado feitas no Blender: troca só o desenho e o material, e cria a versão leve para longe.
// Carregar depois de modelos3d.js e arte.js e antes de jogo.js. Precisa em MODELOS: veiculo_casas.
{const arte0=carregaArte;carregaArte=async TP=>{await arte0(TP);await new Promise(r=>setTimeout(r));if(!Glb.tem('casas'))return;const mt=new THREE.MeshLambertMaterial({map:Glb.mapa('casas'),vertexColors:true});
 for(const k of['casa0','casa1','casa2','casa3','casa4','casa5','casaBr'])if(TP[k]){const g=Glb.no('casas',k,'#fff','#fff'),l=Glb.no('casas',k+'_','#fff','#fff');if(g){TP[k].i.geometry=g;TP[k].i.material=mt}if(l&&!TP[k+'_'])tipo(k+'_',l,mt,30,false)}}}
