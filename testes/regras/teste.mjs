// Testa as regras do Firestore (barbearia/firestore.rules) no testador oficial do Google: o caminho do teste grátis, do pedido até criar a loja, e o que tem de ser negado.
// Roda sozinho no GitHub (.github/workflows/testar-regras.yml) quando as regras mudam.
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, writeBatch, setLogLevel } from 'firebase/firestore';
import fs from 'fs';
setLogLevel('silent');
const env = await initializeTestEnvironment({ projectId: 'demo-hr', firestore: { rules: fs.readFileSync('../../barbearia/firestore.rules', 'utf8') } });
let ruim = 0; const t = async (n, f) => { try { await f(); console.log('ok   ' + n); } catch (e) { ruim++; console.log('ERRO ' + n + ' :: ' + String(e.message || e).split('\n')[0]); } };
const conta = (uid, email, v = true) => env.authenticatedContext(uid, { email, email_verified: v }).firestore(), solto = () => env.unauthenticatedContext().firestore();
const ID = n => 'p' + String(n).padStart(28, '0'), em = '2026-12-25T12:00:00.000Z';
const ped = (sistema, email, x = {}) => ({ tipo: 'teste', sistema, bid: '', loja: 'Loja Teste', nome: 'Ana', whatsapp: '5574999990000', cidade: 'Remanso', email, ramo: '', texto: 'Quer testar grátis.', status: 'novo', em, aceiteEm: em, ...x });
await env.clearFirestore();
await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, 'hrsm/config'), { admins: ['hr@x.com'] }); await setDoc(doc(d, 'hrsm_pedidos/pvelho'), { tipo: 'outro', sistema: 'barbearia', bid: 'b1', email: 'dono@x.com', status: 'novo', texto: 'oi' }); await setDoc(doc(d, 'barbearias/b1'), { nome: 'B1' }); await setDoc(doc(d, 'acessos/dono@x.com'), { bid: 'b1', papel: 'dono' }); });
const hr = conta('hr', 'hr@x.com');
let n = 1;
for (const [sis, col, tipo] of [['barbearia', 'barbearias', ''], ['mercadinho', 'mercadinhos', 'mercadinho'], ['padaria', 'mercadinhos', 'mercadinho'], ['unhas', 'estudios', 'unhas'], ['marmoraria', 'marmorarias', 'marmoraria'], ['atelie', 'atelies', 'atelie']]) {
  const id = ID(n), mail = `ana${n}@x.com`, db = conta('u' + n, mail), outro = conta('z' + n, 'curioso@x.com'), bid = 'loja' + n, cv = 'convite' + n; n++;
  await t(sis + ': antes de pedir, confere que não há pedido', () => assertSucceeds(getDoc(doc(db, 'hrsm_pedidos', id))));
  await t(sis + ': pede o teste', () => assertSucceeds(setDoc(doc(db, 'hrsm_pedidos', id), ped(sis, mail))));
  await t(sis + ': lê o próprio pedido', () => assertSucceeds(getDoc(doc(db, 'hrsm_pedidos', id))));
  await t(sis + ': outra conta não lê', () => assertFails(getDoc(doc(outro, 'hrsm_pedidos', id))));
  await t(sis + ': sem login não lê', () => assertFails(getDoc(doc(solto(), 'hrsm_pedidos', id))));
  await t(sis + ': não se libera sozinho', () => assertFails(updateDoc(doc(db, 'hrsm_pedidos', id), { status: 'liberado' })));
  await t(sis + ': não manda por cima', () => assertFails(setDoc(doc(db, 'hrsm_pedidos', id), ped(sis, mail, { loja: 'Outra' }))));
  await t(sis + ': não apaga', () => assertFails(deleteDoc(doc(db, 'hrsm_pedidos', id))));
  await t(sis + ': não cria convite', () => assertFails(setDoc(doc(db, 'convites', 'x' + n), { usado: false, bid })));
  const cria = (d, quem) => { const b = writeBatch(d); b.set(doc(d, 'acessos', quem), { bid, papel: 'dono', nome: 'Ana', ...(['unhas', 'marmoraria', 'atelie'].includes(sis) ? { uid: 'u' + (n - 1), convite: cv } : {}) }); b.set(doc(d, col, bid), { nome: 'Loja', convite: cv }); b.update(doc(d, 'convites', cv), { usado: true, usadoPor: quem, usadoEm: em, bid }); return b.commit(); };
  await t(sis + ': não cria a loja antes de liberar', () => assertFails(cria(db, mail)));
  await t(sis + ': a HR Smart libera', () => { const b = writeBatch(hr); b.set(doc(hr, 'licencas', bid), { plano: 'teste', testeDias: 7 }, { merge: true }); b.set(doc(hr, 'convites', cv), { ...(tipo ? { tipo } : {}), email: mail, bid, usado: false }); b.set(doc(hr, 'hrsm_pedidos', id), { status: 'liberado', convite: cv }, { merge: true }); return assertSucceeds(b.commit()); });
  await t(sis + ': outra conta não usa o convite', () => assertFails(cria(outro, 'curioso@x.com')));
  await t(sis + ': cria a loja com o convite', () => assertSucceeds(cria(db, mail)));
}
// Marmoraria: o que é do dono fica com o dono; o catálogo online nunca leva custo
{ const dn = conta('u5', 'ana5@x.com'), fora = conta('z9', 'fora@x.com'), pub = solto(), d = (b, ...p) => doc(b, 'marmorarias/loja5', ...p);
  for (const c of ['itens', 'orcamentos', 'clientes', 'contador']) { await t('marmoraria: dono grava ' + c, () => assertSucceeds(setDoc(d(dn, c, 'a'), { n: 1 }))); await t('marmoraria: outra conta não lê ' + c, () => assertFails(getDoc(d(fora, c, 'a')))); await t('marmoraria: sem login não lê ' + c, () => assertFails(getDoc(d(pub, c, 'a')))); await t('marmoraria: outra conta não grava ' + c, () => assertFails(setDoc(d(fora, c, 'b'), { n: 1 }))); }
  await t('marmoraria: catálogo é público', () => assertSucceeds(getDocs(collection(pub, 'marmorarias/loja5/vitrine')))); await t('marmoraria: dono publica pedra', () => assertSucceeds(setDoc(d(dn, 'vitrine', 'p'), { nome: 'x', preco: 1 }))); await t('marmoraria: não publica com custo', () => assertFails(setDoc(d(dn, 'vitrine', 'q'), { nome: 'x', custo: 1 }))); await t('marmoraria: visitante não muda o catálogo', () => assertFails(setDoc(d(pub, 'vitrine', 'p'), { nome: 'y' })));
  await t('marmoraria: visitante não lê a loja', () => assertFails(getDoc(doc(pub, 'marmorarias/loja5')))); await t('marmoraria: outra dona não lê a loja', () => assertFails(getDoc(doc(conta('u4', 'ana4@x.com'), 'marmorarias/loja5')))); }
