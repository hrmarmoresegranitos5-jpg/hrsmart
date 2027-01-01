// Registro de acesso de uma loja (acesso-worker): quem entrou, quando e de qual endereço de internet. Só administrador, sempre com motivo; a consulta fica anotada.
export function acessos(C) {
  const { S, esc, I, DB, ACT, $, sheet, shTop, toast } = C, API = 'https://hrsmart-acesso.giliardhangel18.workers.dev/ver', demo = () => DB.modo === 'demo', DIA = 864e5;
  const MOT = { dono: 'O dono da loja pediu', invasao: 'Suspeita de invasão', justica: 'Ordem da Justiça', conferencia: 'Conferência da HR Smart' }, PAPEL = { dono: 'Dono', atendente: 'Atendente', barbeiro: 'Barbeiro', caixa: 'Caixa', equipe: 'Equipe', hr: 'HR Smart' };
  const fuso = { timeZone: 'America/Bahia' }, dt = t => new Date(t).toLocaleDateString('pt-BR', fuso), hr = t => new Date(t).toLocaleTimeString('pt-BR', { ...fuso, hour: '2-digit', minute: '2-digit' });
  const exemplo = () => { if (q.pc) { const h = Date.now(), m = 6e4; return { mais: false, consultas: [], lista: [[0, 50, 45, 'equipe', 'Celular da Ana', '203.0.113.24'], [0, 70, 200, 'dono', 'Caixa', '203.0.113.24'], [1, 20, 180, 'equipe', 'Tablet da cozinha', '203.0.113.24']].map(([d, a, dur, papel, email, ip]) => ({ sis: 'pedidocerto', papel, email, ip, ini: h - d * DIA - (a + dur) * m, fim: h - d * DIA - a * m })) }; } const h = Date.now(), m = 6e4; return { mais: false, consultas: [{ motivo: 'conferencia', em: h - 9 * DIA }], lista: [[0, 95, 40, 'dono', 'dono@exemplo.com', '203.0.113.24'], [0, 190, 20, 'atendente', 'balcao@exemplo.com', '203.0.113.24'], [1, 30, 210, 'atendente', 'balcao@exemplo.com', '203.0.113.24'], [1, 300, 3, 'dono', 'dono@exemplo.com', '2001:db8:4a1::7'], [3, 60, 55, 'barbeiro', 'barbeiro@exemplo.com', '198.51.100.8']].map(([d, a, dur, papel, email, ip]) => ({ sis: 'barbearia', papel, email, ip, ini: h - d * DIA - (a + dur) * m, fim: h - d * DIA - a * m })) }; };
  let q = null;
  const pinta = () => {
    const l = q.r?.lista || [], dias = Object.entries(Object.groupBy ? Object.groupBy(l, x => dt(x.ini)) : l.reduce((o, x) => ((o[dt(x.ini)] ||= []).push(x), o), {}));
    sheet(`${shTop('Registro de acesso', esc(q.nome))}
      ${q.r ? `<p class="mut">Hora de Pilão Arcado. Fica guardado por 6 meses e depois some sozinho.</p>
        ${dias.map(([d, xs]) => `<h4>${d === dt(Date.now()) ? 'Hoje' : d}</h4>${xs.map(x => `<section class="er ac"><b>${esc(PAPEL[x.papel] || x.papel || 'Equipe')} · ${esc(x.email.startsWith('anon_') ? 'aparelho sem e-mail' : x.email)}</b><p>${hr(x.ini)}${x.fim - x.ini > 6e4 ? ` até ${hr(x.fim)}` : ''} · internet ${esc(x.ip || 'não veio')}</p></section>`).join('')}`).join('') || `<div class="vazio">${I.check}<b>Nenhum acesso no período</b><span>O registro começa a contar do dia em que foi ligado no sistema da loja.</span></div>`}
        ${q.r.mais ? '<p class="aviso">Só os 1.000 mais recentes. Escolha um período menor para ver o resto.</p>' : ''}
        ${q.r.consultas.length ? `<h4>Consultas anteriores</h4><p class="mut">${q.r.consultas.map(c => `${dt(c.em)}: ${esc(MOT[c.motivo] || c.motivo)}`).join('<br>')}</p>` : ''}
        <div class="sh-foot"><button class="btn" data-act="acVer" data-bid="${esc(q.bid)}" data-nome="${esc(q.nome)}" data-pc="${q.pc ? 1 : ''}">Mudar o período</button><button class="btn pri" data-act="fechar">Pronto</button></div>`
      : `<div class="form"><p class="mut">São dados sigilosos. A sua consulta fica anotada com o motivo. Só entregue a outra pessoa com ordem da Justiça.</p>
        ${q.pc ? `<label><span>Endereço da loja no Pedido Certo</span><input id="acL" value="${esc(q.bid)}" placeholder="Ex.: barao, de hrsmart.app.br/barao" autocapitalize="off"></label>` : ''}
        <label><span>Período</span><select id="acP"><option value="7">Últimos 7 dias</option><option value="30">Últimos 30 dias</option><option value="184">Tudo o que está guardado (6 meses)</option></select></label>
        <label><span>Por que você precisa ver?</span><select id="acM"><option value="">Escolha o motivo</option>${Object.entries(MOT).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
        <label><span>Detalhe (na ordem da Justiça, o número do processo)</span><input id="acD" maxlength="160" placeholder="Opcional nos outros casos"></label></div>
        <div class="sh-foot"><button class="btn" data-act="fechar">Cancelar</button><button class="btn pri" data-act="acBusca">Ver os acessos</button></div>`}`);
  };
  ACT.acVer = el => { q = { bid: el.dataset.bid, nome: el.dataset.nome, pc: el.dataset.pc === '1', r: null }; pinta(); };
  ACT.acBusca = async el => {
    const motivo = $('#acM').value, detalhe = $('#acD').value.trim(), dias = +$('#acP').value; if (!motivo) return toast('Escolha o motivo', 'erro'); if (motivo === 'justica' && detalhe.length < 5) return toast('Escreva o número do processo', 'erro');
    if (q.pc) { q.bid = $('#acL').value.trim().toLowerCase().replace(/^.*hrsmart\.app\.br\//, '').replace(/\/.*$/, ''); if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(q.bid)) return toast('Confira o endereço da loja', 'erro'); }
    el.disabled = true; el.textContent = 'Buscando…';
    try {
      if (demo()) { q.r = exemplo(); return pinta(); }
      const ag = Date.now(), r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + await DB.token() }, body: JSON.stringify({ bid: q.bid, ...(q.pc ? { sistema: 'pedidocerto' } : {}), de: ag - dias * DIA, ate: ag + 6e4, motivo, detalhe }) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'HTTP ' + r.status); q.r = j; pinta();
    } catch (e) { el.disabled = false; el.textContent = 'Ver os acessos'; toast('Não consegui buscar: ' + (navigator.onLine ? e.message : 'sem internet'), 'erro'); }
  };
  // Pedido Certo: a loja é o começo do endereço dela (hrsmart.app.br/barao), e quem entra é o aparelho, com o nome que a equipe deu
  return { botao: (cli, codigo = '') => { const pc = /Pedido Certo/i.test(cli.sistema || '') || !!codigo; return cli.bid || pc ? `<button class="btn full ghost" data-act="acVer" data-bid="${esc(codigo || cli.bid || '')}" data-nome="${esc(cli.empresa)}" data-pc="${pc ? 1 : ''}">${I.home}Registro de acesso</button>` : ''; } };
}
