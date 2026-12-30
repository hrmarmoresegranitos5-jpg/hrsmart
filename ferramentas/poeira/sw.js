// Sertão Bruto Rally (gerado por ferramentas/gerar-poeira.py). Cada arquivo é guardado com a marca do conteúdo: na atualização baixa só o que mudou.
const V=__V__,L=__L__,N='poeira-arquivos',B=new URL('./',self.location).href;
const abs=k=>new URL(k,B).href,chave=k=>abs(k)+'?h='+L[k],T=Object.keys(L),porUrl=new Map(T.map(k=>[abs(k),k]));
const conta=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('');
// baixa, confere a marca e guarda. Cópia velha no caminho: pede de novo por um endereço que ninguém guardou
async function pega(c,k){if(await c.match(chave(k)))return;for(const u of[abs(k),abs(k)+'?v='+L[k]]){const r=await fetch(u,u.includes('?v=')?{cache:'reload'}:{});if(!r.ok)continue;const b=await r.arrayBuffer();if(await conta(b)!==L[k])continue;await c.put(chave(k),new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream'}}));return}throw Error('não veio: '+k)}
async function todos(diz){const c=await caches.open(N);let n=0;const f=T.slice(),um=async()=>{for(let k;k=f.shift();){await pega(c,k);diz?.(++n)}};await Promise.all([um(),um(),um()])}
const limpa=async()=>{const c=await caches.open(N),ok=new Set(T.map(chave));for(const r of await c.keys())if(!ok.has(r.url))await c.delete(r)};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // primeira vez: entra na hora e guarda depois que o jogo abrir. Atualização: só fica pronta com tudo baixado, nunca mistura versões
 // Aparelho sem espaço (ou download que falhou): entra assim mesmo e busca pela internet. Antes a atualização era jogada fora e o jogo ficava preso na versão velha para sempre
 if(!self.registration.active)return self.skipWaiting();try{const c=await caches.open(N);if((await c.keys()).length)await todos()}catch(e){console.warn('guardar',e?.message)}return self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(limpa().then(()=>self.clients.claim())));
const manda=async d=>{for(const c of await self.clients.matchAll())c.postMessage(d)};
self.addEventListener('message',e=>{if(e.data=='troca')self.skipWaiting();if(e.data=='guarda')e.waitUntil(todos(n=>{if(n%8==0||n==T.length)manda({guardou:n,total:T.length})}).catch(e=>manda({falhou:/quota/i.test(e?.name+e?.message)?'espaco':1})))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const u=new URL(q.url);if(u.origin!=location.origin)return;let p=u.origin+u.pathname;if(p==B)p+='index.html';const k=porUrl.get(p);if(!k)return;
 const faixa=q.headers.get('range');
 // o iPhone pede vídeo em pedaços e só aceita a resposta em pedaços
 e.respondWith(caches.open(N).then(c=>c.match(chave(k))).then(async r=>{if(!r)return faixa?fetch(q):fetch(abs(k)+'?v='+L[k]).then(x=>x.ok?x:fetch(q),()=>fetch(q));const m=faixa&&/bytes=(\d+)-(\d*)/.exec(faixa);if(!m)return r;const b=await r.arrayBuffer(),a=+m[1],z=Math.min(m[2]?+m[2]:b.byteLength-1,b.byteLength-1);return new Response(b.slice(a,z+1),{status:206,headers:{'content-type':r.headers.get('content-type'),'content-length':z-a+1,'content-range':`bytes ${a}-${z}/${b.byteLength}`,'accept-ranges':'bytes'}})}))});