// Ateliê: medidas, fotos e valores só da dona; o site nunca leva custo nem cliente
{ const dn = conta('u6', 'ana6@x.com'), fora = conta('z9', 'fora@x.com'), pub = solto(), d = (b, ...p) => doc(b, 'atelies/loja6', ...p);
  for (const c of ['encomendas', 'clientes', 'tecidos', 'roupas', 'fotos', 'caixa', 'contador']) { await t('ateliê: dona grava ' + c, () => assertSucceeds(setDoc(d(dn, c, 'a'), { n: 1 }))); await t('ateliê: outra conta não lê ' + c, () => assertFails(getDoc(d(fora, c, 'a')))); await t('ateliê: sem login não lê ' + c, () => assertFails(getDoc(d(pub, c, 'a')))); await t('ateliê: outra conta não grava ' + c, () => assertFails(setDoc(d(fora, c, 'b'), { n: 1 }))); }
  await t('ateliê: site é público', () => assertSucceeds(getDocs(collection(pub, 'atelies/loja6/vitrine')))); await t('ateliê: dona publica roupa', () => assertSucceeds(setDoc(d(dn, 'vitrine', 'p'), { t: 'roupa', nome: 'x', cor: '', tams: ['M'], preco: 1, tem: true, img: '', em: '' }))); await t('ateliê: não publica custo', () => assertFails(setDoc(d(dn, 'vitrine', 'q'), { nome: 'x', custo: 1 }))); await t('ateliê: não publica cliente', () => assertFails(setDoc(d(dn, 'vitrine', 'q'), { nome: 'x', cliente: 'Ana' }))); await t('ateliê: visitante não muda o site', () => assertFails(setDoc(d(pub, 'vitrine', 'p'), { nome: 'y' })));
  await t('ateliê: visitante não lê o cadastro', () => assertFails(getDoc(doc(pub, 'atelies/loja6')))); await t('ateliê: dona de outro sistema não lê', () => assertFails(getDoc(doc(conta('u5', 'ana5@x.com'), 'atelies/loja6')))); }
