// Apresentação narrada de um sistema, em tela cheia: o Sexta-feira fala e as telas de verdade entram junto.
// Usada pelo Sexta-feira (por voz) e pela página apresentar.html (link para mandar ao cliente).
import { criarNucleo } from './nucleo.js?v=1';
import { SISTEMAS } from './apresenta-dados.js?v=1';
import { falarGravada, falarPropria, calarVoz, paraFala } from './voz.js?v=5';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0 });
const IC = { x: 'M6 6l12 12M18 6L6 18', v: 'M15 5l-7 7 7 7', p: 'M9 5l7 7-7 7', pausa: 'M8 5v14M16 5v14', toca: 'M8 5l11 7-11 7z', som: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6', mudo: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const HOMEM = /ant[oô]nio|daniel|donato|f[aá]bio|humberto|j[uú]lio|nicolau|val[eé]rio|felipe|ricardo|(?<!fe)male|masculin/i;
let aberta = null;

export function apresentar({ sistema, loja = '', preco = false, voz = null, aoFim = () => {} }) {
  aberta?.sair(); const s = SISTEMAS[sistema]; if (!s) return null;
  loja = String(loja).trim().slice(0, 60);
  const cenas = roteiro(s, preco);
  const el = document.createElement('section'), nuc = criarNucleo(), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.className = 'ap'; el.style.setProperty('--sis', s.cor); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Apresentação: ${s.nome}`);
  el.innerHTML = `<header><span class="ap-marca"><b>HR</b> Smart</span><div class="ap-bar">${cenas.map(() => '<i><u></u></i>').join('')}</div><button type="button" data-ap="som" aria-label="Desligar a voz">${ic('som')}</button><button type="button" data-ap="sair" aria-label="Fechar a apresentação">${ic('x')}</button></header>
    <div class="ap-palco" aria-live="polite"></div>
    <footer><div class="ap-nuc"></div><p class="ap-leg"></p><nav><button type="button" data-ap="volta" aria-label="Voltar">${ic('v')}</button><button type="button" data-ap="pausa" aria-label="Pausar">${ic('pausa')}</button><button type="button" data-ap="vai" aria-label="Próxima">${ic('p')}</button></nav></footer>`;
  const palco = el.querySelector('.ap-palco'), leg = el.querySelector('.ap-leg'), foco = document.activeElement, fora = [...document.body.children].filter(x => !x.inert && !/^(SCRIPT|STYLE|LINK)$/.test(x.tagName));
  let n = 0, vez = 0, som = true, pausada = false, relogio = 0; const pronta = document.createElement('div');
  document.body.append(el); fora.forEach(x => { x.inert = true; }); document.documentElement.classList.add('ap-on');
  cenas.forEach(c => { if (c.img) new Image().src = c.img; });
  nuc.montar(el.querySelector('.ap-nuc'), pronta);

  const corpo = c => c.tipo === 'capa' ? `<div class="ap-capa"><p>${loja ? `Preparado para ${esc(loja)}` : 'HR Smart apresenta'}</p><h2>${esc(s.nome)}</h2><strong>${esc(s.frase)}</strong></div>`
    : c.tipo === 'dor' ? `<div class="ap-dor"><h2>Isto acontece com você?</h2><ul>${s.dor.map((d, i) => `<li style="--i:${i}">${esc(d)}</li>`).join('')}</ul></div>`
    : c.tipo === 'tela' ? `<div class="ap-duo"><div class="ap-tx"><h2>${esc(c.tit)}</h2><p>${esc(c.fala)}</p></div><figure class="ap-cel"><img src="${esc(c.img)}" alt="Tela do sistema: ${esc(c.tit)}"></figure></div>`
    : c.tipo === 'pc' ? `<div class="ap-duo pc"><div class="ap-tx"><h2>${esc(c.tit)}</h2><p>${esc(c.fala)}</p></div><figure class="ap-note"><img src="${esc(c.img)}" alt="Tela do sistema no computador"></figure></div>`
    : c.tipo === 'preco' ? `<div class="ap-preco"><h2>${esc(c.tit)}</h2><dl><div><dt>Implantação, uma vez</dt><dd>${brl(s.preco[0])}</dd></div><div class="f"><dt>Mensalidade</dt><dd>${brl(s.preco[1])}</dd></div><div><dt>Mensalidade com atendente de IA no WhatsApp</dt><dd>${brl(s.preco[2])}</dd></div></dl></div>`
    : `<div class="ap-capa fim"><h2>${esc(c.tit)}</h2><strong>A gente instala, cadastra e ensina a usar.</strong><p>Fale com o Hangel, da HR Smart</p><button type="button" data-ap="denovo">Ver de novo</button></div>`;

  function calar() { clearTimeout(relogio); calarVoz(); nuc.som(null); if (voz) voz.calar(); else speechSynthesis?.cancel(); nuc.estado('dorme', true); }
  function mostrar(i) {
    calar(); n = Math.max(0, Math.min(cenas.length - 1, i)); const c = cenas[n], minha = ++vez;
    palco.innerHTML = corpo(c); palco.dataset.tipo = el.dataset.tipo = c.tipo; leg.textContent = c.fala;
    el.querySelectorAll('.ap-bar i').forEach((b, k) => { b.className = k < n ? 'foi' : k === n ? 'agora' : ''; });
    if (pausada) return;
    const seg = Math.max(3.2, c.fala.length / 14.5); el.style.setProperty('--dur', seg + 's');
    const fim = () => { if (minha !== vez || pausada) return; vez++; clearTimeout(relogio); nuc.estado('dorme', true); relogio = setTimeout(() => n < cenas.length - 1 ? mostrar(n + 1) : aoFim(), calmo ? 900 : 350); };
    if (som) { nuc.estado('fala', true); relogio = setTimeout(fim, (seg * 1.9 + 4) * 1000); falar(c.fala, fim, () => nuc.voz(.35)); }   // o relógio é a saída se a voz do aparelho travar
    else relogio = setTimeout(fim, seg * 1000);
  }
  async function falar(t, fim, palavra) {
    const minha = vez; voz?.ocupar?.();
    if (await falarGravada(t, { fim, nivel: nuc.som })) return; if (minha !== vez) return; if (await falarPropria(t, { fim, nivel: nuc.som })) return; if (minha !== vez) return;   // sem gravação: voz do aparelho
    t = paraFala(t); if (voz) return voz.falar(t, fim, palavra);
    if (!window.speechSynthesis) return setTimeout(fim, t.length / 14.5 * 1000);
    const vs = speechSynthesis.getVoices().filter(v => /^pt[-_]BR/i.test(v.lang)), u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 1.06;
    u.voice = vs.find(v => HOMEM.test(v.name)) || vs.find(v => /google/i.test(v.name)) || vs[0] || null;
    u.pitch = u.voice && HOMEM.test(u.voice.name) ? .96 : .78; u.onboundary = palavra; u.onend = fim; u.onerror = e => { if (!/interrupted|canceled/.test(e.error)) setTimeout(fim, t.length / 14.5 * 1000); }; speechSynthesis.speak(u);
  }
  const AC = {
    vai: () => n < cenas.length - 1 && mostrar(n + 1), volta: () => mostrar(n - 1), denovo: () => { pausada = false; botaoPausa(); mostrar(0); }, sair,
    pausa: () => { pausada = !pausada; botaoPausa(); if (pausada) { vez++; calar(); } else mostrar(n); },
    som: () => { som = !som; const b = el.querySelector('[data-ap=som]'); b.innerHTML = ic(som ? 'som' : 'mudo'); b.setAttribute('aria-label', som ? 'Desligar a voz' : 'Ligar a voz'); if (!pausada) mostrar(n); },
  };
  function botaoPausa() { const b = el.querySelector('[data-ap=pausa]'); b.innerHTML = ic(pausada ? 'toca' : 'pausa'); b.setAttribute('aria-label', pausada ? 'Continuar' : 'Pausar'); el.classList.toggle('parada', pausada); }
  function teclas(e) { const k = { ArrowRight: 'vai', PageDown: 'vai', ArrowLeft: 'volta', PageUp: 'volta', Escape: 'sair' }[e.key] || (e.key === ' ' && e.target.tagName !== 'BUTTON' ? 'pausa' : ''); if (k) { e.preventDefault(); e.stopPropagation(); AC[k](); } }
  function sair() { if (!aberta) return; vez++; calar(); removeEventListener('keydown', teclas, true); document.removeEventListener('visibilitychange', some); el.remove(); fora.forEach(x => { x.inert = false; }); document.documentElement.classList.remove('ap-on'); aberta = null; try { foco?.focus?.({ preventScroll: true }); } catch { } aoFim('saiu'); }
  const some = () => { if (document.hidden && !pausada) AC.pausa(); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-ap]'); if (b) AC[b.dataset.ap](); });
  addEventListener('keydown', teclas, true); document.addEventListener('visibilitychange', some);
  aberta = { sair, vai: AC.vai, volta: AC.volta, pausa: AC.pausa, total: cenas.length }; el.querySelector('[data-ap=pausa]').focus({ preventScroll: true }); mostrar(0);
  return aberta;
}
// o roteiro é fixo por sistema: é dele que saem as falas gravadas (midia/roteiro-sexta.json)
export function roteiro(s, preco) {
  return [
    { tipo: 'capa', fala: `Olá! Eu sou o Sexta-feira, da HR Smart. Vou te mostrar o sistema para ${s.nome.toLowerCase()}.` },
    { tipo: 'dor', fala: `Se você já passou por isto, este sistema é para você. ${s.dor.join('. ')}.` },
    ...s.cenas.map(([img, tit, fala]) => ({ tipo: 'tela', img, tit, fala })),
    ...(s.pc ? [{ tipo: 'pc', img: s.pc, tit: 'No celular e no computador', fala: 'Funciona no celular, no tablet e no computador. Instala como aplicativo e acompanha você.' }] : []),
    ...(preco && s.preco ? [{ tipo: 'preco', tit: 'Quanto custa', fala: `A implantação sai por ${falaValor(s.preco[0])}, com instalação e treinamento. Depois, a mensalidade é de ${falaValor(s.preco[1])}, com suporte incluído enquanto você for cliente.` }] : []),
    { tipo: 'fim', tit: 'Vamos começar?', fala: 'A HR Smart instala, cadastra e ensina a sua equipe a usar. Fale com o Hangel e veja funcionando na sua loja.' },
  ];
}
function falaValor(v) { const r = Math.floor(v), c = Math.round((v - r) * 100); return `${r} reais${c ? ` e ${c} centavos` : ''}`; }
export const linkApresentacao = ({ sistema, loja, preco }) => { const u = new URL('apresentar.html', location.href); u.search = ''; u.searchParams.set('s', sistema); if (loja) u.searchParams.set('loja', loja); if (preco) u.searchParams.set('preco', '1'); return u.href; };
export const emApresentacao = () => aberta;
