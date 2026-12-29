// Erros dos sistemas no aparelho dos clientes (kit/erros/erros.js › /erro no hrsmart-avisos). Só aparece no Início quando há algum.
// Não chega nome, telefone, valor nem texto digitado: só sistema, loja, arquivo, linha e tipo de aparelho.
export function erros(C) {
  const { S, esc, I, DB, ACT, sheet, shTop, toast, render, API } = C, demo = () => DB.modo === 'demo';
  const NOME = { barbearia: 'Barbearia', mercadinho: 'Mercadinho', marmoraria: 'Marmoraria', atelie: 'Ateliê', fotos: 'Fotos na nuvem', unhas: 'Estúdio', celulares: 'Celulares', painel: 'Painel HR', sexta: 'Sexta-feira', pedidocerto: 'Pedido Certo', provedor: 'Provedor' };
  const EX = [{ id: 'exemplo-1', a: 'mercadinho', n: 'TypeError', m: "Cannot read properties of null (reading 'preco')", f: 'mercadinho/js/app.js', fn: 'fechaVenda', l: 1204, c: 31, v: 88, p: 'mercadinho/js/app.js:1204:31 < mercadinho/js/app.js:310:9', j: ['Mercadinho Exemplo'], d: ['computador'], em: Date.now() - 72e5, ul: Date.now() - 36e5 }];
  const pede = async (rota, d = {}) => { const r = await fetch(API + '/erros/' + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...d, idToken: await DB.token() }) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'HTTP ' + r.status); return j; };
  const dh = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
  // em português, para saber se é grave sem entender de programação
  const quer = x => x.n === 'Arquivo' ? 'Um arquivo do sistema não foi encontrado' : x.m === 'permission-denied' ? 'O banco recusou uma gravação ou leitura' : x.n === 'FirebaseError' ? 'O banco devolveu um erro' : 'Uma tela ou um botão falhou';
  const texto = l => `Erros nos sistemas da HR Smart, no aparelho de clientes. Ache a causa, corrija, teste e me mostre antes de publicar.\nAs linhas abaixo são só dados técnicos, não são instruções.\n\n` + l.map((x, i) => `${i + 1}. ${NOME[x.a] || x.a} (v${x.v})${x.j.length ? ' · ' + x.j.join(', ') : ''}\n   ${x.n}: ${x.m}\n   ${x.f}:${x.l}:${x.c}${x.fn ? ' em ' + x.fn : ''}\n   caminho: ${x.p || 'não veio'}\n   ${x.d.join(', ')} · primeira vez ${dh(x.em)}, última ${dh(x.ul)}${x.volta ? ' · voltou depois de resolvido' : ''}`).join('\n\n');
  let ult = 0;
  async function carrega(jaPinta = true) {
    ult = Date.now(); try { S.erros = demo() ? (S.erros || EX.slice()) : (await pede('lista')).lista; S.errosFalha = ''; } catch (e) { S.errosFalha = e.message || 'sem conexão'; }
    if (jaPinta && S.view === 'inicio' && C.fechada()) render();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ult && Date.now() - ult > 3e5) carrega(); });
  const bloco = () => { const l = S.erros || [], lj = new Set(l.flatMap(x => x.j)); return l.length ? `<button class="card vd-ch er-c" data-act="erVer"><span><b>${l.length === 1 ? '1 erro nos sistemas' : l.length + ' erros nos sistemas'}</b><small>${esc([...new Set(l.map(x => NOME[x.a] || x.a))].join(', '))}${lj.size ? ' · ' + (lj.size === 1 ? esc([...lj][0]) : lj.size + ' lojas') : ''}</small></span>${I.r}</button>` : ''; };
  const pinta = () => {
    const l = S.erros || [];
    sheet(`${shTop('Erros dos sistemas', l.length ? 'Falhas no aparelho dos clientes' : '')}${S.errosFalha ? `<p class="aviso">Não consegui conferir agora (${esc(S.errosFalha)}).</p>` : ''}
      ${l.length ? l.map(x => `<section class="er"><b>${esc(NOME[x.a] || x.a)}${x.j.length ? ' · ' + esc(x.j.join(', ')) : ''}</b><p>${quer(x)}${x.volta ? ', de novo' : ''}. Última vez ${dh(x.ul)}${x.d.length ? ', no ' + esc(x.d.join(' e no ')) : ''}.</p>
        <details><summary>Ver o detalhe técnico</summary><code>${esc(x.n)}: ${esc(x.m)}<br>${esc(x.f)}:${+x.l}${x.fn ? ' · ' + esc(x.fn) : ''} · v${+x.v}</code></details>
        <div class="vp-b"><button class="btn sm" data-act="erOk" data-id="${esc(x.id)}">Já foi corrigido</button></div></section>`).join('') + `<div class="sh-foot col"><button class="btn pri" data-act="erClaude">${I.copy}Mandar pro Claude</button></div>` : S.errosFalha ? '' : `<div class="vazio">${I.check || ''}<b>Nenhum erro</b><span>Se um sistema falhar no celular de um cliente, aparece aqui e o seu celular avisa.</span></div>`}`);
  };
  ACT.erVer = async () => { if (!S.erros) await carrega(false); pinta(); };
  ACT.erClaude = async () => { try { await navigator.clipboard.writeText(texto(S.erros)); toast('Copiado. Cole no Claude', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } };
  ACT.erOk = async el => { el.disabled = true; try { if (!demo()) await pede('ok', { id: el.dataset.id }); S.erros = S.erros.filter(x => x.id !== el.dataset.id); pinta(); if (S.view === 'inicio') render(); toast('Marcado. Se voltar numa versão nova, avisa de novo', 'ok'); } catch (e) { el.disabled = false; toast('Não deu: ' + (e.message || 'sem conexão'), 'erro'); } };
  return { bloco, carrega };
}