const pc = ID(90), s = solto();
await t('Pedido Certo: pede sem login', () => assertSucceeds(setDoc(doc(s, 'hrsm_pedidos', pc), ped('pedidocerto', ''))));
await t('Pedido Certo: confere pelo id', () => assertSucceeds(getDoc(doc(s, 'hrsm_pedidos', pc))));
await t('Pedido Certo: não se libera', () => assertFails(updateDoc(doc(s, 'hrsm_pedidos', pc), { status: 'liberado', ate: '' })));
await t('Pedido Certo: não muda o prazo', () => assertFails(updateDoc(doc(s, 'hrsm_pedidos', pc), { ate: '2099-01-01' })));
await t('Pedido Certo: a HR Smart libera', () => assertSucceeds(setDoc(doc(hr, 'hrsm_pedidos', pc), { status: 'liberado', ate: '2027-01-01' }, { merge: true })));
for (const [nome, d, id] of [['já liberado', { status: 'liberado' }], ['com prazo', { ate: '2099-01-01' }], ['com convite', { convite: 'x' }], ['com loja de outro', { bid: 'b1' }], ['texto enorme', { texto: 'a'.repeat(900) }], ['WhatsApp errado', { whatsapp: 'abc' }], ['com e-mail de outro', { email: 'dono@x.com' }], ['de sistema com login', { sistema: 'barbearia' }], ['id fora do padrão', {}, 'pabc']])
  await t('sem login não cria pedido ' + nome, () => assertFails(setDoc(doc(s, 'hrsm_pedidos', id || ID(91)), ped('pedidocerto', '', d))));
