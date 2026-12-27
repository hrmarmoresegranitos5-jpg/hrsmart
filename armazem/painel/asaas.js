/* asaas.js — boleto + cobrança automática do Asaas no painel (Padrão HR Smart §1b).
   • Loja › Pagamentos: cartão "Boleto Asaas" com o passo a passo, teste e a chave liga/desliga
     (a chave só liga quando: conta conectada + regras salvas + teste aprovado).
   • Venda no carnê: gera os boletos sozinho (se ligado) antes de imprimir o carnê.
   • Ficha do cliente: situação de cada boleto, abrir, copiar a linha, mandar no WhatsApp, gerar de novo.
   • Recebeu no balcão: avisa o Asaas (para de cobrar). Cancelou a venda: cancela os boletos abertos.
   • "Pago" só quando o Asaas confirma (o painel pergunta ao servidor; o navegador nunca vê a chave). */
import { toast, confirmDialog, openSheet } from './ui.js';

let D = null, CFG = {}, CARNES = [], unsub = [], ultimaSinc = 0, sincAndando = false;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = n => (+n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dBr = s => String(s || '').slice(0, 10).split('-').reverse().join('/');
const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const PAGO = ['CONFIRMED', 'RECEIVED', 'RECEIVED_IN_CASH'];
const SIT = {
  PENDING: ['Aguardando', 'pend'], OVERDUE: ['Atrasado · Asaas cobrando', 'atr'], CONFIRMED: ['Pago · cai na conta em breve', 'ok'], RECEIVED: ['Pago', 'ok'],
  RECEIVED_IN_CASH: ['Recebido no balcão', 'ok'], DELETED: ['Boleto cancelado', 'x'], REFUNDED: ['Estornado', 'x'], REFUND_REQUESTED: ['Estorno pedido', 'x'],
  AWAITING_RISK_ANALYSIS: ['Em análise no Asaas', 'pend'], DUNNING_REQUESTED: ['Negativação pedida', 'atr'], DUNNING_RECEIVED: ['Pago (negativação)', 'ok'], CHARGEBACK_REQUESTED: ['Contestado', 'atr'],
};

/* ---------------- servidor ---------------- */
async function api(rota, corpo = {}) {
  let tok; try { tok = await D.token(); } catch { tok = null; }
  if (!tok) throw Object.assign(new Error('Entre no painel de novo.'), { codigo: 'login' });
  let r;
  try { r = await fetch('/api/asaas/' + rota, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify(corpo) }); }
  catch { throw Object.assign(new Error('Sem internet. Confira a conexão e tente de novo.'), { codigo: 'rede' }); }
  let d = null; try { d = await r.json(); } catch { /* não é JSON: servidor do Asaas ainda não publicado */ }
  if (!d) throw Object.assign(new Error('O servidor do Asaas não respondeu. Chame o suporte HR Smart.'), { codigo: 'servidor' });
  if (!r.ok || !d.ok) throw Object.assign(new Error(d.erro || 'Não deu certo. Tente de novo.'), { codigo: d.codigo || '' });
  return d;
}
const salvaCfg = dados => D.fs.setDoc(D.fs.doc(D.db, 'settings', 'asaas'), dados, { merge: true });
const pronto = () => !!(CFG.conectado && CFG.regrasOk && CFG.testeOk);
export const ativo = () => !!(CFG.ativo && CFG.conectado);

