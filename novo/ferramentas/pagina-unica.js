// Junta a demo inteira (código, fontes, modelos) numa página só, para abrir sem servidor.
// uso: node pagina-unica.js <pasta com node_modules/esbuild> <saida.html>
const fs = require('fs'), path = require('path'), { createRequire } = require('module');
const [, , nm, saida] = process.argv, R = path.join(__dirname, '..'), V = path.join(R, '..', 'vendor');
const esbuild = createRequire(path.resolve(nm, 'x.js'))('esbuild'), b64 = f => fs.readFileSync(f).toString('base64');
const js = esbuild.buildSync({ entryPoints: [path.join(R, 'src/jogo.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false,
  alias: { three: path.join(V, 'three/build/three.module.js'), 'three/addons': path.join(V, 'three/examples/jsm') } }).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = fs.readFileSync(path.join(V, 'fontes/fontes.css'), 'utf8').split('@font-face').filter(b => /Baloo 2/.test(b)).map(b => '@font-face' + b).join('').replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\(['"]?([^'")]+)['"]?\)/g, (m, u) => `url(data:font/woff2;base64,${b64(path.join(V, 'fontes', path.basename(u.split('?')[0])))})`);
const dados = Object.fromEntries(fs.readdirSync(path.join(R, 'dados')).map(n => [n, b64(path.join(R, 'dados', n))]));
const h = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), estilo = h.match(/<style>[\s\S]*?<\/style>/)[0], corpo = h.match(/<body>([\s\S]*)<script type="module"/)[1];
fs.writeFileSync(saida, `<title>Fiapo, o fio do mundo</title>
<meta name="claude:search" content="Jogo de aventura 3D em português, para celular e computador. Você controla uma boneca de pano numa vila costurada de retalhos: corre, plana, balança numa linha, luta com uma agulha e enfrenta um chefe. Visual colorido de tecido e bordado. Plataforma e ação em terceira pessoa.">
<meta name="claude:viewport-fit-sides" content="cover">
<style>${css}</style>${estilo}${corpo}<script>window.__DADOS=${JSON.stringify(dados)}</script><script type="module">${js}</script>`);
console.log(saida, (fs.statSync(saida).size / 1e6).toFixed(1) + ' MB');
