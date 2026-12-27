// Junta a demo inteira (código, fontes, modelos) numa página só, para abrir sem servidor.
// uso: node pagina-unica.js <pasta com node_modules/esbuild> <saida.html>
const fs = require('fs'), path = require('path'), { createRequire } = require('module');
const [, , nm, saida] = process.argv, R = path.join(__dirname, '..'), V = path.join(R, '..', 'vendor');
const esbuild = createRequire(path.resolve(nm, 'x.js'))('esbuild'), b64 = f => fs.readFileSync(f).toString('base64');
const js = esbuild.buildSync({ entryPoints: [path.join(R, 'src/jogo.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, external: ['node:module', 'fs', 'path'], logOverride: { 'commonjs-variable-in-esm': 'silent' },
  alias: { three: path.join(V, 'three/build/three.module.js'), 'three/addons': path.join(V, 'three/examples/jsm') } }).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = fs.readFileSync(path.join(R, 'fontes/fontes.css'), 'utf8').split('@font-face').filter(b => /url/.test(b)).map(b => '@font-face' + b).join('').replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\(['"]?([^'")]+)['"]?\)/g, (m, u) => `url(data:font/woff2;base64,${b64(path.join(R, 'fontes', path.basename(u.split('?')[0])))})`);
const zlib = require('zlib'), dados = {}, gz = {}, poe = (n, f) => { if (/\.(bin|glb|wasm|ktx2)$|^(modelos|bonecos|pecas|recife|sertao|museu)\.json$/.test(n)) gz[n] = zlib.gzipSync(fs.readFileSync(f), { level: 9 }).toString('base64'); else dados[n] = b64(f); }; // os modelos vão comprimidos
for (const n of fs.readdirSync(path.join(R, 'dados'))) if (/\.\w+$/.test(n) && !/ktx2$|^voz/.test(n)) poe(n, path.join(R, 'dados', n)); // das texturas, só as leves; as vozes (voz*.mp3 e vozes.json) vão ao lado da página, em arquivos soltos
for (const n of fs.readdirSync(path.join(R, 'dados/leve'))) poe('leve/' + n, path.join(R, 'dados/leve', n)); poe('basis_transcoder.wasm', path.join(V, 'basis/basis_transcoder.wasm'));
const h = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), estilo = h.match(/<style>[\s\S]*?<\/style>/)[0], corpo = h.match(/<body>([\s\S]*)<script type="module"/)[1];
fs.writeFileSync(saida, `<meta charset="utf-8"><title>Quem Roubou a Noite?</title>
<meta name="claude:search" content="Jogo de aventura 3D em português, para celular e computador. Alguém roubou todas as estrelas do céu de Beira-Céu. A detetive Nara junta pistas, desconfia de quem não devia e corre atrás do ladrão Vico Mão-Leve.">
<meta name="claude:viewport-fit-sides" content="cover">
<style>${css}</style>${estilo}${corpo}<script>window.__DADOS=${JSON.stringify(dados)};window.__GZ=${JSON.stringify(gz)}</script><script type="module">${js}</script>`);
console.log(saida, (fs.statSync(saida).size / 1e6).toFixed(1) + ' MB');
