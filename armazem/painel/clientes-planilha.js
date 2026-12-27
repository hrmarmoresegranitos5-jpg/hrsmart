/* clientes-planilha.js — completa o cadastro com a planilha de clientes do sistema antigo (SMB).
   A planilha é lida aqui no aparelho e não é enviada para lugar nenhum. Regra: só preenche o que está vazio; nunca troca o que já existe.
   Lê .xlsx, .csv/.txt e o ".xls" que na verdade é página ou XML. O .xls antigo (binário) pede para salvar como .xlsx. */
import { toast, openSheet, icon } from './ui.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const dig = v => String(v || '').replace(/\D/g, '');
const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b || a + 's');
const ROT = { cpf: 'CPF', telefone: 'WhatsApp', fone: 'telefone fixo', nascimento: 'aniversário', rg: 'RG', email: 'e-mail', cep: 'CEP', endereco: 'endereço', numero: 'número', complemento: 'complemento', bairro: 'bairro', cidade: 'cidade', uf: 'UF', mae: 'mãe', pai: 'pai', obs: 'observação' };
/* nome da coluna → campo (o primeiro que combinar) */
const COL = [['cpf', /^(cpf|cnpj)|cpf|cnpj/], ['mae', /\bmae\b/], ['pai', /\bpai\b/], ['nome', /^(nome|cliente|razao social|nome do cliente|nome cliente|nome completo|nome razao social)$|^nome\b(?!.*(fantasia|mae|pai|usuario|vendedor))/], ['nascimento', /nasc|aniver/], ['email', /e ?mail/], ['telefone', /celular|whats|\bcel\b/], ['fone', /telefone|\bfone\b|\btel\b/], ['cep', /\bcep\b/], ['numero', /^(numero|num|n|nr|no)$|numero (da casa|end)/], ['complemento', /complem/], ['bairro', /bairro/], ['cidade', /cidade|municipio/], ['uf', /^(uf|estado)$/], ['endereco', /endereco|logradouro|^rua/], ['rg', /^(rg|identidade)\b|\brg\b/], ['obs', /^obs/]];
const campo = t => { const n = norm(t); if (!n || n.length > 40) return ''; const c = COL.find(([, r]) => r.test(n)); return c ? c[0] : ''; };

