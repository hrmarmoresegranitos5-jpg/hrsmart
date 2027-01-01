/* termos-pc.js — aceite dos termos da HR Smart pelo dono, na loja pela internet (Padrão HR; nos outros sistemas: kit/termos).
   O servidor (api/termos) guarda nome, Gmail, hora e versão, uma vez só: ninguém muda nem apaga pela tela. Só o aparelho em que o dono entrou com o Gmail dele aceita.
   Nunca aparece no caixa, para o atendente, para o garçom nem na noite de exemplo. */
(function () {
  'use strict';
  if (!PC || !PC.nuvem || PC.papel !== 'dono') return;
  const LINK = 'https://hrsmart.app.br/site/termos.html', PRIV = 'https://hrsmart.app.br/site/privacidade.html', $$ = s => document.querySelector(s);
  const RESUMO = [['De quem é o quê', 'Os dados e as fotos são do seu bar ou da sua loja. O sistema e a marca HR Smart são da HR Smart.'], ['Pagamento', 'O valor da implantação e da mensalidade é combinado antes. Se atrasar, o acesso pode ser pausado, e os dados continuam guardados.'], ['Sair quando quiser', 'Você pode parar quando quiser e pedir uma cópia ou a exclusão dos dados.'], ['Dados dos clientes', 'Cadastre só o que precisa, com autorização quando a lei pedir, e cuide de quem usa os seus aparelhos.']];
  let t = null, olhando = false; // t: { pode, versao, aceite: null | { nome, email, em } }
  const dia = e => new Date(e).toLocaleDateString('pt-BR', { timeZone: 'America/Bahia' }), noDono = () => ui.view === 'painel' && SS.getItem('pc_dono') === '1';
  async function api(d) { const r = await fetch('api/termos', d ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) } : {}), j = await r.json(); if (!r.ok) throw Object.assign(Error(j.erro || 'Não deu para salvar. Tente de novo.'), { meu: 1 }); return j; }
  const le = async () => { if (!t || !t.aceite) t = await api(); return t; };
  function mostra() {
    const a = t.aceite;
    modal(`<h3>Termos de uso</h3><p class="mut">O combinado entre você e a HR Smart.</p><ul class="tmp-l">${RESUMO.map(([b, x]) => `<li><b>${b}</b>${x}</li>`).join('')}</ul>
      <p>Isto é um resumo. Vale o texto completo: <a href="${LINK}" target="_blank" rel="noopener">termos de uso</a> e <a href="${PRIV}" target="_blank" rel="noopener">política de privacidade</a>.</p>
      ${a ? `<p class="tmp-ok"><b>Aceitos em ${dia(a.em)}</b> por ${esc(a.nome)}, com o Gmail ${esc(a.email)}.</p>` : t.pode ? `<label class="f" for="tmN">Seu nome completo</label><input id="tmN" maxlength="80" autocomplete="name"><p class="tmp-e" role="alert" hidden></p><p class="mut small">Ao aceitar, guardamos o seu nome, o seu Gmail, a data e a versão dos termos.</p><div class="row tmp-b"><button class="btn" onclick="PCTermos.depois()">Agora não</button><button class="btn acc" id="tmOk" onclick="PCTermos.aceita()">Li e aceito</button></div>` : `<p class="tmp-ok">${esc(t.motivo || '')}</p>`}`);
  }
  async function aceita() {
    const n = $$('#tmN'), b = $$('#tmOk'), e = $$('.tmp-e'), nome = n.value.replace(/\s+/g, ' ').trim(), erro = x => { e.textContent = x; e.hidden = false; };
    if (b.disabled) return; if (!/^\p{L}[\p{L}'.-]*( \p{L}[\p{L}'.-]*)+$/u.test(nome)) { erro('Escreva o nome e o sobrenome.'); return n.focus(); }
    b.disabled = true; b.textContent = 'Salvando…';
    try { t = await api({ nome, versao: t.versao }); closeModal(); toast('Termos aceitos. Obrigado!'); if (noDono()) render(); }
    catch (x) { b.disabled = false; b.textContent = 'Li e aceito'; erro(x.meu ? x.message : 'Sem internet agora. Tente de novo quando voltar.'); }
  }
  function depois() { closeModal(); toast('Tudo bem. O aviso fica no Início da área do dono'); }
  async function abre() { try { await le(); mostra(); } catch (e) { toast('Sem internet agora. Tente de novo quando voltar'); } }
  /* não abre janela por cima do trabalho dele: fica um cartão no Início, até aceitar */
  const tenta = async () => { if (!olhando && !(t && (t.aceite || !t.pode)) && !S.exemplo && !PC.treino && noDono()) { olhando = true; const era = !!t; try { await le(); if (!era && noDono() && ui.pn.tab === 'inicio' && !$$('#modal').classList.contains('on')) render(); } catch (e) { /* sem internet: tenta depois */ } olhando = false; } };
  setInterval(() => { if (!t) tenta(); }, 2000);
  const s = document.createElement('style'); s.textContent = '.tmp-l{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:12px;line-height:1.45}.tmp-l b{display:block}.tmp-ok{margin:0;padding:12px 14px;border:1px solid var(--line);border-radius:14px;line-height:1.5}.tmp-e{margin:8px 0 0;font-weight:700;color:var(--bad,#dc2626)}.tmp-b{margin-top:14px;gap:10px}.tmp-b .btn{flex:1;min-height:52px}'; document.head.append(s);
  window.PCTermos = { abre, aceita, depois,
    aviso: () => t && t.pode && !t.aceite ? '<div class="card"><div class="row sp"><div><h3 style="margin:0">Falta aceitar os termos de uso</h3><p class="mut small" style="margin:2px 0 0">O combinado entre você e a HR Smart. Leva um minuto.</p></div><button class="btn acc" onclick="PCTermos.abre()">Ler e aceitar</button></div></div>' : '',
    card: () => `<div class="card"><div class="row sp"><div><h3 style="margin:0">Termos de uso</h3><p class="mut small" style="margin:2px 0 0">${t && t.aceite ? 'Aceitos em ' + dia(t.aceite.em) : 'O que ficou combinado com a HR Smart'}</p></div><button class="btn" onclick="PCTermos.abre()">Ver</button></div></div>` };
})();
