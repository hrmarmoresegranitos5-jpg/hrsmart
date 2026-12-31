// Aceite dos termos de uso pelo dono da loja (Padrão HR, 31/12/2026). Guarda quem, quando (hora do servidor) e qual versão, num lugar que ninguém muda nem apaga.
// Caminho: aceites/<loja>_<versao> (a barbearia, que veio primeiro, passa colecao e usa barbearias/<loja>/termos/<versao>). A regra do Firestore precisa existir antes; sem ela, le() devolve 'sem-regra' e o sistema não pergunta nada.
// Mudou o texto de site/termos.html? Trocar a data lá e a VERSAO aqui: todo dono é perguntado de novo. testes/termos.py confere se as duas batem.
export const VERSAO = '2026-12-27';
export const LINK = 'https://hrsmart.app.br/site/termos.html', PRIV = 'https://hrsmart.app.br/site/privacidade.html';
export const RESUMO = loja => [
  ['De quem é o quê', `Os dados e as fotos são ${loja}. O sistema e a marca HR Smart são da HR Smart.`],
  ['Pagamento', 'O valor da implantação e da mensalidade é combinado antes. Se atrasar, o acesso pode ser pausado, e os dados continuam guardados.'],
  ['Sair quando quiser', 'Você pode parar quando quiser e pedir uma cópia ou a exclusão dos dados.'],
  ['Dados dos clientes', 'Cadastre só o que precisa, com autorização quando a lei pedir, e cuide de quem usa os seus aparelhos.'],
];
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const nuvem = async () => { const [a, f] = await Promise.all([import(FB + 'app.js'), import(FB + 'firestore.js')]); return { f, fs: f.getFirestore(a.getApps?.()[0] || a.getApp()) }; }; // o mesmo endereço do sistema: usa a conexão que já está aberta (unhas, marmoraria e ateliê têm a deles com outro nome)
const chave = loja => `hr_termos_${loja}_${VERSAO}`;
const local = { get: k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
const lugar = ({ colecao, loja }) => colecao ? [colecao, loja, 'termos', VERSAO] : ['aceites', `${loja}_${VERSAO}`];
const limpa = d => ({ versao: d.versao, nome: d.nome || '', email: d.email || '', em: d.em?.toMillis ? d.em.toMillis() : +d.em || 0 });

// devolve o aceite {versao,nome,email,em}, null (ainda não aceitou), 'sem-regra' ou 'sem-leitura'
export async function le(o) {
  const { loja, demo } = o;
  const g = local.get(chave(loja)); if (g?.em || demo) return g;
  try {
    const { f, fs } = await nuvem(), d = await f.getDocFromServer(f.doc(fs, ...lugar(o)));
    if (!d.exists()) return null; const x = limpa(d.data()); local.set(chave(loja), x); return x;
  } catch (e) { return e.code === 'permission-denied' ? 'sem-regra' : 'sem-leitura'; }
}
// só diz que aceitou depois que a nuvem confirmou
export async function aceita(o) {
  const { colecao, loja, demo, sistema, user } = o, x = { ...(colecao ? {} : { bid: loja }), versao: VERSAO, sistema, email: user.email, nome: String(user.nome || '').slice(0, 80) };
  if (demo) { const l = { ...x, em: Date.now() }; local.set(chave(loja), l); return l; }
  if (!navigator.onLine) throw Object.assign(new Error('sem internet'), { code: 'sem-internet' });
  const { f, fs } = await nuvem(), ref = f.doc(fs, ...lugar(o));
  try { await Promise.race([f.setDoc(ref, { ...x, em: f.serverTimestamp() }), new Promise((_, n) => setTimeout(() => n(Object.assign(new Error('demorou'), { code: 'demorou' })), 12000))]); }
  catch (e) { if (e.code !== 'permission-denied') throw e; } // outro aparelho aceitou antes: a leitura abaixo confirma
  const d = await f.getDocFromServer(ref); if (!d.exists()) throw Object.assign(new Error('não gravou'), { code: 'permission-denied' });
  const l = limpa(d.data()); local.set(chave(loja), l); return l;
}
