// Tamanho dos botões "Toque para vender" (Ajustes › Botões de vender), na padaria e no mercadinho.
// Uso, na raiz: python3 -m http.server 8765 e node testes/botoes-vender.mjs [pasta dos prints]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const P = process.argv[2] || ''; let ruim = 0; const diz = (ok, ...a) => { if (!ok) ruim++; console.log(ok ? 'ok  ' : 'ERRO', ...a); };
const b = await chromium.launch();
const caso = async (tipo, w, h, cor) => {
  const cel = w < 500, n = `${tipo} ${cel ? 'celular' : 'notebook'} ${cor}`, er = [];
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: P ? 2 : 1, serviceWorkers: 'block', isMobile: cel, hasTouch: cel, colorScheme: cor, timezoneId: 'America/Bahia' });
  await c.addInitScript(() => localStorage.setItem('mc_vivo', '0'));
  const g = await c.newPage(); g.setDefaultTimeout(8000); g.on('pageerror', e => er.push(String(e).slice(0, 200)));
  await g.route('**/js/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('mercadinho/js/app.js', 'utf8') + '\n;VIVO._ini=true;window.T={S,fecharTudo,ir,cfg,PG};' }));
  const foto = x => P && g.screenshot({ path: `${P}/${tipo}-${cel ? 'celular' : 'notebook'}-${cor}-${x}.jpg`, type: 'jpeg', quality: 80 });
  const vai = async x => { await g.evaluate(x => { sessionStorage.setItem('mc_admin', '1'); T.S.tour = null; document.querySelector('#tour')?.remove(); T.fecharTudo(); T.ir(x); }, x); await g.waitForTimeout(900); };
  const mede = () => g.evaluate(() => { const r = document.querySelector('#rapidos .rap').getBoundingClientRect(), f = document.querySelector('#rapidos .rap .mini').getBoundingClientRect(); return { l: Math.round(r.width), a: Math.round(r.height), foto: Math.round(f.height), nome: parseFloat(getComputedStyle(document.querySelector('#rapidos .rap span:not(.mini)')).fontSize), sobra: document.documentElement.scrollWidth - innerWidth, preco: [...document.querySelectorAll('#rapidos .rap small')].every(e => e.scrollWidth <= e.clientWidth + 1) }; });
  await g.goto(`http://localhost:8765/mercadinho/index.html?demo&tipo=${tipo}&loja=Loja%20Modelo`); await g.waitForTimeout(2500); await g.click('text=Entrar e testar'); await g.waitForTimeout(3500);
  await vai('vender'); const antes = await mede(); diz(!await g.locator('#rapidos.grandes').count(), n, 'vem no tamanho normal', JSON.stringify(antes));
  await vai('ajustes'); diz(await g.getAttribute('[data-bv="normal"]', 'aria-checked') === 'true', n, 'Ajustes mostra Normal');
  await g.click('[data-bv="grande"]'); await g.waitForTimeout(700); diz(await g.getAttribute('[data-bv="grande"]', 'aria-checked') === 'true', n, 'Grande marcado');
  await g.locator('.bv-tam').evaluate(e => e.scrollIntoView({ block: 'center' })); await g.waitForTimeout(300); await foto('ajustes');
  await vai('vender'); const d = await mede(); diz(d.l > antes.l && d.a > antes.a && d.foto > antes.foto && d.nome > antes.nome, n, 'botões maiores', JSON.stringify(d)); diz(d.sobra <= 0 && d.preco, n, 'nada cortado nem saindo da tela');
  const un = g.locator('#rapidos .rap').filter({ hasNotText: '/' }); await (await un.count() ? un : g.locator('#rapidos .rap')).first().click(); await g.waitForTimeout(600); if (await g.locator('[data-q="2"]').count()) await g.locator('[data-q="2"]').first().click(); await g.waitForTimeout(700);
  if (await g.locator('#psI').count()) { await g.fill('#psI', '10'); await g.click('[data-ps]'); await g.waitForTimeout(700); }   // vendido por quilo
  diz(await g.evaluate(() => T.S.carrinho.length > 0), n, 'o toque lança na venda'); await foto('vender');
  await g.reload(); await g.waitForTimeout(4500); if (await g.locator('text=Entrar e testar').count()) { await g.click('text=Entrar e testar'); await g.waitForTimeout(3000); }
  diz(await g.evaluate(() => T.cfg().botoesVenda) === 'grande', n, 'continua grande depois de abrir de novo');
  if (!cel) { await g.evaluate(() => { localStorage.setItem('mc_pdv', '1'); }); await vai('vender'); const q = await g.evaluate(() => ({ pdv: document.body.classList.contains('modo-pdv'), fim: document.querySelector('#btFin').getBoundingClientRect().bottom <= innerHeight, itens: Math.round(document.querySelector('#itens').getBoundingClientRect().height) })); diz(q.pdv && q.fim, n, 'Modo PDV com Finalizar à vista', JSON.stringify(q)); await foto('pdv'); await g.evaluate(() => { localStorage.removeItem('mc_pdv'); document.body.classList.remove('modo-pdv'); }); }
  await vai('ajustes'); await g.click('[data-bv="normal"]'); await g.waitForTimeout(700); await vai('vender'); const v = await mede(); diz(v.l === antes.l && v.a === antes.a, n, 'volta ao normal igual a antes');
  diz(!er.length, n, 'sem erro', er.join(' | ')); await c.close();
};
// quatro por vez: rápido sem engasgar a máquina
const casos = ['padaria', 'mercadinho'].flatMap(t => [[t, 1366, 768, 'light'], [t, 390, 844, 'dark'], [t, 390, 844, 'light'], [t, 1366, 768, 'dark']]);
await Promise.all([0, 1, 2, 3].map(async () => { for (let x; (x = casos.shift());) await caso(...x).catch(e => diz(false, x.join(' '), String(e).slice(0, 300))); }));
await b.close(); console.log(ruim ? `${ruim} erro(s)` : 'tudo certo'); process.exit(ruim ? 1 : 0);
