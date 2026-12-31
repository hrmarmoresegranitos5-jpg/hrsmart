// Tela do aceite dos termos (usa kit/termos/termos.js), igual em todos os sistemas. O sistema diz como abre a janela dele; aqui fica o resto.
// const TM = ligarTermos({ demo, dados: () => ({ loja, sistema, user }), dono: () => true, deQuem: () => 'do seu ateliê', folha: (titulo, corpo, rodape) => {}, fecha, toast, ocupado: () => false, bt: ['b pri', 'b'], mudou: () => {} })
// TM.pede() pergunta (só ao dono, uma vez por dia no máximo) · TM.abre() mostra · TM.linha() texto para Ajustes · TM.grava() guarda o aceite de quem marcou a caixa ao criar o sistema
import * as T from './termos.js?v=3';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), dia = () => new Date().toLocaleDateString('sv'), quando = t => new Date(t.em).toLocaleDateString('pt-BR', { timeZone: 'America/Bahia' });
const OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const CSS = '.tm-l{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:14px}.tm-l li{display:flex;gap:12px;align-items:flex-start;font-size:16px;line-height:1.45}.tm-l svg{width:20px;height:20px;flex:none;margin-top:2px}.tm-l b{display:block}.tm-k{margin:0 0 12px;font-size:15px;line-height:1.5}.tm-k a{color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px}.tm-ok{margin:0;padding:12px 14px;border-radius:12px;border:1px solid currentColor;font-size:15px;line-height:1.5}[data-tm]{min-height:48px}';
export const LINK = T.LINK;
export function ligarTermos(o) {
  let t, vendo = false; // t: undefined (não olhei), null (não aceitou), {em…} (aceitou), 'sem-regra' ou 'sem-leitura'
  const dados = () => ({ ...o.dados(), demo: o.demo }), le = async () => { if (!t?.em) t = await T.le(dados()); return t; };
  const depois = { get: () => { try { return localStorage.getItem('hr_termos_depois'); } catch { return null; } }, set: () => { try { localStorage.setItem('hr_termos_depois', dia()); } catch { } } };
  function mostra() {
    if (!document.getElementById('tmCss')) document.head.insertAdjacentHTML('beforeend', `<style id="tmCss">${CSS}</style>`);
    const [pri, sec] = o.bt, a = t?.em ? t : null, pode = t === null;
    o.folha('Termos de uso', `<p class="tm-k">O combinado entre você e a HR Smart.</p><ul class="tm-l">${T.RESUMO(esc(o.deQuem())).map(([b, x]) => `<li>${OK}<span><b>${b}</b>${x}</span></li>`).join('')}</ul>
      <p class="tm-k">Isto é um resumo. Vale o texto completo: <a href="${T.LINK}" target="_blank" rel="noopener">termos de uso</a> e <a href="${T.PRIV}" target="_blank" rel="noopener">política de privacidade</a>.</p>
      ${a ? `<p class="tm-ok"><b>Aceitos em ${quando(a)}</b> por ${esc(a.nome || a.email)}. Versão de ${T.VERSAO.split('-').reverse().join('/')}.</p>` : pode ? '<p class="tm-k">Ao aceitar, guardamos o seu nome, o seu e-mail, a data e a versão dos termos.</p>' : ''}`,
      pode ? `<button type="button" class="${sec}" data-tm="depois">Agora não</button><button type="button" class="${pri}" data-tm="aceita">Li e aceito</button>` : '');
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-tm]'); if (!b || b.disabled) return;
    if (b.dataset.tm === 'depois') { depois.set(); o.fecha(); return o.toast('Tudo bem. ' + (o.onde || 'Está em Ajustes, em Termos de uso da HR Smart')); }
    b.disabled = true; b.textContent = 'Salvando…';
    try { t = await T.aceita(dados()); o.fecha(); o.mudou?.(); o.toast('Termos aceitos. Obrigado!', 'ok'); }
    catch (x) { console.error(x); b.disabled = false; b.textContent = 'Li e aceito'; o.toast(['sem-internet', 'demorou', 'unavailable'].includes(x.code) ? 'Sem internet agora. Tente de novo quando voltar' : 'Não deu para salvar. Tente de novo mais tarde', 'erro'); }
  });
  const api = {
    linha: () => t?.em ? `Aceitos em ${quando(t)}` : 'O que ficou combinado com a HR Smart',
    async abre() { await le(); mostra(); },
    async grava() { try { t = await T.aceita(dados()); } catch (e) { console.warn('termos', e.code || e); } }, // não deu: o sistema pergunta depois
    async pede(teste) {
      if (vendo || t?.em || !o.dono() || (o.demo && teste !== 'teste')) return; vendo = true;
      try {
        if (await le() !== null) { if (t?.em) o.mudou?.(); return; } if (depois.get() === dia()) return;
        const ocupado = () => o.ocupado() || document.hidden || !!document.activeElement?.value;
        for (let n = 0; n < 60 && ocupado(); n++) await new Promise(k => setTimeout(k, 5000)); // espera acabar o que está fazendo
        if (o.dono() && !t?.em && !ocupado()) mostra();
      } finally { vendo = false; }
    },
  };
  if (o.demo) window.__pedeTermos = () => api.pede('teste'); // só para o testes/termos.py
  return api;
}
