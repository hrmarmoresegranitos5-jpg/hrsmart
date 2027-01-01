// Sexta-feira dentro do painel: a mesma página de ../sexta/ numa janela ao lado (notebook) ou de tela cheia (celular).
// A janela fica viva ao fechar e ao trocar de tela, então ela continua ouvindo enquanto o Hangel usa o painel.
// Conversa só com a própria página (mesmo endereço): ela pede para trocar de tela e avisa o estado para a bolinha.
const NOMES = { dorme: 'esperando você chamar', ouve: 'ouvindo', pensa: 'pensando', fala: 'falando' };
export function sextaNoPainel({ demo, ir, telas }) {
  const bola = document.createElement('button'), cx = document.createElement('section');
  bola.id = 'sxBola'; bola.type = 'button'; bola.innerHTML = '<i></i>'; bola.setAttribute('aria-label', 'Falar com o Sexta-feira'); bola.setAttribute('aria-expanded', 'false'); bola.setAttribute('aria-controls', 'sxCaixa');
  cx.id = 'sxCaixa'; cx.setAttribute('role', 'dialog'); cx.setAttribute('aria-label', 'Sexta-feira'); cx.inert = true;
  cx.innerHTML = '<header><i class="sx-luz"></i><b>Sexta-feira</b><small id="sxEst">abrindo…</small><button type="button" id="sxFecha" aria-label="Fechar o Sexta-feira"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>';
  document.getElementById('app').append(cx, bola);
  let quadro = null, aberta = false;
  function carregar() {
    if (quadro) return; quadro = document.createElement('iframe'); quadro.title = 'Sexta-feira'; quadro.allow = 'microphone; autoplay; clipboard-read; clipboard-write';
    quadro.src = '../sexta/index.html?painel' + (demo ? '&demo' : ''); cx.append(quadro);
  }
  function abrir(foco = true) { carregar(); aberta = true; cx.inert = false; cx.classList.add('on'); bola.classList.add('some'); bola.setAttribute('aria-expanded', 'true'); if (foco) (cx.classList.contains('junto') ? quadro : document.getElementById('sxFecha')).focus({ preventScroll: true }); }
  function fechar() { if (!aberta) return; aberta = false; cx.inert = true; cx.classList.remove('on'); bola.classList.remove('some'); bola.setAttribute('aria-expanded', 'false'); bola.focus({ preventScroll: true }); }
  bola.onclick = () => abrir(); document.getElementById('sxFecha').onclick = fechar;
  addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  addEventListener('message', e => {
    if (!quadro || e.origin !== location.origin || e.source !== quadro.contentWindow) return;
    const d = e.data?.sexta; if (!d) return;
    if (d.estado) {
      const est = NOMES[d.estado] ? d.estado : 'dorme'; bola.className = est + (d.ligada ? ' ligada' : '') + (aberta ? ' some' : ''); cx.dataset.estado = est;
      document.getElementById('sxEst').textContent = est === 'dorme' && !d.ligada ? 'microfone desligado' : NOMES[est];
      if (est === 'ouve' && !aberta) abrir(false);   // chamou pelo nome com a janela fechada
    }
    if (d.barra) cx.classList.add('junto');   // ele já traz o nome, o menu e o fechar: um cabeçalho só
    if (d.fechar) fechar();
    if (d.abrir && !aberta) abrir(false);   // lembrete na hora marcada
    if (d.cheia) { abrir(false); cx.classList.add('cheia'); } if (d.normal) cx.classList.remove('cheia');   // apresentação: tela toda
    if (d.ir && telas.includes(d.ir)) { ir(d.ir); if (innerWidth < 900) fechar(); }
  });
  // celular: quem ouve é o ouvido próprio (sx_nome). Só liga sozinho com a chave posta, o ouvido já baixado e o microfone já liberado, sem perguntar nada
  try { const L = localStorage; if (L.getItem('sx_nome') !== '0' && L.getItem('sx_ia_chave') && L.getItem('sx_ouvido_ok') && /Android|iPhone|iPad/i.test(navigator.userAgent)) navigator.permissions?.query({ name: 'microphone' }).then(p => { if (p.state === 'granted') setTimeout(carregar, 2500); }).catch(() => { }); } catch { }
  addEventListener('pointerdown', () => { if (quadro && !aberta) quadro.contentWindow?.postMessage({ painel: { acorda: 1 } }, location.origin); }, { passive: true });   // o som só anda depois de um toque; o toque no painel também vale
  try { if (localStorage.getItem('sx_ouvir') === '1') setTimeout(carregar, 2500); } catch { }   // já deixou o microfone ligado: ela volta a ouvir sozinha
  // visita ao cliente: abre a Sexta-feira já nas anotações dele
  const visita = id => leva({ visita: id }), mudanca = () => leva({ mudanca: 1 }), fazer = d => leva({ fazer: d }), dia = () => leva({ dia: 1 }), melhorias = id => leva({ melhorias: id });
  function leva(d) { const manda = () => quadro.contentWindow.postMessage({ painel: d }, location.origin), nova = !quadro; abrir(); if (!nova) return manda(); let n = 0; const t = setInterval(() => { if (quadro.contentDocument?.querySelector('#view > *') || ++n > 60) { clearInterval(t); manda(); } }, 200); }
  return { abrir, fechar, visita, mudanca, fazer, dia, melhorias };
}
