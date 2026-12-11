// Converte as planilhas diárias do caixa da barbearia (uma .xlsx por dia, como as da Bittencourtt)
// no "histórico do caixa" que o sistema da barbearia importa (tipo;data;hora;barbeiro;cliente;valor;forma;descricao).
// A data vem do nome do arquivo (ex.: 10-12-26.xlsx ou 01-04.xlsx) e o ano da data do arquivo.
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

function dataDoArquivo(nome, modificado) {
  const ns = (nome.replace(/\.[^.]+$/, '').match(/\d+/g) || []).map(Number);
  const t = new Date(modificado || Date.now());
  if (ns.length < 2) return iso(t);
  const [d, m] = ns, temAno = ns.length > 2;
  let y = m <= t.getMonth() + 1 ? t.getFullYear() : t.getFullYear() - 1;
  let dd = new Date(y, m - 1, d);
  if (dd.getMonth() !== m - 1) dd = t;
  if (temAno && Math.abs((t - dd) / 864e5) > 40) dd = t; // nome reaproveitado de outro dia: vale a data do arquivo
  return iso(dd);
}
const horaDe = v => { if (typeof v === 'number' && v >= 0 && v < 1.01) { const m = Math.round(v * 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; } const s = String(v ?? '').match(/^(\d{1,2}):(\d{2})/); return s ? `${pad(+s[1])}:${s[2]}` : ''; };

// files: lista de File (.xlsx). Devolve { csv, resumo }
export async function planilhasParaHistorico(files) {
  const XLSX = await xlsxLib(), linhas = [], porDia = {};
  for (const f of files) {
    const data = dataDoArquivo(f.name, f.lastModified); porDia[data] = (porDia[data] || 0) + 1;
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