/* ---------------- cartão na Loja › Pagamentos ---------------- */
function lugarCartao() {
  const tab = document.getElementById('tab-dados'); if (!tab) return null;
  let c = document.getElementById('asCard'); if (c) return c;
  const g = [...tab.querySelectorAll('.lj-g')].find(d => /Pagamentos/.test(d.querySelector('b')?.textContent || ''));
  const alvo = g?.querySelector('.lj-c'); if (!alvo) return null;
  c = document.createElement('div'); c.id = 'asCard'; c.className = 'as-card'; alvo.appendChild(c);
  c.addEventListener('click', cliqueCartao); c.addEventListener('change', trocaChave);
  return c;
}
function pintaCartao() {
  const c = lugarCartao(); if (!c) return;
  const amb = CFG.ambiente === 'producao' ? 'Conta de verdade' : CFG.ambiente === 'teste' ? 'Conta de TESTE' : '';
  const estado = ativo() ? ['Ligado', 'ok'] : pronto() ? ['Pronto para ligar', 'pend'] : CFG.conectado ? ['Falta terminar', 'pend'] : ['Desligado', 'x'];
  const passo = (ok, t, d) => `<li class="${ok ? 'ok' : ''}"><i>${ok ? '✓' : ''}</i><span><b>${t}</b><small>${d}</small></span></li>`;
  c.innerHTML = `<div class="as-h"><span class="as-ic">🧾</span><span class="as-tx"><b>Boleto e cobrança automática</b><small>Asaas · boleto com Pix e lembretes no WhatsApp</small></span><span class="as-pill ${estado[1]}">${estado[0]}</span></div>
    <details class="as-aj"><summary>💡 Boleto Asaas · como funciona</summary><ul>
      <li>Na venda no carnê, cada parcela vira um <b>boleto oficial</b> (com QR Code Pix) no nome da loja.</li>
      <li>O <b>Asaas avisa e cobra o cliente sozinho</b> (WhatsApp, e-mail, SMS) antes e depois do vencimento.</li>
      <li>Quando o cliente paga, a parcela fica <b>paga aqui sozinha</b> — só depois que o Asaas confirma.</li>
      <li>Pagou no balcão? Toque em Receber como sempre: o painel avisa o Asaas e ele para de cobrar.</li>
      <li>Custos do Asaas (tabela padrão): R$ 1,99 por boleto pago e R$ 0,55 por aviso no WhatsApp. Confira na sua conta.</li></ul></details>
    <ol class="as-passos">
      ${passo(CFG.conectado, 'Conta Asaas conectada', CFG.conectado ? `${esc(CFG.conta?.nome || 'Conta')} · ${amb} · chave final ${esc(CFG.fim || '')}` : 'Cole a chave da sua conta Asaas')}
      ${passo(CFG.regrasOk, 'Regras da cobrança', CFG.regrasOk ? `Multa ${+CFG.multa || 0}% · juros ${+CFG.juros || 0}% ao mês${+CFG.desconto ? ` · desconto ${+CFG.desconto}% até o vencimento` : ''} · custo ${brl(custoParcela())} por parcela` : 'Multa, juros e desconto')}
      ${passo(CFG.testeOk, 'Teste aprovado', CFG.testeOk ? `Em ${dBr(CFG.testeEm)} · ${CFG.testeAmbiente === 'producao' ? 'conta de verdade' : 'conta de teste'}` : 'Um teste completo antes de ligar')}
    </ol>
    ${CFG.ambiente === 'teste' && CFG.conectado ? '<p class="as-av">⚠️ Conta de TESTE: os boletos não valem dinheiro. Para usar de verdade, conecte a chave da conta real e faça o teste de novo.</p>' : ''}
    <div class="as-acts"><button type="button" class="btn btn-soft" data-as-cfg>${CFG.conectado ? 'Ver e ajustar' : 'Configurar passo a passo'}</button>
      <label class="vf as-liga${pronto() ? '' : ' off'}"><span class="vf-tx"><b>Boleto Asaas ${ativo() ? 'ligado' : 'desligado'}</b><small>${pronto() ? 'Liga e desliga quando quiser' : 'Libera depois dos 3 passos'}</small></span><input type="checkbox" data-as-liga${ativo() ? ' checked' : ''}${pronto() ? '' : ' disabled'}><i class="vf-sw" aria-hidden="true"></i></label></div>`;
}
function cliqueCartao(e) { if (e.target.closest('[data-as-cfg]')) assistente(); }
async function trocaChave(e) {
  const x = e.target.closest('[data-as-liga],[data-as-liga2]'); if (!x) return;
  const quer = x.checked; x.disabled = true;
  try {
    if (quer && !pronto()) throw new Error('Termine os 3 passos antes de ligar.');
    if (!quer && !(await confirmDialog({ title: 'Desligar o boleto Asaas?', message: 'Vendas novas não geram mais boleto. Os boletos já emitidos continuam valendo e o Asaas continua cobrando; se precisar parar um, cancele na ficha do cliente.', confirmText: 'Desligar' }))) { x.checked = true; return; }
    await salvaCfg({ ativo: quer, ligadoEm: new Date().toISOString() });
    toast(quer ? 'Boleto Asaas ligado. As próximas vendas no carnê já saem com boleto.' : 'Boleto Asaas desligado.', { type: 'success' });
  } catch (err) { x.checked = !quer; toast(err.message || 'Não consegui salvar.', { type: 'error' }); }
  finally { x.disabled = !pronto(); }
}

