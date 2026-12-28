// Roda no GitHub (Windows): node programa-windows.mjs antigo.exe novo.exe versao
// Instala o antigo, grava um dado, instala o novo por cima, abre e confere: versão, tela, dado guardado, impressoras e janelinha (login do Google)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const [antigo, novo, versao] = process.argv.slice(2), dorme = ms => new Promise(r => setTimeout(r, ms)); let ruim = 0;
const ok = (n, c, x = '') => { if (!c) ruim++; console.log(c ? 'ok  ' : 'ERRO', n, c ? x : JSON.stringify(x)); };
const raiz = path.join(process.env.LOCALAPPDATA, 'Programs'), pastas = () => fs.existsSync(raiz) ? fs.readdirSync(raiz) : [], antes = new Set(pastas());
const instala = f => { let r; for (let i = 1; i <= 4; i++) { r = spawnSync(path.resolve(f), ['/S'], { timeout: 240000 }); console.log('     tentativa', i, 'de instalar', f, 'saída', r.status, r.error?.message || ''); if (r.status === 0) break; } ok('instalou ' + path.dirname(f), r.status === 0, r.status); return r.status === 0; };
const achaExe = () => { for (const d of pastas().filter(x => !antes.has(x))) { const e = fs.readdirSync(path.join(raiz, d)).find(f => f.endsWith('.exe') && !/uninstall/i.test(f)); if (e) return path.join(raiz, d, e); } };
async function abre(exe) {
  spawn(exe, ['--remote-debugging-port=9333'], { detached: true, stdio: 'ignore' }).unref(); let alvo;
  for (let i = 0; i < 45 && !alvo; i++) { await dorme(1000); try { alvo = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(t => t.type === 'page' && /^http/.test(t.url)); } catch { } }
  if (!alvo) throw new Error('o programa não abriu a tela');
  const nav = await (await fetch('http://127.0.0.1:9333/json/version')).json(), liga = u => new Promise((r, e) => { const w = new WebSocket(u); w.onopen = () => r(w); w.onerror = e; });
  const w = await liga(alvo.webSocketDebuggerUrl); let id = 0; const espera = {}; w.onmessage = m => { const d = JSON.parse(m.data); espera[d.id]?.(d); };
  const js = async x => { const d = await new Promise(r => { espera[++id] = r; w.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true, userGesture: true } })); }); if (d.result?.exceptionDetails) throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 400)); return d.result?.result?.value; };
  await dorme(6000);
  return { js, chrome: nav.Browser, fecha: async () => { const b = await liga(nav.webSocketDebuggerUrl); b.send(JSON.stringify({ id: 1, method: 'Browser.close' })); await dorme(5000); spawnSync('taskkill', ['/F', '/T', '/IM', path.basename(exe)]); await dorme(2000); } };
}
if (!instala(antigo)) { console.log('ERRO o instalador antigo não roda; sigo só com o novo'); instala(novo); } let exe = achaExe(); ok('achou o programa', !!exe, exe); if (!exe) process.exit(1); spawnSync('taskkill', ['/F', '/T', '/IM', path.basename(exe)]);
let p = await abre(exe); console.log('antigo:', p.chrome); await p.js("localStorage.setItem('hr_teste_base','guardado')"); ok('dado gravado', await p.js("localStorage.getItem('hr_teste_base')") === 'guardado'); await dorme(6000); await p.fecha();
instala(novo); exe = achaExe(); spawnSync('taskkill', ['/F', '/T', '/IM', path.basename(exe)]); const pr = spawnSync('powershell', ['-NoProfile', '-Command', `(Get-Item '${exe}').VersionInfo.ProductVersion`]).stdout.toString().trim(); ok('versão nova instalada', pr.startsWith(versao), pr);
p = await abre(exe); console.log('novo:', p.chrome); ok('dado continua depois de atualizar', await p.js("localStorage.getItem('hr_teste_base')") === 'guardado');
ok('tela carregou', await p.js("document.body.innerText.trim().length") > 20, (await p.js("location.href+' | '+document.title+' | '+document.body.innerText.trim().slice(0,90)")).replace(/\n/g, ' '));
const im = await p.js("(async()=>{const f=window.desktop?.impressoras;return f?JSON.stringify(await f()):''})()"); if (im) { const l = JSON.parse(im); ok('impressora padrão reconhecida', !l.length || l.some(x => x.isDefault), l.map(x => x.name + (x.isDefault ? '*' : '')).join(', ')); }
// barbearia: o WhatsApp do programa liga e gera o QR (sem parear com número nenhum)
if (await p.js("!!window.desktop?.zap")) { const z = await p.js(`(async()=>{try{await desktop.zap.ligar();for(let i=0;i<30;i++){const e=await desktop.zap.estado();if(e&&JSON.stringify(e).length>500)return 'qr';await new Promise(r=>setTimeout(r,1000))}return JSON.stringify(await desktop.zap.estado())}catch(e){return 'falhou '+e.message}})()`); ok('WhatsApp gera o QR', z === 'qr', z); await p.js('desktop.zap.desligar().then(()=>1,()=>0)'); }
// janelinha: do sistema (Pedido Certo imprime por ela) ou do Google (login com signInWithPopup precisa do retorno de window.open)
const local = await p.js("location.hostname==='localhost'"); ok('janelinha abre e conversa com a tela', await p.js(`(()=>{const w=window.open(${local ? "''" : "'https://hr-smart-barbearia.firebaseapp.com/__/auth/handler'"},'_blank','width=380,height=600');if(!w)return false;${local ? "w.document.write('<p>oi</p>');const r=w.document.body.innerText==='oi';w.close();return r" : 'const r=w.closed===false;setTimeout(()=>w.close(),3000);return r'}})()`));
await dorme(4000); await p.fecha(); console.log('problemas:', ruim); process.exit(ruim ? 1 : 0);
