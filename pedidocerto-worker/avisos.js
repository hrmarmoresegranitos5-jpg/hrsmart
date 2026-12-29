// Aviso com a tela fechada (Web Push, RFC 8291 e 8292). Cada loja cria e guarda a própria chave.
const enc = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const T = s => new TextEncoder().encode(s), junta = (...p) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };
const EC = { name: 'ECDH', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', namedCurve: 'P-256' };
export async function novaChave() { const k = await crypto.subtle.generateKey(SIG, true, ['sign', 'verify']); return { jwk: await crypto.subtle.exportKey('jwk', k.privateKey), pub: enc(await crypto.subtle.exportKey('raw', k.publicKey)) }; }
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
export async function cifrar(sub, texto) {
  const ua = dec(sub.keys.p256dh), e = await crypto.subtle.generateKey(EC, true, ['deriveBits']), as = new Uint8Array(await crypto.subtle.exportKey('raw', e.publicKey));
  const seg = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, EC, false, []) }, e.privateKey, 256));
  const ikm = await hkdf(dec(sub.keys.auth), seg, junta(T('WebPush: info\0'), ua, as), 32), sal = crypto.getRandomValues(new Uint8Array(16));
  const k = await crypto.subtle.importKey('raw', await hkdf(sal, ikm, T('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: await hkdf(sal, ikm, T('Content-Encoding: nonce\0'), 12) }, k, junta(T(texto), new Uint8Array([2])));
  return junta(sal, new Uint8Array([0, 0, 16, 0, as.length]), as, new Uint8Array(c));
}
// só os serviços de aviso dos navegadores: o servidor nunca chama endereço inventado
export function valeInscricao(s, extra) {
  try { const u = new URL(s.endpoint), h = u.hostname; if (extra && u.host === extra) return true; return u.protocol === 'https:' && !u.port && s.endpoint.length < 1000 && (h === 'fcm.googleapis.com' || /\.(push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(h)) && dec(s.keys.p256dh).length === 65 && dec(s.keys.auth).length === 16; } catch (e) { return false; }
}
export async function mandar(sub, dados, chave) {
  const k = await crypto.subtle.importKey('jwk', chave.jwk, SIG, false, ['sign']), c = enc(T('{"typ":"JWT","alg":"ES256"}')) + '.' + enc(T(JSON.stringify({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 36000, sub: 'mailto:hrsmart.sistemas@gmail.com' })));
  const t = c + '.' + enc(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, T(c)));
  return (await fetch(sub.endpoint, { method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(8000), body: await cifrar(sub, JSON.stringify(dados)), headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(dados.ttl || 1800), Urgency: 'high', Authorization: `vapid t=${t}, k=${chave.pub}` } })).status;
}
const R = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
export const NM = n => n > 1000 ? 'Comanda ' + (n - 1000) : 'Mesa ' + n;   // comanda avulsa: pedidocerto/numero.js
export const AT = ['garcom', 'conta', 'pagou', 'equipe', 'nota'], onde = c => c.tipo === 'equipe' ? c.de : NM(c.mesa);
export const libera = x => ({ id: 'e' + x.id, tipo: 'libera', mesa: x.mesa, em: x.em });
// aviso para os garçons, com o botão "Tô indo" (sem o nome do cliente: aparece na tela de bloqueio)
export function chama(c, tarde) {
  const [t, x] = c.tipo === 'libera' ? ['tem celular novo pedindo', 'Confira se a pessoa está na mesa'] : c.tipo === 'pagou' ? ['pagou', 'Passe na mesa e agradeça. ' + R(c.valor)] : c.tipo === 'nota' ? ['deu nota ' + c.nota, (c.motivo ? c.motivo + '. ' : '') + 'Converse com eles antes de saírem'] : c.tipo === 'equipe' ? ['está chamando', [c.motivo, c.mesa ? NM(c.mesa) : ''].filter(Boolean).join('. ') || 'Toque para abrir'] : c.tipo === 'conta' ? c.forma ? ['quer pagar', (c.forma === 'Cartão' ? 'Leve a maquininha. ' : c.troco > c.valor ? 'Leve ' + R(c.troco - c.valor) + ' de troco. ' : 'Em dinheiro. ') + R(c.valor)] : ['pediu a conta', 'Toque para abrir'] : ['está chamando', c.motivo || 'Toque para abrir'];
  return { para: 'garcom', ...(c.para ? { so: c.para } : {}), menos: c.tipo === 'equipe' ? c.de : '', titulo: onde(c) + ' ' + t, texto: tarde ? tarde + '. ' + x : x, tag: 'at' + c.id, ...(c.tipo === 'libera' ? {} : { vou: c.id }), v: 'garcom', ttl: 600 };
}
// o que avisar quando a loja muda (sem nome, telefone nem endereço na mensagem)
export function novidades(a, b) {
  const l = [], n4 = p => String(p.id).slice(-4), et = p => p.etapa === 'saiu' || p.etapa === 'entregue' || p.etapa === 'cancelado' ? p.etapa : p.itens.filter(i => i.status !== 'cancelado').every(i => i.status === 'pronto' || i.status === 'entregue') ? 'pronto' : 'antes';
  if (a.pedidos !== b.pedidos) { const m = new Map(a.pedidos.map(p => [p.id, p])); for (const p of b.pedidos) { const v = m.get(p.id); if (v === p) continue;
    if (!v) { if (p.cli) l.push({ para: 'equipe', titulo: 'Novo pedido ' + n4(p), texto: p.tipo === 'mesa' ? NM(p.mesa) : p.para ? 'Encomenda' : p.modo === 'entrega' ? 'Para entrega' : 'Para retirar', tag: 'p' + p.id, v: 'cozinha' }); continue; }
    const x = et(v), y = et(p); if (p.cli && x !== y && (y === 'pronto' && p.modo !== 'entrega' || y === 'saiu')) l.push({ para: p.cli, titulo: y === 'saiu' ? 'Seu pedido saiu para entrega' : 'Seu pedido está pronto', texto: 'Pedido ' + n4(p), tag: 'p' + p.id });
    if (p.cli && y === 'cancelado' && x !== y) l.push({ para: 'equipe', titulo: 'Pedido ' + n4(p) + ' cancelado', texto: 'Não preparar', tag: 'p' + p.id, v: 'cozinha' }); } }
  if (a.espera !== b.espera) { const m = new Map((a.espera || []).map(x => [x.id, x]));   // celular novo na mesa: a equipe confere antes de ir para a cozinha
    for (const x of b.espera || []) { const v = m.get(x.id); if (!v && !x.nao) l.push(chama(libera(x))); else if (v && !v.nao && x.nao) l.push({ para: x.cli, titulo: 'Seu pedido não foi liberado', texto: 'Fale com o garçom', tag: 'p' + x.id }); }
    for (const x of a.espera || []) if (!x.nao && !(b.espera || []).some(y => y.id === x.id && !y.nao)) l.push({ para: 'garcom', menos: '', some: 1, titulo: NM(x.mesa) + ': resolvido', texto: 'Não precisa ir', tag: 'ate' + x.id, v: 'garcom', ttl: 120 }); }
  if (a.chamados !== b.chamados) { const m = new Map(a.chamados.map(c => [c.id, c]));
    for (const c of b.chamados) { const v = m.get(c.id); if (c.ok || c.por || c.tipo === 'pagando' || v && (v.volta || 0) === (c.volta || 0)) continue;   // novo, ou devolvido por quem ia
      const [t, x] = c.tipo === 'pix' ? ['avisou que fez o Pix', 'Confira no banco. ' + R(c.valor)] : [];
      l.push(c.tipo === 'pix' ? { para: 'equipe', titulo: NM(c.mesa) + ' ' + t, texto: x, tag: 'at' + c.id, v: 'caixa' } : chama(c)); }
    // alguém assumiu, ou não precisa mais: sai da tela de bloqueio dos outros
    for (const c of b.chamados) { const v = m.get(c.id); if (!v || v === c || v.ok || !AT.includes(c.tipo)) continue; const o = onde(c);
      if (c.por && c.por !== v.por && !c.ok) l.push({ para: 'garcom', menos: c.por, some: 1, titulo: `${o}: ${c.por} está indo`, texto: 'Não precisa ir', tag: 'at' + c.id, v: 'garcom', ttl: 120 }); else if (c.ok && !v.por) l.push({ para: 'garcom', menos: '', some: 1, titulo: o + ': resolvido', texto: 'Não precisa ir', tag: 'at' + c.id, v: 'garcom', ttl: 120 }); } }
  if (a.pedidos !== b.pedidos) { const m = new Map(a.pedidos.map(p => [p.id, p])); for (const p of b.pedidos) { const v = m.get(p.id); if (!v || v === p || p.tipo !== 'mesa' || p.fechado) continue; const pr = x => x.itens.filter(i => i.status === 'pronto' && !i.leva).length, lv = x => (x.itens.find(i => i.status === 'pronto' && i.leva) || {}).leva;
    if (pr(p) > pr(v) && !lv(v)) l.push({ para: 'garcom', titulo: NM(p.mesa) + ': pedido pronto', texto: 'Leve à mesa', tag: 'atp' + p.id, vou: 'p' + p.id, v: 'garcom', ttl: 600 }); else if (lv(p) && !lv(v)) l.push({ para: 'garcom', menos: lv(p), some: 1, titulo: `${NM(p.mesa)}: ${lv(p)} está levando`, texto: 'Não precisa ir', tag: 'atp' + p.id, v: 'garcom', ttl: 120 }); } }
  // o atendente mudou algo fora do Modo PDV: o dono confere na hora
  if (a.mudancas !== b.mudancas) { const m = new Set((a.mudancas || []).map(x => x.id)); for (const x of (b.mudancas || []).filter(x => !m.has(x.id) && !x.ok)) l.push({ para: 'dono', titulo: String(x.t).slice(0, 40), texto: `${String(x.x).slice(0, 140)} · ${String(x.quem || 'Caixa').slice(0, 24)}`, tag: 'mud' + x.id, v: 'painel', ttl: 43200 }); }
  return l.slice(0, 8);
}
