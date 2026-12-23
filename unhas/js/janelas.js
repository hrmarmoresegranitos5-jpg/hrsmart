// Funções que vieram do sistema do Belo (promoção, pagamento dividido, aniversários, plaquinha) e da barbearia (horário avulso, cartão no link da cliente)
import * as C from './core.js?v=39';
import { qrSvg } from './qr.js?v=39';
const { $, esc, hoje, soma, brl, I, toast, telOk } = C;

export function ligar({ S, A, F, DB, mod, folha, fecha, erro, falhou, salvaLoja, linkPedido, folhaMsg, cliDe, desenha, selH }) {
  // ---------- aniversários: só dia e mês, sem o ano ----------
  const prox = () => { if (!mod('niver')) return []; const ds = Array.from({ length: 8 }, (_, i) => soma(hoje(), i)), ano = d => d.slice(0, 4); return S.clientes.filter(c => !c.removida && c.niver).map(c => ({ c, d: ds.find(d => d.slice(5) === c.niver || (c.niver === '02-29' && d.slice(5) === '02-28')) })).filter(x => x.d && x.c.parabens !== ano(x.d)).sort((a, b) => a.d.localeCompare(b.d)); };
  const cartaoNiver = () => { const l = prox(); return l.length ? `<section class="cx"><h2>Aniversários</h2>${l.slice(0, 6).map(({ c, d }) => `<div class="li nv"><span><b>${esc(c.nome)}</b><small>${d === hoje() ? 'É hoje' : esc(C.dCurta(d))}</small></span>${d === hoje() && telOk(c.tel) && !c.semRecado ? `<button class="b peq pri" data-a="parabens" data-id="${c.id}">Dar parabéns</button>` : ''}</div>`).join('')}</section>` : ''; };
  A.parabens = async b => { const c = cliDe(b.dataset.id); b.disabled = true; try { await DB.grava([['junta', 'clientes', c.id, { parabens: hoje().slice(0, 4) }]]); } catch (e) { b.disabled = false; return falhou(e); } folhaMsg(c.tel, C.texto(S.loja.textos?.niver || C.TEXTOS.niver, { nome: c.nome.split(' ')[0], link: S.loja.online?.ativo && !DB.demo ? linkPedido() : '' }), ''); };
  const leNiver = v => { const m = String(v || '').trim().match(/^(\d{1,2})\D?(\d{1,2})$/); if (!m) return ''; const d = +m[1], q = +m[2]; return q >= 1 && q <= 12 && d >= 1 && d <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][q - 1] ? `${String(q).padStart(2, '0')}-${String(d).padStart(2, '0')}` : ''; };

  // ---------- horário avulso: atende fora do expediente em alguns dias ----------
  const avulsos = () => { const l = S.loja.avulsos || []; return `<div class="avs"><h3>Horários avulsos</h3><p class="mut">Para atender fora do horário de sempre, como às 19:00 só na sexta. Valem nos dias em que você abre.</p>${l.map((x, i) => `<div class="li"><span><b>${x.h}</b><small>${x.dias.map(d => C.DS[d]).join(', ')}</small></span><button class="b peq" data-a="tiraAvulso" data-i="${i}">Tirar</button></div>`).join('')}<button class="b" data-a="novoAvulso">${I.add}Horário avulso</button></div>`; };
  A.novoAvulso = () => folha('Horário avulso', `<form data-f="avulso" id="fAv"><label>Que horas${selH('h', '19:00', 'Que horas')}</label><fieldset><legend>Em quais dias</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label><input type="checkbox" name="d" value="${d}"><span>${C.DS[d]}</span></label>`).join('')}</div></fieldset></form>`, '<button class="b pri" form="fAv">Salvar</button>');
  F.avulso = async (d, f) => { const h = d.get('h'), dias = d.getAll('d').map(Number); if (!dias.length) erro(f.d[0], 'Marque pelo menos um dia'); const hs = S.loja.horarios || C.HORARIO_PADRAO, fora = dias.filter(x => !hs[x]?.aberto); if (fora.length) erro(null, `Você não abre ${fora.map(x => C.DL[x]).join(' e ')}. Ligue o dia primeiro.`);
    const l = [...(S.loja.avulsos || [])], v = l.find(x => x.h === h); v ? v.dias = [...new Set([...v.dias, ...dias])].sort() : l.push({ h, dias }); await salvaLoja({ avulsos: l.sort((a, b) => a.h.localeCompare(b.h)) }); S.aberto = 'horas'; fecha(); desenha(); toast('Horário avulso salvo', 'ok'); };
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
  return { cartaoNiver, leNiver, avulsos };
}
