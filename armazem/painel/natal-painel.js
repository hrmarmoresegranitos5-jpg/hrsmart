/* natal-painel.js — liga/desliga o Tema de Natal (kit/natal do Padrão HR).
   Uma linha discreta no início (aba Loja, que também é a configuração) com a chave liga/desliga HR (kit/chave, princípio 56).
   Grava settings/store.natal (o site lê dali). */
import { toast } from './ui.js';

let D = null, estado = { natal: false, natalPerguntado: false };
const OPC = () => ({ logo: D.logo || './icon-192.png', nome: D.nome || '', onde: 'painel', ...(D.extra || {}) });

const CSS = `.hr-chave{-webkit-appearance:none;appearance:none;flex:none;position:relative;width:52px;height:30px;margin:0;padding:0;border-radius:999px;cursor:pointer;
  background:#c9ccd1;border:2.5px solid #fff;
  box-shadow:0 1px 2px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.08),inset 0 2px 4px rgba(0,0,0,.22);
  transition:background .25s ease}
.hr-chave::after{content:"";position:absolute;top:1px;left:1px;width:23px;height:23px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fff 0,#f4f4f4 55%,#e2e2e2 100%);
  box-shadow:0 2px 5px rgba(0,0,0,.35),0 1px 1px rgba(0,0,0,.2);transition:transform .25s cubic-bezier(.3,1.4,.5,1)}
.hr-chave:checked{background:#18c90f}
.hr-chave:checked::after{transform:translateX(22px)}
.hr-chave:focus-visible{outline:3px solid #18c90f;outline-offset:3px}
.hr-chave:disabled{opacity:.55;cursor:default}
@media (prefers-color-scheme:dark){.hr-chave{background:#4a4d52;border-color:#e9e9e9}}
@media (prefers-reduced-motion:reduce){.hr-chave,.hr-chave::after{transition:none}}
.hr-chave-l{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;cursor:pointer}
.settings-shell input.hr-chave:checked{background:#18c90f!important}
.settings-shell input.hr-chave:not(:checked){background:#c9ccd1!important}
@media (prefers-color-scheme:dark){.settings-shell input.hr-chave:not(:checked){background:#4a4d52!important}}
.settings-shell input.hr-chave{box-shadow:0 1px 2px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.08),inset 0 2px 4px rgba(0,0,0,.22)!important;width:52px!important;height:30px!important;min-height:0!important;padding:0!important;margin:0!important;border:2.5px solid #fff!important;border-radius:999px!important;flex:none}
.settings-shell label.natal-linha{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:12px}
.natal-linha>span{flex:1;min-width:0}
.natal-linha{padding:10px 14px;margin:0 0 14px;border:1px solid var(--line,rgba(127,127,127,.25));border-radius:var(--canto-i,14px);font-weight:600}
.settings-shell .natal-linha small{display:block!important;font-weight:400;opacity:.7;font-size:12.5px!important;line-height:1.35!important;margin:2px 0 0!important}
.settings-shell .natal-linha .natal-ver{min-height:0!important;width:auto!important;line-height:inherit!important;box-shadow:none!important;background:none!important;border:0;color:inherit;opacity:.75;text-decoration:underline;font:inherit;font-size:12.5px;padding:0;margin-top:2px;cursor:pointer;display:inline}`;
export function initNatal(deps) {
  D = deps;
  if (!document.getElementById('natalPCss')) { const st = document.createElement('style'); st.id = 'natalPCss'; st.textContent = CSS; document.head.appendChild(st); }
}

export async function natalLogin() {
  try {
    const s = await D.fs.getDoc(D.fs.doc(D.db, 'settings', 'store'));
    const d = s.exists() ? s.data() : {};
    estado = { natal: d.natal === true, natalPerguntado: d.natalPerguntado === true };
  } catch (e) { console.warn('natal', e); }
  window.hrNatal && window.hrNatal.aplica(estado.natal, OPC());
  pinta();
}
export function natalLogout() { window.hrNatal && window.hrNatal.aplica(false); document.getElementById('natalCard')?.remove(); }

async function grava(ligar) {
  await D.fs.setDoc(D.fs.doc(D.db, 'settings', 'store'), { natal: ligar, natalPerguntado: true, updatedAt: new Date().toISOString() }, { merge: true });
  estado = { natal: ligar, natalPerguntado: true };
  window.hrNatal && window.hrNatal.aplica(ligar, OPC());
  toast(ligar ? 'Tema de Natal ligado no painel e no site. 🎄' : 'Tema de Natal desligado.', { type: 'success' });
  pinta();
}

function pinta() {
  const alvo = document.getElementById(D.alvo || 'tab-dados');
  if (!alvo) return;
  let c = document.getElementById('natalCard');
  if (!c) { c = document.createElement('div'); c.id = 'natalCard'; alvo.prepend(c); }
  c.className = '';
  c.innerHTML = `<label class="hr-chave-l natal-linha"><span>🎄 Tema de Natal<small>Luzinhas e "Feliz aniversário, Jesus!" no site e no painel · <button type="button" class="natal-ver" data-natal-ver>ver como fica</button></small></span><input type="checkbox" class="hr-chave" data-natal-sw aria-label="Tema de Natal" ${estado.natal ? 'checked' : ''}></label>`;
  c.onclick = e => {
    if (e.target.closest('[data-natal-ver]')) { e.preventDefault(); window.hrNatal.preview({ ...OPC(), onde: 'site' }); if (!estado.natal) setTimeout(() => { if (!estado.natal) document.getElementById('hrnLuzes')?.remove(); }, 9000); }
  };
  const sw = c.querySelector('[data-natal-sw]');
  sw.onchange = async () => { sw.disabled = true; try { await grava(sw.checked); } catch (err) { console.error(err); sw.checked = !sw.checked; sw.disabled = false; toast('Não consegui salvar. Confira a internet.', { type: 'error' }); } };
}
