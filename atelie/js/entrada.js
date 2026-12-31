// Entrada do ateliê: convite de uso único da HR Smart, e-mail com senha (duas vezes no cadastro), Google e, quando configurada, Apple.
// A senha vai direto para o Firebase Auth; o sistema nunca guarda nem registra. As regras do banco só aceitam e-mail confirmado.
import { DB } from './db.js?v=20';
import { esc, $, toast } from './util.js?v=19';
const G = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800a10 10 0 0 1-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7.100-5.500a13.400 13.400 0 0 1-20-7H4.100v5.700A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.400 28.200a13.200 13.200 0 0 1 0-8.400v-5.700H4.100a22 22 0 0 0 0 19.800z"/><path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.100 14.100l7.300 5.700A13.100 13.100 0 0 1 24 10.800z"/></svg>';
const OLHO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/><path class="risco" d="M4 4l16 16"/></svg>';
const apple = () => window.ENTRADA_APPLE === true;   // só aparece depois de configurada no Firebase
const conv = () => new URLSearchParams(location.search).get('convite');
const appIphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches);   // separado do Safari: outro login, sem a conta Google do aparelho
let cartao, seguir, vigia = 0, email = '';

// O Google já entrega o e-mail confirmado: entra com um toque, sem senha e sem e-mail de confirmação. Por isso vem primeiro.
const usou = (() => { try { return localStorage.getItem('atl_entrou') || ''; } catch { return ''; } })(), lembraUso = k => { try { localStorage.setItem('atl_entrou', k); } catch { } }; // só o jeito, nunca o e-mail
const google = v => `<div class="en-out"><button type="button" class="b pri en-goo" data-en="google"><i>${G}</i>${v} com o Google${usou === 'google' ? '<u>última vez</u>' : ''}</button>${apple() ? `<button type="button" class="b" data-en="apple">${v} com a Apple</button>` : ''}</div>`;
const outros = v => `<div class="ou"><span>ou</span></div>${google(v).replace('b pri en-goo', 'b')}${appIphone() ? '<button type="button" class="lk" data-en="ir" data-t="semSenha">O Google não abriu?</button>' : ''}`;
const campo = (n, t, ac, x = '') => `<label>${t}<span class="en-s"><input name="${n}" type="password" autocomplete="${ac}" maxlength="128" autocapitalize="off" spellcheck="false" ${x}><button type="button" data-en="olho" aria-label="Mostrar a senha" aria-pressed="false">${OLHO}</button></span></label>`;
const mail = () => `<label>E-mail<input name="email" type="email" inputmode="email" autocomplete="username" maxlength="120" autocapitalize="off" spellcheck="false" placeholder="seunome@gmail.com" value="${esc(email)}"></label>`;
const FT = !!window.HR_FOTOS, PE = '<p class="peq en-pe"><a href="privacidade.html">Privacidade e termos de uso</a></p>';