/* ---------- leitura do arquivo ---------- */
async function descompacta(buf) {
  const b = new Uint8Array(buf), v = new DataView(buf), t = new TextDecoder(); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('arquivo');
  const fs = {}; let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) {
    const m = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true), x = v.getUint16(p + 30, true), c = v.getUint16(p + 32, true), o = v.getUint32(p + 42, true);
    fs[t.decode(b.subarray(p + 46, p + 46 + n)).replace(/\\/g, '/')] = async () => { const a = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), d = b.subarray(a, a + tam); return m === 0 ? t.decode(d) : new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); };
    p += 46 + n + x + c;
  }
  return fs;
}
const xml = s => new DOMParser().parseFromString(s, 'application/xml'), tags = (n, t) => [...n.getElementsByTagNameNS('*', t)];
const letra = r => { let n = 0; for (const c of String(r).replace(/\d+/g, '')) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
async function leXlsx(buf) {
  const fs = await descompacta(buf), sst = fs['xl/sharedStrings.xml'] ? tags(xml(await fs['xl/sharedStrings.xml']()), 'si').map(s => tags(s, 't').map(t => t.textContent).join('')) : [];
  let melhor = [];
  for (const k of Object.keys(fs).filter(k => /^xl\/worksheets\/[^/]+\.xml$/.test(k))) {
    const ls = tags(xml(await fs[k]()), 'row').map(r => { const l = []; tags(r, 'c').forEach((c, i) => { const v = tags(c, 'v')[0]?.textContent ?? '', t = c.getAttribute('t'), ref = c.getAttribute('r'); l[ref ? letra(ref) : i] = t === 's' ? sst[+v] || '' : t === 'inlineStr' ? tags(c, 't').map(x => x.textContent).join('') : v; }); return l; });
    if (ls.length > melhor.length) melhor = ls;
  }
  return melhor;
}
function leCsv(s) {
  const p = s.slice(0, 4000), sep = [';', '\t', ',', '|'].sort((a, b) => p.split(b).length - p.split(a).length)[0], out = []; let l = [], c = '', q = false;
  for (let i = 0; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"' && !c) q = true; else if (ch === sep) { l.push(c); c = ''; } else if (ch === '\n') { l.push(c.replace(/\r$/, '')); out.push(l); l = []; c = ''; } else c += ch; }
  if (c || l.length) { l.push(c); out.push(l); } return out;
}
export async function lePlanilha(arq) {
  const buf = await arq.arrayBuffer(), b = new Uint8Array(buf);
  if (b[0] === 0x50 && b[1] === 0x4b) return leXlsx(buf);
  if (b[0] === 0xd0 && b[1] === 0xcf) throw new Error('xls');
  if (b[0] === 0x25 && b[1] === 0x50) throw new Error('pdf');
  let s = b[0] === 0xff && b[1] === 0xfe ? new TextDecoder('utf-16le').decode(b) : new TextDecoder().decode(b); if (s.includes('\ufffd')) s = new TextDecoder('windows-1252').decode(b);
  s = s.replace(/^\ufeff/, '');
  if (/^\s*<\?xml|<Workbook/i.test(s.slice(0, 300))) return tags(xml(s), 'Row').map(r => { const l = []; let i = 0; tags(r, 'Cell').forEach(c => { const x = [...c.attributes].find(a => a.localName === 'Index'); if (x) i = +x.value - 1; l[i++] = tags(c, 'Data')[0]?.textContent || ''; }); return l; });
  if (/<table/i.test(s)) return [...new DOMParser().parseFromString(s, 'text/html').querySelectorAll('tr')].map(r => { const l = []; [...r.children].forEach(c => { l.push(c.textContent.trim()); for (let i = 1; i < (+c.colSpan || 1); i++) l.push(''); }); return l; });
  return leCsv(s);
}

/* ---------- linhas → clientes ---------- */
function data(v) {
  v = String(v || '').trim(); let y, m, d, r;
  if (/^\d{4,5}(\.\d+)?$/.test(v)) { const x = new Date(Date.UTC(1899, 11, 30) + Math.floor(+v) * 864e5); return x.getUTCFullYear() > 1905 ? x.toISOString().slice(0, 10) : ''; }
  if ((r = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(v))) [, d, m, y] = r; else if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v))) [, y, m, d] = r; else return '';
  const x = new Date(Date.UTC(+y, m - 1, +d)); return x.getUTCMonth() === m - 1 && +y > 1905 && x < new Date() ? x.toISOString().slice(0, 10) : '';
}
const tel = v => { const n = dig(v).replace(/^0+/, '').replace(/^55(?=\d{10,11}$)/, ''); return n.length >= 10 && n.length <= 11 && !/^(\d)\1+$/.test(n) ? n : ''; };
export function paraClientes(linhas, K) {
  let hi = -1, cab = [];
  for (let i = 0; i < Math.min(linhas.length, 60) && hi < 0; i++) { const c = []; (linhas[i] || []).forEach((t, j) => { const k = campo(t); if (k && !c.includes(k)) c[j] = k; }); const n = c.filter(Boolean); if (n.includes('nome') && n.length >= 2) { hi = i; cab = c; } }
  if (hi < 0) return null;
  const rotulos = linhas[hi], out = [];
  for (const l of linhas.slice(hi + 1)) {
    const o = {}, sobra = [];
    (l || []).forEach((v, j) => { v = String(v ?? '').trim(); if (!v) return; if (cab[j]) o[cab[j]] = v; else if (!String(rotulos[j] || '').trim()) sobra.push([j, v]); });
    // relatório com células mescladas: o dado cai uma ou duas colunas ao lado do título
    sobra.forEach(([j, v]) => { const k = [j - 1, j + 1, j - 2, j + 2].map(x => cab[x]).find(k => k && !o[k]); if (k) o[k] = v; });
    const nome = String(o.nome || '').replace(/\s+/g, ' ').trim(); if (nome.length < 2 || campo(nome) === 'nome' || !/[a-zà-ú]/i.test(nome) || /^(cliente padr|consumidor|total|pagina|página)/i.test(nome)) continue;
    const c = { nome: nome.slice(0, 60) }, cpf = dig(o.cpf), cp = cpf.length > 7 && cpf.length < 11 ? cpf.padStart(11, '0') : cpf.length > 11 && cpf.length < 14 ? cpf.padStart(14, '0') : cpf;
    if (cp && !/^0+$/.test(cp)) { if (K.docValido(cp)) c.cpf = K.cpfFmt(cp); else c.cpfRuim = o.cpf; }
    const t1 = tel(o.telefone), t2 = tel(o.fone), zap = t1 || (t2.length === 11 ? t2 : ''); if (zap) c.telefone = zap; if (t2 && t2 !== zap) c.fone = t2;
    const nasc = data(o.nascimento); if (nasc) c.nascimento = nasc;
    if (/^\S+@\S+\.\S+$/.test(o.email || '')) c.email = o.email.toLowerCase().slice(0, 80);
    const cep = dig(o.cep); if (cep.length === 8 && !/^0+$/.test(cep)) c.cep = cep;
    [['rg', 20], ['endereco', 120], ['numero', 10], ['complemento', 60], ['bairro', 60], ['cidade', 60], ['mae', 80], ['pai', 80], ['obs', 300]].forEach(([k, m]) => { const v = String(o[k] || '').replace(/\s+/g, ' ').trim(); if (v && !/^[-.0]+$/.test(v)) c[k] = v.slice(0, m); });
    if (/^[a-z]{2}$/i.test(o.uf || '')) c.uf = o.uf.toUpperCase();
    out.push(c);
  }
  return out;
}

