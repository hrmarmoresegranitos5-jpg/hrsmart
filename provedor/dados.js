// Dados de exemplo da demonstração. Tudo inventado: nomes, telefones (90000), preços e valores.
(function () {
  const L = window.LOJA, DIA = 864e5, K = 'prov-demo-' + L.id, V = 4;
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
    const cl = i => clientes[i];
    const os = [
      { id: 101, tipo: 'Instalação', nome: 'Joana Prado', tel: '74 90000-2001', bairro: b3, rua: 'Rua do Campo, 48', plano: 'p3', tec: 'Carlos', dia: H, hora: '14:00', st: 'agendado' },
      { id: 102, tipo: 'Sem internet', c: cl(38).id, tec: 'Carlos', dia: H, hora: '15:30', st: 'agendado', nota: 'Luz vermelha acesa no aparelho' },
      { id: 103, tipo: 'Internet lenta', c: cl(9).id, tec: 'Davi', dia: H, hora: '10:00', st: 'feito', sinal: -19.8 },
      { id: 104, tipo: 'Troca de cômodo', c: cl(70).id, tec: 'Davi', dia: H, hora: '16:00', st: 'agendado' },
      { id: 105, tipo: 'Sem internet', c: cl(52).id, tec: null, dia: null, st: 'novo', nota: 'Já reiniciou o roteador e não voltou' }];
    const M = 'jan,fev,mar,abr,mai,jun,jul,ago,set,out,nov,dez'.split(','), mm = new Date(H).getMonth();
    return { v: V, dia: H, planos, caixas, clientes, faturas, os, prox: 106, tecs: ['Carlos', 'Davi'], quedas: [], msgs: 0,
      hist: [6480, 7010, 7460, 7980, 8390].map((v, i) => ({ m: M[(mm - 5 + i + 12) % 12], v })), mes: M[mm],
      desp: [['Link de internet', 2400], ['Equipe', 3200], ['Aluguel dos postes', 410], ['Combustível', 640]],
      saiu: [{ nome: 'Pedro Viana', dias: 6, por: 'Mudou de cidade' }, { nome: 'Sônia Reis', dias: 13, por: 'Achou caro' }, { nome: 'Beto Lima', dias: 21, por: 'Sinal ruim no quarto' }],
      est: [{ id: 'rot', n: 'Roteador Wi-Fi 6', q: 14, min: 5, u: 'un' }, { id: 'onu', n: 'Aparelho da fibra (ONU)', q: 9, min: 6, u: 'un' }, { id: 'cabo', n: 'Cabo de fibra', q: 1850, min: 500, u: 'm' }, { id: 'con', n: 'Conector', q: 22, min: 30, u: 'un' }],
      cfg: { lembrete: 1, confianca: 1, plano: 1, indica: 1, queda: 1, site: 1 }, vidro: 50, indicados: 1 };
  }
  let B; try { B = JSON.parse(localStorage.getItem(K)); } catch { }
  if (!B || B.v !== V || B.dia !== hoje()) B = semear();
  window.DADOS = { get B() { return B; }, DIA, hoje, salvar() { try { localStorage.setItem(K, JSON.stringify(B)); } catch { } }, zerar() { B = semear(); this.salvar(); }, ler() { try { B = JSON.parse(localStorage.getItem(K)) || B; } catch { } }, K };
})();
