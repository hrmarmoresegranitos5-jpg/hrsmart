// Dados de exemplo da demonstração. Tudo inventado: nomes, telefones (90000), preços e valores.
(function () {
  const L = window.LOJA, DIA = 864e5, K = 'prov-demo-' + L.id, V = 11;
  const hoje = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return +d; };
  let s = 41; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, um = a => a[Math.floor(rnd() * a.length)];
  const PN = 'Ana,Bruno,Carla,Diego,Elisa,Fábio,Gilda,Heitor,Iara,João,Kátia,Lucas,Marta,Nilton,Olga,Paulo,Rita,Saulo,Tânia,Valdir,Wesley,Yara,Zélia,Rosa,Jonas,Lívia,Edson,Célia'.split(','), SN = 'Alves,Barros,Costa,Dias,Farias,Gomes,Lima,Matos,Nunes,Pires,Reis,Rocha,Sales,Torres,Viana,Xavier'.split(',');
  const RUA = ['Rua das Flores', 'Rua do Campo', 'Rua São José', 'Rua da Paz', 'Rua Nova', 'Travessa do Sol'];
  function semear() {
    s = 41; const H = hoje(), [b1, b2, b3] = L.bairros;
    const planos = [{ id: 'p1', mega: 100, preco: 69.9 }, { id: 'p3', mega: 300, preco: 89.9 }, { id: 'p5', mega: 500, preco: 109.9 }];
    const caixas = [[b1, 15, 122, 96], [b1, 12, 196, 74], [b1, 16, 150, 142], [b1, 13, 224, 124], [b2, 14, 60, 44], [b2, 11, 122, 32], [b2, 9, 36, 92], [b3, 16, 282, 62], [b3, 12, 304, 114], [b3, 10, 276, 158]].map((c, i) => ({ id: 'Caixa ' + String(i + 1).padStart(2, '0'), bairro: c[0], portas: 16, n: c[1], x: c[2], y: c[3] }));
    const clientes = [], faturas = []; let n = 0; const nomes = new Set(['Marina Alves']);
    for (const cx of caixas) for (let p = 1; p <= cx.n; p++) {
      let nome; do nome = um(PN) + ' ' + um(SN); while (nomes.has(nome) && nomes.size < 440); nomes.add(nome);
      const pl = um(['p1', 'p1', 'p3', 'p3', 'p3', 'p5']);
      clientes.push({ id: 'c' + ++n, nome, tel: '74 90000-' + String(1000 + n), bairro: cx.bairro, rua: um(RUA) + ', ' + Math.ceil(rnd() * 240), plano: pl, cx: cx.id, porta: p, sinal: -(17 + Math.round(rnd() * 60) / 10), equip: { m: pl === 'p5' ? 'Roteador Wi-Fi 6' : 'Roteador Wi-Fi 5', s: 'RT-' + (20410 + n * 7) }, desde: H - Math.ceil(rnd() * 900 + 40) * DIA, st: 'ativo' });
    }
    const m = clientes.find(c => c.bairro === b3 && c.cx !== 'Caixa 08'); Object.assign(m, { nome: 'Marina Alves', plano: 'p3', eu: 1, sinal: -19.4 });
    const preco = c => planos.find(p => p.id === c.plano).preco; let f = 0;
    const atraso = { 4: [23, 16], 17: [19, 15], 31: [12, 9], 46: [9, 5], 58: [6, 2], 73: [4, 0], 88: [3, 0], 101: [2, 0], 25: [34, 27], 67: [31, 24] };
    clientes.forEach((c, i) => {
      const a = atraso[i + 1];
      if (a && !c.eu) { faturas.push({ id: 'f' + ++f, c: c.id, valor: preco(c), venc: H - a[0] * DIA }); if (a[1]) c.aviso = H - a[1] * DIA; if (a[0] > 30) c.st = 'suspenso'; }
      else {
        const of = c.eu ? 3 : (i * 7) % 30 - 27, pago = of < 0;
        faturas.push({ id: 'f' + ++f, c: c.id, valor: preco(c), venc: H + of * DIA, ...(pago ? { pago: H + (of - (i % 3)) * DIA + 9 * 36e5 + i * 6e5, forma: i % 5 ? 'Pix' : 'Dinheiro' } : {}) });
        if (c.eu) for (let k = 1; k < 4; k++) faturas.push({ id: 'f' + ++f, c: c.id, valor: preco(c), venc: H + (3 - 30 * k) * DIA, pago: H + (2 - 30 * k) * DIA, forma: 'Pix', antiga: 1 });
      }
    });
    // sorteio à parte: sinal de 30 dias atrás, chamados em 90 dias e quanto do plano a casa usa
    let z = 97; const r2 = () => (z = (z * 16807) % 2147483647) / 2147483647, um1 = v => Math.round(v * 10) / 10;
    clientes.forEach((c, i) => { c.s30 = um1(c.sinal + r2() * .8 - .4); c.ch90 = r2() < .16 ? 1 : 0; c.uso = 28 + Math.round(r2() * 52); if (i % 13 === 5 && c.plano !== 'p5') c.uso = 91 + i % 8; });
    clientes.filter(c => c.cx === 'Caixa 09').slice(1, 6).forEach((c, i) => { c.s30 = um1(-19.2 - i * .3); c.sinal = um1(c.s30 - 5.4 - i * .4); });
    [[21, 4], [63, 3], [95, 3], [110, 4]].forEach(([i, n]) => { if (!clientes[i].eu) clientes[i].ch90 = n; });
    // o resto da cidade e o interior: entra depois, com sorteio próprio, para não mexer nos de cima
    let w = 733; const r3 = () => (w = (w * 16807) % 2147483647) / 2147483647, u3 = a => a[Math.floor(r3() * a.length)], S2 = SN.concat('Amorim,Batista,Cardoso,Duarte,Franco,Guedes,Leite,Macedo,Moura,Paiva,Ramos,Teles'.split(',')), velho = clientes.reduce((a, c) => a + preco(c), 0), ATR = [[5, 0], [8, 2], [3, 0], [13, 6], [2, 0], [36, 29], [6, 0], [21, 14], [4, 0]];
    let ja = 0; const extra = (cx, bairro, qt, rua, torre) => { for (let p = 1; p <= qt; p++) {
      let nome; do nome = u3(PN) + ' ' + u3(S2); while (nomes.has(nome)); nomes.add(nome);
      const i = clientes.length, pl = torre ? u3(['p1', 'p1', 'p1', 'p3']) : u3(['p1', 'p1', 'p3', 'p3', 'p3', 'p5']), c = { id: 'c' + ++n, nome, tel: '74 90000-' + String(1000 + n), bairro, rua: torre ? 'Zona rural' : rua + ', ' + Math.ceil(r3() * 240), plano: pl, cx, porta: p, sinal: torre ? -(50 + Math.round(r3() * 130) / 10) : -(17 + Math.round(r3() * 60) / 10), equip: { m: torre ? 'Antena sem fio' : pl === 'p5' ? 'Roteador Wi-Fi 6' : 'Roteador Wi-Fi 5', s: (torre ? 'AN-' : 'RT-') + (20410 + n * 7) }, desde: H - Math.ceil(r3() * 900 + 40) * DIA, st: 'ativo', ch90: r3() < .1 ? 1 : 0, uso: 28 + Math.round(r3() * 52), ...(torre ? { torre: 1 } : {}) }; c.s30 = um1(c.sinal + r3() * .8 - .4);
      if (i % 47 === 6) c.s30 = um1(c.sinal + 3.2); clientes.push(c); const a = i % 16 === 9 && ATR[ja++ % ATR.length];
      if (a) { faturas.push({ id: 'f' + ++f, c: c.id, valor: preco(c), venc: H - a[0] * DIA }); if (a[1]) c.aviso = H - a[1] * DIA; if (a[0] > 30) c.st = 'suspenso'; }
      else { const of = (i * 7) % 30 - 27; faturas.push({ id: 'f' + ++f, c: c.id, valor: preco(c), venc: H + of * DIA, ...(of < 0 ? { pago: H + (of - (i % 3)) * DIA + 9 * 36e5 + (i % 90) * 4e5, forma: i % 5 ? 'Pix' : 'Dinheiro' } : {}) }); } } };
    for (const [k, b, q, r] of L.mais || []) { const id = 'Caixa ' + String(k).padStart(2, '0'); caixas.push({ id, bairro: b, portas: 16, n: q }); extra(id, b, q, r); }
    for (const [b, q] of L.antenas || []) { const id = 'Antena ' + b; caixas.push({ id, bairro: b, portas: 16, n: q, torre: 1 }); extra(id, b, q, 'Zona rural', 1); }
    const vezes = clientes.reduce((a, c) => a + preco(c), 0) / velho, vz = v => Math.round(v * vezes / 10) * 10;   // receita e contas crescem junto com os clientes
    const cl = i => clientes[i];
    const os = [
      { id: 101, tipo: 'Instalação', nome: 'Joana Prado', tel: '74 90000-2001', bairro: b3, rua: 'Rua do Campo, 48', plano: 'p3', tec: 'Carlos', dia: H, hora: '14:00', st: 'agendado' },
      { id: 102, tipo: 'Sem internet', c: cl(38).id, tec: 'Carlos', dia: H, hora: '15:30', st: 'agendado', nota: 'Luz vermelha acesa no aparelho' },
      { id: 103, tipo: 'Internet lenta', c: cl(9).id, tec: 'Davi', dia: H, hora: '10:00', st: 'feito', sinal: -19.8 },
      { id: 104, tipo: 'Troca de cômodo', c: cl(70).id, tec: 'Davi', dia: H, hora: '16:00', st: 'agendado' },
      { id: 105, tipo: 'Sem internet', c: cl(52).id, tec: null, dia: null, st: 'novo', nota: 'Já reiniciou o roteador e não voltou' }];
    const p1 = c => c.nome.split(' ')[0], rs = v => 'R$ ' + v.toFixed(2).replace('.', ','), [k1, k2, k3, k4, k5] = [cl(12), cl(35), cl(63), cl(48), cl(80)];
    const conv = [
      { id: 1, c: k3.id, tema: 'Quer cancelar', st: 'espera', hora: '10:42', res: 'Terceiro chamado em 90 dias. Está pensando em cancelar. Sugestão: visita hoje e um desconto neste mês.', m: [['c', 'Já é a terceira vez que cai esse mês. Quero cancelar'], ['ia', `${p1(k3)}, eu entendo, três vezes no mês é ruim mesmo. Vou te passar agora para uma pessoa da equipe, já com todo o histórico, para você não precisar explicar de novo.`]] },
      { id: 2, c: k1.id, tema: 'Segunda via', st: 'ok', hora: '10:15', m: [['c', 'bom dia me manda o boleto'], ['ia', `Bom dia, ${p1(k1)}! A sua fatura é de ${rs(preco(k1))}. Aqui está o Pix, é só copiar e colar no aplicativo do banco.`], ['c', 'paguei'], ['ia', 'Recebi aqui, obrigada! Está tudo em dia.']] },
      { id: 3, c: k2.id, tema: 'Internet parou', st: 'ok', hora: '09:31', m: [['c', 'minha internet parou'], ['ia', `${p1(k2)}, já olhei daqui: a sua conta está em dia e não tem queda no ${k2.bairro}. Tire o roteador da tomada, conte 10 segundos e ligue de novo.`], ['c', 'voltou, obrigado'], ['ia', 'Que bom! Se cair de novo é só me chamar, a qualquer hora.']] },
      { id: 4, c: k4.id, tema: 'Mais velocidade', st: 'ok', hora: 'ontem, 21:08', m: [['c', 'quanto fica pra aumentar a velocidade?'], ['ia', `O de 500 mega fica ${rs(109.9)} por mês. O valor novo entra só na próxima fatura. Quer que eu troque?`], ['c', 'pode trocar'], ['ia', 'Pedido anotado! A equipe confirma e avisa você.']] },
      { id: 5, c: k5.id, tema: 'Pediu prazo', st: 'ok', hora: 'ontem, 19:40', m: [['c', 'consigo pagar só sexta, tem como?'], ['ia', 'Tem sim. Posso anotar e te lembrar na sexta de manhã.'], ['c', 'fechado'], ['ia', 'Combinado!']] }];
    const M = 'jan,fev,mar,abr,mai,jun,jul,ago,set,out,nov,dez'.split(','), mm = new Date(H).getMonth();
    return { v: V, dia: H, log: [], regua: [[-3, 1], [0, 1], [3, 1], [7, 1], [12, 0]], planos, caixas, clientes, faturas, os, conv, prox: 106, tecs: ['Carlos', 'Davi'], quedas: [], msgs: 0,
      hist: [6480, 7010, 7460, 7980, 8390].map((v, i) => ({ v: vz(v), m: M[(mm - 5 + i + 12) % 12] })), mes: M[mm],
      desp: [['Link de internet', vz(2400)], ['Equipe', vz(3200)], ['Aluguel dos postes', vz(410)], ['Combustível', vz(640)]],
      saiu: [{ sid: 's1', nome: 'Pedro Viana', dias: 6, por: 'Mudou de cidade', bairro: b1, rua: 'Rua Nova, 77', ap: 'Roteador Wi-Fi 5' }, { sid: 's2', nome: 'Sônia Reis', dias: 13, por: 'Achou caro', bairro: b2, rua: 'Rua da Paz, 15', ap: 'Roteador Wi-Fi 5' }, { sid: 's3', nome: 'Beto Lima', dias: 21, por: 'Sinal ruim no quarto', bairro: b3, rua: 'Rua do Campo, 102', ap: 'Roteador Wi-Fi 6' }],
      est: [{ id: 'rot', n: 'Roteador Wi-Fi 6', q: 14, min: 5, u: 'un' }, { id: 'onu', n: 'Aparelho da fibra (ONU)', q: 9, min: 6, u: 'un' }, { id: 'cabo', n: 'Cabo de fibra', q: 1850, min: 500, u: 'm' }, { id: 'con', n: 'Conector', q: 22, min: 30, u: 'un' }],
      contas: [{ id: 'k1', n: 'Energia da torre', v: 318.4, dia: H - DIA, fixa: 1 }, { id: 'k2', n: 'Link de internet', v: vz(2400), dia: H + 2 * DIA, fixa: 1 }, { id: 'k3', n: 'Aluguel dos postes', v: vz(410), dia: H + 6 * DIA, fixa: 1 }, { id: 'k4', n: 'Equipe', v: vz(3200), dia: H + 9 * DIA, fixa: 1 }, { id: 'k5', n: '10 roteadores Wi-Fi 6', v: 1790, dia: H + 17 * DIA }],
      equipe: [{ id: 'e1', nome: 'Dono', dono: 1, ve: {} }, { id: 'e2', nome: 'Atendente', ve: { cob: 1, din: 0, rede: 1, aj: 0 } }, { id: 'e3', nome: 'Técnico', ve: { cob: 0, din: 0, rede: 1, aj: 0 } }, { id: 'e4', nome: 'Vendedor', ve: { cob: 0, din: 0, rede: 0, aj: 0 } }],
      cfg: { lembrete: 1, confianca: 1, plano: 1, indica: 1, queda: 1, site: 1 }, vidro: 50, indicados: 1 };
  }
  let B; try { B = JSON.parse(localStorage.getItem(K)); } catch { }
  if (!B || B.v !== V || B.dia !== hoje()) B = semear();
  window.DADOS = { get B() { return B; }, DIA, hoje, salvar() { try { localStorage.setItem(K, JSON.stringify(B)); } catch { } }, zerar() { B = semear(); this.salvar(); }, ler() { try { B = JSON.parse(localStorage.getItem(K)) || B; } catch { } }, K };
})();
