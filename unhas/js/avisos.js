// Avisos no celular da dona: horário novo, sinal pago, cancelar e remarcar, mesmo com o app fechado.
// A inscrição é refeita sozinha toda vez que o app abre: o celular troca o endereço dela de tempos em tempos e o aviso parava calado.
const AV = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev', VP = 'BMe7y2BL1XpR_90kEGlB3dOTKc0cN7s3youwt2qOxoxjkXcKhLn_44sHU3-HADHaUeWeXQLn-aI3-m1dPkNhGQE';
export function avisos({ DB, A, folha, toast, esc, pede, S, manut, ir }) {
  const le = k => { try { return localStorage.getItem(k); } catch { return null; } }, poe = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
  const K = () => 'unhas_av_' + DB.bid, real = () => !DB.demo, ua = navigator.userAgent, ios = /iphone|ipad/i.test(ua);
  const aceita = 'PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator, perm = () => aceita ? Notification.permission : 'default';
  const aparelho = ios ? 'iPhone' : /android/i.test(ua) ? 'Celular Android' : 'Computador';
  let estado = ''; // '' ainda não sei · 'ok' ligado · 'nao' desligado · 'erro' não consegui falar com o servidor
  const chama = async (rota, corpo = {}) => { const r = await fetch(AV + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: await DB.token(), ...corpo }) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || r.status); return j; };
  async function inscreve() {
    const reg = await navigator.serviceWorker.ready, novo = () => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(VP.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0)) });
    let sub = await reg.pushManager.getSubscription(); if (!sub) try { sub = await novo(); } catch (e) { if (e.name !== 'InvalidStateError') throw e; await (await reg.pushManager.getSubscription())?.unsubscribe(); sub = await novo(); }
    await chama('/inscrever', { sub: sub.toJSON(), aparelho }); estado = 'ok'; poe(K(), '1');
  }
  // logo em 192 px para o aviso do celular. Logo sem fundo ganha um: escuro se ela é clara, branco se não é
  let guardada = '';
  async function guardaMarca() {
    const l = S.loja; if (!l || !('caches' in window) || guardada === l.nome + l.logo) return; guardada = l.nome + l.logo; let logo = '';
    if (l.logo) try { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = l.logo; await i.decode(); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), k = Math.min(192 / i.width, 192 / i.height), w = i.width * k, h = i.height * k; c.width = c.height = 192; x.drawImage(i, (192 - w) / 2, (192 - h) / 2, w, h);
      const p = x.getImageData(0, 0, 192, 192).data; let luz = 0, n = 0; for (let q = 0; q < p.length; q += 64) if (p[q + 3] > 128) { luz += p[q] * .3 + p[q + 1] * .59 + p[q + 2] * .11; n++; }
      x.globalCompositeOperation = 'destination-over'; x.fillStyle = n && luz / n > 190 && n < p.length / 64 * .9 ? '#161617' : '#fff'; x.fillRect(0, 0, 192, 192); logo = c.toDataURL('image/png'); } catch (e) { console.warn('logo do aviso', e); }
    try { await (await caches.open('hr-estudio-marca')).put('./__marca', new Response(JSON.stringify({ nome: l.nome || '', logo }), { headers: { 'content-type': 'application/json' } })); } catch (e) { console.warn('logo do aviso', e); }
  }
  // Lembrete das 9h dentro do aplicativo: uma vez por dia, com a logo dela
  function lembra(agora) {
    if (!real() || !S.loja || !window.HRAviso) return false; const d = new Date(), h = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), k = 'unhas_manut_' + DB.bid; if (!agora && (d.getHours() < 9 || le(k) === h || S.v === 'atendente')) return false;
    const n = manut(); if (!n) return false; poe(k, h);
    HRAviso.mostra({ id: 'manut', tipo: 'info', marca: S.loja.nome, logo: S.loja.logo, titulo: n === 1 ? 'Uma cliente na hora da manutenção' : `${n} clientes na hora da manutenção`, texto: 'As mensagens já estão prontas. Confira e envie.', tempo: 0, acoes: [{ t: 'Ver mensagens', pri: 1, faz: () => ir('atendente') }, { t: 'Depois' }] }); return true;
  }
  async function renova() {
    if (!real()) return; guardaMarca(); if (perm() !== 'granted' || le(K()) === '0') { estado = 'nao'; return pede(); }
    try { await inscreve(); } catch (e) { console.error('avisos', e); estado = 'erro'; } pede();
  }
  const AJUDA = `<details class="av-aj"><summary>Chegou, mas não apareceu por cima da tela?</summary><p>Quem decide isso é o celular. Segure o dedo no ícone do aplicativo, toque em <b>Informações do app</b>, depois em <b>Notificações</b>, e ligue <b>Notificações flutuantes</b> (em alguns celulares: <b>Mostrar como pop-up</b>), <b>Som</b> e <b>Tela de bloqueio</b>.</p><p>Se demora para chegar, em <b>Bateria</b> escolha <b>Sem restrições</b>. Confira também se o Não perturbe está desligado.</p></details>`;
  A.avisos = () => {
    if (!aceita) return folha('Instale primeiro', '<p>Neste aparelho os avisos só funcionam com o aplicativo instalado na tela de início.</p>', '<button class="b pri" data-a="instalar">Como instalar</button>');
    if (perm() === 'denied') return folha('Avisos bloqueados', '<p>O celular está bloqueando os avisos deste aplicativo.</p><p>Segure o dedo no ícone do aplicativo, toque em <b>Informações do app</b>, depois em <b>Notificações</b>, e ligue. No navegador, toque no cadeado ao lado do endereço e permita as notificações.</p><p>Depois feche e abra o aplicativo.</p>', '<button class="b pri" data-a="fecha">Entendi</button>');
    const on = perm() === 'granted' && estado === 'ok';
    folha('Avisos neste celular', `<p><b>${on ? 'Ligados neste aparelho.' : 'Desligados neste aparelho.'}</b></p><p>O celular avisa quando a cliente marcar pelo seu link, pagar o sinal, cancelar ou pedir para remarcar, mesmo com o aplicativo fechado. Às 9h, lembra quem está na hora da manutenção.</p>${on ? AJUDA : ''}`,
      on ? '<button class="b" data-a="avDesliga">Desligar</button><button class="b pri" data-a="avTeste">Mandar um teste</button>' : '<button class="b pri" data-a="avLiga">Ligar os avisos</button>');
  };
  A.avLiga = async () => {
    if (!real()) return toast('Os avisos funcionam no sistema de verdade'); if (!aceita || perm() === 'denied') return A.avisos();
    if (await Notification.requestPermission() !== 'granted') { pede(); return perm() === 'denied' ? A.avisos() : toast('Toque em Permitir para receber os avisos', 'erro'); }
    try { await inscreve(); } catch (e) { console.error('avisos', e); estado = 'erro'; pede(); return toast('Não consegui ligar agora. Confira a internet e tente de novo.', 'erro'); }
    pede(); await A.avTeste();
  };
  A.avTeste = async () => {
    try { const r = await chama('/teste'); if (!r.enviados) { estado = 'erro'; pede(); return toast('O celular não recebeu. Toque em Ligar os avisos de novo.', 'erro'); } } catch (e) { console.error('avisos', e); return toast('Não consegui mandar o teste agora', 'erro'); }
    folha('Teste enviado', `<p>Em alguns segundos chega um aviso neste celular. É assim que você vai saber de horário novo.</p>${AJUDA}`, '<button class="b" data-a="avTeste">Mandar outro</button><button class="b pri" data-a="fecha">Chegou</button>');
  };
  A.avDesliga = async () => { poe(K(), '0'); estado = 'nao'; try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) { await chama('/sair', { endpoint: s.endpoint }).catch(() => { }); await s.unsubscribe(); } } catch (e) { console.error(e); } A.fecha?.(); pede(); toast('Avisos desligados neste aparelho'); };
  A.avDepois = () => { poe(K() + '_dep', String(Date.now() + 2 * 864e5)); pede(); };
  // tela Hoje: enquanto os avisos não estiverem ligados, ela fica sabendo
  const cartao = () => { if (!real() || !S.loja?.online?.ativo || !estado || estado === 'ok' || +le(K() + '_dep') > Date.now()) return '';
    const er = estado === 'erro' && perm() === 'granted'; return `<section class="cx av-cx"><h2>${er ? 'Os avisos pararam neste celular' : 'Receba o aviso de horário novo'}</h2><p class="mut">${er ? 'Toque para ligar de novo.' : 'Os avisos estão desligados neste celular. Ligue para saber na hora quando uma cliente marcar.'}</p><footer><button class="b pri" data-a="avLiga">Ligar os avisos</button><button class="b" data-a="avDepois">Depois</button></footer></section>`; };
  return { cartao, renova, lembra, guardaMarca };
}