/* ---------------- passo a passo ---------------- */
function assistente(inicio) {
  const PASSOS = ['Conta', 'Avisos', 'Chave', 'Regras', 'Teste'];
  let i = inicio ?? (CFG.testeOk ? 4 : CFG.regrasOk ? 4 : CFG.conectado ? 3 : 0), ult = null;
  openSheet({ title: 'Boleto Asaas · passo a passo', build(body, { close }) {
    const pinta = () => {
      const barra = `<div class="as-prog"><div class="as-prog-t"><b>Passo ${i + 1} de ${PASSOS.length} · ${PASSOS[i]}</b><span>${PASSOS.map((p, k) => `<i class="${k < i ? 'f' : k === i ? 'a' : ''}"></i>`).join('')}</span></div><div class="as-barra"><span style="width:${(i + 1) / PASSOS.length * 100}%"></span></div></div>`;
      const nav = (prox = 'Próximo', ok = true) => `<div class="as-nav">${i ? '<button type="button" class="secondary" data-as-v>← Voltar</button>' : '<span></span>'}${ok ? `<button type="button" class="primary" data-as-p>${prox}</button>` : ''}</div>`;
      let h = '';
      if (i === 0) h = `<div class="as-st"><h3>1. Abrir a conta no Asaas</h3>
        <ol class="as-lista"><li>Abra <b>asaas.com</b> (ou baixe o app <b>Asaas</b>) e toque em <b>Criar conta</b>. Use o <b>CNPJ da loja</b> (ou o seu CPF), seu e-mail e o celular.</li>
          <li>Confirme o e-mail e o código que chega no celular.</li>
          <li>Envie os documentos que o Asaas pedir (documento com foto e, se for CNPJ, os dados da empresa) e espere a <b>aprovação</b>. O Asaas avisa por e-mail.</li>
          <li>Cadastre uma <b>chave Pix</b> na conta Asaas (pode ser o CNPJ). É ela que coloca o QR Code Pix dentro do boleto.</li></ol>
        <a class="btn btn-soft as-link" href="https://www.asaas.com/onboarding/createAccount" target="_blank" rel="noopener">Criar conta no Asaas ↗</a>
        <p class="hint">Quer testar antes, sem documentos e sem dinheiro de verdade? Crie também uma conta de teste em <b>sandbox.asaas.com</b>. Os passos são os mesmos.</p></div>${nav('Já tenho conta')}`;
      if (i === 1) h = `<div class="as-st"><h3>2. Ligar os avisos ao cliente</h3>
        <p>Quem cobra é o Asaas. No site do Asaas, abra as <b>configurações de notificações</b> e deixe ligados, pelo menos:</p>
        <ul class="as-lista"><li>📲 <b>WhatsApp</b> e ✉️ <b>e-mail</b> — cobrança criada</li><li>⏰ alguns dias <b>antes do vencimento</b> e <b>no dia</b></li><li>⚠️ <b>em atraso</b> (o Asaas manda até 3 avisos)</li></ul>
        <p class="hint">Cada aviso no WhatsApp custa R$ 0,55 na tabela padrão do Asaas. Para o cliente receber no WhatsApp, o cadastro dele aqui precisa ter o celular; para boleto, o <b>CPF</b> e o <b>nome completo</b>.</p></div>${nav('Já liguei os avisos')}`;
      if (i === 2) h = `<div class="as-st"><h3>3. Conectar com a chave</h3>
        <p class="as-av">📱 <b>A chave não aparece no aplicativo do Asaas.</b> Ela só é gerada no <b>site</b>, pelo navegador (Chrome). O mais fácil é fazer isto no notebook, com o painel aberto ao lado.</p>
        <ol class="as-lista"><li>No navegador, entre em <b>asaas.com</b> com seu e-mail e senha (precisa ser o usuário <b>administrador</b> da conta). Ou toque no botão abaixo.</li>
          <li>Toque no <b>bonequinho</b> no canto de cima, à direita (menu do usuário) e abra <b>Integrações</b>.</li>
          <li>Em <b>Chaves de API</b>, toque em <b>Gerar nova chave de API</b> e copie a chave inteira (começa com <code>$aact_</code>).</li>
          <li>Volte aqui, cole no campo e toque em <b>Conectar</b>.</li></ol>
        <div class="as-links"><a class="btn btn-soft as-link" href="https://www.asaas.com/customerApiAccessToken/index" target="_blank" rel="noopener">Abrir a página da chave ↗</a><a class="linkbtn" href="https://sandbox.asaas.com/customerApiAccessToken/index" target="_blank" rel="noopener">Conta de teste ↗</a></div>
        <p class="hint">No celular, se o site abrir o aplicativo, volte e use o menu do Chrome › <b>Abrir no navegador</b> ou <b>Site para computador</b>. O Asaas mostra a chave <b>uma vez só</b>: copie na hora. Não precisa anotar em outro lugar: depois de conectar, o painel guarda trancada.</p>
        <label class="as-campo"><span>Chave de API do Asaas</span><input id="asChave" type="password" autocomplete="off" spellcheck="false" placeholder="$aact_prod_…  ou  $aact_hmlg_… (teste)"></label>
        <button type="button" class="primary" id="asCon">Conectar</button>
        <p class="hint">🔒 A chave vai direto para o servidor e fica guardada <b>trancada</b>; nem o painel consegue ver depois. Se alguém pegar seu celular, a chave não aparece.</p>
        <div id="asRes">${CFG.conectado ? resConta(ult || { ambiente: CFG.ambiente, conta: CFG.conta }) : ''}</div>
        ${CFG.conectado ? '<button type="button" class="linkbtn as-sai" id="asDes">Desconectar esta conta</button>' : ''}</div>${nav('Próximo', !!CFG.conectado)}`;
      if (i === 3) h = `<div class="as-st"><h3>4. Regras da cobrança</h3>
        <div class="as-regras">
          <label class="as-campo"><span>Multa por atraso (%)</span><input id="asMulta" type="number" min="0" max="2" step="0.1" inputmode="decimal" value="${CFG.regrasOk ? +CFG.multa || 0 : 2}"><small>Máximo 2% (Código de Defesa do Consumidor)</small></label>
          <label class="as-campo"><span>Juros por mês de atraso (%)</span><input id="asJuros" type="number" min="0" max="1" step="0.1" inputmode="decimal" value="${CFG.regrasOk ? +CFG.juros || 0 : 1}"><small>Até 1% ao mês</small></label>
          <label class="as-campo"><span>Desconto para pagar até o vencimento (%)</span><input id="asDesc" type="number" min="0" max="50" step="0.5" inputmode="decimal" value="${+CFG.desconto || 0}"><small>0 = sem desconto</small></label>
        </div>
        <p class="as-sub">Quanto o Asaas cobra da loja <small>(confira na sua conta Asaas › Taxas)</small></p>
        <div class="as-regras">
          <label class="as-campo"><span>Por boleto ou Pix recebido (R$)</span><input id="asTaxa" type="number" min="0" max="20" step="0.01" inputmode="decimal" value="${CFG.taxaBoleto ?? 1.99}"></label>
          <label class="as-campo"><span>Por aviso no WhatsApp (R$)</span><input id="asTaxaZap" type="number" min="0" max="5" step="0.01" inputmode="decimal" value="${CFG.taxaAviso ?? 0.55}"></label>
          <label class="as-campo"><span>Avisos de WhatsApp por parcela (média)</span><input id="asAvisos" type="number" min="0" max="10" step="1" inputmode="numeric" value="${CFG.avisosParcela ?? 2}"></label>
        </div>
        <p class="as-av">⚖️ A taxa do boleto <b>não pode ser cobrada à parte</b> do cliente (Código de Defesa do Consumidor). Ela já deve estar no <b>preço a prazo</b> da peça. O painel mostra quanto ela custa em cada venda e desconta no lucro.</p>
        <label class="checkline"><input type="checkbox" id="asAuto"${CFG.autoVenda === false ? '' : ' checked'}> Gerar os boletos sozinho em toda venda no carnê</label>
        <p class="hint">Exemplo de parcela de R$ 100,00 paga 10 dias atrasada: <b id="asEx"></b></p><p class="hint">Custo do Asaas para a loja em cada parcela: <b id="asExT"></b></p></div>${nav('Salvar e continuar')}`;
      if (i === 4) h = `<div class="as-st"><h3>5. Testar e ligar</h3>
        <p>${CFG.ambiente === 'producao' ? 'O teste cria um boleto de R$ 5,00 para a própria loja e <b>cancela na hora</b> (não custa nada). Assim a gente confirma que a conta emite boleto.' : 'Na conta de teste, o teste cria um boleto de R$ 5,00, <b>simula o pagamento</b> e confere se o Asaas confirmou.'}</p>
        <button type="button" class="primary" id="asTeste">${CFG.testeOk ? 'Fazer o teste de novo' : 'Fazer o teste'}</button>
        <ul class="as-check" id="asChk">${CFG.testeOk ? `<li class="ok">✓ Teste aprovado em ${dBr(CFG.testeEm)}</li>` : ''}</ul>
        <div class="as-final${pronto() ? '' : ' off'}"><label class="vf"><span class="vf-ic">🧾</span><span class="vf-tx"><b>Ligar boleto Asaas</b><small>${pronto() ? 'Tudo pronto. Pode ligar.' : 'Libera quando o teste passar.'}</small></span><input type="checkbox" data-as-liga2${ativo() ? ' checked' : ''}${pronto() ? '' : ' disabled'}><i class="vf-sw" aria-hidden="true"></i></label></div></div>${nav('Concluir')}`;
      body.innerHTML = barra + h;
      if (i === 3) { const ex = () => { const m = Math.min(2, +body.querySelector('#asMulta').value || 0), j = Math.min(1, +body.querySelector('#asJuros').value || 0); body.querySelector('#asEx').textContent = `${brl(100)} + multa ${brl(m)} + juros ${brl(j / 30 * 10)} = ${brl(100 + m + j / 30 * 10)}`;
        const t = +body.querySelector('#asTaxa').value || 0, z = +body.querySelector('#asTaxaZap').value || 0, a = +body.querySelector('#asAvisos').value || 0; body.querySelector('#asExT').textContent = `${brl(t)}${a && z ? ` + ${a} ${a === 1 ? 'aviso' : 'avisos'} × ${brl(z)}` : ''} = ${brl(t + a * z)}`; }; ex(); body.querySelectorAll('#asMulta,#asJuros,#asTaxa,#asTaxaZap,#asAvisos').forEach(x => x.addEventListener('input', ex)); }
      if (matchMedia('(pointer: fine)').matches) body.querySelector('#asChave')?.focus(); else body.scrollTop = 0;
    };
    body.addEventListener('click', async e => {
      const t = e.target;
      if (t.closest('[data-as-v]')) { i = Math.max(0, i - 1); return pinta(); }
      if (t.closest('[data-as-p]')) {
        if (i === 3) { const b = t.closest('[data-as-p]'); b.disabled = true; b.textContent = 'Salvando…';
          const n = (id, mx) => Math.max(0, Math.min(mx, +String(body.querySelector(id).value).replace(',', '.') || 0));
          try { await salvaCfg({ multa: n('#asMulta', 2), juros: n('#asJuros', 1), desconto: n('#asDesc', 50), autoVenda: body.querySelector('#asAuto').checked, regrasOk: true, taxaBoleto: n('#asTaxa', 20), taxaAviso: n('#asTaxaZap', 5), avisosParcela: Math.round(n('#asAvisos', 10)), nomeLoja: D.C?.name || 'Armazém da Grife' }); }
          catch { b.disabled = false; b.textContent = 'Salvar e continuar'; return toast('Não consegui salvar. Confira a internet.', { type: 'error' }); } }
        if (i === 4) return close();
        i = Math.min(PASSOS.length - 1, i + 1); return pinta();
      }
      if (t.closest('#asCon')) {
        const b = t.closest('#asCon'), inp = body.querySelector('#asChave'), chave = inp.value.trim();
        if (!chave) { inp.focus(); return toast('Cole a chave do Asaas.', { type: 'error' }); }
        b.disabled = true; b.textContent = 'Conferindo no Asaas…';
        try { ult = await api('conectar', { chave }); inp.value = ''; toast('Conta Asaas conectada.', { type: 'success' }); await esperaCfg(c => c.conectado); pinta(); }
        catch (err) { b.disabled = false; b.textContent = 'Conectar'; body.querySelector('#asRes').innerHTML = `<p class="as-erro">${esc(err.message)}</p>`; }
        return;
      }
      if (t.closest('#asDes')) {
        if (!(await confirmDialog({ title: 'Desconectar o Asaas?', message: 'A chave é apagada e o boleto desliga. Boletos já emitidos continuam no Asaas.', confirmText: 'Desconectar', danger: true }))) return;
        try { await api('desconectar'); ult = null; await esperaCfg(c => !c.conectado); toast('Asaas desconectado.', { type: 'success' }); pinta(); } catch (err) { toast(err.message, { type: 'error' }); }
        return;
      }
      if (t.closest('#asTeste')) {
        const b = t.closest('#asTeste'), l = body.querySelector('#asChk'); b.disabled = true; b.textContent = 'Testando…';
        l.innerHTML = '<li class="and">Falando com o Asaas…</li>';
        try { const r = await api('teste'); l.innerHTML = r.passos.map((p, k) => `<li class="ok" style="animation-delay:${k * 120}ms">✓ ${esc(p)}</li>`).join(''); await esperaCfg(c => c.testeOk); toast('Teste aprovado. Pode ligar.', { type: 'success' }); setTimeout(pinta, 900); }
        catch (err) { l.innerHTML = `<li class="erro">✗ ${esc(err.message)}</li>`; b.disabled = false; b.textContent = 'Tentar de novo'; }
      }
    });
    body.addEventListener('change', e => { if (e.target.closest('[data-as-liga2]')) trocaChave(e).then(() => setTimeout(pinta, 300)); });
    pinta();
  } });
}
const resConta = r => `<div class="as-conta"><b>✓ ${esc(r.conta?.nome || 'Conta conectada')}</b><small>${r.ambiente === 'producao' ? 'Conta de verdade' : 'Conta de TESTE (boletos sem valor)'}${r.conta?.doc ? ' · ' + esc(r.conta.doc) : ''}</small>
  ${r.contaAprovada === false ? '<p class="as-av">⚠️ O Asaas ainda não aprovou esta conta. Termine o envio de documentos no Asaas antes de usar com clientes.</p>' : ''}
  ${r.temPix === false ? '<p class="as-av">⚠️ Sem chave Pix no Asaas: o boleto sai sem QR Code Pix. Cadastre uma chave Pix no Asaas.</p>' : ''}
  ${typeof r.saldo === 'number' ? `<small>Saldo no Asaas: ${brl(r.saldo)}</small>` : ''}</div>`;
