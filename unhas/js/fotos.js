// Catálogo com várias fotos por trabalho. A foto principal fica no item da galeria; as outras são documentos da mesma coleção
// com `pai` e `pos` e SEM `ordem`: por isso não entram na lista (que pede `ordem`) e só são baixadas quando alguém abre o trabalho.
import * as C from './core.js?v=53';
const { $, esc, plural, novoId, I, toast } = C;
export const PRINCIPAIS = ['ordem', '>=', -1e9], MAX = 8;

export function ligar({ S, A, DB, folha, fecha, falhou, vivos, abreG, fila }) {
  let X = { id: '', l: [], sel: '' }, PD = [];
  const g = () => S.galeria.find(x => x.id === X.id), nova = (pai, img, pos) => ['set', 'galeria', novoId(), { pai, img, pos }];
  const extras = async id => (await DB.lista('galeria', ['pai', '==', id])).sort((a, b) => a.pos - b.pos), prox = l => Math.max(-1, ...l.map(x => x.pos)) + 1;
  const pinta = () => {
    const e = $('#gF'), m = g(); if (!e || !m) return; const n = X.l.length + 1, foto = X.l.find(f => f.id === X.sel);
    const im = $('.fgal>img'); if (im) im.src = foto ? foto.img : m.img;
    e.innerHTML = `<p class="gf-t"><b>${plural(n, 'foto', 'fotos')}</b><span>A cliente passa uma por uma</span></p><div class="gf-l"><button type="button" data-a="gfSel" data-id="" class="${foto ? '' : 'on'}" aria-label="Foto principal"><img src="${esc(m.img)}" alt=""><em>Principal</em></button>${X.l.map((f, i) => `<button type="button" data-a="gfSel" data-id="${f.id}" class="${f.id === X.sel ? 'on' : ''}" aria-label="Foto ${i + 2}"><img src="${esc(f.img)}" alt=""></button>`).join('')}${n < MAX ? `<label class="add">${I.add}<small>Mais fotos</small><input type="file" accept="image/*" multiple data-up="galmais" aria-label="Pôr mais fotos"></label>` : ''}</div>${foto ? '<div class="linha"><button type="button" class="b" data-a="gfTira">Tirar esta foto</button><button type="button" class="b" data-a="gfPrim">Usar como principal</button></div>' : n < MAX && S.galeria.length > 1 ? '<button type="button" class="lk" data-a="gfJunta">Juntar com outra foto do catálogo</button>' : ''}`;
  };
  const abre = async id => { X = { id, l: [], sel: '' }; pinta(); if (!g()?.nf) return; try { const l = await extras(id); if (X.id === id) { X.l = l; pinta(); } } catch (e) { falhou(e); } };
  A.gfSel = b => { X.sel = b.dataset.id; pinta(); };
  A.gfTira = async b => { b.disabled = true; const id = X.sel, l = X.l.filter(f => f.id !== id); await DB.grava([['del', 'galeria', id], ['junta', 'galeria', X.id, { nf: l.length }]]); X.l = l; X.sel = ''; pinta(); toast('Foto tirada', 'ok'); };
  A.gfPrim = async b => { b.disabled = true; const f = X.l.find(x => x.id === X.sel), m = g(), velha = m.img; await DB.grava([['junta', 'galeria', X.id, { img: f.img }], ['junta', 'galeria', f.id, { img: velha }]]); m.img = f.img; f.img = velha; X.sel = ''; pinta(); toast('Foto principal trocada', 'ok'); };
  const reduz = async (arqs, faz) => { let ruim = 0; for (const [i, a] of arqs.entries()) { if (arqs.length > 1) toast(`Salvando foto ${i + 1} de ${arqs.length}…`); let img; try { img = await C.reduzFoto(a, 900, .74); } catch { ruim++; continue; } await faz(img, i); } return ruim; };
  const fim = (ok, ruim) => toast(ruim ? `${plural(ok, 'foto salva', 'fotos salvas')}, ${ruim} não abriu` : plural(ok, 'foto salva', 'fotos salvas'), ruim ? 'erro' : 'ok');
  // mais fotos no trabalho que está aberto
  const mais = async files => {
    const id = X.id, cabe = MAX - 1 - X.l.length, l = [...files].slice(0, cabe), ruim = await reduz(l, async img => { const op = nova(id, img, prox(X.l)); await DB.grava([op, ['junta', 'galeria', id, { nf: X.l.length + 1 }]]); X.l = [...X.l, { id: op[2], ...op[3] }]; if (X.id === id) pinta(); });
    files.length > cabe ? toast(`Cabem ${MAX} fotos em cada trabalho`, 'aviso') : fim(l.length - ruim, ruim);
  };
  // fotos novas pelo botão do catálogo: uma abre direto; várias perguntam se são do mesmo trabalho
  const sobe = async (arqs, junto) => {
    let n = Math.max(-1, ...S.galeria.map(x => x.ordem)), pai = '', k = 0; const novas = [], l = junto ? arqs.slice(0, MAX) : arqs;
    const ruim = await reduz(l, async img => { if (junto && pai) { await DB.grava([nova(pai, img, k++), ['junta', 'galeria', pai, { nf: k }]]); return; } const id = novoId(); await DB.grava([['set', 'galeria', id, { img, legenda: '', ordem: ++n }]]); novas.push(id); pai = id; });
    fim(l.length - ruim, ruim); if (junto && arqs.length > MAX) toast(`Cabem ${MAX} fotos em cada trabalho. As outras ficaram de fora`, 'aviso'); if (novas.length) setTimeout(() => $('#folha').hidden && fila(novas), 350);
  };
  const pega = files => { PD = [...files].slice(0, 20); if (PD.length === 1) return sobe(PD, false); folha(`${PD.length} fotos`, `<p>São do mesmo trabalho ou de trabalhos diferentes?</p><div class="gf-l">${PD.slice(0, 8).map(f => `<span><img src="${URL.createObjectURL(f)}" alt=""></span>`).join('')}</div>`, `<button class="b" data-a="gfSobe" data-j="">Cada foto é um trabalho</button><button class="b pri" data-a="gfSobe" data-j="1">É o mesmo trabalho</button>`); document.querySelectorAll('#folha .gf-l img').forEach(i => i.onload = () => URL.revokeObjectURL(i.src)); };
  A.gfSobe = b => { const l = PD; PD = []; fecha(); return sobe(l, !!b.dataset.j); };
  // junta um item que já estava no catálogo: a foto dele passa para este trabalho e o item antigo sai
  A.gfJunta = () => { const m = g(), l = S.galeria.filter(x => x.id !== m.id).sort((a, b) => a.ordem - b.ordem); folha('Juntar fotos', `<p class="mut">Toque na foto que também é de ${esc(m.legenda || 'este trabalho')}. Ela sai da lista e passa para dentro dele, com o preço e a descrição daqui.</p><div class="gf-l">${l.map(x => `<button data-a="gfUne" data-id="${x.id}" aria-label="${esc(x.legenda || 'Foto sem nome')}"><img src="${esc(x.img)}" alt="">${x.legenda ? `<small>${esc(x.legenda)}</small>` : ''}</button>`).join('')}</div>`, '<button class="b" data-a="gfVolta">Voltar</button>'); };
  A.gfVolta = () => abreG(X.id);
  A.gfUne = async b => {
    const id = X.id, o = S.galeria.find(x => x.id === b.dataset.id); if (S.ags.some(a => vivos(a) && a.servicos?.includes('cat_' + o.id))) return toast('Tem cliente marcada com esta foto. Junte depois do atendimento.', 'erro'); b.disabled = true;
    const dele = o.nf ? await extras(o.id) : [], p = prox(X.l); if (X.l.length + dele.length + 2 > MAX) { b.disabled = false; return toast(`Cabem ${MAX} fotos em cada trabalho`, 'erro'); }
    await DB.grava([nova(id, o.img, p), ...dele.map((f, i) => ['junta', 'galeria', f.id, { pai: id, pos: p + 1 + i }]), ['del', 'galeria', o.id], ['junta', 'galeria', id, { nf: X.l.length + dele.length + 1 }]]);
    S.galeria = S.galeria.filter(x => x.id !== o.id).map(x => x.id === id ? { ...x, nf: X.l.length + dele.length + 1 } : x); toast('Fotos juntas', 'ok'); abreG(id);
  };
  return { abre, mais, pega, extras };
}
