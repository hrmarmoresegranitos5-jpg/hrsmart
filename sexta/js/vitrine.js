// "Me mostra um sistema já feito": vitrine dos sistemas prontos (demonstração, dados de mentira) e o endereço do sistema de cada cliente, que já está na ficha dele.
import { SISTEMAS } from './apresenta-dados.js?v=1';
const DEMO = { barbearia: '../barbearia/index.html?demo', mercadinho: '../mercadinho/index.html?demo', padaria: '../mercadinho/index.html?demo&tipo=padaria', estudio: '../unhas/index.html?demo', marmoraria: '../marmoraria/index.html?demo', celulares: '../celulares/index.html?demo', atelie: '../atelie/index.html?demo', fotos: '../fotos/index.html?demo', pedidocerto: '../pedidocerto/', provedor: '../provedor/' };
// demonstrações montadas para uma loja e outros trabalhos. Não aparecem na frente de outro cliente
const FEITOS = [['Loja de roupas', 'Vitrine, painel e cartão', '../armazem/', /roupa|moda|vitrine|grife|boutique/, '../kit/previas/armazem-da-grife.jpg'], ['Mercado com entrega', 'Pedidos e separação', '../roberto/', /armazem roberto|separacao|mercado com entrega/, '../kit/previas/roberto.jpg'], ['Site de arquiteto', 'Página de apresentação', '../italo/', /arquitet|italo/, ''], ['Rally', 'Jogo', '../poeira/', /rally|poeira/, '../kit/previas/poeira.jpg'], ['Pista Quente', 'Jogo', '../pista/', /pista|ipsc|\btiro\b/, '../kit/previas/pista.jpg']];
export function vitrine({ S, sem, esc, I, apresenta, achaCli, addMsg, abre, apresentar }) {
  const abs = u => new URL(u, location.href).href, tela = k => SISTEMAS[k].cenas[0][0], chaves = Object.keys(DEMO).filter(k => SISTEMAS[k]);
  const acha = n => chaves.find(k => SISTEMAS[k].re.test(n)) || (/mercad|mercear/.test(n) ? 'mercadinho' : /padari|panific/.test(n) ? 'padaria' : /unha|cilio|sobrancelh|estudio|nail/.test(n) ? 'estudio' : /celular|iphone/.test(n) ? 'celulares' : /internet|provedor/.test(n) ? 'provedor' : /marmor|granito/.test(n) ? 'marmoraria' : /ateli|costur/.test(n) ? 'atelie' : /fotos? na nuvem/.test(n) ? 'fotos' : '');
  const bt = (u, t, pri) => `<a class="btn ${pri ? 'pri' : ''}" href="${esc(abs(u))}" target="_blank" rel="noopener">${I.ext}${esc(t)}</a>`;
  function todos() {
    const f = apresenta ? [] : FEITOS; addMsg({ quem: 'sx', html: `<div class="feito vt"><b class="f-t">Sistemas prontos</b><div class="vt-g">${chaves.map(k => `<button data-act="vtVer" data-k="${k}"><i><img src="${esc(tela(k))}" alt="" loading="lazy"></i><b>${esc(SISTEMAS[k].nome)}</b></button>`).join('')}</div>${f.length ? `<h4>Outros trabalhos</h4><div class="vt-l">${f.map(([n, d, u]) => `<a href="${esc(abs(u))}" target="_blank" rel="noopener"><span><b>${esc(n)}</b><small>${esc(d)}</small></span>${I.ext}</a>`).join('')}</div>` : ''}</div>` });
    setTimeout(() => [...document.querySelectorAll('.vt-g')].at(-1)?.closest('.msg')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }), 450);   // começa pelo alto, não pelo fim da lista
    return { fala: `Temos ${chaves.length} sistemas prontos. Toque no que você quer ver.` };
  }
  function um(k, ja) {
    const s = SISTEMAS[k]; addMsg({ quem: 'sx', html: `<div class="feito vt vt-1"><i><img src="${esc(tela(k))}" alt="Tela do sistema ${esc(s.nome)}"></i><div><b class="f-t">${esc(s.nome)}</b><p>${esc(s.frase)}.</p><small>Demonstração, com dados de exemplo</small><div class="vt-b">${bt(DEMO[k], 'Abrir', 1)}<button class="btn" data-act="vtAp" data-k="${k}">Apresentar</button></div></div></div>` });
    if (ja) abre(abs(DEMO[k])); return { fala: `${ja ? 'Abrindo' : 'Aqui está'} o sistema ${s.nome}. É a demonstração, com dados de exemplo.` };
  }
  function doCliente(c, ja) {
    const l = (c.links || []).filter(x => /^https:\/\//.test(x?.url || '')).slice(0, 6), k = acha(sem(c.sistema || ''));
    if (!l.length) { if (!k) return { fala: `O endereço do sistema da ${c.empresa} não está na ficha dela.` }; const r = um(k); return { fala: `O endereço da ${c.empresa} não está na ficha dela. Este é o modelo do sistema que ela usa.`, cli: r && 1 }; }
    addMsg({ quem: 'sx', html: `<div class="feito vt"><b class="f-t">${esc(c.empresa)}</b><div class="vt-l">${l.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener"><span><b>${esc(x.nome || 'Abrir')}</b><small>${esc(x.url.replace(/^https?:\/\//, '').replace(/[/?].*$/, ''))}</small></span>${I.ext}</a>`).join('')}</div><small>Sistema de verdade: o que mudar lá vale para a loja.</small></div>` });
    if (ja && l.length === 1) abre(l[0].url); return { fala: l.length === 1 ? `Aqui está o sistema da ${c.empresa}.` : `A ${c.empresa} tem ${l.length} endereços. Toque no que você quer abrir.` };
  }
  function ver({ sistema = '', cliente = '', abrir = '' } = {}) {
    const n = sem(`${sistema}`).trim(), ja = abrir === true || /^sim/i.test(abrir), tipo = !cliente && /^(barbearia|padaria|mercadinho|mercado|marmoraria|celular(es)?|loja de celular(es)?|unhas?|estudio( de (unhas|beleza))?|cilios|sobrancelhas?|atelie( de costura)?|lanchonete|bar|restaurante|internet|provedor( de internet)?|fotos( na nuvem)?|pedido certo|(loja de )?roupas?)$/.test(n), c = !apresenta && !tipo && (cliente || n) ? achaCli(cliente || sistema) : null; if (c) { S.foco = { id: c.id, em: Date.now() }; return doCliente(c, ja); }
    if (cliente && apresenta) return { fala: 'Na apresentação eu só mostro os sistemas de exemplo.' }; const k = acha(n || sem(cliente)); if (k) return um(k, ja);
    const f = !apresenta && FEITOS.find(x => x[3].test(n)); if (f) { addMsg({ quem: 'sx', html: `<div class="feito vt"><b class="f-t">${esc(f[0])}</b><div class="vt-b">${bt(f[2], 'Abrir', 1)}</div></div>` }); if (ja) abre(abs(f[2])); return { fala: `Aqui está: ${f[0]}.` }; }
    const r = todos(); return n || cliente ? { fala: `Não achei ${cliente || sistema}. Estes são os que já temos prontos.` } : r;
  }
  const FERR = { ver_sistema: { d: 'Mostra um sistema que a HR Smart já fez, com foto e botão para abrir. Use para "quero ver o sistema da padaria", "me mostra o sistema do fulano", "abre o sistema dele", "quais sistemas a gente já tem". Sem sistema e sem cliente, mostra todos. Não é para apresentar a um cliente (isso é apresentar_sistema) nem para mudar.', p: { sistema: 'tipo de sistema: ' + chaves.join(', '), cliente: 'nome do cliente ou do dono, só se ele citar um', abrir: 'sim quando ele disser abre ou abrir' }, f: ver } };
  function frase(t) {
    const n = sem(t).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').replace(/^ ?(?:sexta feira|ei|oi|chefe|por favor) /, '').replace(/ (?:por favor|ai|pra mim|para mim|agora)$/, '').trim();
    if (/^(?:quais|que) (?:sistemas?|aplicativos?) (?:a gente |nos |voce |eu )?(?:ja )?(?:tem|temos|tenho|fez|fizemos|estao prontos|ja estao prontos)\b/.test(n)) return todos();
    const m = n.match(/^(?:me |eu |deixa eu |pode )*(mostr\w+|ver|veja|quero ver|queria ver|abr\w+|exib\w+)(?: pra mim| para mim| ai)? (?:o |os |um |uns |a )?(?:sistemas?|aplicativos?|apps?)\b ?(.*)$/) || n.match(/^(?:eu )?(quero|queria|da pra|posso) ver (?:o |os |um |uns )?(?:sistemas?|aplicativos?|apps?)\b ?(.*)$/); if (!m) return null;
    const r = m[2].replace(/^(?:d[aeo]s? |para |pra )/, '').replace(/^(?:um |uma )/, '').trim(), ab = /^abr/.test(m[1]) ? 'sim' : ''; if (/\b(andamento|falta|mudanca|erro)\b/.test(r)) return null; if (/^(?:prontos?|feitos?|ja (?:prontos?|feitos?)|que (?:a gente|nos|voce|eu) .*|hr smart|)$/.test(r)) return todos();
    if (/^(?:dele|dela)$/.test(r) || /\bsistema (?:dele|dela)\b/.test(n)) { const f = S.foco, c = f && Date.now() - f.em < 6e5 && !apresenta ? S.clientes.find(x => x.id === f.id) : null; return c ? doCliente(c, !!ab) : { fala: 'De qual cliente?' }; }
    return ver({ sistema: r, abrir: ab });
  }
  const ACT = { vtVer: el => { um(el.dataset.k); }, vtAp: el => apresentar(el.dataset.k) };
  return { FERR, frase, ACT };
}
