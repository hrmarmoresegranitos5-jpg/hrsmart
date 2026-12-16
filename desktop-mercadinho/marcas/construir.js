// Gera um instalador para cada marca em marcas/*.json (o geral "padrao" e os com o nome e o ícone de cada cliente)
// Uso: node marcas/construir.js            → todas
//      node marcas/construir.js padaria-do-ze
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const raiz = path.join(__dirname, '..'), pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
const so = process.argv[2];
const marcas = fs.readdirSync(__dirname).filter(f => f.endsWith('.json')).map(f => f.replace('.json', '')).filter(m => !so || m === so);
for (const m of marcas) {
  const c = JSON.parse(fs.readFileSync(path.join(__dirname, m + '.json'), 'utf8'));
  console.log(`\n=== ${c.productName} ===`);
  fs.copyFileSync(path.join(__dirname, c.icone), path.join(raiz, 'build', 'icon.png'));
  fs.writeFileSync(path.join(raiz, 'marca.json'), JSON.stringify({ nome: c.productName, marca: m, instalador: c.instalador, ...(c.demo ? { demo: c.demo } : {}) }));
  const cfg = { ...pkg.build, appId: c.appId, productName: c.productName,
    extraMetadata: { name: 'hrsmart-' + m, productName: c.productName },
    win: { ...pkg.build.win, icon: 'build/icon.png', artifactName: c.instalador + '.${ext}' },
    nsis: { ...pkg.build.nsis, shortcutName: c.shortcutName } };
  fs.writeFileSync(path.join(raiz, 'build-' + m + '.json'), JSON.stringify(cfg, null, 2));
  execSync(`npx electron-builder --win --publish never --config build-${m}.json`, { cwd: raiz, stdio: 'inherit' });
}
