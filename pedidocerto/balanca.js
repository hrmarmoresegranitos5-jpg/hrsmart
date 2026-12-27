/* Balança ligada no computador (Web Serial: programa do Windows, Chrome e Edge).
   Formato conferido nos manuais da Toledo (3 Fit, 3 Plus, 8217, 2095, 2098 C): o computador manda ENQ (05h) e ela responde
   STX + 5 caracteres + ETX. Números = peso em gramas; IIIII = mexendo; NNNNN = negativo; SSSSS = passou do limite.
   Na 3 Fit e na 3 Plus é o protocolo Prt3. Na Urano POP-S é o ProtF, que responde no mesmo formato.
   Nunca inventa peso: sem resposta, o valor some e a pessoa digita. */
window.PCBalanca = (() => {
  const K = 'pc_balanca', ENQ = new Uint8Array([5]), espera = ms => new Promise(r => setTimeout(r, ms));
  const TENTA = [[4800, 8, 'none'], [9600, 8, 'none'], [2400, 8, 'none'], [115200, 8, 'none'], [9600, 7, 'even'], [4800, 7, 'even'], [2400, 7, 'even'], [9600, 8, 'even'], [4800, 8, 'even'], [2400, 8, 'even']];
  const MODELOS = [['Toledo Prix 3 Fit', 'protocolo Prt3'], ['Toledo Prix 3 Plus', 'protocolo Prt3'], ['Toledo 8217', 'protocolo P05A ou igual'], ['Toledo 2095 e 2098 C', 'protocolo P05A ou igual'], ['Urano POP-S', 'protocolo ProtF']];
  let porta = null, leitor = null, buf = '', ligada = false, ocupada = false, falhas = 0, tirar = false, ult = { k: 'sem', g: 0 };
  const tem = () => !!(navigator.serial && navigator.serial.requestPort);
  const guarda = c => { try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) { } }, lembra = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } };

  // só vale quadro inteiro; pega o último que chegou
  function traduz(t) {
    const m = [...t.matchAll(/\x02(\d{5}|I{5}|N{5}|S{5})\x03/g)].pop(); if (!m) return null; const v = m[1];
    return v[0] === 'I' ? { k: 'mexe', g: 0 } : v[0] === 'N' ? { k: 'neg', g: 0 } : v[0] === 'S' ? { k: 'limite', g: 0 } : { k: 'ok', g: +v };
  }
  async function abre(p, [baudRate, dataBits, parity]) {
    await p.open({ baudRate, dataBits, parity, stopBits: 1, flowControl: 'none' }); buf = ''; const l = leitor = p.readable.getReader();
    (async () => { try { for (; ;) { const { value, done } = await l.read(); if (done) break; for (const b of value) buf += String.fromCharCode(b & 127); if (buf.length > 200) buf = buf.slice(-60); } } catch (e) { } finally { try { l.releaseLock(); } catch (e) { } } })();
  }
  async function fecha(p) { try { if (leitor) await leitor.cancel(); } catch (e) { } leitor = null; await espera(30); try { await p.close(); } catch (e) { } }
  async function pergunta(p, ms) {
    buf = ''; const w = p.writable.getWriter(); try { await w.write(ENQ); } finally { w.releaseLock(); }
    for (let t = 0; t < ms; t += 25) { await espera(25); const r = traduz(buf); if (r) return r; } return null;
  }
  async function acha(p) {
    const s = lembra(), l = s ? [s, ...TENTA.filter(x => String(x) !== String(s))] : TENTA;
    for (const c of l) { try { await abre(p, c); const r = await pergunta(p, 350) || await pergunta(p, 350); if (r) { porta = p; ligada = true; falhas = 0; tirar = false; ult = r; guarda(c); return true; } } catch (e) { } await fecha(p); }
    return false;
  }
  const naTela = () => ui.view === 'caixa' && ui.self && ui.self.on && !$('#modal').classList.contains('on');
  function caiu() { const era = ligada; ligada = false; ult = { k: 'sem', g: 0 }; if (porta) fecha(porta); porta = null; if (era && ui.self) { ui.self.g = ''; toast('A balança parou de responder. Digite o peso.'); if (naTela()) render(); } }

  // uma leitura por vez, só com a tela do self-service aberta e sem ninguém digitando
  async function volta() {
    if (!ligada || ocupada || !naTela() || ui.self.man) return; ocupada = true;
    try { const r = await pergunta(porta, 400); if (!r) { if (++falhas >= 4) caiu(); else if (falhas === 2) { ult = { k: 'mexe', g: 0 }; pinta(); } } else { falhas = 0; ult = r; if (r.k === 'ok' && r.g <= 5) tirar = false; pinta(); } } catch (e) { caiu(); }
    ocupada = false;
  }
  function pinta() {
    if (!naTela() || !ligada || ui.self.man) return; const g = ult.k === 'ok' && !tirar && ult.g > 5 ? ult.g : 0, b = $('#sfkg'), v = $('#sfval'), bt = $('#sfadd'), a = $('#sfbal'); ui.self.g = g ? String(g) : '';
    if (!b) return; b.textContent = (g / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 3 }) + ' kg'; v.textContent = brl(g / 1000 * S.loja.self.kg);
    if (bt) { bt.disabled = !g; bt.dataset.porque = tirar ? 'Tire o prato da balança' : 'Espere o peso parar'; } if (a) a.textContent = aviso();
  }
  const aviso = () => tirar ? 'Prato na conta. Tire da balança para pesar o próximo.' : ult.k === 'mexe' ? 'Esperando o peso parar…' : ult.k === 'neg' ? 'Peso negativo. Zere a balança.' : ult.k === 'limite' ? 'Passou do limite da balança.' : ult.g > 5 ? 'Peso lido da balança.' : 'Coloque o prato na balança.';

  function conectar() {
    if (ligada) { ui.self.man = 0; ui.self.g = ''; return render(); }
    modal(`<h3>Ligar a balança</h3>${tem() ? `<p>Ligue o cabo da balança neste computador e toque em Procurar.</p><button class="btn acc" style="width:100%;min-height:52px" id="balp">Procurar a balança</button>` : `<p>A balança funciona no computador, pelo programa do Windows, pelo Chrome ou pelo Edge. Neste aparelho, digite o peso.</p>`}
      <p id="balm" class="small" role="status" style="font-weight:700"></p><h3 style="margin-top:14px">Modelos compatíveis</h3>${MODELOS.map(m => `<div class="tot small"><span>${m[0]}</span><span class="mut">${m[1]}</span></div>`).join('')}
      <p class="mut small">O protocolo é escolhido no menu da própria balança. Tem outro modelo? Fale com a HR Smart antes de comprar o cabo.</p><button class="btn" style="width:100%;min-height:48px;margin-top:8px" onclick="closeModal()">Digitar o peso</button>`);
    const b = $('#balp'); if (b) b.onclick = async () => {
      let p; try { p = await navigator.serial.requestPort(); } catch (e) { return void ($('#balm').textContent = 'Nenhuma balança escolhida.'); }
      b.disabled = true; b.textContent = 'Procurando…'; const ok = await acha(p), m = $('#balm');
      if (ok) { ui.self.man = 0; closeModal(); log('Ligou a balança no caixa'); save(); return toast('Balança ligada'); }
      if (m) m.textContent = 'O cabo foi achado, mas a balança não respondeu. Confira se ela está ligada e o protocolo da lista abaixo.'; b.disabled = false; b.textContent = 'Procurar de novo';
    };
  }
  // já autorizada antes: liga sozinha ao abrir o sistema
  async function religa() { if (!tem() || ligada || !lembra()) return; try { const [p] = await navigator.serial.getPorts(); if (p && await acha(p) && naTela()) render(); } catch (e) { } }
  if (navigator.serial && navigator.serial.addEventListener) { navigator.serial.addEventListener('disconnect', e => { if (!porta || e.target === porta || e.port === porta) caiu(); }); navigator.serial.addEventListener('connect', () => setTimeout(religa, 800)); }
  setInterval(volta, 300);
  return { traduz, conectar, religa, aviso, tem, MODELOS, ligada: () => ligada, usada: () => { if (ligada && ui.self && !ui.self.man) tirar = true; } };
})();
