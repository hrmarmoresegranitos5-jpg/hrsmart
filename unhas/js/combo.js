// Combos (serviços feitos na mesma visita por um preço só) e de onde vem o dinheiro por área.
// Combo é um serviço comum do grupo "Combos" com `de` (ids), `areas` e `ret` (volta por área): agenda, site, caixa e preço funcionam sem regra nova.
import * as C from './core.js?v=59';
import { RM, areaDe } from './ramos.js?v=59';
const { $, esc, brl, num, cent, dur, hoje, soma, novoId, toast } = C;
export const NOME_AREA = { unhas: 'Unhas', sob: 'Sobrancelhas', cil: 'Cílios', olhar: 'Cuidados do rosto', geral: 'Outros' };

export function ligar({ S, A, F, folha, fecha, erro, DB, din, inp, sel, chave, segura, completa }) {
  let K;
  const simples = () => S.servicos.filter(s => !s.de).sort((a, b) => a.ordem - b.ordem), partes = () => K.de.map(id => S.svTodos.find(s => s.id === id)).filter(Boolean);
  const conta = () => { const p = partes(); return { soma: cent(p.reduce((t, s) => t + (+s.preco || 0), 0)), min: p.reduce((t, s) => t + (+s.min || 30), 0), sem: p.some(s => !(s.preco > 0)) }; };
  const pinta = () => { const c = conta(), v = num($('#fCo').preco.value), d = cent(c.soma - v), e = $('#coR'); e.innerHTML = K.de.length < 2 ? '<p class="mut">Marque pelo menos dois serviços.</p>' : `<div class="visor"><span>Separado, ${dur(c.min)}</span><b>${c.sem ? 'falta preço' : brl(c.soma)}</b></div>${v > 0 && !c.sem ? `<p class="${d > 0 ? 'eco' : 'mut'}">${d > 0 ? `A cliente economiza ${brl(d)}. Isso aparece no seu site.` : d < 0 ? 'O combo está mais caro que os serviços separados.' : 'Mesmo preço dos serviços separados.'}</p>` : ''}`; };
  A.combo = b => {
    const s = S.svTodos.find(x => x.id === b?.dataset?.id); K = { id: s?.id || '', de: [...(s?.de || [])], mexeu: !!s }; const gs = [...new Set(simples().map(x => x.grupo || 'Outros'))];
    folha(s ? 'Editar combo' : 'Novo combo', `<form data-f="combo" id="fCo">${gs.map(g => `<fieldset><legend>${esc(g)}</legend><div class="chips">${simples().filter(x => (x.grupo || 'Outros') === g).map(x => `<label><input type="checkbox" name="de" value="${x.id}" ${K.de.includes(x.id) ? 'checked' : ''}><span>${esc(x.nome)}</span></label>`).join('')}</div></fieldset>`).join('')}<div id="coR"></div><div class="par2">${din('preco', 'Preço do combo', s?.preco)}${sel('min', 'Tempo', s?.min || 60, Array.from({ length: 16 }, (_, i) => [(i + 1) * 30, dur((i + 1) * 30)]))}</div>${inp('nome', 'Nome do combo', s?.nome, 'maxlength="60" placeholder="Ex.: Unhas e sobrancelha"')}${chave('name="online"', s ? s.online : true, 'Aparece na agenda online')}</form>${s ? `<button type="button" class="b" data-a="desSv" data-id="${s.id}">Só desativar</button>${segura('apagaSv', s.id, 'Apagar combo')}` : ''}`, '<button class="b pri" form="fCo">Salvar combo</button>');
    const f = $('#fCo'); f.nome.addEventListener('input', () => K.mexeu = true);
    f.addEventListener('change', e => { if (e.target.name === 'de') { const v = e.target.value; K.de = e.target.checked ? [...K.de, v] : K.de.filter(x => x !== v); f.min.value = Math.min(480, Math.ceil(Math.max(30, conta().min) / 30) * 30); if (!K.mexeu) f.nome.value = partes().map((x, i) => i ? x.nome[0].toLowerCase() + x.nome.slice(1) : x.nome).join(' + ').slice(0, 60); } });
    f.addEventListener('input', pinta); f.addEventListener('change', pinta); pinta();
  };
  F.combo = async (d, f) => {
    const p = partes(), nome = d.get('nome').trim(), v = cent(num(d.get('preco'))); if (p.length < 2) erro(null, 'Marque pelo menos dois serviços'); if (!(v > 0)) erro(f.preco, 'Coloque o preço do combo'); if (nome.length < 2) erro(f.nome, 'Dê um nome ao combo');
    const id = K.id || 'combo_' + novoId().slice(0, 16), ret = {}; p.forEach(s => { const a = areaDe(s) || 'geral'; ret[a] = Math.max(ret[a] || 0, +s.retorno || 0); });
    await DB.grava([['junta', 'servicos', id, { nome, grupo: 'Combos', de: p.map(s => s.id), areas: Object.keys(ret), ret, preco: v, min: +d.get('min'), retorno: Math.min(...Object.values(ret).filter(Boolean), 999) % 999, desc: p.map(s => s.nome).join(', ').slice(0, 140), online: d.has('online'), ordem: S.svTodos.find(s => s.id === id)?.ordem ?? Math.min(0, ...S.svTodos.map(s => +s.ordem || 0)) - 1 }], ...(K.id ? completa(id, v) : [])]);
    fecha(); toast('Combo salvo', 'ok');
  };
  // quanto entrou por área em 90 dias e por hora de atendimento; o combo se divide pelo preço de cada serviço dele
  function porArea() {
    if (!RM.areas) return ''; const o = {}, h = hoje(), de = soma(h, -90), acha = id => S.svTodos.find(s => s.id === (String(id).startsWith('cat_') ? S.galeria.find(g => 'cat_' + g.id === id)?.sv : id)), poe = (k, v, m, n) => { const x = o[k] = o[k] || { v: 0, m: 0, n: 0 }; x.v += v; x.m += m; x.n += n; };
    for (const a of S.ags) if (a.status === 'atendido' && a.data >= de && a.data <= h) (a.itens || []).forEach((i, n) => { const s = acha(a.servicos?.[n]), ps = s?.de?.map(id => S.svTodos.find(x => x.id === id)).filter(Boolean); if (ps?.length) { const t = ps.reduce((q, x) => q + (+x.preco || 1), 0), tm = ps.reduce((q, x) => q + (+x.min || 30), 0); ps.forEach(x => poe(areaDe(x) || 'geral', i.preco * (+x.preco || 1) / t, s.min * (+x.min || 30) / tm, 1)); } else poe(areaDe(s) || 'geral', i.preco, +i.min || +s?.min || 30, 1); });
    const l = Object.entries(o).sort((a, b) => b[1].v - a[1].v), t = l.reduce((q, x) => q + x[1].v, 0); if (!t) return ''; const mh = l.filter(x => x[1].n > 2).sort((a, b) => b[1].v / b[1].m - a[1].v / a[1].m)[0];
    return `<section class="cx" id="porArea"><h2>De onde vem o dinheiro <small>90 dias</small></h2>${l.map(([k, x]) => `<div class="bar"><span>${NOME_AREA[k]} <small>${Math.round(x.v / t * 100)}%, ${brl(cent(x.v / x.m * 60))} por hora</small></span><b>${brl(cent(x.v))}</b><i style="width:${x.v / l[0][1].v * 100}%"></i></div>`).join('')}${mh && l.length > 1 ? `<p class="mut">Rende mais por hora: <b>${NOME_AREA[mh[0]]}</b>. A conta usa o tempo marcado de cada serviço, sem o material.</p>` : ''}</section>`;
  }
  return { porArea };
}
