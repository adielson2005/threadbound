// Vídeos em tela cheia: a abertura do estúdio e o filme do começo da história. Enquanto a abertura toca, os arquivos do jogo só são baixados: montar o mundo trava
// a tela por instantes e faria o vídeo engasgar, então isso fica para a tela de carregamento.
const el = document.querySelector('#abertura'), v = el.querySelector('video'), aviso = el.querySelector('b'), leg = el.querySelector('p'), EMB = window.__DADOS;
let pref = {}; try { pref = JSON.parse(localStorage.getItem('fiapo2-pref')) || {}; } catch { }
const dado = async n => { if (EMB) { const b = atob(EMB[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; } const r = await fetch(new URL('../dados/' + n, import.meta.url)); if (!r.ok) throw Error(n); return r.blob(); };
const espera = ms => new Promise(r => setTimeout(r, ms));
let cedo; // o filme já vem baixando enquanto a pessoa escolhe a dificuldade
export const adiantaFilme = () => { if (!EMB && !cedo) { cedo = dado('historia.mp4'); cedo.catch(() => { cedo = null; }); } };
async function tocar(arquivo, filme) {
  if (el.hidden) return; // o jogo recarregou sozinho (trocou o gráfico, saiu para o menu): não repete
  el.classList.toggle('historia', filme); aviso.textContent = filme ? 'Carregando…' : ''; let fim; const acabou = new Promise(r => fim = r); let guarda = 0, pode = 0, url, falas = [];
  try {
    v.onended = v.onerror = () => fim(); const dados = await Promise.race([filme && cedo || dado(arquivo), espera(filme ? 15000 : 6000).then(() => { throw Error('demorou'); })]);
    if (filme) try { falas = JSON.parse(await new Response(await dado('historia.json')).text()); } catch { }
    v.ontimeupdate = () => { const f = falas.find(f => v.currentTime >= f[0] && v.currentTime < f[1]); leg.textContent = f ? f[2] : ''; };
    // como blob funciona igual no APK, no site e na página única
    url = URL.createObjectURL(new Blob([dados], { type: 'video/mp4' })); v.src = url; const vol = pref.conf?.efeitos ?? (pref.mudo ? 0 : .8); v.volume = vol; v.muted = !vol;
    const toca = async () => { await v.play(); aviso.textContent = pode ? 'Pular' : ''; el.classList.add('toca'); clearTimeout(guarda); guarda = setTimeout(fim, ((v.duration || 60) - v.currentTime + 3) * 1000); };
    try { await toca(); } catch (e) { if (e.name !== 'NotAllowedError') throw e; // navegador só libera som depois de um toque
      aviso.textContent = 'Toque para começar'; await new Promise(r => { el.onclick = r; onkeydown = r; }); aviso.textContent = ''; await toca(); }
    document.onvisibilitychange = () => { if (document.hidden) { v.pause(); clearTimeout(guarda); } else if (!v.ended) toca().catch(fim); };
    pode = setTimeout(() => { aviso.textContent = 'Pular'; onkeydown = () => fim(); (filme ? aviso : el).onclick = () => fim(); }, 900); // no filme só o botão pula: um toque sem querer não estraga a história
    await acabou;
  } catch (e) { console.info('Abertura pulada:', e.message); }
  clearTimeout(guarda); clearTimeout(pode); leg.textContent = ''; document.onvisibilitychange = v.ontimeupdate = el.onclick = aviso.onclick = onkeydown = null; el.classList.add('sai'); v.pause(); await espera(400); el.hidden = true; el.classList.remove('sai', 'toca', 'historia'); v.removeAttribute('src'); v.load(); if (url) URL.revokeObjectURL(url);
}
export const abertura = tocar('abertura.mp4', false);
// volume e tela são os da hora em que a pessoa aperta Novo jogo
export const filme = volume => { pref = { conf: { efeitos: volume } }; el.hidden = false; return tocar('historia.mp4', true).finally(() => { cedo = null; }); };