const telas = {
  criar: () => `<h1>Entre no seu sistema</h1><p>Este convite é só seu e vale uma vez. Com o Google é um toque: não precisa de senha nem confirmar e-mail.</p>${google('Continuar')}<p class="en-e" role="alert" hidden></p><button type="button" class="lk" data-en="ir" data-t="criarMail">Prefiro usar e-mail e senha</button><button type="button" class="lk" data-en="ir" data-t="entrar">Já criei minha conta</button>${PE}`,
  criarMail: () => `<h1>Crie seu acesso</h1><p>Você escolhe uma senha e confirma o e-mail uma vez.</p>
    <form data-en-f="criar" novalidate>${mail()}${campo('senha', 'Crie uma senha', 'new-password')}<ul class="en-r" aria-live="polite"><li data-r="n">8 caracteres ou mais</li><li data-r="m">Letra e número</li><li data-r="i">As duas senhas iguais</li></ul>${campo('senha2', 'Repita a senha', 'new-password')}<p class="en-e" role="alert" hidden></p><button class="b pri">Criar meu acesso</button></form><button type="button" class="lk" data-en="ir" data-t="criar">Voltar para o Google</button>${PE}`,
  entrar: () => `<h1>${FT ? 'Suas fotos na nuvem' : 'Entre no seu ateliê'}</h1><p>${appIphone() ? 'Só na primeira vez. Depois o aplicativo abre direto.' : FT ? 'Entre para tirar, guardar e mandar suas fotos.' : 'Encomendas, tecidos e fotos num lugar só.'}</p>
    <form data-en-f="entrar" novalidate>${mail()}${campo('senha', 'Senha', 'current-password')}<p class="en-e" role="alert" hidden></p><button class="b pri">Entrar</button><button type="button" class="lk" data-en="ir" data-t="esqueci">Esqueci minha senha</button></form>${outros('Entrar')}${conv() ? '<button type="button" class="lk" data-en="ir" data-t="criar">Primeiro acesso: criar minha conta</button>' : '<p class="peq">Primeiro acesso? Se a HR Smart mandou um convite, abra o link dele. Se não, entre com o Google e peça seu teste grátis.</p>'}${PE}`,
  esqueci: () => `<h1>Criar outra senha</h1><p>Escreva seu e-mail. Mandamos um link para você escolher uma senha nova.</p><form data-en-f="esqueci" novalidate>${mail()}<p class="en-e" role="alert" hidden></p><button class="b pri">Mandar o link</button></form><button type="button" class="lk" data-en="ir" data-t="entrar">Voltar</button>`,
  semSenha: () => `<h1>Crie uma senha</h1><p>No iPhone, o aplicativo não usa o login do Safari. Se o Google não abrir aqui, mandamos um link para o seu e-mail, você escolhe uma senha e entra com ela.</p><form data-en-f="esqueci" novalidate>${mail()}<p class="en-e" role="alert" hidden></p><button class="b pri">Mandar o link</button></form><button type="button" class="lk" data-en="google">Entrar com o Google mesmo assim</button><button type="button" class="lk" data-en="ir" data-t="entrar">Voltar</button>`,
  mandado: () => `<h1>Veja seu e-mail</h1><p>Se <b>${esc(email)}</b> tiver conta aqui, o link chega em instantes. Olhe também no spam.</p><button class="b pri" data-en="ir" data-t="entrar">Voltar para entrar</button>`,
  confirma: () => `<h1>Confirme seu e-mail</h1><p>Mandamos um link para <b>${esc(email)}</b>.</p>${/@gmail\.com$/.test(email) ? `<p><b>Mais rápido:</b> entre com o Google usando este mesmo Gmail e pule a confirmação.</p>${google('Entrar')}<div class="ou"><span>ou pelo e-mail</span></div>` : ''}<ol class="en-pas"><li>Abra seu e-mail. Se não estiver na entrada, olhe no <b>Spam</b>.</li><li>No Spam, toque em <b>Não é spam</b>. Antes disso o link não abre.</li><li>Toque no link e volte aqui. A tela segue sozinha.</li></ol>${/@gmail\.com$/.test(email) ? '<a class="b" href="' + (/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'googlegmail://' : 'https://mail.google.com/') + '" target="_blank" rel="noopener">Abrir o Gmail</a>' : ''}<p class="en-e" role="alert" hidden></p><button class="b pri" data-en="conferi">Já confirmei</button><button class="b" data-en="reenvia">Mandar de novo</button><button type="button" class="lk" data-en="sair">Usar outro e-mail</button>`,
};
function abre(t) { clearInterval(vigia); vigia = 0; cartao(telas[t]()); $('#loginCard').dataset.t = t; scrollTo(0, 0); if (t === 'confirma') { if (!DB.mandou) DB.mandaConfirmacao().catch(console.error); const ate = Date.now() + 15 * 6e4; vigia = setInterval(() => Date.now() > ate ? clearInterval(vigia) : document.visibilityState === 'visible' && confere(true), 6000); } }
const erra = (t, c) => { const e = $('#loginCard .en-e'); if (!e) return toast(t, 'erro'); e.textContent = t; e.hidden = false; c?.focus(); };
const TX = {
  'auth/invalid-email': 'Confira o e-mail.', 'auth/weak-password': 'Escolha uma senha mais forte.', 'auth/too-many-requests': 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
  'auth/network-request-failed': 'Sem internet agora. Tente de novo.', 'auth/user-disabled': 'Esta conta está desligada. Fale com a HR Smart.',
  'auth/operation-not-allowed': 'Esta forma de entrar ainda não está ligada. Use o Google ou fale com a HR Smart.',
  'auth/email-already-in-use': 'Não deu para criar com esse e-mail. Se ele já é seu aqui, toque em “Já criei minha conta” ou continue com o Google.',
};
const diz = (e, padrao) => TX[e?.code] || (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(e?.code || '') ? 'E-mail ou senha não conferem.' : padrao);
let conferindo = false;
async function confere(quieto) {
  if (conferindo) return; conferindo = true;
  try { if (await DB.confere()) { clearInterval(vigia); vigia = 0; await seguir(DB.user); } else if (!quieto) erra('Ainda não apareceu a confirmação. Toque no link do e-mail e tente de novo.'); } catch (e) { if (!quieto) erra(diz(e, 'Não consegui conferir. Tente de novo.')); }
  conferindo = false;
}
const forca = f => { const a = f.senha.value, b = f.senha2.value; return { n: a.length >= 8, m: /\p{L}/u.test(a) && /\d/.test(a), i: !!a && a === b }; };

