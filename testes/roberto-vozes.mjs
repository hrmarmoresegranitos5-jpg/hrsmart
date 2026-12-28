// Lista o que precisa ser gravado para a conversa de voz da demonstração (roberto/voz/<código>.mp3). Sai em JSON para o gerador.
import { aplica } from '../roberto/regras.js'; import { semente, FALA } from '../roberto/dados.js'; import { falado, codigo } from '../roberto/fala.js';
const L = []; for (const hh of ['09', '14', '20']) { // bom dia, boa tarde e boa noite
  const ini = Date.parse(`2026-12-28T${hh}:00:00-03:00`), S = semente(ini), SIS = { id: 's', papel: 'sistema' }; let h = ini, k = 0, sug = 0; const diz = t => { L.push([codigo(t), t, 'cli']); h += 1000; aplica(S, { i: 'a' + ++k, id: 'a' + k, h, t: 'msg.entra', tel: FALA.tel, nome: FALA.nome, txt: t, tipo: 'audio' }, SIS); const c = S.conv[FALA.tel], n = c.msgs.length; h += 1000; const r = aplica(S, { i: 'b' + ++k, h, t: 'at.vez', tel: FALA.tel, p: 'vozvozvozvozvozvo1' }, SIS); if (r.erro) throw Error(r.erro); for (const m of c.msgs.slice(n)) if (m.voz) L.push([codigo(falado(m.txt)), falado(m.txt), 'at']); return c.at.q; };
let q = diz(FALA.ini); for (let i = 0; i < 9 && q; i++) q = diz(q.t === 'sug' ? FALA.sug[Math.min(1, sug++)] : FALA[q.t]);
if (!Object.values(S.ped).some(p => p.tel === FALA.tel)) { console.error('a conversa não fechou', q); process.exit(1); }
}
console.log(JSON.stringify([...new Map(L.map(x => [x[0], x])).values()], null, 1));
