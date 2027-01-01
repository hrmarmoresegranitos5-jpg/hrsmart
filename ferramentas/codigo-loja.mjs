// Código do nome da loja para sexta/andamento.json. Uso: node ferramentas/codigo-loja.mjs "Nome da Loja"
const t = (process.argv[2] || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } console.log(h.toString(16).padStart(8, '0'));
