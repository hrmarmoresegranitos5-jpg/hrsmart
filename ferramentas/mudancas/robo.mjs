// Robô das mudanças pedidas pelo Sexta-feira (.github/workflows/sexta-mudanca.yml). Roda sempre a cópia da main, nunca a do ramo do pedido.
// Lê pedidos/<id>/estado.json, confere o que mudou, manda o print para o app, espera o toque em Publicar e junta na main.
import { execFileSync as ex } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
// onde cada sistema pode mexer. Fora disso, recusa.
export const PASTAS = { padaria: ['mercadinho/'], mercadinho: ['mercadinho/'], barbearia: ['barbearia/'], unhas: ['unhas/'], olhar: ['unhas/'], celulares: ['celulares/'], marmoraria: ['marmoraria/'], atelie: ['atelie/'], fotos: ['fotos/'] };
export const FECHADO = /(^|\/)(firebase-config\.js|firestore\.rules|privacidade\.html)$|^barbearia\/js\/(db|core)\.js$|(^|\/)\.|\.(yml|yaml|sh|bat|exe|py|toml)$/i;   // login, banco, regras e política: só numa conversa, com calma
export function confere(sis, id, arquivos) { const p = PASTAS[sis]; if (!p) return ['sistema desconhecido']; return arquivos.filter(a => a.includes('..') || !(a.startsWith(`pedidos/${id}/`) || /^testes\/[\w-]+\.(py|mjs)$/.test(a) || p.some(x => a.startsWith(x)) && !FECHADO.test(a))); }
const git = (...a) => ex('git', a, { encoding: 'utf8', maxBuffer: 6e7 }).trim(), dorme = s => new Promise(r => setTimeout(r, s * 1e3));

async function principal() {
  const API = process.env.MUDANCAS_API, id = (process.env.GITHUB_REF_NAME || '').replace(/^pedido\//, ''); if (!/^m[a-z0-9]{10,20}$/.test(id)) throw Error('ramo com nome errado');
  let prova = '', em = 0; const pede = async (r, d = {}) => {
    if (Date.now() - em > 24e4) { const o = await fetch(process.env.ACTIONS_ID_TOKEN_REQUEST_URL + '&audience=hrsmart-mudancas', { headers: { Authorization: 'Bearer ' + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } }); prova = (await o.json()).value; em = Date.now(); }
    for (let i = 0; ; i++) { try { const x = await fetch(`${API}/robo/${r}`, { method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + prova }, body: JSON.stringify({ id, ...d }) }), j = await x.json().catch(() => ({})); if (x.ok) return j; if (x.status < 500 || i > 3) throw Object.assign(Error(j.erro || 'HTTP ' + x.status), { fim: 1 }); } catch (e) { if (e.fim || i > 3) throw e; } await dorme(3 * (i + 1)); }
  };
  const ramo = 'HEAD', dir = `pedidos/${id}`; let E; try { E = JSON.parse(fs.readFileSync(`${dir}/estado.json`, 'utf8')); } catch { console.log('ainda sem estado.json'); return; }
  const arvore = git('rev-parse', ramo + '^{tree}'), base = git('merge-base', 'origin/main', ramo), arquivos = git('diff', '--name-only', '--no-renames', base, ramo).split('\n').filter(Boolean), fora = confere(E.sistema, id, arquivos), uteis = arquivos.filter(a => !a.startsWith('pedidos/'));
  const links = git('ls-tree', '-r', ramo).split('\n').filter(l => /^(120000|160000)/.test(l)); const nota = { arvore, rodada: E.rodada, estado: E.estado, passo: E.passo, resumo: E.resumo, onde: E.onde, conferido: E.conferido, falta: E.falta, erro: E.erro, arquivos: uteis };
  if (fora.length || links.length) { await pede('estado', { ...nota, estado: 'falhou', erro: `Mexeu onde não podia (${(fora[0] || 'atalho de arquivo').slice(0, 80)})` }); return; }
  if (E.estado === 'pronto') { if (!uteis.length) { await pede('estado', { ...nota, estado: 'falhou', erro: 'Não mudou nenhum arquivo do sistema' }); return; }
    nota.prints = (E.prints || []).slice(0, 4).map(p => ({ leg: p.legenda, a: path.basename(String(p.arquivo || '')) })).filter(p => /^[\w.-]+\.jpe?g$/i.test(p.a) && fs.existsSync(`${dir}/${p.a}`)).map(p => ({ leg: p.leg, d: fs.readFileSync(`${dir}/${p.a}`).toString('base64') })); }
  let r = await pede('estado', nota); console.log('estado', r.est); if (E.estado !== 'pronto' && r.est !== 'desistiu') return;
  const fim = Date.now() + 55 * 6e4; while (r.est === 'pronto' && Date.now() < fim) { await dorme(4); r = await pede('espera', { arvore }); }
  if (r.est === 'desistiu') { git('push', 'origin', '--delete', `pedido/${id}`); return; } if (r.est !== 'publicando') return console.log('parei de esperar:', r.est);
  // ---- publicar: só o que ele aprovou, juntado com a main de agora ----
  try {
    const sha = git('rev-parse', ramo); git('config', 'user.name', 'HR Smart'); git('config', 'user.email', 'hrsmart.sistemas@gmail.com');
    for (let i = 0; ; i++) {
      git('fetch', '-q', 'origin', 'main'); git('checkout', '-q', '-f', '-B', 'publica', 'origin/main'); try { git('merge', '--squash', sha); } catch { throw Error('Outra mudança mexeu no mesmo lugar. Toque em Ajustar e peça para juntar'); }
      git('rm', '-r', '-q', '-f', '--ignore-unmatch', 'pedidos'); fs.rmSync('pedidos', { recursive: true, force: true });
      for (const a of uteis.filter(a => /\.m?js$/.test(a) && fs.existsSync(a))) { try { ex('node', ['--check', ...(/^\s*(import|export)\b/m.test(fs.readFileSync(a, 'utf8')) ? ['--input-type=module'] : []), '-'], { input: fs.readFileSync(a), stdio: ['pipe', 'ignore', 'pipe'] }); } catch { throw Error('O código não passou na conferência: ' + a); } }
      const h = 'docs/HANDOFF.md', t = fs.readFileSync(h, 'utf8'), k = t.indexOf('\n') + 1, l = String(E.historico || E.resumo || '').replace(/\s+/g, ' ').slice(0, 600); fs.writeFileSync(h, `${t.slice(0, k)}- **Pedido pelo Sexta-feira** (${new Date(Date.now() - 108e5).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}; publicado com o toque do Hangel): ${l}\n${t.slice(k)}`);
      git('add', '-A'); git('commit', '-q', '-m', `${E.sistema}: ${String(E.titulo || 'mudança pedida pelo Sexta-feira').replace(/\s+/g, ' ').slice(0, 70)}`);
      try { git('push', '-q', 'origin', 'publica:main'); break; } catch (e) { if (i > 3) throw Error('A publicação está ocupada. Tente de novo'); await dorme(4); }
    }
  } catch (e) { console.log(e); await pede('naodeu', { erro: String(e.message).split('\n')[0] }); return; }
  const v = git('rev-parse', '--short', 'HEAD'); fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', `publicou=${v}\n`);
  await pede('publicado', { arvore, versao: v }); try { git('push', 'origin', '--delete', `pedido/${id}`); } catch { }
}
if (process.env.GITHUB_ACTIONS && process.env.MUDANCAS_API) principal().catch(e => { console.error(e); process.exit(1); });
