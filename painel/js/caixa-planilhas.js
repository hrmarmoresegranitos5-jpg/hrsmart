// Converte as planilhas diárias do caixa da barbearia (uma .xlsx por dia, como as da Bittencourtt)
// no "histórico do caixa" que o sistema da barbearia importa (tipo;data;hora;barbeiro;cliente;valor;forma;descricao).
// A data vem do nome do arquivo (ex.: 10-12-26.xlsx ou 01-04.xlsx); o ano, do nome ou da data do arquivo (veja datasDosArquivos).
// Formatos aceitos:
//  - novo: uma aba por barbeiro (horário, cliente, valor, pagamento) + aba "geral dia" (vendas e saídas)
//  - antigo: aba única "Plan1" (Cassio na coluna B, Hugo na E, vendas na H)

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const num = v => typeof v === 'number' ? v : NaN;
const FORMAS = [['pix', 'pix'], ['dinheiro', 'dinheiro'], ['cedula', 'dinheiro'], ['especie', 'dinheiro'], ['debito', 'debito'], ['credito', 'credito'], ['cartao', 'cartao']];
const forma = v => { const n = norm(v).replace(/\s/g, ''); return (FORMAS.find(([k]) => n.startsWith(k)) || [, 'nao_informado'])[1]; };
const IGNORA = /^(geral dia|caf|resumo|total|planilha|plan\d+|sheet\d+)$/;
const bonito = t => String(t).trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());

async function xlsxLib() {
  if (window.XLSX) return window.XLSX;
  await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
  return window.XLSX;
}

// Datas de todos os arquivos de uma vez. No celular, a "data do arquivo" costuma ser a hora em que a pasta foi
// copiada/descompactada (todas iguais): aí o ano sai pelo nome. Quem tem ano no nome (15-10-26) usa esse ano;
// sem ano: data no futuro → ano anterior; e a partir de quando começaram os nomes com ano (o mesmo dia já existia
// no ano anterior), o arquivo sem ano é do ano anterior.
function datasDosArquivos(files) {
  const hojeD = new Date(); hojeD.setHours(23, 59, 59, 0);
  const info = files.map(f => {
    const ns = (f.name.replace(/\.[^.]+$/, '').match(/\d+/g) || []).map(Number);
    return { f, d: ns[0], m: ns[1], y: ns.length > 2 ? (ns[2] < 100 ? 2000 + ns[2] : ns[2]) : null, t: new Date(f.lastModified || Date.now()) };
  });
  // a data do arquivo vale? (no computador sim; no celular quase todas caem no mesmo dia)
  const dias = {}; info.forEach(x => { const k = iso(x.t); dias[k] = (dias[k] || 0) + 1; });
  const confiavel = info.length < 8 || Math.max(...Object.values(dias)) / info.length < 0.3;
  const valida = (y, m, d) => { const dd = new Date(y, m - 1, d); return dd.getMonth() === m - 1 ? dd : null; };
  // começo dos nomes com ano: a primeira data com ano que tem outras 4 com ano em até 30 dias depois
  const comAno = info.filter(x => x.y && x.m).map(x => valida(x.y, x.m, x.d)).filter(Boolean).sort((a, b) => a - b);
  const inicioAno = comAno.find((a, i) => comAno.slice(i + 1).filter(b => (b - a) / 864e5 <= 30).length >= 4) || null;
  return info.map(x => {
    if (!x.m || !x.d) return iso(x.t);
    if (x.y) { const dd = valida(x.y, x.m, x.d); return iso(dd && (!confiavel || Math.abs((x.t - dd) / 864e5) <= 40) ? dd : x.t); }
    const ref = confiavel ? x.t : hojeD;
    let y = x.m <= ref.getMonth() + 1 ? ref.getFullYear() : ref.getFullYear() - 1;
    let dd = valida(y, x.m, x.d); if (!dd) return iso(x.t);
    if (!confiavel) {
      if (dd > hojeD) dd = valida(y - 1, x.m, x.d) || dd;
      else if (inicioAno && dd >= inicioAno) dd = valida(y - 1, x.m, x.d) || dd;
    }
    return iso(dd);
  });
}