const ze = conta('ze', 'ze@x.com');
await t('com login não pede no e-mail de outro', () => assertFails(setDoc(doc(ze, 'hrsm_pedidos', ID(92)), ped('barbearia', 'dono@x.com'))));
await t('e-mail sem confirmar não pede', () => assertFails(setDoc(doc(conta('nv', 'nv@x.com', false), 'hrsm_pedidos', ID(93)), ped('unhas', 'nv@x.com'))));
await t('ninguém lista os pedidos', async () => { await assertFails(getDocs(collection(ze, 'hrsm_pedidos'))); await assertFails(getDocs(collection(s, 'hrsm_pedidos'))); });
await t('a HR Smart lista os pedidos', () => assertSucceeds(getDocs(collection(hr, 'hrsm_pedidos'))));
await t('pedido antigo: o dono ainda lê, outro não', async () => { await assertSucceeds(getDoc(doc(conta('d', 'dono@x.com'), 'hrsm_pedidos/pvelho'))); await assertFails(getDoc(doc(ze, 'hrsm_pedidos/pvelho'))); });
await t('dono de loja ainda manda pedido comum', () => assertSucceeds(setDoc(doc(conta('d', 'dono@x.com'), 'hrsm_pedidos/pnovo'), { bid: 'b1', loja: 'B1', sistema: 'barbearia', tipo: 'outro', texto: 'Quero mudar', nome: 'D', email: 'dono@x.com', whatsapp: '', status: 'novo', em })));
// Convite do estúdio sem confirmar o e-mail (porConvite/chegou): só a conta que usou o convite entra
await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, 'convites/cvx'), { tipo: 'unhas', email: 'bia@x.com', bid: 'bia', usado: false }); await setDoc(doc(d, 'convites/cvm'), { tipo: 'mercadinho', email: '', bid: 'mm', usado: false }); });
const bia = conta('bia1', 'bia@x.com', false), falsa = conta('ladra', 'bia@x.com', false), nasce = (d, uid, quem, cv, bid, col) => { const b = writeBatch(d); b.set(doc(d, 'acessos', quem), { bid, papel: 'dono', uid, convite: cv }); b.set(doc(d, col, bid), { nome: 'X', convite: cv }); b.update(doc(d, 'convites', cv), { usado: true, usadoPor: quem, usadoEm: em, bid }); return b.commit(); };
await t('sem confirmar e-mail não cria mercadinho', () => assertFails(nasce(bia, 'bia1', 'bia@x.com', 'cvm', 'mm', 'mercadinhos')));
await t('sem confirmar e-mail não finge ser outra conta', () => assertFails(nasce(bia, 'outra', 'bia@x.com', 'cvx', 'bia', 'estudios')));
await t('dona cria o estúdio pelo convite sem confirmar e-mail', () => assertSucceeds(nasce(bia, 'bia1', 'bia@x.com', 'cvx', 'bia', 'estudios')));
await t('e usa o estúdio dela', async () => { await assertSucceeds(setDoc(doc(bia, 'estudios/bia/clientes/c1'), { nome: 'C' })); await assertSucceeds(getDoc(doc(bia, 'estudios/bia/clientes/c1'))); });
await t('outra conta com o mesmo e-mail sem confirmar não vê nada', async () => { await assertFails(getDoc(doc(falsa, 'estudios/bia/clientes/c1'))); await assertFails(getDoc(doc(falsa, 'acessos/bia@x.com'))); });
await t('nem entra na loja de quem já é cliente', async () => { const f2 = conta('ladra2', 'dono@x.com', false); await assertFails(getDoc(doc(f2, 'barbearias/b1/clientes/c1'))); await assertFails(setDoc(doc(f2, 'acessos/dono@x.com'), { bid: 'b1', papel: 'dono', uid: 'ladra2', convite: 'cvx' })); });
await t('dono em teste não estica o próprio prazo nem se desbloqueia', async () => { const d = conta('u1', 'ana1@x.com'); await assertSucceeds(getDoc(doc(d, 'licencas/loja1'))); await assertFails(updateDoc(doc(d, 'licencas/loja1'), { testeDias: 999 })); await assertFails(updateDoc(doc(d, 'licencas/loja1'), { plano: 'gratis' })); });
// Barbearia: a página do cliente só marca de verdade, e comissão, lista de barbearias e lista de cartões não são públicas
{ const D = x => new Date(Date.now() + x * 864e5).toISOString().slice(0, 10), pub = solto(), dn = conta('hugo', 'hugo@x.com'), ca = conta('cassio', 'cassio@x.com'), de = conta('fora', 'fora@x.com'), B = (d, ...x) => doc(d, 'barbearias/bb', ...x);
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, 'barbearias/bb'), { nome: 'BB', online: { ativo: true, autoConfirmar: true, diasMax: 3 } }); await setDoc(doc(d, 'barbearias/manual'), { nome: 'M', online: { ativo: true, autoConfirmar: false } }); await setDoc(doc(d, 'barbearias/fechada'), { nome: 'F', online: { ativo: false } });
    await setDoc(doc(d, 'acessos/hugo@x.com'), { bid: 'bb', papel: 'dono', barbeiroId: 'hugo' }); await setDoc(doc(d, 'acessos/cassio@x.com'), { bid: 'bb', papel: 'barbeiro', barbeiroId: 'b2' }); await setDoc(B(d, 'barbeiros/b2'), { nome: 'Cassio' }); await setDoc(B(d, 'comissoes/b2'), { pct: 50 }); await setDoc(B(d, 'cartoes/tok'), { nome: 'Ana', selos: 2 }); });
  let k = 0; const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const marca = (d, { bid = 'bb', dia = D(1), ini = 540, dur = 30, ag = {}, solta = [], sem = false, id } = {}) => { id = id || 'mabc12345' + (k++).toString(36); const b = writeBatch(d), hs = []; for (let m = ini; m < ini + dur; m += 5) hs.push(hm(m)); const sid = h => `b2_${dia}_${h.replace(':', '')}`;
    for (const h of [...hs, ...solta]) b.set(doc(d, 'barbearias', bid, 'slots', sid(h)), { data: dia, hora: h, barbeiroId: 'b2', agId: id });
    if (!sem) b.set(doc(d, 'barbearias', bid, 'agendamentos', id), { data: dia, hora: hm(ini), duracao: dur, barbeiroId: 'b2', clienteNome: 'Ana Lima', clienteTel: '5574999990000', servicos: [{ id: 's1', nome: 'Corte', preco: 25, duracao: dur }], valor: 25, status: 'confirmado', origem: 'online', criadoEm: new Date().toISOString(), slots: hs.map(sid), ...ag }); return b.commit(); };
  await t('barbearia: cliente marca pela página de hoje (sem aceite)', () => assertSucceeds(marca(pub))); await t('barbearia: cliente marca pela página nova', () => assertSucceeds(marca(pub, { ini: 600, ag: { aceiteEm: new Date().toISOString() } })));
  await t('barbearia: serviço longo, 2 horas', () => assertSucceeds(marca(pub, { ini: 660, dur: 120 }))); await t('barbearia: 4 horas de uma vez', () => assertSucceeds(marca(pub, { dia: D(2), ini: 540, dur: 240 }))); await t('barbearia: último dia aceito', () => assertSucceeds(marca(pub, { dia: D(2), ini: 840 }))); await t('barbearia: hoje', () => assertSucceeds(marca(pub, { dia: D(0), ini: 1000 })));
  await t('barbearia: horário já ocupado não entra', () => assertFails(marca(pub, { ini: 545, dur: 30 }))); await t('barbearia: ocupar horário sem agendamento não pode', () => assertFails(marca(pub, { ini: 900, sem: true }))); await t('barbearia: horário a mais, fora do agendamento, não pode', () => assertFails(marca(pub, { ini: 900, solta: ['20:00'] })));
  await t('barbearia: não toma o dia todo num corte curto', () => assertFails(marca(pub, { ini: 480, dur: 600, ag: { duracao: 30 } }))); await t('barbearia: não marca para daqui a 60 dias', () => assertFails(marca(pub, { dia: D(60) }))); await t('barbearia: não marca no passado', () => assertFails(marca(pub, { dia: D(-5) })));
  for (const [n, ag] of [['com pagamento', { pagamento: { total: 1 } }], ['com campo estranho', { criadoPor: 'x' }], ['nome enorme', { clienteNome: 'a'.repeat(90) }], ['telefone com texto', { clienteTel: '<b>oi</b>' }], ['concluído', { status: 'concluido' }], ['origem falsa', { origem: 'balcao' }]]) await t('barbearia: site não grava ' + n, () => assertFails(marca(pub, { ini: 960, ag })));
  await t('barbearia: sem confirmar sozinho, só entra pendente', async () => { await assertFails(marca(pub, { bid: 'manual' })); await assertSucceeds(marca(pub, { bid: 'manual', ag: { status: 'pendente' } })); }); await t('barbearia: agenda online desligada', () => assertFails(marca(pub, { bid: 'fechada' })));
  await t('barbearia: não muda agendamento que já existe', () => assertFails(marca(pub, { ini: 1200, id: 'mabc123450' })));
  await t('barbearia: a equipe segue marcando e mudando', async () => { await assertSucceeds(setDoc(B(ca, 'agendamentos/eq1'), { data: D(30), origem: 'balcao', status: 'confirmado', clienteNome: 'Z' })); await assertSucceeds(setDoc(B(ca, 'slots/x1'), { data: D(30), hora: '09:00', barbeiroId: 'b2', agId: 'eq1' })); });
  await t('barbearia: comissão só a equipe lê', async () => { await assertFails(getDoc(B(pub, 'comissoes/b2'))); await assertFails(getDocs(collection(pub, 'barbearias/bb/comissoes'))); await assertFails(getDoc(B(de, 'comissoes/b2'))); await assertSucceeds(getDocs(collection(ca, 'barbearias/bb/comissoes'))); await assertSucceeds(getDocs(collection(dn, 'barbearias/bb/comissoes'))); });
  await t('barbearia: só o dono muda comissão', async () => { await assertFails(setDoc(B(ca, 'comissoes/b2'), { pct: 90 })); await assertSucceeds(setDoc(B(dn, 'comissoes/b2'), { pct: 45 })); });
  await t('barbearia: a página abre, a lista de barbearias não', async () => { await assertSucceeds(getDoc(doc(pub, 'barbearias/bb'))); await assertSucceeds(getDocs(collection(pub, 'barbearias/bb/barbeiros'))); await assertFails(getDocs(collection(pub, 'barbearias'))); await assertFails(getDocs(collection(de, 'barbearias'))); await assertSucceeds(getDocs(collection(hr, 'barbearias'))); });
  await t('barbearia: cartão abre pelo link, a lista é da equipe', async () => { await assertSucceeds(getDoc(B(pub, 'cartoes/tok'))); await assertFails(getDocs(collection(pub, 'barbearias/bb/cartoes'))); await assertSucceeds(getDocs(collection(ca, 'barbearias/bb/cartoes'))); });
}
await env.cleanup(); console.log(ruim ? ruim + ' erro(s)' : 'Tudo certo'); process.exit(ruim ? 1 : 0);
