/* Cada churrascaria serve de um jeito: só churrasco inteiro e meio, self-service, prato feito, tábuas, espetos, marmitas.
   O dono liga o que a casa serve. Desligar guarda os produtos em S.guardados (some do cardápio, do garçom, do caixa e do servidor) e religar devolve no mesmo lugar.
   Churrasco inteiro e meio: carnes com preço próprio em cada tamanho e o que acompanha, tudo escolhido pelo dono. Os produtos do cardápio são refeitos a partir de S.loja.churrasco. */
window.PCServe = (() => {
  const T = [['churrasco', 'Churrasco inteiro e meio', 'O cliente escolhe o tamanho e a carne.', ['Churrasco', 'Porções extras']], ['self', 'Self-service', 'Por quilo, preço fixo ou os dois.', null], ['pf', 'Prato feito (PF)', 'Pratos prontos com carne e acompanhamento.', ['Prato feito', 'Pratos']],
    ['tabuas', 'Tábuas', 'Para dividir na mesa.', ['Na tábua']], ['espetos', 'Espetos', 'Vendidos por unidade.', ['Espetos']], ['marmitas', 'Marmitas', 'Avulsas e no plano do mês.', ['Marmitas']]];
  const EX = { carnes: [['Boi', 70, 38, 1], ['Porco', 65, 35, 1], ['Linguiça', 60, 32, 1], ['Carneiro', 80, 43, 1], ['Misto (um pouco de cada)', 72, 39, 1]], acomp: [['Arroz', 1], ['Feijão tropeiro', 1], ['Vinagrete', 1], ['Mandioca frita', 1], ['Salada', 1], ['Farofa', 0]], serve: ['2 a 3 pessoas', '1 a 2 pessoas'] };
  const TAM = [[/^churrasco inteiro$/i, 'ch1', 'Churrasco inteiro', 'c25', 30], [/^meio churrasco$/i, 'ch2', 'Meio churrasco', 'c12', 16]], r2 = v => Math.round(v * 100) / 100, copia = o => JSON.parse(JSON.stringify(o));
  const todos = () => [...S.produtos, ...(S.guardados || [])], acha = k => todos().find(p => TAM[k][0].test(p.nome));
  const on = id => { const t = T.find(x => x[0] === id), v = (S.loja.serve || {})[id]; if (v === false) return false; return id === 'self' ? true : id === 'churrasco' ? !!(acha(0) || acha(1)) : S.produtos.some(p => t[3].includes(p.cat)); };

  // config guardada, ou lida dos produtos que a loja já tinha
  function cfg() {
    if (S.loja.churrasco) return S.loja.churrasco; const a = acha(0), b = acha(1); if (!a && !b || (a || b).id.startsWith('ch')) return copia(EX); // exemplo: sem config guardada, vale a lista do exemplo
    const pr = (p, n) => { const o = p && p.grupos[0] && p.grupos[0].opcoes.find(x => x.nome === n); return o ? r2(p.preco + (o.preco || 0)) : 0; }, ns = [...new Set([a, b].flatMap(p => p && p.grupos[0] ? p.grupos[0].opcoes.map(o => o.nome) : []))];
    const s = p => ((p && (p.curto + ' ' + p.desc).match(/Serve (\d+ a \d+ pessoas)/i)) || [])[1] || '';
    return { carnes: ns.map(n => [n, pr(a, n), pr(b, n), 1]), acomp: ((a || b).acomp || []).map(n => [n, 1]), serve: [s(a) || EX.serve[0], s(b) || EX.serve[1]] };
  }
  // monta os dois produtos; tamanho sem nenhuma carne com preço não aparece
  function produtos(C, antes = () => null) {
    const ac = C.acomp.filter(x => x[1]).map(x => x[0]);
    return TAM.map(([, id, nome, foto, custo], k) => {
      const l = C.carnes.filter(c => c[3] && c[1 + k] > 0); if (!l.length) return null; const min = Math.min(...l.map(c => c[1 + k])), v = antes(k) || {};
      return { id, nome, cat: 'Churrasco', setor: 'churrasqueira', esgotado: false, naoRemove: false, foto: 'fotos/churr/' + foto + '.jpg', precoDe: 0, selo: k ? '' : '+ Pedido', destaque: true, custo, ...v, preco: min, desc: 'Serve ' + C.serve[k] + '. Escolha a carne.', curto: 'Serve ' + C.serve[k] + ' · ' + l.map(c => c[0].replace(/ \(.*/, '').toLowerCase()).join(', '), acomp: ac, removiveis: [...ac],
        grupos: [{ nome: 'Qual carne?', min: 1, max: 1, cheio: 1, opcoes: l.map(c => ({ nome: c[0], preco: r2(c[1 + k] - min) })) }] };
    }).filter(Boolean);
  }
  const exemplo = () => produtos(copia(EX));
  function refaz() {
    const C = S.loja.churrasco, ant = [acha(0), acha(1)], onde = S.produtos.findIndex(p => TAM.some(t => t[0].test(p.nome))), nv = produtos(C, k => ant[k]);
    S.guardados = (S.guardados || []).filter(p => !TAM.some(t => t[0].test(p.nome))); S.produtos = S.produtos.filter(p => !TAM.some(t => t[0].test(p.nome))); S.produtos.splice(Math.max(0, onde), 0, ...nv);
  }
  function liga(id, v) {
    const t = T.find(x => x[0] === id); S.guardados = S.guardados || [];
    if (id === 'churrasco' && v && !acha(0) && !acha(1)) { S.loja.churrasco = cfg(); refaz(); }
    if (t[3]) {
      if (v) { const vem = S.guardados.filter(p => t[3].includes(p.cat)).sort((a, b) => a._i - b._i); S.guardados = S.guardados.filter(p => !vem.includes(p)); vem.forEach(p => { const i = Math.min(p._i, S.produtos.length); delete p._i; S.produtos.splice(i, 0, p); }); }
      else { S.produtos.forEach((p, i) => { if (t[3].includes(p.cat)) S.guardados.push({ ...p, _i: i }); }); S.produtos = S.produtos.filter(p => !t[3].includes(p.cat)); }
    }
    if (id === 'marmitas') S.loja.modulos = { ...Object.fromEntries(MODS_PC.map(x => [x[0], modOn(x[0])])), marmitas: v };
    if (id === 'self' && !v && ui.self) ui.self.on = false;
    S.loja.serve = { ...(S.loja.serve || {}), [id]: v }; log((v ? 'Ligou: ' : 'Desligou: ') + t[1]);
  }
  function troca(el, id) {
    if (!el.checked && T.filter(t => on(t[0])).length === 1) { el.checked = true; return toast('Deixe pelo menos um ligado'); }
    const v = el.checked, lab = el.closest('.fn'); lab.classList.toggle('on', v); toast(T.find(t => t[0] === id)[1] + (v ? ': ligado' : ': desligado')); setTimeout(() => { const y = scrollY; liga(id, v); save(); requestAnimationFrame(() => scrollTo(0, y)); }, 350);
  }
  const linhas = () => T.map(([id, nm, x]) => `<label class="fn sv ${on(id) ? 'on' : ''}"><span class="fn-t"><b>${nm}</b><small>${x}</small></span><input type="checkbox" class="fn-in" ${on(id) ? 'checked' : ''} onchange="PCServe.troca(this,'${id}')" aria-label="${nm}"><span class="fn-sw" aria-hidden="true"><i></i></span></label>`).join('');
  const din = v => v > 0 ? v.toFixed(2).replace('.', ',') : '';
  function painel() {
    const C = cfg(); return `<div class="card fn-card"><h3>O que a casa serve</h3><p class="mut small" style="margin-top:0">Ligue só o que você vende. O resto some do cardápio, do garçom e do caixa, sem apagar nada.</p>${linhas()}</div>
    ${on('churrasco') ? `<div class="card" id="chc"><h3>Churrasco inteiro e meio</h3><p class="mut small" style="margin-top:0">Preço de cada carne. Deixe em branco o tamanho que você não vende.</p>
      <div class="cht"><span></span><small>Inteiro</small><small>Meio</small><span></span>${C.carnes.map((c, i) => `<label class="opt"><input type="checkbox" class="hr-chave3d" data-ca="${i}" ${c[3] ? 'checked' : ''}> ${esc(c[0])}</label><input inputmode="decimal" data-p1="${i}" value="${din(c[1])}" aria-label="${esc(c[0])}, inteiro"><input inputmode="decimal" data-p2="${i}" value="${din(c[2])}" aria-label="${esc(c[0])}, meio"><button class="btn sm" onclick="PCServe.tira('carnes',${i})" aria-label="Tirar ${esc(c[0])}">×</button>`).join('')}</div>
      <button class="btn" style="margin-top:8px;min-height:44px" onclick="PCServe.nova('carnes')">+ Outra carne</button>
      <div class="g2" style="margin-top:12px"><label class="small mut">Inteiro serve<input id="chs1" value="${esc(C.serve[0])}" maxlength="24"></label><label class="small mut">Meio serve<input id="chs2" value="${esc(C.serve[1])}" maxlength="24"></label></div>
      <h3 style="margin-top:16px">O que acompanha</h3><p class="mut small" style="margin-top:0">Marque o que vai junto. O cliente ainda pode tirar o que não quiser.</p>
      <div class="row" style="flex-wrap:wrap">${C.acomp.map((a, i) => `<label class="cha"><input type="checkbox" data-ac="${i}" ${a[1] ? 'checked' : ''}><span>${esc(a[0])}</span></label>`).join('')}<button class="btn" style="min-height:44px" onclick="PCServe.nova('acomp')">+ Outro</button></div>
      <button class="btn acc hr-bt3d" style="width:100%;min-height:52px;margin-top:14px" onclick="PCServe.salvar()">Salvar churrasco</button></div>` : ''}`;
  }
  // o que está digitado na tela, mesmo sem salvar
  function tela() {
    const C = copia(cfg()), q = s => [...document.querySelectorAll('#chc ' + s)]; if (!q('').length && !document.querySelector('#chc')) return C;
    q('[data-ca]').forEach(e => { C.carnes[+e.dataset.ca][3] = e.checked ? 1 : 0; }); q('[data-p1]').forEach(e => { C.carnes[+e.dataset.p1][1] = r2(pdec(e.value)); }); q('[data-p2]').forEach(e => { C.carnes[+e.dataset.p2][2] = r2(pdec(e.value)); }); q('[data-ac]').forEach(e => { C.acomp[+e.dataset.ac][1] = e.checked ? 1 : 0; });
    C.serve = [$('#chs1').value.trim() || EX.serve[0], $('#chs2').value.trim() || EX.serve[1]]; return C;
  }
  function grava(C, msg) {
    const l = C.carnes.filter(c => c[3]); if (!l.some(c => c[1] > 0 || c[2] > 0)) return toast('Coloque o preço de pelo menos uma carne'); const s = l.find(c => !(c[1] > 0) && !(c[2] > 0)); if (s) return toast('Falta o preço: ' + s[0]);
    const m = l.find(c => c[1] > 0 && c[2] >= c[1]); if (m) return toast('Confira ' + m[0] + ': o meio está igual ou mais caro que o inteiro');
    comDono('Mudar o churrasco', () => { S.loja.churrasco = C; refaz(); log('Mudou o churrasco: carnes, preços ou acompanhamentos'); save(); toast(msg || 'Churrasco salvo. O cardápio já mudou'); });
  }
  function nova(k) {
    const C = tela(), carne = k === 'carnes'; modal(`<h3>${carne ? 'Outra carne' : 'Outro acompanhamento'}</h3><label class="f" for="chn">Nome</label><input id="chn" maxlength="28">${carne ? '<div class="g2"><label class="small mut">Preço do inteiro<input id="chp1" inputmode="decimal"></label><label class="small mut">Preço do meio<input id="chp2" inputmode="decimal"></label></div>' : ''}<button class="btn acc" style="width:100%;min-height:52px;margin-top:12px" id="chok">Adicionar</button>`);
    $('#chok').onclick = () => { const n = $('#chn').value.trim(); if (!n) return toast('Digite o nome'); if (C[k].some(x => semAc(x[0]).toLowerCase() === semAc(n).toLowerCase())) return toast('Esse já está na lista'); C[k].push(carne ? [n, r2(pdec($('#chp1').value)), r2(pdec($('#chp2').value)), 1] : [n, 1]); closeModal(); grava(C, n + ' entrou'); };
  }
  const tira = (k, i) => { const C = tela(), [x] = C[k].splice(i, 1); grava(C, x[0] + ' saiu'); };
  // sugestão por pessoas quando a casa vende churrasco: inteiro para cada 2, meio para quem sobra
  const calc = (n, add) => { const a = S.produtos.find(p => TAM[0][0].test(p.nome)), b = S.produtos.find(p => TAM[1][0].test(p.nome)); if (!a && !b) return false; if (a) add(a.id, Math.floor(n / 2)); if (b) add(b.id, a ? n % 2 : n); else if (n % 2) add(a.id, 1); add((S.produtos.find(p => /^refrigerante 2/i.test(p.nome)) || {}).id, Math.ceil(n / 3)); return true; };
  return { on, liga, troca, painel, tela, salvar: () => grava(tela()), nova, tira, cfg, exemplo, calc, T };
})();
