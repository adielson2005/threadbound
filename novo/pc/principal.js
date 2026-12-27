// Janela do jogo no computador. O jogo é uma página web (three.js, módulos ES): os arquivos saem de um
// endereço próprio do aplicativo (jogo://nara), lidos da pasta instalada. Nada vem da internet.
const { app, BrowserWindow, Menu, powerSaveBlocker, protocol, screen, shell } = require('electron');
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, 'www'), CASA = 'jogo://nara/novo/index.html', arg = n => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const TIPO = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', wasm: 'application/wasm', ktx2: 'image/ktx2', webp: 'image/webp', png: 'image/png', mp4: 'video/mp4', woff2: 'font/woff2' };
app.setName('Quem Roubou a Noite'); app.setPath('userData', arg('pasta') || path.join(app.getPath('appData'), 'Quem Roubou a Noite')); // onde ficam os jogos salvos
// quem já jogava com o nome antigo não perde nada: na primeira vez, a pasta de antes é copiada para a nova
try { const nova = app.getPath('userData'), velha = path.join(app.getPath('appData'), 'Quem Lembra de Nara'); if (!arg('pasta') && !fs.existsSync(path.join(nova, 'Local Storage')) && fs.existsSync(path.join(velha, 'Local Storage'))) { fs.mkdirSync(nova, { recursive: true }); fs.cpSync(path.join(velha, 'Local Storage'), path.join(nova, 'Local Storage'), { recursive: true }); } } catch { }
app.commandLine.appendSwitch('force_high_performance_gpu'); app.commandLine.appendSwitch('ignore-gpu-blocklist'); app.commandLine.appendSwitch('disable-component-update'); // nada de baixar coisas: funciona sem internet
protocol.registerSchemesAsPrivileged([{ scheme: 'jogo', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);

// entrega um arquivo, inteiro ou um pedaço (o vídeo pede pedaços)
async function arquivo(req) {
  const f = path.normalize(path.join(RAIZ, decodeURIComponent(new URL(req.url).pathname))); let b;
  try { if (!f.startsWith(RAIZ + path.sep)) throw 0; b = await fs.promises.readFile(f); } catch { return new Response('Não achei', { status: 404 }); }
  const cab = { 'Content-Type': TIPO[path.extname(f).slice(1)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }, r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''), n = b.length;
  if (!r || !r[1] && !r[2]) return new Response(b, { headers: cab });
  const de = r[1] ? +r[1] : Math.max(0, n - r[2]), ate = r[1] && r[2] ? Math.min(n - 1, +r[2]) : n - 1; if (de > ate) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  cab['Content-Range'] = `bytes ${de}-${ate}/${n}`; return new Response(b.subarray(de, ate + 1), { status: 206, headers: cab });
}

let jan; const lembra = () => path.join(app.getPath('userData'), 'janela.json');
function abrir() {
  protocol.handle('jogo', arquivo); Menu.setApplicationMenu(null); powerSaveBlocker.start('prevent-display-sleep');
  let cheia = true; try { cheia = JSON.parse(fs.readFileSync(lembra())).cheia; } catch { } if (arg('teste')) cheia = false;
  const { width, height } = screen.getPrimaryDisplay().workAreaSize, w = Math.min(1280, width), h = Math.min(720, height);
  jan = new BrowserWindow({ width: w, height: h, minWidth: 640, minHeight: 360, useContentSize: true, fullscreen: cheia, backgroundColor: '#000000', title: 'Quem Roubou a Noite?', icon: path.join(__dirname, 'icone.png'), show: false, webPreferences: { autoplayPolicy: 'no-user-gesture-required', spellcheck: false, backgroundThrottling: !arg('teste') } });
  jan.once('ready-to-show', () => jan.show()); const c = jan.webContents;
  const troca = () => { const v = !jan.isFullScreen(); jan.setFullScreen(v); try { fs.writeFileSync(lembra(), JSON.stringify({ cheia: v })); } catch { } };
  c.on('before-input-event', (e, t) => { if (t.type === 'keyDown' && !t.isAutoRepeat && (t.key === 'F11' || t.key === 'Enter' && t.alt)) { e.preventDefault(); troca(); } });
  // links de fora (as redes do estúdio) abrem no navegador
  const fora = u => { if (/^https:/.test(u)) shell.openExternal(u); }; c.setWindowOpenHandler(({ url }) => { fora(url); return { action: 'deny' }; }); c.on('will-navigate', (e, u) => { if (!u.startsWith('jogo://nara/')) { e.preventDefault(); fora(u); } });
  // foto do modo foto: vai direto para Imagens
  c.session.on('will-download', (_, i) => { const p = path.join(app.getPath('pictures'), 'Quem Roubou a Noite'); try { fs.mkdirSync(p, { recursive: true }); } catch { } i.setSavePath(path.join(p, `${Date.now()} ${i.getFilename()}`)); });
  if (arg('teste')) require('./teste.js')(jan, arg('teste')); jan.loadURL(CASA + (arg('rota') || ''));
}
if (!arg('teste') && !app.requestSingleInstanceLock()) app.quit();
else { app.on('second-instance', () => { if (jan) { if (jan.isMinimized()) jan.restore(); jan.focus(); } }); app.whenReady().then(abrir); app.on('window-all-closed', () => app.quit()); }
