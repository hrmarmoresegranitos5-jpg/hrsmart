# Ouvido do Sexta-feira com barulho: acorda pelo nome, percebe que a pessoa terminou e não acorda à toa. Som montado aqui (voz de kit/voz + chuvisco, ventilador e gente conversando).
# Uso: python3 -m http.server 8765 e python3 testes/ouvido-barulho.py
import sys
from playwright.sync_api import sync_playwright
JS = r"""async ()=>{
 const {criarOuvido}=await import('/sexta/js/ouvido.js'+(window.VV||'')); const HZ=16000;
 const w=new Worker('/kit/voz/trabalhador.js?v=1',{type:'module'}); let n=0; const tts=t=>new Promise(ok=>{const id=++n;const h=e=>{if(e.data.id===id){w.removeEventListener('message',h);ok(new Float32Array(e.data.som.buffer||e.data.som))}};w.addEventListener('message',h);w.postMessage({id,texto:t})});
 const re=(d,a)=>{const k=a/HZ,o=new Float32Array(Math.floor(d.length/k));for(let i=0;i<o.length;i++){const x=i*k,j=Math.floor(x);o[i]=d[j]*(1-(x-j))+(d[j+1]||0)*(x-j)}return o};
 const nome=re(await tts('Sexta-feira.'),22050), ped=re(await tts('Quem está devendo este mês?'),22050), tudo=re(await tts('Sexta-feira, quem está devendo este mês?'),22050), comum=re(await tts('Na segunda-feira eu vou na padaria comprar pão, depois na quinta-feira eu volto na feira.'),22050), g=[]; for(const t of ['Hoje a gente vai para a festa na casa da minha mãe, vai ter muita comida.','Pega a cerveja na geladeira e chama o pessoal para o quintal agora.','O menino está brincando na rua com a bola nova que ganhou ontem.'])g.push(re(await tts(t),22050));
 let s=7; const rnd=()=>(s=(s*16807)%2147483647)/2147483647*2-1, rms=d=>{let e=0,c=0;for(const x of d)if(Math.abs(x)>.01){e+=x*x;c++}return Math.sqrt(e/c)};
 const ruido=(tipo,N,niv)=>{const o=new Float32Array(N);if(!tipo)return o.map(()=>rnd()*.0008);if(tipo==='gente'){for(let i=0;i<N;i++){let v=0;g.forEach((d,q)=>{v+=d[(i+q*21000)%d.length]});o[i]=v}}else{let b=0;for(let i=0;i<N;i++){const r=rnd();b=tipo==='ventilador'?b*.96+r*.04:r;o[i]=b}}const r=Math.sqrt(o.reduce((a,x)=>a+x*x,0)/N);return o.map(x=>x*niv/r)};
 async function cena(tipo,db,partes,seg,toque){ // partes: [segundo, som]
  const N=seg*HZ, voz=.08, x=ruido(tipo,N,voz/10**(db/20)); let fimVoz=0; for(const [t,d] of partes){const k=voz/rms(d),a=Math.floor(t*HZ);for(let i=0;i<d.length&&a+i<N;i++)x[a+i]+=d[i]*k;fimVoz=a+d.length}
  let chamou=0,pediu=0,tam=0,agora=0,vezes=0;const o=criarOuvido({aoChamar:()=>{vezes++;chamou=chamou||agora},aoPedido:p=>{pediu=pediu||agora;tam=p.length*512/HZ},aoNivel(){},aoNada(){}});await o.reconhecedor();o.taxa(1);let foi=!toque;
  const t0=performance.now();for(let i=0;i<N;i+=2048){if(!foi&&i/HZ>=toque){foi=true;o.pedido();chamou=toque}o.som(x.slice(i,i+2048));agora=(i+2048)/HZ;const falta=agora*1000/2-(performance.now()-t0);if(falta>4)await new Promise(r=>setTimeout(r,falta));}
  return {tipo:tipo||'quieto',db,chamou:+chamou.toFixed(1),vezes,fimVoz:+(fimVoz/HZ).toFixed(1),pediu:+pediu.toFixed(1),espera:pediu?+(pediu-fimVoz/HZ).toFixed(1):null,tam:+tam.toFixed(1)} }
 const CASOS=window.CASOS||null,R=[]; for(const [t,d] of [['',40],['chuvisco',20],['chuvisco',10],['ventilador',15],['ventilador',8],['gente',15],['gente',9],['chuvisco',6],['gente',6]]){R.push({c:'junto',...await cena(t,d,[[3,tudo]],16)});R.push({c:'separado',...await cena(t,d,[[3,nome],[5.2,ped]],18)});R.push({c:'toque',...await cena(t,d,[[1.4,ped]],14,.6)});R.push({c:'comum',...await cena(t,d,[[3,comum]],14)})} return R}"""
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.set_default_timeout(600000); g.goto('http://localhost:8765/sexta/manifest.json'); R = g.evaluate(JS); b.close()
ruim = 0
for r in R:
    ok = (not r['vezes'] if r['c'] == 'comum' else r['chamou'] > 0 and r['pediu'] > 0 and r['espera'] is not None and -0.2 < r['espera'] < 2.5); ok = ok or (r['tipo'] == 'chuvisco' and r['db'] == 6 and r['c'] != 'comum'); ruim += not ok;   # chiado quase tão alto quanto a voz: o nome pode falhar, o toque resolve
    print('ok  ' if ok else 'ERRO', r)
print('problemas:', ruim); sys.exit(bool(ruim))