const horaDe = v => { if (typeof v === 'number' && v >= 0 && v < 1.01) { const m = Math.round(v * 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; } const s = String(v ?? '').match(/^(\d{1,2}):(\d{2})/); return s ? `${pad(+s[1])}:${s[2]}` : ''; };

// files: lista de File (.xlsx). Devolve { csv, resumo }
export async function planilhasParaHistorico(files) {
  const XLSX = await xlsxLib(), linhas = [], porDia = {};
  const dArq = datasDosArquivos(files);
  for (const [fi, f] of files.entries()) {
    const data = dArq[fi]; porDia[data] = (porDia[data] || 0) + 1;
    const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
    const rows = nome => XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, raw: true, defval: null });
    if (wb.SheetNames.length === 1 && /^plan1$/i.test(wb.SheetNames[0])) { // formato antigo
      const r = rows(wb.SheetNames[0]), cont = {};
      for (const row of r.slice(2)) {
        for (const [b, ci] of [['Cassio', 1], ['Hugo', 4]]) {
          const v = num(row[ci]); if (!(v > 0)) continue;
          const mins = 8 * 60 + 30 * (cont[b] = (cont[b] || 0) + 1) - 30;
          linhas.push(['atendimento', data, `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`, b, '', v, forma(row[ci + 1]), 'horário aproximado']);
        }
        const v = num(row[7]); if (v > 0) linhas.push(['venda', data, '', '', '', v, forma(row[8]), String(row[6] ?? 'Produto').trim() || 'Produto']);
      }
      continue;
    }
    for (const nome of wb.SheetNames) {
      const t = norm(nome);
      if (t === 'geral dia' || t === 'caf') {
        for (const row of rows(nome).slice(2, 18)) {
          const nm = String(row[7] ?? '').trim(); if (nm.toUpperCase() === 'TOTAL') continue;
          if (num(row[8]) > 0) linhas.push(['venda', data, '', '', '', num(row[8]), 'nao_informado', nm || 'Produto']);
          if (num(row[9]) > 0) linhas.push(['saida', data, '', '', '', num(row[9]), 'dinheiro', nm || 'Saída do caixa']);
        }
      } else if (!IGNORA.test(t)) { // aba de um barbeiro
        const barb = bonito(nome);
        for (const row of rows(nome).slice(3)) {
          const v = num(row[2]); if (!(v > 0)) continue;
          linhas.push(['atendimento', data, horaDe(row[0]), barb, String(row[1] ?? '').trim(), v, forma(row[3]), '']);
        }
      }
    }
  }
  linhas.sort((a, b) => (a[1] + a[0] + a[3] + a[2]).localeCompare(b[1] + b[0] + b[3] + b[2]));
  const csv = ['tipo;data;hora;barbeiro;cliente;valor;forma;descricao', ...linhas.map(l => [...l.slice(0, 5), l[5].toFixed(2).replace('.', ','), ...l.slice(6)].map(x => String(x).replace(/;/g, ',')).join(';'))].join('\n');
  const at = linhas.filter(l => l[0] === 'atendimento'), datas = linhas.map(l => l[1]).sort();
  const clientes = new Set(at.map(l => norm(l[4])).filter(x => x.replace(/\s/g, '').length > 1));
  return { csv, resumo: { arquivos: files.length, atendimentos: at.length, vendas: linhas.filter(l => l[0] === 'venda').length, saidas: linhas.filter(l => l[0] === 'saida').length, clientes: clientes.size, de: datas[0], ate: datas.at(-1), diasRepetidos: Object.keys(porDia).filter(d => porDia[d] > 1) } };
}
