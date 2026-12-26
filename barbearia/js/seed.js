// Dados de exemplo do modo demonstração (só roda quando o Firebase ainda não foi configurado)
import { DB } from './db.js?v=196';
import { hoje, addDays, horarioDoDia, celulas, slotId, toMin, toHM, novoId, parseYmd, HORARIO_PADRAO, diasEntre, pad } from './core.js?v=178';

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Horário da Bittencourtt: segunda a sábado, das 8h às 19h (último horário 18:30), domingo fechado
const HORARIO_BITT = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, { aberto: d !== 0, ini: '08:00', fim: '19:00' }]));
export async function seedDemo() {
  const R = rng(2016), pick = a => a[Math.floor(R() * a.length)];
  const M = window.DemoMarca, bid = M.bid;
  const bar = M.troca({
    nome: 'Bittencourtt Barbershop', donoNome: 'Hugo Bittencourtt', pagEquipe: { dia: 5 }, logo: 'img/logo.png', whatsapp: '5574991258919', cidade: 'Pilão Arcado - BA', endereco: '',
    instagram: 'bittencourtt_barbershop', horarios: HORARIO_BITT, intervalo: 30,
    pausa: { ativo: false, ini: '12:00', fim: '13:00' }, folgas: [],
    fidelidade: { ativo: true, meta: 10 },
    online: { ativo: true, autoConfirmar: false, diasMax: 15, antecedenciaMin: 30 },
    ...(M.bitt ? {} : { nome: M.nome, logo: M.logo, cor: M.cor, whatsapp: '5574900000000', cidade: M.cidade, instagram: '' }),
  });
  await DB.criarBarbearia(bid, bar, 'hugo');
  DB.bid = bid;

  const barbeiros = M.troca([
    { id: 'hugo', nome: 'Hugo Bittencourtt', comissao: 0, cor: '#c9a35b', ativo: true, ordem: 1 },
    { id: 'b2', nome: 'Cassio Bittencourtt', comissao: 50, cor: '#5b8dc9', ativo: true, ordem: 2 },
  ]);
  // Serviços e preços da tabela da Bittencourtt (planilha do caixa, dez/2026). Os tempos são a base enquanto o sistema aprende.
  const servicos = [
    { id: 's1', nome: 'Corte', preco: 25, duracao: 25, ordem: 1 },
    { id: 's3', nome: 'Corte + Barba', preco: 40, duracao: 35, ordem: 2 },
    { id: 's5', nome: 'Corte + Sobrancelha', preco: 28, duracao: 30, ordem: 3 },
    { id: 's2', nome: 'Barba + Pezinho', preco: 25, duracao: 20, ordem: 4 },
    { id: 's7', nome: 'Gradativa', preco: 35, duracao: 40, ordem: 5 },
    { id: 's8', nome: 'Luzes', preco: 35, duracao: 60, ordem: 6 },
    { id: 's4', nome: 'Platinado', preco: 120, duracao: 120, ordem: 7 },
    { id: 's12', nome: 'Matização', preco: 25, duracao: 40, ordem: 8 },
    { id: 's6', nome: 'Pigmentação', preco: 15, duracao: 20, ordem: 9 },
    { id: 's10', nome: 'Relaxamento', preco: 25, duracao: 40, ordem: 10 },
    { id: 's13', nome: 'Hidratação', preco: 15, duracao: 20, ordem: 11 },
    { id: 's11', nome: 'Barboterapia', preco: 50, duracao: 30, ordem: 12 },
    { id: 's14', nome: 'Limpeza facial', preco: 30, duracao: 30, ordem: 13 },
    { id: 's9', nome: 'Penteado', preco: 35, duracao: 30, ordem: 14 },
    { id: 's15', nome: 'Corte feminino', preco: 30, duracao: 40, ordem: 15 },
    { id: 's16', nome: 'Escova', preco: 15, duracao: 30, ordem: 16 },
  ];
  // Produtos e preços do cardápio da Bittencourtt (o custo é estimado, só pro relatório de lucro da demonstração)
  const produtos = [
    { id: 'p1', nome: 'Pomada', categoria: 'Barba e cabelo', preco: 26, custo: 14, estoque: 8, minimo: 3 },
    { id: 'p2', nome: 'Óleo para barba', categoria: 'Barba e cabelo', preco: 36, custo: 20, estoque: 5, minimo: 2 },
    { id: 'p3', nome: 'Óleo capilar', categoria: 'Barba e cabelo', preco: 36, custo: 20, estoque: 4, minimo: 2 },
    { id: 'p4', nome: 'Removedor de caspa', categoria: 'Barba e cabelo', preco: 46, custo: 26, estoque: 2, minimo: 3 },
    // freezer (bebidas que o cliente pega)
    { id: 'p10', nome: 'Água', categoria: 'Bebidas', preco: 3, custo: 1.2, estoque: 18, minimo: 6, vitrine: false },
    { id: 'p11', nome: 'Coca-Cola lata', categoria: 'Bebidas', preco: 5, custo: 2.8, estoque: 14, minimo: 6, vitrine: false },
    { id: 'p14', nome: 'Guaraná lata', categoria: 'Bebidas', preco: 4, custo: 2.3, estoque: 10, minimo: 6, vitrine: false },
    { id: 'p18', nome: 'Refrigerante 200 ml', categoria: 'Bebidas', preco: 2, custo: 1, estoque: 12, minimo: 6, vitrine: false },
    { id: 'p15', nome: 'Suco', categoria: 'Bebidas', preco: 4, custo: 2, estoque: 8, minimo: 4, vitrine: false },
    { id: 'p19', nome: 'Suco de pacote', categoria: 'Bebidas', preco: 3, custo: 1.4, estoque: 10, minimo: 4, vitrine: false },
    { id: 'p17', nome: 'Todinho', categoria: 'Bebidas', preco: 3, custo: 1.6, estoque: 6, minimo: 4, vitrine: false },
    { id: 'p16', nome: 'Cerveja Império', categoria: 'Bebidas', preco: 10, custo: 5.5, estoque: 6, minimo: 6, vitrine: false },
    { id: 'p12', nome: 'Cerveja Heineken', categoria: 'Bebidas', preco: 12, custo: 6.5, estoque: 4, minimo: 6, vitrine: false },
    { id: 'p13', nome: 'Red Bull', categoria: 'Bebidas', preco: 12, custo: 7, estoque: 6, minimo: 3, vitrine: false },
    { id: 'p20', nome: 'Bolinho', categoria: 'Lanches', preco: 2, custo: 1, estoque: 12, minimo: 5, vitrine: false },
    { id: 'p21', nome: 'Batom (chocolate)', categoria: 'Lanches', preco: 2, custo: 1, estoque: 0, minimo: 5, vitrine: false },
    // perfumes árabes (preços de exemplo)
    { id: 'p5', nome: 'Bidaya Blind Ecstasy 100 ml', categoria: 'Perfumes', desc: 'doce e marcante', preco: 199, custo: 120, estoque: 4, minimo: 2, vitrine: true },
    { id: 'p6', nome: 'Lattafa Asad 100 ml', categoria: 'Perfumes', desc: 'amadeirado e especiado, bom pra noite', preco: 220, custo: 135, estoque: 3, minimo: 2, vitrine: true },
    { id: 'p7', nome: 'Lattafa Khamrah 100 ml', categoria: 'Perfumes', desc: 'adocicado, canela e baunilha', preco: 260, custo: 160, estoque: 2, minimo: 2, vitrine: true },
    { id: 'p8', nome: 'Al Wataniah Sabah Al Ward 100 ml', categoria: 'Perfumes', desc: 'floral e suave', preco: 180, custo: 105, estoque: 5, minimo: 2, vitrine: true },
    { id: 'p9', nome: 'Armaf Club de Nuit Intense 105 ml', categoria: 'Perfumes', desc: 'cítrico e amadeirado, dia a dia', preco: 280, custo: 175, estoque: 0, minimo: 1, vitrine: true },
  ];
  const nomes = ['Bruno César', 'Ricardo Luiz', 'Matheus Alves', 'João Pedro', 'Carlos Henrique', 'Daniel Souza', 'Rafael Lima', 'Lucas Gabriel', 'Felipe Rocha', 'Gustavo Nunes', 'Pedro Henrique', 'Thiago Santos', 'Vinícius Costa', 'André Luiz', 'Igor Matos', 'Diego Ferreira', 'Samuel Oliveira', 'Erick Gomes'];
  const clientes = nomes.map((n, i) => ({
    id: 'c' + i, nome: n, tel: '7499' + String(1000000 + Math.floor(R() * 8999999)),
    nasc: i % 5 === 0 ? `199${i % 10}-12-${String(10 + i).padStart(2, '0')}` : '',
    visitas: 0, totalGasto: 0, selos: 0, ultimaVisita: '', criadoEm: addDays(hoje(), -60),
  }));
  const sumidos = new Set(['c14', 'c15', 'c16', 'c17']);

  const ops = [];
  barbeiros.forEach(b => ops.push({ op: 'set', col: 'barbeiros', id: b.id, data: b }));
  servicos.forEach(s => ops.push({ op: 'set', col: 'servicos', id: s.id, data: { ...s, ativo: true } }));

  const pesos = ['s1', 's1', 's1', 's1', 's3', 's3', 's3', 's5', 's5', 's2', 's1', 's7', 's6', 's4', 's11'];
  const formas = ['pix', 'pix', 'pix', 'dinheiro', 'dinheiro', 'debito', 'credito'];
  const H = hoje(), agora = new Date().getHours() * 60 + new Date().getMinutes();
  const ags = [], usadosDia = {};
  const iniMesAnt = (() => { const d = parseYmd(H); d.setDate(1); d.setMonth(d.getMonth() - 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`; })();
  for (let k = -diasEntre(iniMesAnt, H); k <= 4; k++) {
    const d = addDays(H, k), h = horarioDoDia(bar, d);
    if (!h.aberto) continue;
    for (const b of barbeiros) {
      const ocup = new Set();
      const n = k > 0 ? 2 + Math.floor(R() * 3) : k === 0 ? 7 + Math.floor(R() * 3) : 5 + Math.floor(R() * 6);
      for (let j = 0; j < n; j++) {
        const sid = pick(pesos), s = servicos.find(x => x.id === sid);
        const lista = [s];
        const dur = lista.reduce((a, x) => a + x.duracao, 0);
        const ini = toMin(h.ini), fim = toMin(h.fim), cand = [];
        for (let m = ini; m + dur <= fim; m += 30) { let ok = true; for (const c of celulas(bar, toHM(m), dur)) if (ocup.has(c)) ok = false; if (ok) cand.push(toHM(m)); }
        if (!cand.length) break;
        // hoje: a maioria já feita antes de agora, pra demonstração mostrar caixa e comissões cheios
        const antes = k === 0 ? cand.filter(c => toMin(c) + dur <= agora) : [];
        const hora = antes.length && R() < .75 ? pick(antes) : pick(cand); celulas(bar, hora, dur).forEach(c => ocup.add(c));
        let cli = pick(clientes), tent = 0; while ((sumidos.has(cli.id) || (usadosDia[d] || new Set()).has(cli.id)) && tent++ < 50) cli = pick(clientes);
        (usadosDia[d] = usadosDia[d] || new Set()).add(cli.id);
        const valor = lista.reduce((a, x) => a + x.preco, 0);
        let status = 'confirmado';
        const m = toMin(hora);
        if (k < 0 || (k === 0 && m + dur <= agora)) status = R() < .08 ? 'faltou' : 'concluido';
        else if (k === 0 && m <= agora) status = 'atendendo';
        else if (R() < .1) status = 'pendente';
        const ag = {
          id: novoId() + j, data: d, hora, duracao: dur, barbeiroId: b.id, clienteId: cli.id, clienteNome: cli.nome, clienteTel: cli.tel,
          servicos: lista.map(x => ({ id: x.id, nome: x.nome, preco: x.preco, duracao: x.duracao })), valor, status,
          origem: status === 'pendente' || R() < .3 ? 'online' : 'balcao', criadoEm: new Date(parseYmd(d).getTime() - 864e5).toISOString(),
        };
        if (status === 'concluido') { // tempo real do corte (cada barbeiro tem seu ritmo) → o sistema aprende com isso
          const T = { s1: [24, 28], s2: [18, 22], s3: [33, 38], s4: [110, 125], s5: [27, 31], s6: [18, 22], s7: [38, 44], s11: [28, 33] };
          const real = lista.reduce((t, x) => t + (T[x.id]?.[b.id === 'hugo' ? 0 : 1] || x.duracao), 0) * (0.88 + R() * 0.24);
          const ini = new Date(parseYmd(d)); ini.setHours(0, toMin(hora) + Math.floor(R() * 7), 0, 0);
          ag.inicioReal = ini.toISOString(); ag.fimReal = new Date(ini.getTime() + Math.round(real) * 6e4).toISOString();
          const prods = R() < .15 ? [{ id: 'p1', nome: 'Pomada', preco: 26, custo: 14, qtd: 1 }] : [];
          const total = valor + prods.reduce((a, p) => a + p.preco * p.qtd, 0);
          ag.pagamento = { forma: pick(formas), total, servicosTotal: valor, produtos: prods, desconto: 0, comissao: valor * b.comissao / 100 };
          cli.visitas++; cli.totalGasto += total; cli.selos = (cli.selos + 1) % 10; if (d > cli.ultimaVisita) cli.ultimaVisita = d;
        }
        ags.push(ag);
      }
    }
  }
  // Hoje: cada barbeiro já está cortando alguém agora (se a barbearia estiver aberta), pra demonstração ficar realista
  { const hd = horarioDoDia(bar, H);
    if (hd.aberto && agora >= toMin(hd.ini) && agora < toMin(hd.fim) - 20) for (const b of barbeiros) {
      if (ags.some(a => a.data === H && a.barbeiroId === b.id && a.status === 'atendendo')) continue;
      const ini = Math.floor(agora / 30) * 30, dur = ini + 30 - agora >= 10 ? 30 : 60, fim = ini + dur;
      for (let i = ags.length - 1; i >= 0; i--) { const a = ags[i]; if (a.data === H && a.barbeiroId === b.id && toMin(a.hora) < fim && toMin(a.hora) + a.duracao > ini) ags.splice(i, 1); }
      const usados = new Set(ags.filter(a => a.data === H).map(a => a.clienteId)); const cli = clientes.find(c => !usados.has(c.id) && !sumidos.has(c.id)) || clientes.find(c => !sumidos.has(c.id) && !ags.some(a => a.data === H && a.clienteId === c.id && (a.status === 'atendendo' || toMin(a.hora) >= agora)));
      const sv = servicos.find(x => x.id === (dur === 30 ? 's1' : 's3'));
      ags.push({ id: 'agora_' + b.id, data: H, hora: toHM(ini), duracao: sv.duracao, barbeiroId: b.id, clienteId: cli.id, clienteNome: cli.nome, clienteTel: cli.tel,
        servicos: [{ id: sv.id, nome: sv.nome, preco: sv.preco, duracao: sv.duracao }], valor: sv.preco, status: 'atendendo', origem: 'balcao', inicioReal: new Date(Date.now() - (agora - ini) * 6e4).toISOString(), criadoEm: new Date().toISOString() });
    } }
  [...sumidos].forEach((id, i) => { const c = clientes.find(x => x.id === id); c.visitas = 3 + i * 2; c.totalGasto = c.visitas * 35; c.selos = c.visitas; c.ultimaVisita = addDays(H, -(36 + i * 9)); });
  // Um cliente com corte grátis disponível
  clientes[0].selos = 10;
  { const ag = ags.find(a => a.data === H && a.barbeiroId === 'hugo' && a.status === 'atendendo'); if (ag && M.bitt) Object.assign(ag, { clienteId: 'hrsmart', clienteNome: 'Giliard Hangel', clienteTel: '5574999990000' }); }
  ags.forEach(a => {
    const { id, ...data } = a; ops.push({ op: 'set', col: 'agendamentos', id, data });
    if (['pendente', 'confirmado', 'atendendo', 'concluido'].includes(a.status))
      celulas(bar, a.hora, a.duracao).forEach(c => ops.push({ op: 'set', col: 'slots', id: slotId(a.barbeiroId, a.data, c), data: { data: a.data, hora: c, barbeiroId: a.barbeiroId, agId: id } }));
  });
  // o Hangel (HR Smart) corta aqui com crédito mensal: está cortando agora com o Hugo
  if (M.bitt) clientes.push({ id: 'hrsmart', nome: 'Giliard Hangel', tel: '5574999990000', parceiro: true, obs: 'HR Smart · crédito de R$ 80,00 por mês em serviços', visitas: 6, totalGasto: 240, selos: 0, ultimaVisita: addDays(H, -16), criadoEm: addDays(H, -60) });
  clientes.forEach(({ id, ...c }) => ops.push({ op: 'set', col: 'clientes', id, data: c }));
  ops.push({ op: 'set', col: '/acessos', id: 'breno@exemplo.com', data: { bid, papel: 'atendente', nome: 'Breno Borges' } }); // atendente (Gmail de exemplo)
  // Pausa de exemplo: almoço do Cassio logo mais
  { let i0 = Math.ceil((agora + 40) / 30) * 30; // só sai depois dos clientes já marcados
    const ocup = ags.filter(a => a.data === H && a.barbeiroId === 'b2' && ['confirmado', 'pendente', 'atendendo'].includes(a.status)).map(a => [toMin(a.hora), toMin(a.hora) + (a.duracao || 30)]);
    for (let t = 0; t < 40; t++) { const c = ocup.find(([x, y]) => x < i0 + 60 && y > i0); if (!c) break; i0 = Math.ceil(c[1] / 5) * 5; }
    const x = { data: H, barbeiroId: 'b2', ini: toHM(i0), fim: toHM(i0 + 60), motivo: 'Almoço' };
    if (i0 + 60 < toMin(horarioDoDia(bar, H).fim)) ops.push({ op: 'set', col: 'ausencias', id: 'aus0', data: { ...x, slots: [] } }); }
  // Balcão: quem chegou sem marcar e quem já está na barbearia
  const ag0 = ags.filter(a => a.data === H && a.status === 'confirmado').sort((x, y) => x.hora.localeCompare(y.hora))[0];
  if (ag0) ops.push({ op: 'set', col: 'agendamentos', id: ag0.id, data: { chegouEm: new Date(Date.now() - 6e4 * 4).toISOString() }, merge: true });
  const iso = m => new Date(Date.now() - m * 6e4).toISOString(), hm = m => toHM(Math.max(0, agora - m));
  [['João Victor', 'qualquer', 's1', 14, 'esperando', true], ['Marcos Paulo', 'hugo', 's3', 8, 'esperando', false], ['Kauan Silva', 'b2', 's1', 3, 'esperando', false]].forEach(([nome, b, sid, m, st, fica], i) => {
    const s = servicos.find(x => x.id === sid);
    ops.push({ op: 'set', col: 'fila', id: 'f' + i, data: { data: H, nome, tel: '7499' + (8100000 + i * 12345), barbeiroId: b, servicos: [{ id: s.id, nome: s.nome, preco: s.preco, duracao: s.duracao }], duracao: s.duracao, valor: s.preco, status: st, ordem: Date.now() - m * 6e4, chegada: hm(m), chegadaEm: iso(m), fica, ...(fica ? {} : { voltaAs: toHM(Math.min(agora + 40 + i * 30, 18 * 60)) }) } });
  });
  produtos.forEach(({ id, ...p }) => ops.push({ op: 'set', col: 'produtos', id, data: p }));
  // Como cada um recebe (só o dono vê)
  ops.push({ op: 'set', col: 'folha', id: 'plano', data: { tipo: 'plano', modo: 'pct', pct: 50, prolabore: 0, diaPro: 5, fixos: [{ id: 'f1', nome: 'Aluguel', valor: 600, dia: 5 }, { id: 'f2', nome: 'Energia', valor: 230, dia: 10 }, { id: 'f3', nome: 'Água', valor: 60, dia: 15 }, { id: 'f4', nome: 'Internet', valor: 100, dia: 8 }] } });
  ops.push({ op: 'set', col: 'folha', id: 'b_b2', data: { tipo: 'barbeiro', nome: 'Cassio Bittencourtt', modo: 'pct', pct: 50, fixo: 0 } });
  ops.push({ op: 'set', col: 'folha', id: 'a_breno-exemplo-com', data: { tipo: 'atendente', nome: 'Breno Borges', mail: 'breno@exemplo.com', modo: 'fixo', fixo: 1500, pct: 0, pctProd: 5 } });
  // Conversas do WhatsApp (caixa de entrada)
  const mins = m => new Date(Date.now() - m * 6e4).toISOString();
  const conv = [ // c = cliente · e = Breno (quem responde tudo é o Breno)
    ['Wesley Araújo', '74998112233', 'novo', 1, [['c', 'Boa tarde, vocês fazem desenho na sobrancelha e luzes? quanto fica os dois?', 6]]],
    ['Mateus Rocha', '74988556677', 'novo', 2, [['c', 'Oi, cortei aí ontem e o degradê ficou torto do lado esquerdo', 3], ['c', 'Dá pra arrumar hoje ainda?', 2]]],
    ['Leandro Souza', '74999667788', 'equipe', 0, [['c', 'Vocês fazem pacote mensal? corto toda semana', 70], ['e', 'Fala Leandro! Temos sim: 4 cortes por R$ 100 no mês. Quer que eu já deixe marcado toda sexta?', 62], ['c', 'Quero sim, sexta 18h com o Hugo', 60]]],
    ['Gabriel Nunes', '74999223344', 'resolvido', 0, [['c', 'Tem horário hoje?', 18], ['e', 'Tem sim! Com o Cassio às 18:00, pode ser?', 17], ['c', 'Pode', 16], ['e', 'Fechado, Gabriel ✅ Hoje às 18:00 com o Cassio. Te espero!', 16]]],
    ['Paulo Ricardo', '74988334455', 'resolvido', 0, [['c', 'quanto ta o lattafa asad?', 45], ['e', 'O Lattafa Asad 100 ml tá R$ 220 🔥 Quer que eu separe?', 44], ['c', 'separa sim, passo ai mais tarde', 44], ['e', 'Separado! Fica no balcão no seu nome 👍', 43]]],
    ['Ítalo Ferreira', '74988778899', 'resolvido', 0, [['e', 'Oi, Ítalo! O corte aqui tá terminando: sua vez com Cassio é daqui a uns 10 min. Já pode vir! 💈', 25], ['c', 'Tô indo 🏃', 24]]],
    ['Renan Costa', '74999889900', 'resolvido', 0, [['e', 'Renan, passando pra lembrar: amanhã às 09:30 com o Hugo 💈 Tá confirmado?', 95], ['c', 'Confirmado, tô lá!', 93]]],
    ['Edson Lima', '74999445566', 'resolvido', 0, [['c', 'Vcs abrem domingo?', 190], ['e', 'Domingo a gente fecha 😉 De segunda a sábado, das 9h às 19h.', 188]]],
    ['Josué Almeida', '74988990011', 'resolvido', 0, [['c', 'Esqueci minha carteira aí ontem', 300], ['e', 'Achamos sim, Josué! Tá guardada no balcão, pode passar quando quiser 👍', 290], ['c', 'Valeu demais!', 288]]],
  ];
  conv.forEach(([nome, tel, st, nl, ms], i) => ops.push({ op: 'set', col: 'conversas', id: 'z' + i, data: { nome, tel, status: st, naoLidas: nl, ultimaEm: mins(ms[ms.length - 1][2]),
    msgs: ms.map(([de, t, m, auto]) => ({ de: de === 'c' ? 'cli' : de === 'e' ? 'eq' : 'auto', t, em: mins(m), ...(de === 'e' ? { por: 'Breno' } : {}), ...(auto ? { auto } : {}) })) } }));

  // Vendas avulsas e despesas
  for (let k = -diasEntre(iniMesAnt, H); k <= 0; k += 3) ops.push({ op: 'set', col: 'vendas', id: 'v' + k, data: { data: addDays(H, k), hora: '16:10', itens: [{ id: 'p2', nome: 'Óleo para barba', preco: 36, custo: 20, qtd: 1 }], total: 30, forma: 'pix' } });
  for (let k = -diasEntre(iniMesAnt, H); k <= 0; k++) { const pr = [['p11', 2], ['p12', 3], ['p10', 2]][((k % 3) + 3) % 3]; const it = produtos.find(x => x.id === pr[0]); ops.push({ op: 'set', col: 'vendas', id: 'vb' + k, data: { data: addDays(H, k), hora: '15:4' + (((k % 10) + 10) % 10), itens: [{ id: it.id, nome: it.nome, preco: it.preco, custo: it.custo, qtd: pr[1] }], total: it.preco * pr[1], forma: k % 2 ? 'dinheiro' : 'pix' } }); }
  [[-27, 'p6'], [-22, 'p5'], [-18, 'p7'], [-12, 'p6'], [-9, 'p8'], [-5, 'p5'], [-2, 'p6']].forEach(([k, pid], i) => { const pr = produtos.find(x => x.id === pid); ops.push({ op: 'set', col: 'vendas', id: 'vp' + i, data: { data: addDays(H, k), hora: '17:20', itens: [{ id: pr.id, nome: pr.nome, preco: pr.preco, custo: pr.custo, qtd: 1 }], total: pr.preco, forma: i % 2 ? 'credito' : 'pix' } }); });
  await DB.saveBar({ vitrine: produtos.filter(p => p.vitrine).map(p => ({ id: p.id, nome: p.nome, desc: p.desc || '', preco: p.preco, categoria: p.categoria, tem: p.estoque > 0 })) });
  const mes = H.slice(0, 8);
  [['Aluguel', 'Aluguel', 600, '05'], ['Energia', 'Energia', 230, '10'], ['Produtos (lâminas, talco)', 'Produtos', 140, '03'], ['Internet', 'Internet', 100, '08']]
    .forEach(([desc, cat, valor, dia], i) => { ops.push({ op: 'set', col: 'despesas', id: 'd' + i, data: { data: mes + dia, desc, categoria: cat, valor } }); ops.push({ op: 'set', col: 'despesas', id: 'da' + i, data: { data: iniMesAnt.slice(0, 8) + dia, desc, categoria: cat, valor: cat === 'Energia' ? 214 : cat === 'Produtos' ? 165 : valor } }); });
  ops.push({ op: 'set', col: 'retiradas', id: 'vlHoje', data: { tipo: 'vale', status: 'pago', barbeiroId: 'b2', data: H, hora: '12:40', valor: 50, forma: 'dinheiro', porNome: 'Breno Borges', por: 'breno@exemplo.com' } });
  ops.push({ op: 'set', col: 'retiradas', id: 'rtHoje', data: { data: H, hora: '13:15', valor: 40, forma: 'dinheiro', para: 'Hugo Bittencourtt', porNome: 'Breno Borges', por: 'breno@exemplo.com', obs: 'almoço' } });
  ops.push({ op: 'set', col: 'retiradas', id: 'vl1', data: { tipo: 'vale', status: 'pago', barbeiroId: 'b2', data: mes + '06', hora: '19:05', valor: 150, forma: 'pix', porNome: 'Breno Borges', por: 'breno@exemplo.com' } });
  ops.push({ op: 'set', col: 'retiradas', id: 'rt1', data: { data: mes + '05', hora: '18:40', valor: 800, forma: 'dinheiro', para: 'Hugo Bittencourtt', porNome: 'Breno Borges', por: 'breno@exemplo.com', obs: '' } });
  ops.push({ op: 'set', col: 'despesas', id: 'pro-ant', data: { data: iniMesAnt.slice(0, 8) + '05', desc: 'Pró-labore Hugo', categoria: 'Pró-labore', valor: 2500 } });


  // Meses anteriores já fechados (resumos), pra Finanças mostrar 6 meses e o ano com histórico
  {
    const base = parseYmd(H); base.setDate(1);
    const saz = [0.86, 0.9, 0.95, 0.97, 0.98, 1.06, 1.02, 0.97, 0.99, 1.0, 1.03, 1.22]; // jan…dez
    for (let i = 2; i <= 24; i++) {
      const d = new Date(base); d.setMonth(d.getMonth() - i);
      const y = d.getFullYear(), m = d.getMonth(), mes = `${y}-${pad(m + 1)}`;
      const ent = Math.round(15200 * Math.pow(0.985, i) * saz[m] * (0.94 + R() * 0.12));
      const prod = Math.round(ent * (0.17 + R() * 0.05)), serv = ent - prod, n = Math.round(serv / (34 + R() * 4));
      const custo = Math.round(prod * 0.56), sH = Math.round(serv * (0.44 + R() * 0.05)), sC = serv - sH;
      const eq = Math.round(sC * 0.5 + 1500 + prod * 0.05);
      const dcat = { Aluguel: 600, Energia: Math.round(190 + R() * 80), Internet: 100, Produtos: Math.round(110 + R() * 90), ...(R() < .3 ? { Manutenção: Math.round(80 + R() * 220) } : {}) };
      const desp = Object.values(dcat).reduce((t, v) => t + v, 0);
      const fp = { pix: .46, dinheiro: .24, debito: .12, credito: .18 }, formas = {}; Object.entries(fp).forEach(([k, v]) => formas[k] = Math.round(ent * v));
      const nd = new Date(y, m + 1, 0).getDate(), dias = Array(31).fill(0), dn = Array(31).fill(0); let pesoT = 0; const pesos = [];
      for (let j = 1; j <= nd; j++) { const w = new Date(y, m, j).getDay(); const pw = w === 0 ? 0 : w === 6 ? 1.5 : w === 5 ? 1.25 : 1; const v = pw * (0.75 + R() * 0.5); pesos.push(v); pesoT += v; }
      pesos.forEach((v, j) => { dias[j] = Math.round(ent * v / pesoT); dn[j] = Math.round(n * v / pesoT); });
      const mix = [['Corte', .5, 25], ['Corte + Barba', .22, 40], ['Corte + Sobrancelha', .12, 28], ['Barba + Pezinho', .06, 25], ['Gradativa', .04, 35], ['Pigmentação', .04, 15], ['Platinado', .02, 120]];
      const serv_ = Object.fromEntries(mix.map(([nm, f, pr]) => { const q = Math.round(n * f); return [nm, { q, v: q * pr }]; }));
      const perf = Math.round(prod * 0.55), beb = prod - perf;
      const prod_ = { 'Lattafa Asad 100 ml': { q: Math.max(1, Math.round(perf / 220 * .45)), v: 0 }, 'Bidaya Blind Ecstasy 100 ml': { q: Math.max(1, Math.round(perf / 199 * .3)), v: 0 }, 'Lattafa Khamrah 100 ml': { q: Math.round(perf / 260 * .25), v: 0 }, 'Cerveja Heineken': { q: Math.round(beb * .45 / 12), v: 0 }, 'Coca-Cola lata': { q: Math.round(beb * .35 / 5), v: 0 }, 'Água': { q: Math.round(beb * .2 / 3), v: 0 } };
      const pp = { 'Lattafa Asad 100 ml': 220, 'Bidaya Blind Ecstasy 100 ml': 199, 'Lattafa Khamrah 100 ml': 260, 'Cerveja Heineken': 12, 'Coca-Cola lata': 5, 'Água': 3 };
      Object.keys(prod_).forEach(k => prod_[k].v = prod_[k].q * pp[k]);
      const nH = Math.round(n * sH / serv);
      ops.push({ op: 'set', col: 'folha', id: 'r_' + mes, data: { tipo: 'resumo', mes, n, ent, serv, prod, custo, eq, desp, lucro: ent - eq - desp - custo, formas,
        barb: { hugo: { nome: 'Hugo Bittencourtt', n: nH, serv: sH, com: 0 }, b2: { nome: 'Cassio Bittencourtt', n: n - nH, serv: sC, com: Math.round(sC * 0.5) } },
        serv_, prod_, dcat, dias, dn, feitoEm: new Date().toISOString() } });
    }
  }
  await DB.batch(M.troca(ops));
}
