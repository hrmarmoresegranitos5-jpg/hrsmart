/* natal-painel.js — liga/desliga o Tema de Natal (kit/natal do Padrão HR).
   1ª vez em dezembro: cartão grande no início perguntando. Depois: linha com botão liga/desliga no mesmo lugar (Loja).
   Grava settings/store.natal (o site lê dali). */
import { toast } from './ui.js';

let D = null, estado = { natal: false, natalPerguntado: false };
const OPC = () => ({ logo: D.logo || './icon-192.png', nome: D.nome || '', onde: 'painel' });

const CSS = `.natal-card{margin:0 0 16px}
.natal-card.natal-grande{border:1.5px solid rgba(214,166,60,.55);border-radius:var(--canto-g,22px);padding:16px;background:linear-gradient(160deg,rgba(255,207,90,.12),rgba(232,68,58,.06));display:grid;gap:12px}
.natal-topo{display:flex;gap:12px;align-items:center}.natal-topo img{border-radius:50%;flex:none;box-shadow:0 0 0 2px rgba(214,166,60,.7),0 0 18px rgba(255,207,90,.45)}
.natal-topo b{display:block;font-size:17px}.natal-topo small,.natal-linha small{display:block;font-weight:400;opacity:.75;font-size:13px;margin-top:3px;line-height:1.35}
.natal-bts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.natal-bts button{min-height:48px;margin:0!important;align-self:stretch;width:100%}
.settings-shell label.checkline.natal-linha{margin:0}
.natal-ver{background:none;border:0;color:inherit;opacity:.8;text-decoration:underline;font:inherit;font-size:13.5px;padding:8px 2px;min-height:40px;cursor:pointer;justify-self:start}
html.hr-natal .settings-shell{padding-top:calc(var(--sh-top,0px) + 8px)}`;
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
  const pergunta = !estado.natalPerguntado && window.hrNatal && window.hrNatal.epoca();
  c.className = 'natal-card' + (pergunta ? ' natal-grande' : '');
  c.innerHTML = pergunta
    ? `<div class="natal-topo"><img src="${OPC().logo}" alt="" width="54" height="54"><div><b>🎄 Tema de Natal</b><small>Luzinhas no alto e a logo da loja desejando <i>"Feliz aniversário, Jesus!"</i> no site e no painel. Sem Papai Noel.</small></div></div>
       <div class="natal-bts"><button type="button" class="primary" data-natal="1">Ligar o Natal</button><button type="button" class="secondary" data-natal="0">Deixar desligado</button></div>
       <button type="button" class="natal-ver" data-natal-ver>Ver como fica no site</button>`
    : `<label class="checkline natal-linha"><span>🎄 Tema de Natal<small>Luzinhas e "Feliz aniversário, Jesus!" no site e no painel</small></span><input type="checkbox" data-natal-sw ${estado.natal ? 'checked' : ''}></label>
       <button type="button" class="natal-ver" data-natal-ver>Ver como fica no site</button>`;
  c.onclick = async e => {
    const b = e.target.closest('[data-natal]');
    if (b) { c.querySelectorAll('button').forEach(x => { x.disabled = true; }); b.textContent = 'Salvando…'; try { await grava(b.dataset.natal === '1'); } catch (err) { console.error(err); toast('Não consegui salvar. Confira a internet.', { type: 'error' }); pinta(); } return; }
    if (e.target.closest('[data-natal-ver]')) { window.hrNatal.preview({ logo: OPC().logo, nome: OPC().nome }); if (!estado.natal) setTimeout(() => { if (!estado.natal) document.getElementById('hrnLuzes')?.remove(); }, 9000); }
  };
  const sw = c.querySelector('[data-natal-sw]');
  if (sw) sw.onchange = async () => { sw.disabled = true; try { await grava(sw.checked); } catch (err) { console.error(err); sw.checked = !sw.checked; sw.disabled = false; toast('Não consegui salvar. Confira a internet.', { type: 'error' }); } };
}
