// Escreve no index.html a lista de todos os arquivos de código que o jogo usa, para o navegador pedir todos de
// uma vez em vez de descobrir um por um. uso: node modulos.js [--confere: só avisa se a lista está velha]
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), H = path.join(R, 'index.html'), h = fs.readFileSync(H, 'utf8');
const mapa = JSON.parse(h.match(/<script type="importmap">(.*?)<\/script>/)[1]).imports, vistos = new Set();
const acha = (n, de) => { if (n[0] === '.') return path.join(path.dirname(de), n); if (mapa[n]) return path.join(R, mapa[n]); const k = Object.keys(mapa).find(k => k.endsWith('/') && n.startsWith(k)); return k && path.join(R, mapa[k], n.slice(k.length)); };
(function segue(f) { if (vistos.has(f)) return; vistos.add(f); for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w$*{},\s]*?from\s*)?["']([^"'\n]+)["']/g)) { const q = acha(m[1], f); if (q && fs.existsSync(q)) segue(q); else if (m[1][0] === '.') throw Error(`${f}: não achei ${m[1]}`); } })(path.join(R, 'src/jogo.js'));
const L = [...vistos].map(f => path.relative(R, f).replace(/\\/g, '/')).map(f => f[0] === '.' ? f : './' + f), bloco = `<!--modulos-->${L.map(f => `<link rel="modulepreload" href="${f}">`).join('')}<!--/modulos-->`, n = h.replace(/<!--modulos-->[\s\S]*?<!--\/modulos-->/, () => bloco);
if (process.argv.includes('--confere')) { if (n !== h) { console.error('a lista de módulos do index.html está velha: rode node novo/ferramentas/modulos.js'); process.exit(1); } } else fs.writeFileSync(H, n);
console.log(L.length, 'módulos');
