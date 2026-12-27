// Grava os planos do filme: node filmar.cjs <pasta> <largura> <altura> <planos.json> <plano,plano…> [quadro,quadro… (só prévia)]
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [pasta, W, H, arq, quais, previa] = process.argv.slice(2), F = JSON.parse(fs.readFileSync(arq)), base = process.env.JOGO || 'http://localhost:8123/novo/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +W, height: +H } }); p.on('pageerror', e => { console.log('ERRO', e.message, (e.stack || '').split('\n')[1] || ''); process.exit(1); }); p.on('console', m => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
  await p.addInitScript(n => { localStorage.setItem('fiapo2-pref', JSON.stringify({ conf: { nivel: n, musica: 0, efeitos: 0 } })); localStorage.setItem('fiapo2-direto', 1); }, process.env.NIVEL || 'lindo');
  await p.goto(base); await p.waitForFunction(() => window.__fio?.pronto, null, { timeout: 60000 }); await p.evaluate(() => { __fio.manual = true; }); await p.addScriptTag({ type: 'module', url: base + 'ferramentas/filme.js' }); await p.waitForFunction(() => window.filmePronto, null, { timeout: 30000 }); await p.evaluate(t => window.TITULO = t, F.titulo);
  for (const n of quais.split(',')) { const t0 = Date.now(), [, d, , emenda = 0] = F.planos.find(q => q[0] === n), N = await p.evaluate(([n, d]) => plano(n, d), [n, d]), qs = previa ? previa.split(',').map(f => Math.min(N - 1, Math.round(N * f))) : [...Array(N + emenda).keys()]; // os quadros a mais servem para a emenda com o plano seguinte
    for (const i of qs) fs.writeFileSync(`${pasta}/${n}_${String(i).padStart(4, '0')}.jpg`, Buffer.from(await p.evaluate(i => quadro(i), i), 'base64')); console.log(n, qs.length, 'quadros', ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  await b.close();
})().catch(e => { console.log('FALHA', e.message); process.exit(1); });