function esperaCfg(cond) { return new Promise(res => { const t0 = Date.now(), v = () => (cond(CFG) || Date.now() - t0 > 4000) ? res() : setTimeout(v, 120); v(); }); }

/* ---------------- boletos ---------------- */
export async function gerar(carneId, ns) {
  const r = await api('boletos', { carneId, ...(ns ? { ns } : {}) });
  await gravaBoletos(carneId, r.boletos.filter(b => b.id && !b.pulou));
  return r.boletos;
}
async function gravaBoletos(carneId, lista) {
  if (!lista.length) return;
  const { runTransaction, doc } = D.fs, ref = doc(D.db, 'carnes', carneId);
  await runTransaction(D.db, async tx => {
    const s = await tx.get(ref); if (!s.exists()) return;
    const ps = (s.data().parcelas || []).map(p => ({ ...p }));
    lista.forEach(b => { const p = ps.find(x => x.n === b.n); if (p && !p.pago) p.asaas = { id: b.id, status: b.status, link: b.link || '', pdf: b.pdf || '', linha: b.linha || '', venc: b.venc || '', valor: b.valor, criadoEm: b.criadoEm || new Date().toISOString() }; });
    tx.update(ref, { parcelas: ps, asaas: true });
  });
}
/* chamado pela venda: true quando deve gerar */
export function querVenda() { const x = document.getElementById('vdAsaas'); return ativo() && (x ? x.checked : CFG.autoVenda !== false); }
export async function gerarNaVenda(carneId) {
  toast('Gerando os boletos no Asaas…', { duration: 2500 });
  try { const bs = await gerar(carneId); const n = bs.filter(b => b.id).length; toast(`${n} ${n === 1 ? 'boleto gerado' : 'boletos gerados'} no Asaas. O cliente recebe os avisos sozinho.`, { type: 'success', duration: 6000 }); }
  catch (err) { toast('A venda foi salva, mas o boleto não saiu: ' + err.message + ' Gere depois na ficha do cliente.', { type: 'error', duration: 12000 }); }
}
/* recebeu no balcão: o Asaas para de cobrar */
export async function baixa(id) { return api('baixa', { id }); }
/* venda cancelada: cancela os boletos que ainda não foram pagos */
export async function cancelarCarne(carneId) {
  try {
    const s = await D.fs.getDoc(D.fs.doc(D.db, 'carnes', carneId)); if (!s.exists()) return;
    const ids = (s.data().parcelas || []).filter(p => p.asaas?.id && !p.pago && !['DELETED', 'REFUNDED'].includes(p.asaas.status)).map(p => p.asaas.id);
    if (!ids.length) return;
    const r = await api('cancelar', { ids });
    const pagos = r.resultado.filter(x => x.pago).length, erros = r.resultado.filter(x => x.erro).length;
    await atualizaParcelas(carneId, Object.fromEntries(r.resultado.filter(x => x.cancelado).map(x => [x.id, { status: 'DELETED' }])));
    if (erros) toast(`Não consegui cancelar ${erros} boleto(s) no Asaas. Cancele no site do Asaas para o cliente não ser cobrado.`, { type: 'error', duration: 12000 });
    else toast(`Boletos do carnê cancelados no Asaas.${pagos ? ` ${pagos} já estava(m) pago(s).` : ''}`, { type: 'success' });
  } catch (err) { toast('Venda cancelada, mas os boletos continuam no Asaas: ' + err.message + ' Cancele no site do Asaas.', { type: 'error', duration: 12000 }); }
}
async function atualizaParcelas(carneId, porId) {
  if (!Object.keys(porId).length) return;
  const { runTransaction, doc } = D.fs, ref = doc(D.db, 'carnes', carneId);
  await runTransaction(D.db, async tx => {
    const s = await tx.get(ref); if (!s.exists()) return;
    const ps = (s.data().parcelas || []).map(p => ({ ...p })); let mudou = false;
    ps.forEach(p => { const u = p.asaas && porId[p.asaas.id]; if (u) { p.asaas = { ...p.asaas, ...u }; mudou = true; } });
    if (mudou) tx.update(ref, { parcelas: ps });
  });
}