/* ---------- compara com o painel ---------- */
export function compara(vindos, atuais) {
  const R = { completa: [], novos: [], conferir: [], iguais: 0, ruins: [] }, usados = new Map(), porCpf = new Map(), porNome = new Map(), porTel = new Map(), pos = (m, k, v) => { if (k) m.set(k, [...(m.get(k) || []), v]); };
  atuais.forEach(c => { pos(porCpf, dig(c.cpf), c); pos(porNome, norm(c.nome), c); pos(porTel, tel(c.telefone), c); });
  const vistos = new Map();
  for (const v of vindos) {
    const { cpfRuim, ...n } = v, d = dig(n.cpf), rep = (d && vistos.get('c' + d)) || (!d && vistos.get('n' + norm(n.nome)));
    if (cpfRuim) R.ruins.push(n.nome + ' (' + cpfRuim + ')');
    if (rep) { Object.keys(n).forEach(k => { if (!rep[k]) rep[k] = n[k]; }); continue; }
    if (d) vistos.set('c' + d, n); vistos.set('n' + norm(n.nome), n);
    const nomes = porNome.get(norm(n.nome)) || [], tels = (porTel.get(n.telefone) || []).filter(c => norm(c.nome).split(' ')[0] === norm(n.nome).split(' ')[0]);
    let a = d ? (porCpf.get(d) || [])[0] : null;
    if (!a && nomes.length === 1) a = nomes[0];
    if (!a && nomes.length > 1) { const u = nomes.filter(c => n.telefone && tel(c.telefone) === n.telefone); if (u.length === 1) a = u[0]; else { R.conferir.push([n, `há ${nomes.length} cadastros com esse nome`]); continue; } }
    if (!a && tels.length === 1) a = tels[0];
    if (!a) { R.novos.push(n); continue; }
    if (d && dig(a.cpf) && dig(a.cpf) !== d) { R.conferir.push([n, 'no painel o CPF é outro']); continue; }
    if (usados.has(a.id)) { R.conferir.push([n, 'duas linhas da planilha para o mesmo cliente']); continue; }
    usados.set(a.id, 1);
    const falta = Object.fromEntries(Object.entries(n).filter(([k, x]) => k !== 'nome' && x && !String(a[k] ?? '').trim()));
    // endereço vai inteiro ou não vai: não mistura rua de um lugar com bairro de outro
    if (a.endereco && n.endereco && norm(a.endereco) !== norm(n.endereco)) ['numero', 'complemento', 'bairro', 'cidade', 'uf', 'cep'].forEach(k => delete falta[k]);
    if (Object.keys(falta).length) R.completa.push([a, falta]); else R.iguais++;
  }
  return R;
}

