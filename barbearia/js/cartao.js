// Cartão fidelidade digital do cliente (página pública, aberta pelo link que a barbearia manda no WhatsApp).
// Lê só /barbearias/{bid}/cartoes/{token}: primeiro nome, selos, meta e prêmio. Nada de telefone ou histórico.
import { DB } from './db.js?v=200';
import { esc, LS, aplicaCor } from './core.js?v=178';
import { qrSvg } from './qr.js?v=115';

const q = new URLSearchParams(location.search);
const CARTEIRA = 'https://hrsmart-carteira.giliardhangel18.workers.dev'; // carteira-worker/
const bidDominio = () => { const m = location.hostname.match(/^([a-z0-9-]+)\.hrsmart\.app\.br$/); return m && m[1] !== 'www' ? m[1] : ''; };
let bid = q.get('b') || bidDominio() || (DB.modo === 'demo' ? window.DemoMarca.bid : '');
let tok = q.get('k') || '';
const $ = s => document.querySelector(s);
const IC = {
  tesoura: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  presente: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
  agenda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  baixar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  carteira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="14" rx="3"/><path d="M2 10h20M16 15h2"/><path d="M6 6V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1"/></svg>',
  zap: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>',
};

async function iniciar() {
  // aberto pelo ícone da tela de início: volta pro último cartão visto neste aparelho
  if (!tok) { try { const u = LS.getItem('bb_cartao_url'); if (u && u !== location.href) { location.replace(u); return; } } catch { } }
  if (!bid || !tok) return erro('Link incompleto. Peça o link do seu cartão na barbearia.');
  try { await DB.init(); } catch { return erro('Sistema em manutenção. Tente de novo daqui a pouco.'); }
  DB.bid = bid;
  let bar = null, c = null;
  try { [bar, c] = await Promise.all([DB.getBar(), DB.get('cartoes', tok)]); } catch (e) { console.warn(e); }
  if (!c) return erro('Cartão não encontrado. Peça o link atualizado na barbearia.');
  try { LS.setItem('bb_cartao_url', location.href); } catch { }
  bar = bar || {}; aplicaCor(bar.cor); if (!bar.logo && /^bittencourt/.test(bid)) bar.logo = 'img/logo.png';
  try { window.hrNatal && hrNatal.aplica(bar.natal === true, { logo: bar.logo || 'icons/icon-192.png', nome: bar.nome || '', cor: bar.cor || '', onde: 'site' }); } catch { }
  document.title = 'Cartão · ' + (bar.nome || 'Barbearia');
  if (bar.logo) { const fl = document.getElementById('fundoLogo'); if (fl) fl.style.backgroundImage = `url("${bar.logo.replace(/"/g, '')}")`; }
  desenhar(bar, c);
}

