// Copia as telas do Pedido Certo para publico/ antes de testar ou publicar.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const raiz = path.dirname(fileURLToPath(import.meta.url)), de = path.join(raiz, '..', 'pedidocerto'), para = path.join(raiz, 'publico');
fs.rmSync(para, { recursive: true, force: true }); fs.mkdirSync(para, { recursive: true });
for (const f of ['index.html', 'privacidade.html', 'manifest.json', 'monte.js', 'ramos.js', 'nuvem.js', 'aviso-sw.js', 'acabamento-pc.css', 'icons', 'fotos']) fs.cpSync(path.join(de, f), path.join(para, f), { recursive: true });
console.log('Telas copiadas para publico/');