/* ---------- tela ---------- */
export function clientesPlanilha(D, K) {
  openSheet({ title: 'Completar clientes com a planilha', build(body, { close }) {
    body.innerHTML = `<p class="hint">Escolha a planilha de clientes do sistema antigo (Excel .xlsx ou .csv). O painel preenche só o que está faltando e mostra tudo antes de gravar. A planilha é lida neste aparelho e não fica guardada.</p>
      <label class="primary cp-esc">Escolher a planilha<input type="file" id="cpArq" accept=".xlsx,.xls,.csv,.txt,.htm,.html,.xml"></label><div id="cpRes"></div>`;
    const res = body.querySelector('#cpRes'), erro = (t, s) => { res.innerHTML = `<div class="empty-state"><b>${t}</b><span>${s}</span></div>`; };
    body.querySelector('#cpArq').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      res.innerHTML = '<p class="hint">Lendo a planilha…</p>';
      let vs; try { vs = paraClientes(await lePlanilha(f), K); }
      catch (err) { console.warn('planilha', err?.message); return err?.message === 'xls' ? erro('Esse Excel é do formato antigo (.xls)', 'Abra no Excel, vá em Arquivo › Salvar como e escolha "Pasta de Trabalho do Excel (.xlsx)". Depois escolha o arquivo novo aqui.') : err?.message === 'pdf' ? erro('Isso é um PDF', 'No sistema antigo, toque em Excel em vez de PDF.') : erro('Não consegui abrir esse arquivo', 'Salve a planilha de novo como .xlsx ou .csv e tente outra vez.'); }
      if (!vs || !vs.length) return erro('Não achei os clientes nessa planilha', 'Ela precisa ter uma linha com os títulos, com "Nome" ou "Cliente" e mais uma coluna, como CPF ou Telefone.');
      let atuais; try { const s = await D.fs.getDocsFromServer(D.fs.collection(D.db, 'clientes')); atuais = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => c.nome && !c.removido); }
      catch (err) { console.warn(err); return erro('Não consegui conferir os clientes do painel', 'Confira a internet e escolha a planilha de novo. Nada foi gravado.'); }
      const R = compara(vs, atuais), comCpf = R.completa.filter(x => x[1].cpf).length;
      const lin = (n, o) => `<div><b>${esc(n)}</b><small>${Object.keys(o).filter(k => ROT[k]).map(k => ROT[k]).join(', ') || 'só o nome'}</small></div>`;
      const bl = (t, ls, aberto) => ls.length ? `<details class="cp-l"${aberto ? ' open' : ''}><summary>${t}</summary><div>${ls.join('')}</div></details>` : '';
      res.innerHTML = `<p class="cp-t">${pl(vs.length, 'cliente')} na planilha</p><div class="g-resumo cp-n"><div><small>Vão ser completados</small><b>${R.completa.length}</b><em>${comCpf} com CPF</em></div><div><small>Novos</small><b>${R.novos.length}</b></div><div><small>Sem mudança</small><b>${R.iguais}</b></div></div>
        ${bl(`O que falta e vai entrar (${R.completa.length})`, R.completa.map(([a, o]) => lin(a.nome, o)))}${bl(`Clientes novos (${R.novos.length})`, R.novos.map(o => lin(o.nome, o)))}
        ${bl(`Para você conferir à mão (${R.conferir.length})`, R.conferir.map(([n, m]) => `<div><b>${esc(n.nome)}</b><small>${m}</small></div>`), true)}${bl(`CPF que não confere (${R.ruins.length})`, R.ruins.map(t => `<div><b>${esc(t)}</b><small>entra sem o CPF</small></div>`), true)}
        ${R.novos.length ? '<label class="hr-chave-l cp-ch"><span>Cadastrar também os clientes novos</span><input type="checkbox" class="hr-chave" id="cpNovos" checked></label>' : ''}
        ${R.completa.length + R.novos.length ? '<button type="button" class="primary cp-ok" id="cpOk"></button>' : '<p class="hint">Nada para completar: está tudo no painel.</p>'}`;
      const ok = res.querySelector('#cpOk'), nv = res.querySelector('#cpNovos'); if (!ok) return;
      const qtd = () => R.completa.length + (nv?.checked ? R.novos.length : 0), pt = () => { ok.textContent = qtd() ? `Gravar ${pl(qtd(), 'cliente')}` : 'Nada para gravar'; ok.disabled = !qtd(); }; if (nv) nv.onchange = pt; pt();
      ok.onclick = async () => {
        ok.disabled = true; if (nv) nv.disabled = true; const { writeBatch, doc, collection } = D.fs, em = new Date().toISOString(), comp = o => ({ ...o, ...(o.nascimento ? { mmdd: o.nascimento.slice(5) } : {}) });
        const ops = [...R.completa.map(([a, o]) => [doc(D.db, 'clientes', a.id), { ...comp(o), completadoEm: em }]), ...(nv?.checked ? R.novos.map(o => [doc(collection(D.db, 'clientes')), { telefone: '', ...comp(o), criadoEm: em, origem: 'planilha' }]) : [])];
        let feitos = 0;
        try { while (feitos < ops.length) { ok.textContent = `Gravando… ${feitos}/${ops.length}`; const b = writeBatch(D.db), p = ops.slice(feitos, feitos + 400); p.forEach(([r, o]) => b.set(r, o, { merge: true })); await b.commit(); feitos += p.length; } close(); toast(`${pl(ops.length, 'cliente gravado', 'clientes gravados')}.`, { type: 'success', duration: 7000 }); }
        catch (err) { console.error(err); erro('Parou no meio', `${feitos} de ${ops.length} foram gravados. Confira a internet e escolha a planilha de novo: o que já entrou não repete.`); }
      };
    };
  } });
}
