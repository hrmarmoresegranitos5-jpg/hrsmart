// Teste de carga do servidor da loja (notebook) — uma "sexta cheia" acelerada.
// Liga o servidor.js de verdade e simula os aparelhos falando com ele do mesmo jeito que o index.html
// (PUT /api/estado com a versão base + avisos ao vivo por /api/eventos).
// Uso: node teste/carga-loja.js [segundos=90] [fotosKB=1200]
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { iniciar, ipsDaRede } = require('../servidor');

const DUR = (Number(process.argv[2]) || 90) * 1000;
const FOTOS_KB = Number(process.argv[3] ?? 1200);
let s = 7; const sorte = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(sorte() * a.length)];
const espera = ms => new Promise(r => setTimeout(r, ms));
const t0 = Date.now(), rel = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';

const PRODUTOS = ['Pastel de carne', 'Pastel de queijo', 'X-Bacon', 'X-Tudo', 'Coca 2L', 'Suco de laranja', 'Batata média', 'Açaí 500'];
// mesma conta do index.html (pcAplica)
const pcCh = x => x && typeof x === 'object' && !Array.isArray(x) ? (x.id != null ? 'i' + x.id : x.n != null ? 'n' + x.n : null) : null;
function aplica(b, d) { const r = { ...b }; for (const k of d.fora || []) delete r[k]; for (const [k, m] of Object.entries(d.mud || {})) { if ('v' in m) { r[k] = m.v; continue; } const out = (Array.isArray(r[k]) ? r[k] : []).slice(), idx = new Map(out.map((x, i) => [pcCh(x), i])); for (const x of m.set || []) { const i = idx.get(pcCh(x)); if (i != null) out[i] = x; else { idx.set(pcCh(x), out.length); out.push(x); } } const del = new Set(m.del || []); let fin = out.filter(x => !del.has(pcCh(x))); if (m.ordem) { const mp = new Map(fin.map(x => [pcCh(x), x])); fin = m.ordem.map(c => mp.get(c)).filter(Boolean); } r[k] = fin; } return r; }
const trafego = { diffs: 0, puxou: 0, put: 0, putBytes: 0, eventos: 0, eventoBytes: 0, r409: 0, erros: 0 };

