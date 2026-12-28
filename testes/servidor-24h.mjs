// Roda dentro do container (GitHub): confere se o programa abriu, se sabe que é o servidor, se o WhatsApp gera o QR e se o dado sobrevive a reiniciar
const fase = process.argv[2], dorme = ms => new Promise(r => setTimeout(r, ms)); let ruim = 0, alvo;
const ok = (n, c, x = '') => { if (!c) ruim++; console.log(c ? 'ok  ' : 'ERRO', n, x); };
for (let i = 0; i < 60 && !alvo; i++) { await dorme(1000); try { alvo = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(t => t.type === 'page' && /^http/.test(t.url)); } catch { } }
if (!alvo) { console.log('ERRO o programa não abriu a tela'); process.exit(1); }
await dorme(8000); const w = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r, e) => { w.onopen = r; w.onerror = e; }); let id = 0; const esp = {}; w.onmessage = m => { const d = JSON.parse(m.data); esp[d.id]?.(d); };
const js = async x => { const d = await new Promise(r => { esp[++id] = r; w.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true } })); }); if (d.error || d.result.exceptionDetails) throw new Error(JSON.stringify(d.error || d.result.exceptionDetails).slice(0, 300)); return d.result.result.value; };
ok('tela', await js("document.body.innerText.trim().length") > 20, await js("location.href+' | '+document.title"));
ok('sabe que é o servidor', await js('desktop.servidor === true'));
if (fase === '1') { await js("localStorage.setItem('hr_teste','guardado')"); await js(`new Promise((r,e)=>{const q=indexedDB.open('hr_teste',1);q.onupgradeneeded=()=>q.result.createObjectStore('x');q.onerror=e;q.onsuccess=()=>{const t=q.result.transaction('x','readwrite');t.objectStore('x').put('guardado','a');t.oncomplete=()=>r(1);t.onerror=e}})`); await dorme(6000);
  const z = await js("(async()=>{await desktop.zap.ligar();for(let i=0;i<40;i++){const e=await desktop.zap.estado();if(e.qr)return 'qr';await new Promise(r=>setTimeout(r,1000))}return JSON.stringify(await desktop.zap.estado())})()"); ok('WhatsApp gera o QR', z === 'qr', z); await js('desktop.zap.desligar().then(()=>1,()=>0)');
} else { // o login do Google fica no IndexedDB; as preferências, no localStorage
  ok('preferências continuam (' + fase + ')', await js("localStorage.getItem('hr_teste')") === 'guardado');
  ok('banco do login continua (' + fase + ')', await js(`new Promise(r=>{const q=indexedDB.open('hr_teste',1);q.onupgradeneeded=()=>{q.transaction.abort()};q.onerror=()=>r('');q.onsuccess=()=>{const g=q.result.transaction('x').objectStore('x').get('a');g.onsuccess=()=>r(g.result)}})`) === 'guardado');
}
console.log('problemas:', ruim); process.exit(ruim ? 1 : 0);
