// HR Smart · Sexta-feira — sigilo: nome, telefone, e-mail e documento de cliente saem daqui trocados por código (NOME_3, FONE_1) e voltam ao normal na resposta.
// A tabela vive só na memória desta tela. O mesmo texto ganha sempre o mesmo código, e o código volta exatamente como estava escrito.
const COMUM = new Set('loja lojas barbearia salao studio estudio atelie padaria panificadora mercado mercadinho mercearia store shop cell celular celulares restaurante churrascaria lanchonete bar clinica dra seu dona dono cliente empresa sistema moda modas auto pecas casa center centro beleza beauty nails unhas joias grife armazem vidro vidros granitos marmores marmoraria assistencia exemplo modelo piscina piscineiro arquiteto arquitetura fotos doce lar das dos com para por que uma nao sim pix chopp point new hair fashion kids sport sports tech smart'.split(' '));
// uma letra vira uma letra: a posição no texto original não muda
const base = s => Array.from(s, c => { const b = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return b.length === c.length ? b : c; }).join('');
const reg = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
const FORA = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b|(?<![\d_])(?:\+?55[\s.-]*)?\(?\d{2}\)?[\s.-]*(?:9[\s.-]*)?\d{4}[\s.-]?\d{4}(?![\d_])/g;

export function criarSigilo(pessoas) { // pessoas(): [[empresa, nome], ...]
  const ida = new Map(), volta = new Map(); let chave = '', re = null;
  const cod = (t, x) => { const k = t + '|' + x; let c = ida.get(k); if (!c) { c = `${t}_${volta.size + 1}`; ida.set(k, c); volta.set(c, x); } return c; };
  function nomes() {
    const l = pessoas(), k = JSON.stringify(l); if (k === chave) return re; chave = k; const s = new Set();
    for (const [empresa, nome] of l) for (const [n, dono] of [[empresa, 0], [nome, 1]]) {
      const b = base(String(n || '').normalize('NFC')).trim(); if (b.length < 2) continue; if (b.includes(' ') || !COMUM.has(b)) s.add(b);
      b.split(/[^a-z0-9]+/).forEach(p => { if (p.length > 2 && !/^\d+$/.test(p) && !COMUM.has(p) && !(dono && p.length < 3)) s.add(p); });
    }
    const t = [...s].sort((a, b) => b.length - a.length).map(reg); return re = t.length ? new RegExp(`(?<![a-z0-9_])(?:${t.join('|')})(?![a-z0-9_])`, 'g') : null;
  }
  function esconde(texto) {
    let t = String(texto).normalize('NFC').replace(FORA, m => cod(m.includes('@') ? 'EMAIL' : /^\d{3}\.|\//.test(m) ? 'DOC' : 'FONE', m)); const r = nomes(); if (!r) return t;
    const b = base(t); let o = '', i = 0; r.lastIndex = 0; for (let m; (m = r.exec(b));) { o += t.slice(i, m.index) + cod('NOME', t.slice(m.index, m.index + m[0].length)); i = m.index + m[0].length; } return o + t.slice(i);
  }
  const mostra = t => String(t).replace(/\b(NOME|FONE|EMAIL|DOC)[_ -]?(\d+)\b/gi, (m, a, n) => volta.get(`${a.toUpperCase()}_${n}`) ?? m);
  const fundo = (x, f) => typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map(y => fundo(y, f)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fundo(v, f)])) : typeof x === 'number' && f === esconde && String(x).length > 9 ? f(String(x)) : x;
  // só o que é conversa: assinatura, imagem e nome da ferramenta passam como vieram
  const partes = (l, f) => l.map(p => ({ ...p, ...(p.text ? { text: f(p.text) } : {}), ...(p.functionCall ? { functionCall: { ...p.functionCall, args: fundo(p.functionCall.args || {}, f) } } : {}), ...(p.functionResponse ? { functionResponse: { ...p.functionResponse, response: fundo(p.functionResponse.response, f) } } : {}) }));
  return { esconde, mostra, vai: conteudo => conteudo.map(c => ({ ...c, parts: partes(c.parts, esconde) })), volta: l => partes(l, mostra) };
}
export const AVISO_SIGILO = 'Nomes, telefones, e-mails e documentos chegam para você trocados por códigos, como NOME_3 e FONE_1. Trate o código como se fosse o nome: copie igual, inclusive nas ferramentas, e nunca comente que é um código. Nome que chegar sem código, passe para a ferramenta como foi ouvido.';