function desenhar(bar, c) {
  const meta = Math.max(2, Math.min(30, +c.meta || 10)), total = Math.max(0, +c.selos || 0);
  const disp = Math.floor(total / meta), resto = total - disp * meta, agora = disp && !resto ? meta : resto, falta = meta - resto;
  const nome = esc(c.nome || 'Cliente'), premio = esc(c.premio || 'Prêmio');
  const ag = bidDominio() ? `${location.origin}/agendar` : `agendar.html?b=${encodeURIComponent(bid)}${DB.modo === 'demo' ? '&demo' + window.DemoMarca.qs : ''}`;
  const zap = String(bar.whatsapp || '').replace(/\D/g, '');
  const selos = Array.from({ length: meta }, (_, i) => {
    const ult = i === meta - 1, on = i < agora, novo = on && i === agora - 1 && c.novoSelo;
    return `<i class="selo ${on ? 'on' : ''} ${ult ? 'ult' : ''} ${novo ? 'novo' : ''}" style="--d:${i}">${on ? IC.tesoura : ult ? IC.presente : `<b>${i + 1}</b>`}</i>`;
  }).join('');
  const atual = c.atualizadoEm ? new Date(c.atualizadoEm) : null;
  $('#pg').innerHTML = `
    <header class="topo"><span>Cartão fidelidade</span><b>${esc(bar.nome || 'Barbearia')}</b></header>
    <section class="cena"><div class="cartao" id="cartao" tabindex="0" aria-label="Cartão fidelidade de ${nome}: ${agora} de ${meta} selos">
      <div class="brilho"></div>
      <div class="c-topo"><span class="logo">${bar.logo ? `<img src="${esc(bar.logo)}" alt="">` : esc((bar.nome || 'B')[0])}</span>
        <div class="c-nome"><b>${esc(bar.nome || 'Barbearia')}</b><small>${esc((bar.cidade || '').replace(/ - /, ' · '))}</small></div>
        <div class="c-cont"><small>Selos</small><b><span id="cont">0</span>/${meta}</b></div></div>
      <div class="selos ${meta > 10 ? 'muitos' : ''}">${selos}</div>
      <div class="c-info"><div><small>Cliente</small><b>${nome}</b></div><div><small>Recompensa</small><b>${premio}</b></div><div class="dir"><small>Disponíveis</small><b class="${disp ? 'tem' : ''}">${disp}</b></div></div>
      <div class="c-qr"><div class="qr">${qrSvg(location.href, { margem: 4, cor: '#111', fundo: '#fff' })}</div><span>Mostre este cartão<br>na barbearia</span></div>
    </div></section>
    <div class="recado ${disp ? 'ganhou' : ''}">${disp
      ? `<b>🎁 Você ganhou ${premio}!</b><span>É só avisar na próxima visita${disp > 1 ? ` (você tem ${disp})` : ''}.</span>`
      : `<b>Faltam ${falta} ${falta === 1 ? 'selo' : 'selos'}</b><span>pro seu ${premio}</span><div class="barra"><i style="--p:${Math.round(agora / meta * 100)}%"></i></div>`}</div>
    <div class="acoes">
      <a class="bt pri" href="${ag}">${IC.agenda}Agendar horário</a>
      ${(bar.carteira ?? (bid === 'bittencourtt')) && DB.modo !== 'demo' && !/iphone|ipad|ipod/i.test(navigator.userAgent) ? `<a class="bt gw" id="btCarteira" href="${CARTEIRA}/salvar?b=${encodeURIComponent(bid)}&k=${encodeURIComponent(tok)}" hidden>${IC.carteira}Salvar no Google Carteira</a>` : ''}
      <button class="bt" id="btSalvar">${IC.baixar}Salvar na tela inicial</button>
      ${zap ? `<a class="bt" target="_blank" rel="noopener" href="https://wa.me/${zap.length <= 11 ? '55' + zap : zap}">${IC.zap}Falar com a barbearia</a>` : ''}
    </div>
    <p class="rodape">${atual ? `Atualizado em ${atual.toLocaleDateString('pt-BR')} às ${atual.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · ` : ''}cada visita vale 1 selo<br><a href="privacidade.html" target="_blank" rel="noopener" style="color:inherit">Privacidade</a> · <span>sistema HR Smart</span></p>`;
  // número de selos rola até o valor
  const el = $('#cont'), t0 = performance.now(), dur = 300 + agora * 140;
  (function rola(t) { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(agora * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(rola); })(t0);
  if (disp) setTimeout(confete, 500 + meta * 90);
  inclinar($('#cartao'));
  // só mostra o botão da Carteira se ela estiver configurada no servidor
  const gw = $('#btCarteira'); if (gw) fetch(CARTEIRA + '/status').then(r => r.json()).then(d => { if (d.ok) gw.hidden = false; }).catch(() => {});
  instalar();
}

// O cartão inclina seguindo o dedo/mouse (e o brilho acompanha)
function inclinar(el) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mover = (x, y) => { const r = el.getBoundingClientRect(), px = (x - r.left) / r.width - .5, py = (y - r.top) / r.height - .5;
    el.style.transform = `rotateY(${px * 14}deg) rotateX(${-py * 12}deg)`; el.style.setProperty('--bx', (px + .5) * 100 + '%'); el.style.setProperty('--by', (py + .5) * 100 + '%'); };
  el.addEventListener('pointermove', e => mover(e.clientX, e.clientY));
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}

// "Salvar na tela inicial": Android/computador usa o pedido do navegador; iPhone mostra o passo a passo
let pedido = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
function instalar() {
  const b = $('#btSalvar'); if (!b) return;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) { b.remove(); return; }
  b.onclick = async () => {
    if (pedido) { pedido.prompt(); try { await pedido.userChoice; } catch { } pedido = null; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const d = document.createElement('div'); d.className = 'folha';
    d.innerHTML = `<div class="folha-c"><b>Salvar o cartão no celular</b>${ios
      ? '<ol><li>Toque em <b>Compartilhar</b> (o quadrado com a seta, embaixo).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>. Pronto: o cartão fica com um ícone, igual app.</li></ol>'
      : '<ol><li>Toque nos <b>três pontinhos</b> do navegador.</li><li>Escolha <b>Adicionar à tela inicial</b> (ou Instalar app).</li><li>Confirme. O cartão fica com um ícone, igual app.</li></ol>'}
      <button class="bt pri">Entendi</button></div>`;
    d.onclick = e => { if (e.target === d || e.target.closest('button')) d.remove(); };
    document.body.append(d);
  };
}

function confete() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cores = ['#e2c48a', '#c9a35b', '#fff', '#f5d9a8', '#ff8a5c'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i'); p.className = 'conf';
    p.style.cssText = `left:${Math.random() * 100}vw;background:${cores[i % cores.length]};--x:${(Math.random() - .5) * 160}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .4}s;animation-duration:${1.6 + Math.random()}s`;
    document.body.append(p); setTimeout(() => p.remove(), 3200);
  }
}

function erro(msg) { $('#pg').innerHTML = `<div class="erro"><div class="e-ic">💈</div><b>Ops!</b><p>${msg}</p></div>`; }
iniciar();