// Convite aberto no celular: primeiro instala, depois cria a conta dentro do aplicativo. Assim ela entra uma vez só (no iPhone, Safari e aplicativo não dividem o login)
let ofereceu = false;
function baixar() {
  const I = window.HRInstalar, c = conv(); if (!c || !I?.precisa() || ofereceu) return; ofereceu = true;
  const e = new URLSearchParams(location.search).get('e') || '', n = new URLSearchParams(location.search).get('n') || ''; try { localStorage.setItem('atl_conv', JSON.stringify({ c, e, n, em: Date.now() })); } catch { }
  const m = window.MARCA_INI || {}, t0 = Date.now(), t = setInterval(() => { if (Date.now() - t0 < 5000 && $('#abertura') && !document.body.classList.contains('ab-login')) return; clearInterval(t); I.abre({ nome: m.nome || (FT ? 'Fotos na nuvem' : 'Seu ateliê'), sub: 'Seu aplicativo está pronto', cor: m.cor, depois: 'Depois, abra pelo ícone novo e crie seu acesso. É uma vez só.', pular: 'Continuar sem instalar' }); }, 150);
}

export function ligarEntrada(o) {
  ({ cartao, seguir } = o);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && vigia && confere(true));
  const c = $('#loginCard');
  c.addEventListener('input', e => { const f = e.target.form; if (e.target.name === 'email') email = e.target.value.trim().toLowerCase(); const er = $('.en-e', c); if (er) er.hidden = true; if (f?.dataset.enF === 'criar') Object.entries(forca(f)).forEach(([k, v]) => $(`[data-r=${k}]`, f).classList.toggle('ok', v)); });
  c.addEventListener('click', async e => {
    const b = e.target.closest('[data-en]'); if (!b) return; const a = b.dataset.en;
    if (a === 'ir') return abre(b.dataset.t);
    if (a === 'olho') { const i = b.previousElementSibling, v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Esconder a senha' : 'Mostrar a senha'); return; }
    b.disabled = true; if (a === 'google' || a === 'apple') setTimeout(() => b.disabled = false, 4000);   // fechou a janela do Google: dá para tentar de novo sem esperar
    try {
      if (a === 'google' || a === 'apple') { await DB.entrar(a); lembraUso(a); if (c.dataset.t === 'confirma') await confere(true); }   // mesma conta: o Firebase não avisa de novo, então confere aqui
      if (a === 'conferi') await confere();
      if (a === 'sair') { await DB.sair(); }
      if (a === 'reenvia') { await DB.mandaConfirmacao(); toast('E-mail mandado de novo', 'ok'); setTimeout(() => b.disabled = false, 45000); return; }   // evita mandar vários seguidos
    } catch (x) { console.error(x.code || x); erra(diz(x, a === 'google' || a === 'apple' ? 'O Google não abriu neste aparelho. Tente de novo ou use e-mail e senha.' : 'Não deu certo. Tente de novo.')); }
    b.disabled = false;
  });
  c.addEventListener('submit', async e => {
    const f = e.target, t = f.dataset.enF; if (!t) return; e.preventDefault();
    email = f.email.value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return erra('Confira o e-mail.', f.email);
    if (t === 'criar') { const q = forca(f); if (!q.n) return erra('A senha precisa de 8 caracteres ou mais.', f.senha); if (!q.m) return erra('Use pelo menos uma letra e um número.', f.senha); if (!q.i) return erra('As duas senhas não estão iguais.', f.senha2); }
    if (t === 'entrar' && !f.senha.value) return erra('Escreva sua senha.', f.senha);
    const b = $('.pri', f), tx = b.textContent; b.disabled = true; b.textContent = { criar: 'Criando…', entrar: 'Entrando…', esqueci: 'Mandando…' }[t];
    try {
      if (t === 'criar') await DB.criarConta(email, f.senha.value);
      if (t === 'entrar') { await DB.entrarSenha(email, f.senha.value); lembraUso('senha'); }
      if (t === 'esqueci') { try { await DB.esqueci(email); } catch (x) { if (!/user-not-found/.test(x.code)) throw x; } return abre('mandado'); }   // não conta se o e-mail existe
      return;   // quem segue é o aviso de login do Firebase
    } catch (x) { console.error(x.code || x); erra(diz(x, 'Não deu certo. Tente de novo.')); }
    b.disabled = false; b.textContent = tx;
  });
  return { baixar, inicio: () => { let ja = ''; try { ja = localStorage.getItem('atl_usado'); } catch { } abre(conv() && ja !== conv() ? 'criar' : 'entrar'); baixar(); }, confirma: u => { email = u.email; if ($('#loginCard').dataset.t !== 'confirma' || !vigia) abre('confirma'); } };
}
