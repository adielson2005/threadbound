// Só para conferir o pacote (--teste=pasta): abre o jogo, joga um pouco, tira fotos, escreve o que deu errado e fecha.
const fs = require('fs'), path = require('path'), { app } = require('electron');
module.exports = (jan, pasta) => {
  const c = jan.webContents, erros = [], espera = ms => new Promise(r => setTimeout(r, ms)), roda = js => c.executeJavaScript(js, true); fs.mkdirSync(pasta, { recursive: true });
  c.on('console-message', (e, n, m) => { const t = e.message ?? m, g = e.level ?? n; if (g === 'error' || g === 3) erros.push(String(t).slice(0, 400)); }); c.on('did-fail-load', (_, n, d, u) => erros.push(`${n} ${d} ${u}`)); c.on('render-process-gone', (_, d) => erros.push('caiu: ' + d.reason));
  const foto = async n => fs.writeFileSync(path.join(pasta, n + '.png'), (await c.capturePage()).toPNG()), sai = async o => { fs.writeFileSync(path.join(pasta, 'resultado.json'), JSON.stringify({ ...o, erros }, null, 1)); app.exit(o.ok ? 0 : 1); };
  setTimeout(() => sai({ ok: false, porque: 'demorou demais' }), 240000);
  c.once('did-finish-load', async () => { try {
    const t0 = Date.now(); await espera(3500); await foto('0-abertura'); while (!await roda('!!window.__fio?.pronto')) { await roda("document.querySelector('#abertura')?.click();document.querySelector('#abertura b')?.click()"); await espera(700); } const abriu = Date.now() - t0; await espera(1500); await foto('1-menu');
    const info = await roda(`(()=>{const g=document.createElement('canvas').getContext('webgl2'),d=g.getExtension('WEBGL_debug_renderer_info');return {placa:d&&g.getParameter(d.UNMASKED_RENDERER_WEBGL),tela:[innerWidth,innerHeight,devicePixelRatio],video:document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'),nivel:'leve'}})()`);
    await roda("__fio.trocarGrafico('leve').then(()=>0)"); await espera(800);
    await roda(`__fio.vaga=3;__fio.comecar({v:1,cap:1,etapa:4,estrelas:{},conchas:12,itens:[],ouro:[],baus:[],roupas:['lilas'],roupa:'lilas',compras:{},max:5,dano:1,tempo:9,quedas:0,cad:[],p:[0,0,28],dif:'normal',ceu:{h:16}});0`); await espera(2500);
    // sem placa de vídeo o jogo roda bem devagar: segura o W até ela andar meio metro
    const p0 = await roda('__fio.heroi.p.toArray()'), q0 = await roda('__fio.tempo'); let p1 = p0, andou = 0; for (const type of ['keyDown', 'char']) c.sendInputEvent({ type, keyCode: 'W' });
    for (let i = 0; i < 80 && andou < .5; i++) { await espera(500); p1 = await roda('__fio.heroi.p.toArray()'); andou = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]); } c.sendInputEvent({ type: 'keyUp', keyCode: 'W' }); await foto('2-jogo');
    await roda('__fio.salvar()'); const salvo = await roda("!!localStorage.getItem('fiapo2-save-3')"); await sai({ ok: salvo && andou >= .5, abriu, andou, salvo, tempo: (await roda('__fio.tempo')) - q0, ...info });
  } catch (e) { await sai({ ok: false, porque: String(e?.stack || e) }); } });
};
