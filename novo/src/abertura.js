// Abertura do estúdio. Enquanto ela toca, os arquivos do jogo só são baixados: montar o mundo trava
// a tela por instantes e faria o vídeo engasgar, então isso fica para a tela de carregamento.
const el = document.querySelector('#abertura'), v = el.querySelector('video'), aviso = el.querySelector('b'), EMB = window.__DADOS;
let pref = {}; try { pref = JSON.parse(localStorage.getItem('fiapo2-pref')) || {}; } catch { }
const dado = async n => { if (EMB) { const b = atob(EMB[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; } const r = await fetch(new URL('../dados/' + n, import.meta.url)); if (!r.ok) throw Error(n); return r.blob(); };
const espera = ms => new Promise(r => setTimeout(r, ms));
async function tocar() {
  if (el.hidden) return; // o jogo recarregou sozinho (trocou o gráfico, saiu para o menu): não repete
  let fim; const acabou = new Promise(r => fim = r); let guarda = 0, url;
  try {
    v.onended = v.onerror = () => fim(); const dados = await Promise.race([dado('abertura.mp4'), espera(6000).then(() => { throw Error('demorou'); })]);
    // como blob funciona igual no APK, no site e na página única
    url = URL.createObjectURL(new Blob([dados], { type: 'video/mp4' })); v.src = url; const vol = pref.conf?.efeitos ?? (pref.mudo ? 0 : .8); v.volume = vol; v.muted = !vol;
    const toca = async () => { await v.play(); el.classList.add('toca'); clearTimeout(guarda); guarda = setTimeout(fim, 9000); };
    try { await toca(); } catch (e) { if (e.name !== 'NotAllowedError') throw e; // navegador só libera som depois de um toque
      aviso.textContent = 'Toque para começar'; await new Promise(r => { el.onclick = r; onkeydown = r; }); aviso.textContent = ''; await toca(); }
    document.onvisibilitychange = () => { if (document.hidden) { v.pause(); clearTimeout(guarda); } else if (!v.ended) toca().catch(fim); };
    setTimeout(() => { aviso.textContent = 'Pular'; el.onclick = onkeydown = () => fim(); }, 900);
    await acabou;
  } catch (e) { console.info('Abertura pulada:', e.message); }
  clearTimeout(guarda); document.onvisibilitychange = el.onclick = onkeydown = null; el.classList.add('sai'); v.pause(); await espera(400); el.hidden = true; v.removeAttribute('src'); v.load(); if (url) URL.revokeObjectURL(url);
}
export const abertura = tocar();
