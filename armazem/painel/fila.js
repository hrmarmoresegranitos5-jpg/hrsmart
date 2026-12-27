/* ============================================================
   fila.js — vendas, recebimentos, cancelamentos e entradas feitos sem internet
   Cada lançamento fica guardada neste aparelho e sobe sozinha quando a conexão volta, na ordem em que foi feito.
   Sobe sempre com o mesmo id, pela mesma transação do caixa: baixa o estoque, pega o próximo número e nunca entra duas vezes,
   nem se a internet cair bem na hora da resposta.
   ============================================================ */
export const semRede = e => !navigator.onLine || /unavailable|deadline|cancelled|aborted|lento|offline|network|failed to fetch/i.test(String(e?.code || '') + ' ' + String(e?.message || ''));
/* não deixa o balcão esperando: passou do prazo, conta como sem internet (o mesmo id garante que não duplica) */
export const comPrazo = (p, ms) => { p.catch(() => {}); return Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('lento'), { code: 'lento' })), ms))]); };
/* Gravação simples (cliente, despesa, ajuste): sem resposta em 4 s, ou sem internet, segue a vida. O Firebase guardou no aparelho e envia sozinho. */
export const segue = p => { let foi = false; return Promise.race([p.catch(e => { if (!foi) throw e; console.error(e); dispatchEvent(new Event('hr-recusou')); }), new Promise(k => setTimeout(() => { foi = true; k(); }, navigator.onLine ? 4000 : 150))]); };
export const comSegue = f => (...a) => segue(f(...a));
export const loteSegue = f => (...a) => { const b = f(...a), c = b.commit.bind(b); b.commit = () => segue(c()); return b; };
export const provisorio = id => String(id || '').slice(0, 4).toUpperCase();

/* cada tipo de lançamento (cancela, parcela, entrada…) registra aqui como grava, sem repetir */
export const ENVIA = {};

export function criaFila(chave, { envia, mudou = () => {}, pode = () => true }) {
  let rodando = false;
  const le = () => { try { const l = JSON.parse(localStorage.getItem(chave)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const grava = l => { try { l.length ? localStorage.setItem(chave, JSON.stringify(l)) : localStorage.removeItem(chave); return true; } catch (e) { console.error('fila', e); return false; } };
  const troca = (id, d) => grava(le().map(x => x.id === id ? { ...x, ...d } : x));
  const f = {
    lista: le, tem: id => le().find(x => x.id === id), rodando: () => rodando,
    /* devolve false se o aparelho não conseguiu guardar: aí a venda NÃO pode ser dada como feita */
    poe(x) { const ok = grava([...le().filter(y => y.id !== x.id), x]) && !!f.tem(x.id); mudou(); return ok; },
    marca(id, d) { if (f.tem(id)) troca(id, d); },
    tira(id) { grava(le().filter(x => x.id !== id)); mudou(); },
    async roda() {
      if (rodando || !navigator.onLine || !pode() || !le().length) return 0;
      rodando = true; let n = 0;
      try {
        for (const x of le().sort((a, b) => String(a.em).localeCompare(String(b.em)))) {
          if (!f.tem(x.id)) continue;
          troca(x.id, { tentou: true });
          try { await comPrazo(envia({ ...f.tem(x.id), depois: true }), 25000); f.tira(x.id); n++; }
          catch (e) { console.warn('fila: a venda continua guardada', x.id, e?.code || e); const rede = semRede(e); troca(x.id, { erro: rede ? '' : String(e?.code || e?.message || 'erro') }); if (rede) break; }   // erro só desta venda não segura as outras
        }
      } finally { rodando = false; mudou(n); }
      return n;
    }
  };
  addEventListener('online', () => setTimeout(f.roda, 1200));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') f.roda(); });
  addEventListener('storage', e => { if (e.key === chave) mudou(); });
  setInterval(f.roda, 20000);
  return f;
}
