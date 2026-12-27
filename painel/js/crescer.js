// HR Smart · Crescer: indicação que dá um mês grátis e a imagem com os números do cliente para divulgar.
// Ficha do cliente (hrsm_clientes): indica (código do link) · indicadoPor (id de quem indicou) · indicacaoPaga (dia) · mesesGratis [{ de, nome, em, usado }] · prova { em } (dono autorizou)
export function crescer(C) {
  const { S, $, esc, DB, I, ACT, sheet, shTop, toast, hoje, mesNome, brl, aberta, faltaDin, deGraca, waLink, telZap, logoCli, pede, usoDe, lerUso, abrirCli, sincLicenca } = C;
  const cliDe = id => S.clientes.find(c => c.id === id), prim = n => String(n || '').trim().split(/\s+/)[0], link = c => `https://hrsmart.app.br/conversa/#i-${c.indica}`, sobra = c => (c.mesesGratis || []).filter(p => !p.usado);
  const muda = async (c, d) => { await DB.set('/hrsm_clientes', c.id, d, true); Object.assign(c, d); const n = cliDe(c.id); if (n && n !== c) Object.assign(n, d); };   // o banco pode ter trocado o objeto da lista enquanto gravava

  // ---------- o prêmio ----------
  // quem indicou ganha quando o indicado paga a primeira mensalidade. Uma vez por indicado
  async function premia(novo) {
    const q = novo?.indicadoPor && !novo.indicacaoPaga && cliDe(novo.indicadoPor); if (!q || q.id === novo.id) return;
    if ((q.mesesGratis || []).some(p => p.de === novo.id)) return muda(novo, { indicacaoPaga: hoje() });
    if (q.status !== 'ativo' || deGraca(q) || !(+q.plano?.valor > 0)) return muda(novo, { indicacaoPaga: hoje() });   // já não paga: não há o que descontar
    await muda(q, { mesesGratis: [...(q.mesesGratis || []), { de: novo.id, nome: novo.empresa, em: hoje(), usado: '' }] }); await muda(novo, { indicacaoPaga: hoje() });
    await usaPremios(); toast(`${q.empresa} ganhou 1 mês pela indicação`, 'ok');
  }
  // mensalidade que já existe e ainda não venceu: vira o mês grátis. Se não houver, a próxima já nasce grátis (gerarCobrancas)
  async function usaPremios() {
    for (const q of S.clientes.filter(c => c.status === 'ativo' && sobra(c).length)) {
      const p = sobra(q)[0], c = S.cobs.filter(x => x.cliente === q.id && !x.avulsa && !x.gratisPor && x.status !== 'cancelada' && !x.valorPago && faltaDin(x) > 0 && x.venc >= hoje()).sort((a, b) => a.venc.localeCompare(b.venc))[0]; if (!c) continue;
      const d = { valor: 0, valorCheio: c.valor, gratisPor: p.nome }, l = q.mesesGratis.map(x => x === p ? { ...x, usado: c.mes } : x);
      await DB.batch([{ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: d, merge: true }, { op: 'set', col: '/hrsm_clientes', id: q.id, data: { mesesGratis: l }, merge: true }]); Object.assign(c, d); q.mesesGratis = l; sincLicenca(q);
    }
  }
  const proximo = q => sobra(q)[0] || null;
  function gasta(q, p, mes) { q.mesesGratis = q.mesesGratis.map(x => x === p ? { ...x, usado: mes } : x); return { op: 'set', col: '/hrsm_clientes', id: q.id, data: { mesesGratis: q.mesesGratis }, merge: true }; }
  // desfez o pagamento que deu o prêmio: o mês volta atrás, se ainda não foi usado
  async function despremia(novo, cob) {
    const q = novo?.indicadoPor && novo.indicacaoPaga && cliDe(novo.indicadoPor); if (!q || S.cobs.some(c => c.cliente === novo.id && c.id !== cob.id && !c.avulsa && c.pagoEm && +c.valorPago > 0)) return; const p = (q.mesesGratis || []).find(x => x.de === novo.id); if (!p) return;
    if (p.usado) { const c = S.cobs.find(x => x.cliente === q.id && x.mes === p.usado && x.gratisPor); if (!c || c.venc < hoje() || !(c.valorCheio > 0)) return toast(`${q.empresa} já usou o mês grátis`); await DB.set('/hrsm_cobrancas', c.id, { valor: c.valorCheio, gratisPor: null, valorCheio: null }, true); }
    await muda(q, { mesesGratis: q.mesesGratis.filter(x => x !== p) }); await muda(novo, { indicacaoPaga: '' }); sincLicenca(q);
  }

  // ---------- na ficha ----------
  const trouxe = c => S.clientes.filter(x => x.indicadoPor === c.id);
  function bloco(c) {
    if (c.status === 'cancelado') return ''; const t = trouxe(c), g = sobra(c).length, por = cliDe(c.indicadoPor), us = (c.mesesGratis || []).filter(p => p.usado);
    return `<div class="app-b"><button class="btn" data-act="crIndica" data-id="${esc(c.id)}">Link de indicação</button><button class="btn" data-act="crProva" data-id="${esc(c.id)}">Imagem com os números</button></div>
      ${t.length || g || por || us.length ? `<p class="mut">${[t.length && `Trouxe ${t.map(x => esc(x.empresa)).join(', ')}.`, us.length && `Mês grátis em ${us.map(p => mesNome(p.usado)).join(', ')}.`, g && `${g} ${g > 1 ? 'meses grátis' : 'mês grátis'} para usar na próxima mensalidade.`, por && `Veio por indicação de ${esc(por.empresa)}.`].filter(Boolean).join(' ')}</p>` : ''}`;
  }
  const msg = c => `Oi, ${prim(c.nome) || 'tudo bem'}! Aqui é o Hangel, da HR Smart.\n\nEsse é o seu link de indicação. ${deGraca(c) || !(+c.plano?.valor > 0) ? 'Mande para quem tem um negócio e quer um sistema como o seu.' : 'Mande para quem tem um negócio e quer um sistema como o seu. Quando a pessoa virar cliente e pagar a primeira mensalidade, você ganha um mês grátis.'}\n\n${link(c)}`;
  ACT.crIndica = async el => {
    const c = cliDe(el.dataset.id); if (!c) return; if (!c.indica) { el.disabled = true; try { const i = DB.modo === 'demo' ? 'exemploabc' : (await pede('indica', { cliente: c.id, empresa: c.empresa })).i; await muda(c, { indica: i }); } catch (e) { el.disabled = false; return toast('Não criou o link: ' + e.message, 'erro'); } }
    sheet(`${shTop('Link de indicação', esc(c.empresa))}<div class="form"><label><span>Link</span><input readonly value="${esc(link(c))}" onclick="this.select()"></label></div><p class="mut">Quem abrir responde a conversa e aparece aqui como indicação. ${+c.plano?.valor > 0 ? 'Quando pagar a primeira mensalidade, o próximo mês deste cliente fica grátis sozinho.' : 'Este cliente não paga mensalidade, então não há mês grátis para dar.'}</p>
      <div class="sh-foot col"><button class="btn wa" data-act="crManda" data-id="${esc(c.id)}">${I.wa}Mandar no WhatsApp</button><button class="btn" data-act="crCopia" data-id="${esc(c.id)}">${I.copy}Copiar a mensagem</button></div>`);
  };
  ACT.crManda = el => { const c = cliDe(el.dataset.id), t = telZap(c.whatsapp); open(t ? waLink(t, msg(c)) : 'https://wa.me/?text=' + encodeURIComponent(msg(c)), '_blank'); };
  ACT.crCopia = async el => { try { await navigator.clipboard.writeText(msg(cliDe(el.dataset.id))); toast('Mensagem copiada', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } };

  // ---------- imagem com os números ----------
  // só quantidades dos últimos 7 dias, nunca valor em dinheiro nem nome de cliente. Precisa do sim do dono, com data
  const DS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], soma = l => l.reduce((a, b) => a + (b || 0), 0), num = n => n.toLocaleString('pt-BR'); let ARQ = null;
  ACT.crProva = async el => {
    const c = cliDe(el.dataset.id); let u = usoDe(c); if (!u && DB.modo !== 'demo') { sheet(`${shTop('Imagem com os números', esc(c.empresa))}<p class="mut">Lendo os números…</p>`); await Promise.resolve(lerUso()).catch(() => { }); u = usoDe(c); if ($('#sheet').hidden) return; }
    const n = u ? soma(u.d.slice(7)) : 0; if (!u || n < 10) return sheet(`${shTop('Imagem com os números', esc(c.empresa))}<p>${u ? `Só ${num(n)} ${esc(u.un)} em 7 dias. Com 10 ou mais a imagem fica boa de mostrar.` : 'Não achei os números deste cliente. Confira o código do sistema na ficha dele.'}</p><div class="sh-foot"><button class="btn" data-act="abrirCli" data-id="${esc(c.id)}">Voltar</button></div>`);
    if (!c.prova?.em) return sheet(`${shTop('O dono autorizou?', esc(c.empresa))}<p>A imagem mostra o nome do negócio e quantas ${esc(u.un)} ele teve em 7 dias. Não mostra dinheiro nem nome de cliente. Peça antes de postar.</p><div class="sh-foot col">${telZap(c.whatsapp) ? `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(telZap(c.whatsapp), `Oi, ${prim(c.nome)}! Aqui é o Hangel, da HR Smart. Posso divulgar o nome do seu negócio e quantas ${u.un} o sistema teve na semana? Não mostro valor em dinheiro nem nome de cliente.`))}">${I.wa}Pedir no WhatsApp</a>` : ''}<button class="btn pri" data-act="crAut" data-id="${esc(c.id)}">Ele autorizou</button></div>`);
    sheet(`${shTop('Imagem com os números', esc(c.empresa))}<div class="cr-img"><img id="crI" alt="Imagem para divulgar"></div><p class="mut">Autorizado em ${c.prova.em.slice(0, 10).split('-').reverse().join('/')}.</p><div class="sh-foot col"><button class="btn pri" data-act="crEnvia">Compartilhar</button><button class="btn ghost" data-act="crDesaut" data-id="${esc(c.id)}">O dono pediu para não divulgar mais</button></div>`, 'larga');
    try { const b = await desenha(c, u), i = $('#crI'); ARQ = new File([b], `${c.empresa} em 7 dias.png`.replace(/[^\p{L}\d .-]/gu, ''), { type: 'image/png' }); if (i) i.src = URL.createObjectURL(b); } catch (e) { console.warn(e); toast('Não consegui fazer a imagem', 'erro'); }
  };
  ACT.crAut = async el => { const c = cliDe(el.dataset.id); try { await muda(c, { prova: { em: new Date().toISOString() } }); ACT.crProva(el); } catch (e) { toast('Não salvou: ' + (e.code || e.message), 'erro'); } };
  ACT.crDesaut = async el => { await muda(cliDe(el.dataset.id), { prova: null }); ARQ = null; toast('Anotado. Apague também o que já postou', 'ok'); abrirCli(el.dataset.id); };
  ACT.crEnvia = async () => { if (!ARQ) return toast('Espere a imagem aparecer'); if (navigator.canShare?.({ files: [ARQ] })) { try { await navigator.share({ files: [ARQ] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(ARQ); a.download = ARQ.name; a.click(); };
  const foto = u => new Promise(ok => { if (!u) return ok(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
  async function desenha(c, u) {
    const k = document.createElement('canvas'); k.width = 1080; k.height = 1350; const x = k.getContext('2d'), s = u.d.slice(7), n = soma(s), a = soma(u.d.slice(0, 7)), mx = Math.max(...s, 1), hj = new Date(hoje() + 'T12:00').getDay(), dia = i => (hj - 6 + i + 14) % 7, m = s.indexOf(Math.max(...s)), M = 84;
    const F = (p, t) => { x.font = `${p} ${t}px Archivo, sans-serif`; }; await Promise.all([800, 600, 500].map(p => document.fonts.load(`${p} 40px Archivo`))).catch(() => { }); const [lg, hr] = await Promise.all([foto(logoCli(c)), foto('../kit/marca/hr-marca-192.png')]);
    x.fillStyle = '#0e0f11'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; let y = 96;
    if (lg) { const z = 132; x.save(); x.beginPath(); x.roundRect(M, y, z, z, 30); x.clip(); x.fillStyle = '#fff'; x.fillRect(M, y, z, z); const e = Math.min(z / lg.width, z / lg.height); x.drawImage(lg, M + (z - lg.width * e) / 2, y + (z - lg.height * e) / 2, lg.width * e, lg.height * e); x.restore(); }
    const nx = lg ? M + 164 : M, cabe = (t, p, max, w) => { let z = max; do F(p, z--); while (x.measureText(t).width > w && z > 24); }; x.fillStyle = '#fff'; cabe(c.empresa, 800, 60, 1080 - M - nx); x.fillText(c.empresa, nx, y + 62); F(500, 34); x.fillStyle = '#a9adb5'; x.fillText('Uma semana com o sistema', nx, y + 114);
    x.fillStyle = '#fff'; cabe(num(n), 800, 330, 1080 - 2 * M); x.fillText(num(n), M - 10, 600); F(600, 58); x.fillText(`${u.un} em 7 dias`, M, 690);
    F(500, 38); x.fillStyle = '#a9adb5'; const cresce = a >= 10 ? Math.round((n / a - 1) * 100) : 0; x.fillText(`Melhor dia: ${DS[dia(m)]}, com ${num(s[m])}`, M, 752); if (cresce >= 10) x.fillText(`${cresce}% a mais que na semana anterior`, M, 802);
    const w = (1080 - 2 * M - 6 * 20) / 7; s.forEach((v, i) => { const h = Math.max(8, v / mx * 220), X = M + i * (w + 20); x.fillStyle = i === m ? '#fff' : '#3a3d44'; x.beginPath(); x.roundRect(X, 1090 - h, w, h, 14); x.fill(); x.fillStyle = '#a9adb5'; F(600, 28); x.textAlign = 'center'; x.fillText(DS[dia(i)].slice(0, 3), X + w / 2, 1136); x.textAlign = 'left'; });
    if (hr) x.drawImage(hr, M, 1198, 72, 72); x.fillStyle = '#fff'; F(600, 34); x.fillText('Sistema feito pela HR Smart', M + 96, 1228); F(500, 30); x.fillStyle = '#a9adb5'; x.fillText('hrsmart.app.br', M + 96, 1268);
    return new Promise((ok, nao) => k.toBlob(b => b ? ok(b) : nao(new Error('imagem')), 'image/png'));
  }
  return { bloco, premia, usaPremios, proximo, gasta, despremia };
}