(async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-carga-'));
  const srv = await iniciar({ pastaDados: pasta, pastaApp: path.join(__dirname, '../app'), pastaVendor: pasta, porta: 18090 });
  const porta = srv.porta(), lan = (ipsDaRede()[0] || {}).ip;
  if (!lan) { console.log('Sem IP de rede para simular os celulares dos clientes.'); process.exit(2); }
  const chave = srv.chave();

  // ── Um aparelho, falando igual ao index.html ──
  const criados = new Map(); let recusados = 0, entregas = 0;
  class Aparelho {
    constructor(nome, equipe) { this.nome = nome; this.equipe = equipe; this.host = equipe ? '127.0.0.1' : lan; this.S = null; this.base = 0; this.baseTxt = null; this.indo = false; this.sujo = false; this.perdidas = 0; }
    pedir(met, rota, corpo) {
      return new Promise((ok, erro) => {
        const dados = corpo ? JSON.stringify(corpo) : null;
        if (dados) { trafego.put++; trafego.putBytes += dados.length; }
        const req = http.request({ host: this.host, port: porta, path: rota, method: met, headers: { 'Content-Type': 'application/json', ...(this.equipe ? { Cookie: 'pc_equipe=' + chave } : this.ck ? { Cookie: this.ck } : {}) } }, res => {
          (res.headers['set-cookie'] || []).forEach(c => { this.ck = (this.ck ? this.ck + '; ' : '') + c.split(';')[0]; }); if (rota[1] !== 'a') { res.resume(); return res.on('end', ok); }
          let b = ''; res.setEncoding('utf8'); res.on('data', c => b += c); res.on('end', () => { try { ok({ status: res.statusCode, txt: b, d: JSON.parse(b) }); } catch (e) { erro(e); } });
        });
        req.on('error', erro); if (dados) req.write(dados); req.end();
      });
    }
    async puxar() { const r = await this.pedir('GET', '/api/estado'); if (!this.indo && !this.sujo && r.d.ver > this.base) this.adotar(r.d); }
    adotar(d, txt) { this.base = d.ver; if (d.estado) { this.S = d.estado; this.baseTxt = txt || JSON.stringify(d.estado); } }
    async ligar() {
      if (!this.equipe) { if (this.mesa) await this.pedir('GET', '/m/M' + this.mesa); await this.pedir('GET', '/'); }   // cliente: lê o QR e abre o cardápio
      const r = await this.pedir('GET', '/api/estado'); this.adotar(r.d, JSON.stringify(r.d.estado));
      await new Promise(ok => {
        http.get({ host: this.host, port: porta, path: '/api/eventos', headers: { Cookie: this.equipe ? 'pc_equipe=' + chave : this.ck } }, res => {
          res.setEncoding('utf8'); let buf = ''; ok();
          res.on('data', c => {
            buf += c; let i;
            while ((i = buf.indexOf('\n\n')) >= 0) {
              const bloco = buf.slice(0, i); buf = buf.slice(i + 2);
              if (!bloco.startsWith('data: ')) continue;
              trafego.eventos++; trafego.eventoBytes += bloco.length;
              const txt = bloco.slice(6), d = JSON.parse(txt);
              if (this.gaveta || this.indo || this.sujo || d.ver <= this.base) continue;
              if (d.estado) { this.base = d.ver; this.S = d.estado; this.baseTxt = JSON.stringify(d.estado); continue; }
              if (this.equipe && d.de === this.base) { this.S = aplica(this.S, d); this.base = d.ver; this.baseTxt = JSON.stringify(this.S); trafego.diffs++; }
              else { trafego.puxou++; this.puxar(); }
            }
          });
        });
      });
    }
    // igual ao pcEnviar(): um envio por vez; o que mudar no meio vai no próximo
    async mudar(fn) { if (!this.S) return false; fn(this.S); await this.enviar(); return true; }
    async enviar() {
      if (this.indo) { this.sujo = true; return; }
      this.indo = true;
      try {
        do {
          this.sujo = false;
          const r = await this.pedir('PUT', '/api/estado', { base: this.base, estado: this.S, ...(this.mandarBase ? { baseEstado: JSON.parse(this.baseTxt) } : {}) });
          if (r.status === 409) {
            trafego.r409++;
            if (process.env.REBASE === '1' && this.equipe && !this.mandarBase && this.baseTxt) { this.mandarBase = true; this.sujo = true; continue; } // nova versão: manda a base junto
            this.perdidas++; this.mandarBase = false; this.adotar(r.d); break; // versão antiga: a ação se perde
          }
          this.mandarBase = false;
          if (r.status !== 200) { trafego.erros++; break; }
          for (const x of r.d.recusas || []) { recusados++; criados.delete(x.id); }   // ex.: a mesa fechou no meio; o cliente é avisado
          if (!this.sujo) this.adotar(r.d, r.txt.length ? JSON.stringify(r.d.estado) : null);
        } while (this.sujo);
      } catch (e) { trafego.erros++; } finally { this.indo = false; }
    }
  }

  // ── Estado inicial: loja com 15 mesas, cardápio e (opcional) fotos da marca ──
  const dono = new Aparelho('dono', true); await dono.ligar();
  const img = {}; for (let i = 0; i < Math.round(FOTOS_KB / 40); i++) img['f' + i] = 'data:image/jpeg;base64,' + 'A'.repeat(40 * 1024);
  dono.S = { loja: { nome: 'Lanchonete Teste', modulos: { libcel: false } }, produtos: PRODUTOS.map((n, i) => ({ id: 'p' + i, nome: n, preco: 10 + i, setor: 'cozinha', grupos: [] })), bairros: [], cupons: [], garcons: [], rascunhos: {}, mesas: Array.from({ length: 15 }, (_, i) => ({ n: i + 1, codigo: 'M' + (i + 1), status: 'livre' })),
    pedidos: [], chamados: [], pagamentos: [], vendas: [], clientes: {}, registro: [], seq: 0, marca: FOTOS_KB ? { img } : undefined };
  await dono.enviar();

  const gar = [new Aparelho('garçom 1', true), new Aparelho('garçom 2', true)], coz = new Aparelho('cozinha', true), caixa = new Aparelho('caixa', true);
  const ents = [1, 2, 3].map(i => new Aparelho('entregador ' + i, true));
  for (const a of [...gar, coz, caixa, ...ents]) await a.ligar();

  //  // id -> { tipo, itens }
  const novoId = S => { let n; do { n = 100000 + Math.floor(Math.random() * 900000); } while (S.pedidos.some(p => p.id === n)); return n; };
  const itensAleat = () => Array.from({ length: 1 + Math.floor(sorte() * 3) }, () => { const k = Math.floor(sorte() * PRODUTOS.length); return { pid: 'p' + k, nome: PRODUTOS[k], preco: 10 + k, adics: [], tirar: [], obs: '', setor: 'cozinha', qtd: 1 + Math.floor(sorte() * 2), status: 'novo' }; });
  let fim = false; const tarefas = [];

  // Mesas: chega um grupo, o garçom abre a mesa, 1–3 celulares do grupo pedem pelo QR, o garçom lança mais, o caixa fecha
  async function grupo(n) {
    const g = pick(gar);
    await g.mudar(S => { const m = S.mesas.find(x => x.n === n); m.status = 'aberta'; m.abertaEm = Date.now(); });
    const fones = Array.from({ length: 1 + Math.floor(sorte() * 3) }, (_, i) => new Aparelho('mesa ' + n + ' cel ' + i, false));
    for (const f of fones) { f.mesa = n; await f.ligar(); }
    const fim_ = Date.now() + 8000 + sorte() * 15000;
    while (Date.now() < fim_ && !fim) {
      const quem = sorte() < 0.7 ? pick(fones) : g;
      if (quem.S && (quem.S.mesas.find(x => x.n === n) || { status: 'livre' }).status !== 'livre') {
        await quem.mudar(S => { const id = novoId(S), itens = itensAleat(); S.pedidos.push({ id, tipo: 'mesa', mesa: n, em: Date.now(), itens }); criados.set(id, { tipo: 'mesa', itens: itens.length, por: quem.nome }); });
      }
      await espera(1500 + sorte() * 3000);
    }
    await caixa.mudar(S => { S.pagamentos.push({ id: 'pg' + n + '-' + Date.now(), mesa: n, valor: 50, forma: 'pix', em: Date.now() }); S.mesas.find(x => x.n === n).status = 'livre'; });
  }
  // Delivery pelo cardápio online (cliente de fora, sem a chave da equipe)
  async function delivery() {
    if (++entregas > 25) return;   // aqui todos saem do mesmo endereço, e o notebook segura mais de 30 por aparelho
    const c = new Aparelho('delivery', false); await c.ligar();
    await c.mudar(S => { const id = novoId(S), itens = itensAleat(); S.pedidos.push({ id, tipo: 'delivery', em: Date.now(), etapa: 'recebido', modo: 'retirada', pag: 'Dinheiro', cliente: { nome: 'Cliente', tel: '74999990000', consentimento_em: 1 }, itens }); criados.set(id, { tipo: 'delivery', itens: itens.length, por: 'online' }); });
  }

  tarefas.push((async () => { // chegada de grupos e deliveries durante a noite
    while (!fim) {
      const livre = caixa.S && caixa.S.mesas.filter(m => m.status === 'livre').map(m => m.n);
      if (livre && livre.length && sorte() < 0.6) tarefas.push(grupo(pick(livre)));
      if (sorte() < 0.8) tarefas.push(delivery());
      await espera(400 + sorte() * 900);
    }
  })());
  tarefas.push((async () => { while (!fim) { // cozinha marca o que ficou pronto
    await coz.mudar(S => { for (const p of S.pedidos) for (const i of p.itens || []) if (i.status === 'novo' && sorte() < 0.5) i.status = 'pronto'; for (const p of S.pedidos) if (p.tipo === 'delivery' && p.etapa === 'recebido' && (p.itens || []).every(i => i.status === 'pronto')) p.etapa = 'pronto'; });
    await espera(700); } })());
  for (const e of ents) tarefas.push((async () => { while (!fim) { // entregadores
    await e.mudar(S => { const p = S.pedidos.find(x => x.tipo === 'delivery' && x.etapa === 'pronto' && !x.entregador); if (p) { p.entregador = e.nome; p.etapa = 'saiu'; } });
    await e.mudar(S => { for (const p of S.pedidos) if (p.entregador === e.nome && p.etapa === 'saiu' && sorte() < 0.4) p.etapa = 'entregue'; });
    await espera(900 + sorte() * 900); } })());

  // Celular do garçom esquecido na gaveta: para de receber avisos por 25 s e depois lança um pedido com dados velhos
  const gaveta = new Aparelho('garçom (celular na gaveta)', true); await gaveta.ligar();
  let gavetaOk = null;
  tarefas.push((async () => { await espera(5000); gaveta.gaveta = true; await espera(25000); const antes = trafego.r409;
    let id; await gaveta.mudar(S => { id = novoId(S); S.pedidos.push({ id, tipo: 'mesa', mesa: 1, em: Date.now(), itens: [{ nome: 'Pastel de carne', qtd: 1, status: 'novo' }] }); criados.set(id, { tipo: 'mesa', itens: 1, por: 'garçom da gaveta' }); });
    gaveta.gaveta = false; gavetaOk = { r409: trafego.r409 - antes, id }; })());
  console.log(`Sexta cheia acelerada: ${DUR / 1000}s, fotos da marca ${FOTOS_KB} KB, ${process.env.REBASE === '1' ? 'COM' : 'sem'} reenvio com base…`);
  await espera(DUR); fim = true;
  await Promise.allSettled(tarefas); await espera(2500);
  // termina o que estiver na cozinha/entrega para conferir
  for (let k = 0; k < 6; k++) { await coz.mudar(S => { for (const p of S.pedidos) for (const i of p.itens || []) i.status = 'pronto'; }); await espera(300); }

  const S = srv.estado();
  const noServ = new Map(); let dup = 0; for (const p of S.pedidos) { if (noServ.has(p.id)) dup++; noServ.set(p.id, p); }
  let perdidos = 0, misturados = 0; const exPerd = [];
  for (const [id, c] of criados) { const p = noServ.get(id); if (!p) { perdidos++; if (exPerd.length < 3) exPerd.push(c.por); } else if ((p.itens || []).length !== c.itens || p.tipo !== c.tipo) misturados++; }
  const todos = [dono, ...gar, coz, caixa, ...ents, gaveta];
  const tamEstado = JSON.stringify(S).length;
  await espera(1500);
  const iguais = todos.filter(a => JSON.stringify(a.S) === JSON.stringify(S)).length;
  console.log('\n══ RESULTADO ══');
  console.log(`Pedidos feitos pelos aparelhos: ${criados.size} · no notebook: ${noServ.size} · perdidos: ${perdidos}${exPerd.length ? ' (ex.: ' + exPerd.join(', ') + ')' : ''} · recusados com aviso: ${recusados} · duplicados: ${dup} · misturados: ${misturados}`);
  console.log(`Respostas "versão antiga" (409): ${trafego.r409} · ações perdidas na equipe: ${todos.reduce((a, x) => a + x.perdidas, 0)} · erros: ${trafego.erros}`);
  console.log(`Tamanho dos dados da loja no fim: ${(tamEstado / 1024).toFixed(0)} KB`);
  console.log(`Envios dos aparelhos: ${trafego.put} (${(trafego.putBytes / 1048576).toFixed(1)} MB) · avisos do notebook: ${trafego.eventos} (${(trafego.eventoBytes / 1048576).toFixed(1)} MB)`);
  console.log(`Aparelhos da equipe com os dados iguais aos do notebook no fim: ${iguais}/${todos.length} · avisos só com a mudança: ${trafego.diffs} · pediram tudo de novo: ${trafego.puxou}`);
  console.log(`Por aparelho, em média, recebido: ${(trafego.eventoBytes / Math.max(1, trafego.eventos) / 1024).toFixed(0)} KB por aviso`);
  if (gavetaOk) console.log(`Celular da gaveta: voltou ${gavetaOk.r409 ? 'muito atrasado (' + gavetaOk.r409 + 'x "versão antiga")' : 'sem atraso'} e o pedido dele ${noServ.has(gavetaOk.id) ? 'ENTROU' : 'SE PERDEU'}`);
  srv.fechar(); process.exit(0);
})();
