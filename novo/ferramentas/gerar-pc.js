// Pacote do Windows -> build/pc/. Uso: node novo/ferramentas/gerar-pc.js [win32|linux]   (linux só serve para testar aqui)
// Precisa de: npm i @electron/packager @electron/asar (a pasta vem em NODE_PATH) e, para o instalador, makensis e ImageMagick.
const fs = require('fs'), path = require('path'), { execFileSync: roda } = require('child_process');
const raiz = path.join(__dirname, '../..'), alvo = process.argv[2] || 'win32', B = path.join(raiz, 'build/pc'), app = path.join(B, 'app');
const { version } = JSON.parse(fs.readFileSync(path.join(raiz, 'novo/pc/package.json'))), icone = path.join(raiz, 'novo/android/res/drawable-xxxhdpi/icone.png');
(async () => {
  fs.rmSync(app, { recursive: true, force: true }); fs.mkdirSync(app, { recursive: true });
  for (const f of ['package.json', 'principal.js', 'teste.js']) fs.copyFileSync(path.join(raiz, 'novo/pc', f), path.join(app, f));
  roda('sh', [path.join(raiz, 'novo/ferramentas/juntar-www.sh'), path.join(app, 'www')]); fs.copyFileSync(icone, path.join(app, 'icone.png'));
  roda('convert', [icone, '-define', 'icon:auto-resize=256,128,64,48,32,16', path.join(B, 'icone.ico')]);
  const { packager } = await import(require.resolve('@electron/packager'));
  const [pasta] = await packager({ dir: app, out: B, overwrite: true, platform: alvo, arch: 'x64', electronVersion: process.env.ELECTRON || '45.8.2', electronZipDir: process.env.ELECTRON_ZIPS, asar: true, prune: false, name: 'Quem Lembra de Nara', executableName: 'QuemLembraDeNara', icon: path.join(B, 'icone.ico'), appVersion: version, appCopyright: 'Pavulagem Studios', win32metadata: { CompanyName: 'Pavulagem Studios', FileDescription: 'Quem Lembra de Nara?', ProductName: 'Quem Lembra de Nara?' } });
  // o Chromium traz dezenas de idiomas e um compilador de WebGPU que o jogo não usa
  for (const f of fs.readdirSync(path.join(pasta, 'locales'))) if (!/^(pt-BR|en-US)\.pak$/.test(f)) fs.rmSync(path.join(pasta, 'locales', f));
  for (const f of ['dxcompiler.dll', 'dxil.dll']) fs.rmSync(path.join(pasta, f), { force: true });
  console.log(pasta); if (alvo !== 'win32') return;
  const inst = path.join(raiz, 'build/QuemLembraDeNara-Instalador.exe');
  roda('makensis', ['-V2', '-INPUTCHARSET', 'UTF8', `-DPASTA=${pasta}`, `-DSAIDA=${inst}`, `-DICONE=${path.join(B, 'icone.ico')}`, `-DVERSAO=${version}`, path.join(raiz, 'novo/pc/instalador.nsi')], { stdio: 'inherit' });
  console.log(inst, (fs.statSync(inst).size / 1e6).toFixed(1) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