/* ---------------- situação (o Asaas é quem diz se pagou) ---------------- */
export async function sincronizar(forcar) {
  if (!CFG.conectado || sincAndando) return;
  if (!forcar && Date.now() - ultimaSinc < 120e3) return;
  const abertas = []; CARNES.forEach(c => (c.parcelas || []).forEach(p => { if (p.asaas?.id && !p.pago && !['DELETED', 'REFUNDED'].includes(p.asaas.status)) abertas.push({ c, p }); }));
  if (!abertas.length) { ultimaSinc = Date.now(); return; }
  sincAndando = true;
  try {
    for (let k = 0; k < abertas.length; k += 50) {
      const lote = abertas.slice(k, k + 50), semLinha = lote.some(x => !x.p.asaas.linha);
      const r = await api('situacao', { ids: lote.map(x => x.p.asaas.id), linhas: semLinha });
      for (const s of r.cobrancas) {
        if (s.erro) continue;
        const a = lote.find(x => x.p.asaas.id === s.id); if (!a) continue;
        if (s.pago) await marcaPaga(a.c.id, s);
        else if (s.status !== a.p.asaas.status || (s.linha && !a.p.asaas.linha)) await atualizaParcelas(a.c.id, { [s.id]: { status: s.status, ...(s.linha ? { linha: s.linha } : {}), ...(s.link ? { link: s.link } : {}) } });
      }
    }
    ultimaSinc = Date.now();
  } catch (err) { if (err.codigo === 'chave' || err.codigo === 'rechave') toast('Asaas: ' + err.message, { type: 'error', duration: 12000 }); else console.warn('asaas sinc', err.message); }
  finally { sincAndando = false; }
}
async function marcaPaga(carneId, s) {
  const { runTransaction, doc, collection } = D.fs, ref = doc(D.db, 'carnes', carneId), mref = doc(collection(D.db, 'caixa'));
  let pago = null;
  await runTransaction(D.db, async tx => {
    const snap = await tx.get(ref); if (!snap.exists()) return;
    const c = snap.data(), ps = (c.parcelas || []).map(p => ({ ...p })), p = ps.find(x => x.asaas?.id === s.id);
    if (!p || p.pago) return; // já baixada: não registra de novo
    const dia = String(s.pagoEm || hoje()).slice(0, 10);
    p.pago = true; p.pagoEm = dia + 'T12:00:00'; p.forma = s.tipo === 'PIX' ? 'pixasaas' : 'boleto';
    p.asaas = { ...p.asaas, status: s.status, liquido: s.liquido ?? null, pagoEm: dia };
    const quitado = ps.every(x => x.pago);
    tx.update(ref, { parcelas: ps, status: quitado ? 'quitado' : 'aberto', ...(quitado ? { quitadoEm: new Date().toISOString() } : {}) });
    const taxa = s.liquido != null ? Math.round((+(s.valor ?? p.valor) - s.liquido) * 100) / 100 : null;
    tx.set(mref, { tipo: 'recebimento', data: dia, em: new Date().toISOString(), valor: +p.valor, forma: 'asaas', liquido: s.liquido ?? null, taxa, desc: `Carnê ${c.clienteNome} · parcela ${p.n}/${ps.length} · ${s.tipo === 'PIX' ? 'Pix' : 'boleto'} Asaas`, carneId, clienteId: c.clienteId, asaasId: s.id, por: 'asaas' });
    pago = { nome: c.clienteNome, n: p.n, N: ps.length, valor: p.valor };
  });
  if (pago) toast(`💰 ${pago.nome} pagou a parcela ${pago.n}/${pago.N} (${brl(pago.valor)}) pelo Asaas.`, { type: 'success', duration: 8000 });
}

