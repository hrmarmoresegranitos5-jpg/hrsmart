// Cuidar das fotos: liberar espaço no celular, lixeira de 30 dias e álbum por link. Ligado pelo app.js.
import { DB } from './db.js?v=20';
import * as N from './nuvem.js?v=20';
import { $, esc, dBr, hoje, pl, uid, toast, zap } from './util.js?v=19';
const DIA = 864e5, PRAZO = 30, MAXA = 80;

export function ligar({ S, A, F, I, folha, fecha, pinta, grava, galeria, campo, opc, vazio, mb, ehIOS, copia }) {
  const cel = () => ehIOS() ? 'iPhone' : 'celular', img = f => `<img src="${esc(f.img || f.mini)}" alt="${esc(f.legenda || 'Foto')}" loading="lazy">`, grade = l => `<div class="gal gm">${l.map(f => `<span>${img(f)}</span>`).join('')}</div>`;

  // ---------- liberar espaço ----------
  // O lote fica anotado no aparelho: se ela fechar antes de apagar, a lista do que já pode apagar continua aqui
  const CH = () => 'atl_lote_' + DB.bid, lote = () => { try { return JSON.parse(localStorage.getItem(CH())); } catch { return null; } }, anota = l => { try { l ? localStorage.setItem(CH(), JSON.stringify(l)) : localStorage.removeItem(CH()); } catch { } };
  const card = () => { const l = lote(), n = l?.ids?.length; return n ? `<button class="nv" data-a="lote">${I.ok}<span><b>${pl(n, 'foto', 'fotos')} já ${n > 1 ? 'podem' : 'pode'} sair do ${cel()}</b><small>${n > 1 ? 'Chegaram inteiras' : 'Chegou inteira'} na nuvem. Veja ${n > 1 ? 'quais são' : 'qual é'}.</small></span>${I.seta}</button>` : ''; };
  A.libera = () => folha(`Liberar espaço no ${cel()}`, `<ol class="en-pas"><li>Escolha as fotos. Pode ser várias de uma vez.</li><li>O sistema guarda e confere uma por uma.</li><li>No fim, mostra <b>quais você já pode apagar</b>.</li></ol><p class="obs">Vídeo não entra, e a foto que se mexe (Live Photo) é guardada parada. <b>Não apague essas do ${cel()}.</b></p><p class="peq">Comece com umas 50, no Wi-Fi e com o ${cel()} carregando.</p>${card()}`, `<button class="b" data-a="fecha">Agora não</button>${galeria('b pri', I.fotos + 'Escolher fotos', { solta: 1 })}`, 'alta');
  let para = false; A.libPara = () => { para = true; const b = $('#lbP'); if (b) { b.disabled = true; b.textContent = 'Parando…'; } };
  async function libera(arqs) {
    para = false; const tot = arqs.length, ok = [], ruins = [], feitas = new Set(); let trava = null, sobra = 0; try { trava = await navigator.wakeLock?.request('screen'); } catch { }
    folha('Guardando na nuvem', `<div class="bar"><i id="upB" style="width:0"></i></div><p id="upT" role="status">Foto 1 de ${tot}</p><p class="peq">Deixe esta tela aberta até terminar.</p><div class="gal gm" id="lbG"></div>`, '<button class="b" id="lbP" data-a="libPara">Parar aqui</button>', 'alta');
    for (const [i, a] of arqs.entries()) {
      if (para) { sobra = tot - i; break; } if ($('#upT')) { $('#upT').textContent = `Foto ${i + 1} de ${tot}`; $('#upB').style.width = i / tot * 100 + '%'; }
      try {
        const sha = await N.somaArq(a), ja = S.fotos.find(f => f.sha && f.sha === sha && f.nuvem); let f = ja; // a mesma foto escolhida de novo não sobe duas vezes
        if (!f) { const id = uid(); f = await N.guarda(a, { id, tipo: '', em: hoje(), ts: Date.now() + i, legenda: '' }, false, sha); if (!S.fotos.some(x => x.id === id)) S.fotos.push(f); }
        if (!feitas.has(f.id)) { feitas.add(f.id); ok.push(f); } $('#lbG')?.insertAdjacentHTML('afterbegin', `<span>${img(f)}</span>`);
      } catch (e) { console.error(e); ruins.push({ nome: a.name || `foto ${i + 1}`, por: e.code === 'cheio' ? 'cheio' : e.message === 'foto' ? 'foto' : 'rede' }); if (e.code === 'cheio') { sobra = tot - i - 1; break; } }
    }
    if ($('#upT')) { $('#upT').textContent = 'Conferindo na nuvem, uma por uma…'; $('#upB').style.width = '100%'; }
    // segunda conferência, separada do envio: pergunta à nuvem o que está lá e compara o tamanho. Sem resposta, não manda apagar nada
    let bons = [], naoSei = false; try { const c = await N.confere(ok); bons = ok.filter(f => c[f.id] && c[f.id] === f.tam); } catch (e) { console.error(e); naoSei = true; } trava?.release?.().catch(() => { });
    if (bons.length && !DB.demo) { const v = lote(); anota({ em: Date.now(), ids: [...new Set([...(v?.ids || []), ...bons.map(f => f.id)])].slice(-400) }); }
    pinta(); fim({ bons, ruins, sobra, incertas: naoSei ? ok.length : ok.length - bons.length });
  }
  const passos = n => `<ol class="en-pas"><li>Abra o app <b>${ehIOS() ? 'Fotos' : 'Galeria'}</b> e apague ${n > 1 ? `essas ${n}` : 'essa foto'}.</li><li>Entre em <b>${ehIOS() ? 'Apagados' : 'Lixeira'}</b> e esvazie. Sem isso o espaço só volta em 30 dias.</li></ol>`;
  function fim({ bons, ruins, sobra, incertas }) {
    const n = bons.length, mal = ruins.length + incertas + sobra, por = p => ruins.filter(r => r.por === p).length;
    const nao = mal ? `<div class="obs nao"><b>${n ? mal > 1 ? `Não apague as outras ${mal}` : 'Não apague a outra' : mal > 1 ? `Deixe as ${mal} no ${cel()}` : `Deixe essa no ${cel()}`}</b><p>${[por('cheio') && 'O espaço da nuvem acabou.', por('foto') && `${pl(por('foto'), 'não abriu', 'não abriram')}.`, por('rede') && `${pl(por('rede'), 'não subiu', 'não subiram')} por causa da internet.`, incertas && `${pl(incertas, 'não foi conferida', 'não foram conferidas')}. Escolha de novo.`, sobra && `${pl(sobra, 'não foi enviada', 'não foram enviadas')}.`].filter(Boolean).join(' ')}</p></div>` : '';
    if (!n) return folha('Não apague nada ainda', nao || '<p>Nenhuma foto foi guardada.</p>', `<button class="b" data-a="fecha">Fechar</button><button class="b pri" data-a="libera">Tentar de novo</button>`, 'alta');
    folha(`${pl(n, 'foto guardada', 'fotos guardadas')}`, `${DB.demo ? '<p class="obs">Na demonstração nada sai do aparelho. No sistema de verdade é assim que termina.</p>' : ''}<p class="nv bom">${I.ok}<span><b>${n > 1 ? 'Estas já podem' : 'Esta já pode'} sair do ${cel()}</b><small>${mb(bons.reduce((t, f) => t + (f.tam || 0), 0))} para liberar. ${n > 1 ? 'Conferidas' : 'Conferida'} na nuvem.</small></span></p>${nao}${passos(n)}${grade(bons)}`, `<button class="b" data-a="libera">Trazer mais</button><button class="b pri" data-a="fecha">Entendi</button>`, 'alta');
  }
  A.lote = async () => { // abriu outro dia: confere de novo na hora, nunca confia no que ficou anotado
    const l = lote(); if (!l) return; folha('Conferindo na nuvem', '<span class="osso g"></span>', '', 'alta'); const fs = l.ids.map(i => S.fotos.find(f => f.id === i)).filter(Boolean); let bons; try { const c = await N.confere(fs); bons = fs.filter(f => c[f.id] && c[f.id] === f.tam); } catch { return folha('Não consegui conferir', '<p>Sem internet não dá para conferir. <b>Não apague nada agora.</b></p>', '<button class="b pri" data-a="fecha">Entendi</button>'); }
    if (!bons.length) { anota(null); fecha(); return pinta(); } folha(`${pl(bons.length, 'foto guardada', 'fotos guardadas')}`, `<p class="nv bom">${I.ok}<span><b>${bons.length > 1 ? 'Estas já podem' : 'Esta já pode'} sair do ${cel()}</b><small>Conferi agora na nuvem.</small></span></p>${passos(bons.length)}${grade(bons)}`, '<button class="b" data-a="fecha">Depois</button><button class="b pri" data-a="loteOk">Já apaguei</button>', 'alta');
  };
  A.loteOk = () => { anota(null); fecha(); pinta(); };

  // ---------- lixeira: a foto some das telas, do site e dos álbuns, mas o arquivo fica 30 dias ----------
  S.lixo = []; const resta = f => Math.max(0, Math.ceil((f.lixo + PRAZO * DIA - Date.now()) / DIA));
  async function joga(f) {
    await N.marcaLixo(f, true); const l = S.enc.filter(o => (o.fotos || []).includes(f.id));
    await DB.grava([['junta', 'fotos', f.id, { lixo: Date.now(), lixoEnc: l.map(o => o.id), lixoSite: !!f.site, site: false }], ['del', 'vitrine', f.id], ...l.map(o => ['junta', 'encomendas', o.id, { fotos: o.fotos.filter(i => i !== f.id) }])]);
  }
  async function volta(f) {
    await N.marcaLixo(f, false); const l = S.enc.filter(o => (f.lixoEnc || []).includes(o.id) && !(o.fotos || []).includes(f.id));
    await DB.grava([['junta', 'fotos', f.id, { lixo: 0, lixoEnc: [] }], ...l.map(o => ['junta', 'encomendas', o.id, { fotos: [...(o.fotos || []), f.id] }])]);
  }
  let limpou = false; const limpa = async () => { if (limpou || DB.demo || !navigator.onLine) return; limpou = true; for (const f of S.lixo.filter(f => Date.now() - f.lixo > PRAZO * DIA)) try { await N.apaga(f); } catch (e) { console.warn('lixeira', e.message); break; } };
  const ouve = () => DB.ouve('fotos', l => { S.lixo = l.filter(f => f.lixo > 0).sort((a, b) => b.lixo - a.lixo); if ($('#lxL')) lixH(); limpa(); }, ['lixo', '>=', 1]);
  const lixH = () => { const l = S.lixo; folha('Lixeira', l.length ? `<p class="peq">Cada foto fica aqui ${PRAZO} dias. Depois some de vez.</p><div class="lista" id="lxL">${l.map(f => `<div class="li"><span class="mi-f">${img(f)}</span><span class="li-t"><b>${esc(f.legenda || 'Foto de ' + dBr(f.em))}</b><small>${resta(f) ? `some em ${pl(resta(f), 'dia', 'dias')}` : 'some hoje'}</small></span><button class="b" data-a="lxVolta" data-id="${f.id}">Recuperar</button></div>`).join('')}</div>` : `<div id="lxL">${vazio('Lixeira vazia', `A foto que você apagar fica aqui ${PRAZO} dias.`)}</div>`, l.length ? '<button class="b perigo larga seg" data-seg="lxTudo">Segure para apagar tudo de vez</button>' : '', 'alta'); };
  A.lixeira = lixH;
  A.lxVolta = async b => { const f = S.lixo.find(x => x.id === b.dataset.id); if (!f) return; b.disabled = true; try { await volta(f); toast('Foto de volta', 'ok'); pinta(); } catch (e) { console.error(e); b.disabled = false; toast('Não consegui recuperar. Confira a internet.', 'erro'); } };
  A.lxTudo = async () => { const l = [...S.lixo]; let n = 0; for (const f of l) try { await N.apaga(f); n++; } catch { break; } n === l.length ? toast(`${pl(n, 'foto apagada', 'fotos apagadas')} de vez`, 'ok') : toast('Não consegui apagar todas. Confira a internet.', 'erro'); if (!$('#folha').hidden) lixH(); };

  // ---------- álbum por link ----------
  const PZ = [['7', '7 dias'], ['30', '30 dias'], ['90', '3 meses'], ['0', 'Até eu tirar']], linkA = c => { const u = new URL(DB.demo ? '../fotos/album.html?demo' : `../fotos/album.html#${DB.bid}.${c}`, document.baseURI); return (u.origin === 'https://hrmarmoresegranitos5-jpg.github.io' ? 'https://hrsmart.app.br' + u.pathname.replace(/^\/hrsmart/, '') + u.search + u.hash : u.href); }, ateT = a => a.venceu ? 'venceu' : a.ate ? `vale até ${new Date(a.ate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}` : 'sem prazo'; let AL = [], esc1 = [];
  A.escAlbum = () => {
    esc1 = [...(S.sel || [])].map(i => S.fotos.find(f => f.id === i)).filter(Boolean); if (!esc1.length) return toast('Toque nas fotos que você quer', 'aviso'); if (!DB.demo && esc1.some(f => !f.nuvem)) return toast('Espere essas fotos terminarem de subir', 'aviso');
    folha('Álbum por link', `<div class="gal gm">${esc1.slice(0, 8).map(f => `<span>${img(f)}</span>`).join('')}</div><form data-f="album">${campo('nome', 'Nome do álbum', '', 'maxlength="60" required placeholder="Ex.: Modelos de festa"')}<fieldset><legend>Quanto tempo fica no ar</legend>${opc('dias', PZ, '30')}</fieldset><label class="ace"><input type="checkbox" name="ok"><span>Quem aparece nas fotos deixou mostrar, ou não aparece ninguém</span></label></form><p class="peq">Quem tiver o link vê só ${esc1.length > 1 ? `estas ${esc1.length} fotos` : 'esta foto'}. Você tira do ar quando quiser.</p>`, '<button class="b" data-a="fecha">Cancelar</button><button class="b pri" data-a="envia">Criar link</button>', 'alta');
  };
  F.album = async f => {
    if (!f.ok.checked) return toast('Confirme que as pessoas deixaram', 'erro'); const l = S.loja, d = { nome: f.nome.value.trim(), dias: +f.dias.value, ids: esc1.map(x => x.id), autorizado: true, marca: { nome: l.nome, sub: l.sub, whatsapp: l.whatsapp, instagram: l.instagram, cor: l.cor, amb: l.amb, logo: l.logo } }; if (!d.nome) return toast('Dê um nome ao álbum', 'erro');
    const b = $('#folha footer .pri'); b.disabled = true; try { const r = await N.criaAlbum(d); S.sel = null; pinta(); pronto({ cod: r.cod, nome: d.nome, ate: r.ate }); } catch (e) { console.error(e); b.disabled = false; toast(e.code === 'muitos' ? 'Você já tem 200 álbuns. Tire algum do ar antes.' : 'Não consegui criar. Confira a internet.', 'erro'); }
  };
  const pronto = a => { AL = [a, ...AL.filter(x => x.cod !== a.cod)]; folha('Álbum no ar', `<p><b>${esc(a.nome)}</b>, ${ateT(a)}.</p><p class="lnk">${esc(linkA(a.cod).replace(/^https?:\/\//, ''))}</p>${S.loja.whatsapp ? '<p class="peq">A cliente marca as fotos de que gostou e a resposta chega no seu WhatsApp.</p>' : '<p class="obs">Ponha seu WhatsApp em Ajustes para a cliente poder responder pelo álbum.</p>'}`, `<button class="b" data-a="alCopia" data-id="${a.cod}">${I.copia}Copiar link</button><button class="b verde" data-a="alManda" data-id="${a.cod}">${I.wa}Mandar</button>`, 'alta'); };
  const alDe = b => AL.find(x => x.cod === b.dataset.id); A.alCopia = b => copia(linkA(b.dataset.id)); A.alManda = b => { const a = alDe(b), t = `Oi! Separei estas fotos para você: *${a?.nome || 'álbum'}*. Toque no coração das que gostar.\n${linkA(b.dataset.id)}`; DB.demo ? toast('Na demonstração o WhatsApp não abre') : open(zap('', t), '_blank', 'noopener'); };
  const alH = () => folha('Álbuns por link', AL.length ? `<div class="lista" id="alL">${AL.map(a => { const c = S.fotos.find(f => f.id === a.capa); return `<div class="li al"><span class="mi-f">${c ? img(c) : I.fotos}</span><span class="li-t"><b>${esc(a.nome)}</b><small>${a.n ? pl(a.n, 'foto', 'fotos') + ', ' : ''}${ateT(a)}</small></span><span class="bts">${a.venceu ? '' : `<button class="b" data-a="alCopia" data-id="${a.cod}">Copiar</button><button class="b" data-a="alManda" data-id="${a.cod}">Mandar</button>`}<button class="b perigo seg" data-seg="alFim" data-id="${a.cod}">Segure para tirar do ar</button></span></div>`; }).join('')}</div>` : vazio('Nenhum álbum ainda', 'Na tela Fotos, toque em Escolher, marque as fotos e depois em Álbum.'), '', 'alta');
  A.albuns = async () => { folha('Álbuns por link', '<span class="osso g"></span>', '', 'alta'); try { AL = await N.albuns(); alH(); } catch (e) { console.error(e); if ($('#folha .osso')) folha('Álbuns por link', '<p>Não consegui ler agora. Confira a internet.</p>', '<button class="b pri" data-a="albuns">Tentar de novo</button>'); } };
  A.alFim = async b => { try { await N.tiraAlbum(b.dataset.id); AL = AL.filter(a => a.cod !== b.dataset.id); alH(); toast('Álbum fora do ar', 'ok'); } catch { toast('Não consegui tirar. Confira a internet.', 'erro'); } };
  return { libera, card, joga, ouve, MAXA };
}
