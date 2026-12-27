/* atualizar.js — botão Atualizar e aviso de versão nova (igual ao sistema da barbearia)
   A cada publicação o robô grava a versão em versao.json e no <meta name="versao"> do index.html.
   O painel confere de tempos em tempos: se tiver versão nova, mostra o aviso com o botão Atualizar. */
import { toast } from './ui.js';
const atual = () => document.querySelector('meta[name="versao"]')?.content || '';
const LS = 'bc-versao-vista';
async function versaoNoAr() {
  try { const r = await fetch('./versao.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return ''; return String((await r.json()).v || ''); } catch (e) { return ''; }
}
export async function atualizarAgora(btn) {
  if (btn) { btn.disabled = true; btn.classList.add('girando'); }
  // rápido: não espera o service worker baixar tudo de novo (era isso que demorava com internet fraca).
  // Tira o cache e o worker antigos e recarrega direto da internet; o worker novo se instala depois, sozinho.
  const limpa = (async () => {
    try {
      const regs = navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).filter(r => r.scope.includes('/armazem/')) : [];
      await Promise.all(regs.map(r => r.unregister().catch(() => {})));
      if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('adg-')).map(k => caches.delete(k))); }
    } catch (e) { /* segue pro recarregar */ }
  })();
  await Promise.race([limpa, new Promise(r => setTimeout(r, 1500))]);
  const u = new URL(location.href); u.searchParams.set('_v', Date.now()); location.replace(u.toString());
}
function aviso(v) {
  if (document.getElementById('upBar')) return;
  const b = document.createElement('div'); b.id = 'upBar'; b.className = 'up-bar';
  b.innerHTML = `<span class="up-dot"></span><div><b>Nova versão do painel</b><small>Versão ${v} com melhorias. Leva 2 segundos.</small></div><button type="button" class="up-go">Atualizar agora</button><button type="button" class="up-x" aria-label="Depois">×</button>`;
  b.querySelector('.up-go').onclick = e => atualizarAgora(e.currentTarget);
  b.querySelector('.up-x').onclick = () => b.remove();
  document.body.appendChild(b); requestAnimationFrame(() => b.classList.add('on'));
}
/* Versão nova: entra sozinha quando o painel está parado. No meio de uma venda ou de um cadastro mostra o aviso e espera terminar. */
const FEZ = 'bc-auto-v'; let espera = 0;
function sozinho(v) {
  let fez = ''; try { fez = sessionStorage.getItem(FEZ) || ''; } catch (e) { fez = v; }
  if (fez === v) return aviso(v); // já tentou esta: não fica recarregando sem parar
  if (navigator.onLine !== false && window.bcOcioso && window.bcOcioso()) { try { sessionStorage.setItem(FEZ, v); } catch (e) { return aviso(v); } return atualizarAgora(); }
  aviso(v); clearTimeout(espera); espera = setTimeout(() => sozinho(v), 20000);
}
async function confere() {
  const no = await versaoNoAr(), eu = atual();
  const tem = !!(no && eu && no !== eu), bt = document.getElementById('btnAtualizar');
  if (bt) { bt.hidden = !tem; bt.title = tem ? 'Versão ' + no + ' disponível' : ''; }
  if (tem) sozinho(no);
}
export function initAtualizar() {
  // botão fixo ao lado de "Ver loja"
  const loja = document.getElementById('storeLink');
  if (loja && !document.getElementById('btnAtualizar')) {
    const bt = document.createElement('button'); bt.type = 'button'; bt.id = 'btnAtualizar'; bt.className = 'up-btn tem'; bt.hidden = true;   // só aparece quando sai versão nova
    bt.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg><span>Atualizar</span>';
    bt.onclick = () => atualizarAgora(bt);
    loja.parentNode.insertBefore(bt, loja);
  }
  // acabou de atualizar: avisa a versão
  const eu = atual();
  try {
    const vista = localStorage.getItem(LS);
    if (eu && vista && vista !== eu) setTimeout(() => toast('Painel atualizado ✓ versão ' + eu, { type: 'success' }), 900);
    if (eu) localStorage.setItem(LS, eu);
  } catch (e) { /* sem acesso */ }
  if (new URL(location.href).searchParams.has('_v')) { const u = new URL(location.href); u.searchParams.delete('_v'); history.replaceState(null, '', u.toString()); }
  setTimeout(confere, 1500); setInterval(confere, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) confere(); }); addEventListener('online', () => setTimeout(confere, 1500));
}
