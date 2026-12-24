// Funções que vieram do sistema do Belo (promoção, pagamento dividido, aniversários, plaquinha) e da barbearia (horário avulso, cartão no link da cliente)
import * as C from './core.js?v=46';
import { qrSvg } from './qr.js?v=46';
const { $, esc, hoje, soma, brl, I, toast, telOk } = C;

export function ligar({ S, A, F, DB, mod, folha, fecha, erro, falhou, salvaLoja, linkPedido, folhaMsg, cliDe, desenha, selH }) {
  // ---------- aniversários: só dia e mês, sem o ano ----------
  const prox = () => { if (!mod('niver')) return []; const ds = Array.from({ length: 8 }, (_, i) => soma(hoje(), i)), ano = d => d.slice(0, 4); return S.clientes.filter(c => !c.removida && c.niver).map(c => ({ c, d: ds.find(d => d.slice(5) === c.niver || (c.niver === '02-29' && d.slice(5) === '02-28')) })).filter(x => x.d && x.c.parabens !== ano(x.d)).sort((a, b) => a.d.localeCompare(b.d)); };
  const cartaoNiver = () => { const l = prox(); return l.length ? `<section class="cx"><h2>Aniversários</h2>${l.slice(0, 6).map(({ c, d }) => `<div class="li nv"><span><b>${esc(c.nome)}</b><small>${d === hoje() ? 'É hoje' : esc(C.dCurta(d))}</small></span>${d === hoje() && telOk(c.tel) && !c.semRecado ? `<button class="b peq pri" data-a="parabens" data-id="${c.id}">Dar parabéns</button>` : ''}</div>`).join('')}</section>` : ''; };
  A.parabens = async b => { const c = cliDe(b.dataset.id); b.disabled = true; try { await DB.grava([['junta', 'clientes', c.id, { parabens: hoje().slice(0, 4) }]]); } catch (e) { b.disabled = false; return falhou(e); } folhaMsg(c.tel, C.texto(S.loja.textos?.niver || C.TEXTOS.niver, { nome: c.nome.split(' ')[0], link: S.loja.online?.ativo && !DB.demo ? linkPedido() : '' }), ''); };
  const leNiver = v => { const m = String(v || '').trim().match(/^(\d{1,2})\D?(\d{1,2})$/); if (!m) return ''; const d = +m[1], q = +m[2]; return q >= 1 && q <= 12 && d >= 1 && d <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][q - 1] ? `${String(q).padStart(2, '0')}-${String(d).padStart(2, '0')}` : ''; };

  // ---------- horário avulso: atende fora do expediente em alguns dias ----------
  const avulsos = () => { const l = S.loja.avulsos || [], hj = C.hoje(); return `<div class="avs"><h3>Horários avulsos</h3><p class="mut">Para atender fora do horário de sempre, como às 19:00 só na sexta. Valem nos dias em que você abre.</p>${l.map((x, i) => x.data && x.data < hj ? '' : `<div class="li"><span><b>${x.h}</b><small>${x.data ? `só ${C.dCurta(x.data)}` : x.dias.map(d => C.DS[d]).join(', ')}</small></span><button class="b peq" data-a="tiraAvulso" data-i="${i}">Tirar</button></div>`).join('')}<button class="b" data-a="novoAvulso">${I.add}Horário avulso</button></div>`; };
  A.novoAvulso = () => folha('Horário avulso', `<form data-f="avulso" id="fAv"><label>Que horas${selH('h', '19:00', 'Que horas')}</label><fieldset><legend>Em quais dias</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label><input type="checkbox" name="d" value="${d}"><span>${C.DS[d]}</span></label>`).join('')}</div></fieldset></form>`, '<button class="b pri" form="fAv">Salvar</button>');
  F.avulso = async (d, f) => { const h = d.get('h'), dias = d.getAll('d').map(Number); if (!dias.length) erro(f.d[0], 'Marque pelo menos um dia'); const hs = S.loja.horarios || C.HORARIO_PADRAO, fora = dias.filter(x => !hs[x]?.aberto); if (fora.length) erro(null, `Você não abre ${fora.map(x => C.DL[x]).join(' e ')}. Ligue o dia primeiro.`);
    const l = [...(S.loja.avulsos || [])], v = l.find(x => x.h === h && !x.data); v ? v.dias = [...new Set([...v.dias, ...dias])].sort() : l.push({ h, dias }); await salvaLoja({ avulsos: l.sort((a, b) => a.h.localeCompare(b.h)) }); S.aberto = 'horas'; fecha(); desenha(); toast('Horário avulso salvo', 'ok'); };
  A.tiraAvulso = async b => { b.disabled = true; try { await salvaLoja({ avulsos: (S.loja.avulsos || []).filter((_, i) => i !== +b.dataset.i) }); S.aberto = 'horas'; desenha(); toast('Horário avulso tirado', 'ok'); } catch (e) { b.disabled = false; falhou(e); } };

  // ---------- plaquinha: QR do site para a mesa, em tamanho de meia folha (A5) ----------
  let blob = null; const im = s => new Promise(ok => { if (!s) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; });
  async function desenhaPlaca() {
    const l = S.loja, W = 1240, H = 1748, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), cor = getComputedStyle(document.documentElement).getPropertyValue('--marca-claro').trim() || '#6f4a8c', T = (p, t) => `${p} ${t}px Archivo, system-ui, sans-serif`;
    const [logo, qr] = await Promise.all([im(l.logo), im('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(qrSvg(linkPedido(), { margem: 2, cor: '#111111', fundo: '#ffffff' }).replace('<svg', '<svg width="900" height="900"'))), document.fonts?.load(T(700, 60)).catch(() => { })]);
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = cor; x.fillRect(0, 0, W, 330); let y = 330;
    if (logo) { const r = 150, s = Math.max(r * 2 / logo.width, r * 2 / logo.height); x.save(); x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, y - 60, r + 14, 0, 7); x.fill(); x.beginPath(); x.arc(W / 2, y - 60, r, 0, 7); x.clip(); x.drawImage(logo, W / 2 - logo.width * s / 2, y - 60 - logo.height * s / 2, logo.width * s, logo.height * s); x.restore(); y += 110; }
    x.textAlign = 'center'; x.fillStyle = '#17151a'; x.font = T(750, 92); x.fillText(l.nome, W / 2, y + 90, 1100); x.font = T(500, 50); x.fillText('Veja os modelos e marque seu horário', W / 2, y + 168, 1100); y += 210;
    const q = Math.min(800, H - y - 230); if (qr) x.drawImage(qr, (W - q) / 2, y, q, q); y += q;
    x.font = T(650, 52); x.fillText('Aponte a câmera do celular', W / 2, y + 74, 1100); if (l.instagram) { x.font = T(500, 42); x.fillStyle = cor; x.fillText('@' + l.instagram, W / 2, y + 140, 1100); }
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  }
  A.placa = async () => {
    if (DB.demo) return toast('A plaquinha sai com o link de verdade quando o sistema for ligado');
    folha('Plaquinha para a mesa', `<p class="mut">A cliente aponta a câmera e abre seu site. Imprima em meia folha ou mande para a gráfica.</p><div class="placa" id="plI"><span class="osso"></span></div>`, `<button class="b" data-a="placaImp" disabled>Imprimir</button><button class="b pri" data-a="placaSalva" disabled>Salvar imagem</button>`);
    try { blob = await desenhaPlaca(); if (!$('#plI')) return; $('#plI').innerHTML = `<img src="${URL.createObjectURL(blob)}" alt="Plaquinha com o QR do seu site">`; document.querySelectorAll('#folha footer .b').forEach(b => b.disabled = false); } catch (e) { console.error(e); toast('Não consegui montar a plaquinha', 'erro'); }
  };
  A.placaSalva = async () => { const f = new File([blob], 'plaquinha.png', { type: 'image/png' }); if (/iphone|ipad|android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); };
  A.placaImp = () => { const i = document.createElement('iframe'); i.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.append(i); const d = i.contentDocument; d.write(`<style>@page{size:A5;margin:0}body{margin:0}img{width:100%;display:block}</style><img src="${URL.createObjectURL(blob)}">`); d.close(); d.images[0].onload = () => { i.contentWindow.print(); setTimeout(() => i.remove(), 60000); }; };

  // ---------- arte do modelo para o Story (1080 x 1920) ou para o feed (1080 x 1350) ----------
  let AR = null, arq = null;
  const quebra = (x, t, larg) => { const l = []; let a = ''; for (const p of t.split(' ')) { const n = a ? a + ' ' + p : p; if (a && x.measureText(n).width > larg) { l.push(a); a = p; } else a = n; } if (a) l.push(a); return l.slice(0, 2); };
  async function desenhaArte() {
    const g = AR.g, l = S.loja, W = 1080, H = AR.tipo === 'feed' ? 1350 : 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const cor = getComputedStyle(document.documentElement).getPropertyValue('--marca-claro').trim() || '#6f4a8c', T = (p, t) => `${p} ${t}px Archivo, system-ui, sans-serif`, pm = C.emPromo(g), preco = pm ? g.promo : g.preco;
    const [f, logo] = await Promise.all([im(g.img), im(l.logo), document.fonts?.load(T(750, 60)).catch(() => { })]); if (!f) throw new Error('foto');
    const faixa = AR.tipo === 'feed' ? 480 : 620, alt = H - faixa, s = Math.max(W / f.width, alt / f.height); x.fillStyle = cor; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); x.rect(0, 0, W, alt); x.clip(); x.drawImage(f, (W - f.width * s) / 2, (alt - f.height * s) / 2, f.width * s, f.height * s); x.restore();
    x.fillStyle = '#fff'; let y = alt + (AR.tipo === 'feed' ? 92 : 150); const m = 72;
    if (pm) { x.font = T(700, 40); const w = x.measureText('Promoção').width + 56, ty = AR.tipo === 'feed' ? 60 : 250; x.fillStyle = '#161417'; x.beginPath(); x.roundRect ? x.roundRect(m, ty, w, 78, 39) : x.rect(m, ty, w, 78); x.fill(); x.fillStyle = '#fff'; x.fillText('Promoção', m + 28, ty + 53); }
    if (logo) { const r = 88, k = Math.max(r * 2 / logo.width, r * 2 / logo.height), cx = W - m - r, cy = alt; x.save(); x.beginPath(); x.arc(cx, cy, r + 9, 0, 7); x.fill(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.drawImage(logo, cx - logo.width * k / 2, cy - logo.height * k / 2, logo.width * k, logo.height * k); x.restore(); }
    x.fillStyle = '#fff'; x.font = T(750, 74); for (const t of quebra(x, g.legenda || `Feita por ${l.nome}`, logo ? 720 : 936)) { x.fillText(t, m, y, 936); y += 82; }
    if (AR.preco && preco > 0) { y += 12; let px = m; if (pm) { x.font = T(500, 46); x.globalAlpha = .85; const v = brl(g.preco), w = x.measureText(v).width; x.fillText(v, px, y); x.fillRect(px, y - 17, w, 4); x.globalAlpha = 1; px += w + 26; } x.font = T(750, 70); x.fillText(brl(preco), px, y); if (pm && g.promoAte) { px += x.measureText(brl(preco)).width + 26; x.font = T(500, 38); x.fillText(`até ${g.promoAte.slice(8)}/${g.promoAte.slice(5, 7)}`, px, y); } }
    x.font = T(600, 42); x.fillText('Escolha o seu e marque pelo link da bio', m, H - (AR.tipo === 'feed' ? 92 : 190), 936); x.font = T(500, 38); x.fillText(l.instagram ? '@' + l.instagram : l.nome, m, H - (AR.tipo === 'feed' ? 40 : 132), 936);
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
  }
  async function pintaArte() {
    const vez = AR.vez = (AR.vez || 0) + 1; const b = document.querySelector('#folha [data-a=arteSalva]'); if (b) b.disabled = true;
    try { const n = await desenhaArte(); if (vez !== AR.vez || !$('#arI')) return; arq = n; $('#arI').innerHTML = `<img src="${URL.createObjectURL(n)}" alt="Arte pronta do modelo">`; if (b) b.disabled = false; } catch (e) { console.error(e); toast('Não consegui montar a arte com esta foto', 'erro'); }
  }
  A.arte = b => { const g = S.galeria.find(x => x.id === b.dataset.id); if (!g) return; AR = { g, tipo: 'story', preco: g.preco > 0 }; arq = null;
    folha('Arte para o Instagram', `<div class="fps ar"><button type="button" class="on" aria-pressed="true" data-a="arteTipo" data-k="story">Story e status</button><button type="button" aria-pressed="false" data-a="arteTipo" data-k="feed">Feed</button></div>${g.preco > 0 ? `<label class="mini"><input type="checkbox" id="arP" checked>Mostrar o preço</label>` : ''}<div class="placa arte" id="arI"><span class="osso"></span></div>`, `<button class="b" data-a="arteTexto">Copiar legenda</button><button class="b pri" data-a="arteSalva" disabled>Postar ou salvar</button>`);
    $('#arP')?.addEventListener('change', e => { AR.preco = e.target.checked; pintaArte(); }); return pintaArte(); };
  A.arteTipo = b => { AR.tipo = b.dataset.k; document.querySelectorAll('#folha [data-a=arteTipo]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); $('#arI').classList.toggle('feed', AR.tipo === 'feed'); return pintaArte(); };
  A.arteSalva = async () => { const f = new File([arq], 'modelo.jpg', { type: 'image/jpeg' }); if (/iphone|ipad|android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(arq); a.download = f.name; a.click(); };
  A.arteTexto = async () => { const g = AR.g, pm = C.emPromo(g), v = pm ? g.promo : g.preco, t = [g.legenda || 'Mais um trabalho feito com carinho', AR.preco && v > 0 ? `${brl(v)}${pm && g.promoAte ? `, promoção até ${g.promoAte.slice(8)}/${g.promoAte.slice(5, 7)}` : ''}` : '', DB.demo ? 'Marque seu horário pelo link da bio' : `Veja os modelos e marque: ${linkPedido().replace('https://', '')}`].filter(Boolean).join('\n'); try { await navigator.clipboard.writeText(t); toast('Legenda copiada', 'ok'); } catch { toast('Não consegui copiar', 'erro'); } };
  return { cartaoNiver, leNiver, avulsos };
}
