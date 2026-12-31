// Registro de acesso (Marco Civil, art. 15): avisa o acesso-worker que alguém logado abriu o sistema. Não manda nada além do login e do nome do sistema.
// Uso, depois do login e nunca na demonstração: registraAcesso({ sistema: 'barbearia', token: () => DB.token() }). Falhou? Tenta de novo depois, em silêncio: nunca atrapalha o trabalho.
const API = 'https://hrsmart-acesso.giliardhangel18.workers.dev/entra', PASSO = 25 * 6e4;
let ligado = false, ult = 0, indo = false;
export function registraAcesso({ sistema, token }) {
  if (ligado) return; ligado = true;
  const vai = async () => {
    if (indo || document.hidden || !navigator.onLine || Date.now() - ult < PASSO) return; indo = true;
    try { const t = await token(); if (!t) return; const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify({ sistema }), signal: AbortSignal.timeout?.(15000) }); if (r.ok || r.status === 403) ult = Date.now(); }
    catch { } finally { indo = false; }
  };
  setTimeout(vai, 3000); setInterval(vai, 5 * 6e4); addEventListener('online', vai); document.addEventListener('visibilitychange', vai);
}