/* ---------------- pedaços para a ficha do cliente (gestao.js) ---------------- */
export function htmlParcela(m, p) {
  if (!CFG.conectado) return '';
  const a = p.asaas;
  if (!a?.id || ['DELETED', 'REFUNDED'].includes(a.status)) {
    if (p.pago || !ativo()) return a?.id ? `<small class="as-chip x">${SIT[a.status]?.[0] || ''}</small>` : '';
    return `<button type="button" class="as-mini" data-as-gera="${esc(m.id)}" data-n="${p.n}">🧾 ${a?.id ? 'Gerar de novo' : 'Boleto'}</button>`;
  }
  const s = SIT[a.status] || [a.status, 'pend'];
  return `<span class="as-linha"><small class="as-chip ${s[1]}">🧾 ${s[0]}</small>${!p.pago ? `${a.link ? `<a class="as-mini" href="${esc(a.link)}" target="_blank" rel="noopener">Abrir</a>` : ''}${a.linha ? `<button type="button" class="as-mini" data-as-copia="${esc(a.linha)}">Copiar linha</button>` : ''}${a.link ? `<button type="button" class="as-mini" data-as-zap="${esc(m.id)}" data-n="${p.n}">WhatsApp</button>` : ''}<button type="button" class="as-mini x" data-as-cancela="${esc(a.id)}" data-c="${esc(m.id)}">Cancelar</button>` : ''}</span>`;
}
export function htmlCarne(m) {
  if (!ativo() || m.status !== 'aberto') return '';
  const falta = (m.parcelas || []).filter(p => !p.pago && (!p.asaas?.id || ['DELETED', 'REFUNDED'].includes(p.asaas.status))).length;
  return falta ? `<button type="button" class="linkbtn" data-as-gera="${esc(m.id)}">🧾 Gerar ${falta === 1 ? 'o boleto' : `os ${falta} boletos`}</button>` : `<button type="button" class="linkbtn" data-as-sinc>🔄 Ver situação no Asaas</button>`;
}
async function cliqueFicha(e) {
  const g = e.target.closest('[data-as-gera]'), cp = e.target.closest('[data-as-copia]'), z = e.target.closest('[data-as-zap]'), cn = e.target.closest('[data-as-cancela]'), sc = e.target.closest('[data-as-sinc]');
  if (!g && !cp && !z && !cn && !sc) return;
  e.preventDefault(); e.stopPropagation();
  if (cp) { try { await navigator.clipboard.writeText(cp.dataset.asCopia.replace(/\s/g, '')); toast('Linha digitável copiada.', { type: 'success' }); } catch { toast(cp.dataset.asCopia, { duration: 15000 }); } return; }
  if (sc) { sc.disabled = true; await sincronizar(true); sc.disabled = false; toast('Situação atualizada com o Asaas.', { type: 'success' }); return; }
  if (z) {
    const m = CARNES.find(x => x.id === z.dataset.asZap), p = m?.parcelas.find(x => x.n === +z.dataset.n); if (!m || !p?.asaas?.link) return;
    const tel = String(m.telefone || '').replace(/\D/g, ''), num = tel.length >= 10 && !tel.startsWith('55') ? '55' + tel : tel;
    const msg = `Olá, ${String(m.clienteNome || '').split(' ')[0]}! Aqui é da ${D.C?.name || 'loja'} 😊\nSegue o boleto da parcela ${p.n}/${m.parcelas.length} (${brl(p.valor)}, vence ${dBr(p.asaas.venc || p.venc)}):\n${p.asaas.link}\nDá para pagar no boleto ou no Pix pelo mesmo link.`;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); return;
  }
  if (cn) {
    if (!(await confirmDialog({ title: 'Cancelar este boleto?', message: 'O Asaas para de cobrar esta parcela. A parcela continua em aberto aqui; dá para gerar outro boleto depois.', confirmText: 'Cancelar boleto', cancelText: 'Voltar', danger: true }))) return;
    cn.disabled = true;
    try { const r = await api('cancelar', { ids: [cn.dataset.asCancela] }); const x = r.resultado[0] || {};
      if (x.pago) { toast('Esse boleto já foi pago. Atualizando…', { type: 'success' }); return sincronizar(true); }
      if (x.erro) throw new Error(x.erro);
      await atualizaParcelas(cn.dataset.c, { [cn.dataset.asCancela]: { status: 'DELETED' } }); toast('Boleto cancelado no Asaas.', { type: 'success' }); }
    catch (err) { cn.disabled = false; toast(err.message, { type: 'error' }); }
    return;
  }
  if (g) {
    g.disabled = true; const txt = g.textContent; g.textContent = 'Gerando…';
    try { const bs = await gerar(g.dataset.asGera, g.dataset.n ? [+g.dataset.n] : null); const n = bs.filter(b => b.id && !b.pulou).length; toast(n ? `${n} ${n === 1 ? 'boleto gerado' : 'boletos gerados'} no Asaas.` : 'Nada novo para gerar.', { type: 'success' }); }
    catch (err) { g.disabled = false; g.textContent = txt; toast(err.message, { type: 'error', duration: 10000 }); }
  }
}

/* ---------------- venda no carnê ---------------- */
function caixaVenda() {
  const box = document.getElementById('vdCarneBox'); if (!box) return;
  let x = document.getElementById('vdAsaasBox');
  if (!ativo()) { if (x) x.hidden = true; return; }
  if (!x) { x = document.createElement('label'); x.id = 'vdAsaasBox'; x.className = 'checkline as-vd'; x.innerHTML = '<input type="checkbox" id="vdAsaas"> 🧾 Gerar boletos no Asaas (cobrança automática)'; box.appendChild(x); x.querySelector('input').checked = CFG.autoVenda !== false; }
  x.hidden = false;
  let c = document.getElementById('vdAsaasCusto');
  if (!c) { c = document.createElement('small'); c.id = 'vdAsaasCusto'; c.className = 'as-custo'; x.after(c); }
  const n = +(document.getElementById('vdParc')?.value || 1), tot = +String(document.getElementById('vdTot')?.textContent || '').replace(/[^\d,]/g, '').replace(',', '.') || 0, ent = +(document.getElementById('vdEnt')?.value || 0);
  const custo = n * custoParcela(), base = Math.max(0, tot - ent), on = document.getElementById('vdAsaas')?.checked;
  c.hidden = !on || !n;
  const txt = `Custo do Asaas para a loja: ~${brl(custo)} (${n}× ${brl(custoParcela())})${base ? ` · ${(custo / base * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% da venda` : ''}`;
  if (c.textContent !== txt) c.textContent = txt;
}
const custoParcela = () => (+(CFG.taxaBoleto ?? 1.99) || 0) + (+(CFG.avisosParcela ?? 2) || 0) * (+(CFG.taxaAviso ?? 0.55) || 0);

/* ---------------- início ---------------- */
export function initAsaas(deps) {
  D = deps;
  window.bcAsaas = { ativo, querVenda, gerarNaVenda, gerar, baixa, cancelarCarne, sincronizar, parcela: htmlParcela, carne: htmlCarne, conectado: () => !!CFG.conectado };
  document.addEventListener('click', cliqueFicha, true);
  document.addEventListener('change', e => { if (e.target.closest && e.target.closest('#vdCarneBox')) caixaVenda(); });
  document.addEventListener('input', e => { if (e.target.closest && e.target.closest('#vdCarneBox')) caixaVenda(); });
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizar(); });
  setInterval(() => sincronizar(), 10 * 60e3);
  new MutationObserver(() => { if (!document.getElementById('asCard') && document.querySelector('#tab-dados .lj-g')) pintaCartao(); caixaVenda(); })
    .observe(document.body, { childList: true, subtree: true });
}
export function asaasLogin() {
  const { onSnapshot, doc, query, collection, where } = D.fs;
  unsub.forEach(u => u()); unsub = [];
  unsub.push(onSnapshot(doc(D.db, 'settings', 'asaas'), s => { CFG = s.exists() ? s.data() : {}; pintaCartao(); caixaVenda(); if (CFG.conectado) setTimeout(() => sincronizar(), 2500); }, e => console.warn('asaas cfg', e.code)));
  unsub.push(onSnapshot(query(collection(D.db, 'carnes'), where('status', '==', 'aberto')), s => { CARNES = s.docs.map(d => ({ id: d.id, ...d.data() })); }, e => console.warn('asaas carnes', e.code)));
}
export function asaasLogout() { unsub.forEach(u => u()); unsub = []; CFG = {}; CARNES = []; }
