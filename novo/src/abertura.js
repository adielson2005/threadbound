// Vídeos em tela cheia: a abertura do estúdio e o filme do começo da história. Enquanto a abertura toca, os arquivos do jogo só são baixados: montar o mundo trava
// a tela por instantes e faria o vídeo engasgar, então isso fica para a tela de carregamento.
import { telaDeCarga } from './carregando.js'; import { APP } from './aparelho.js';
const el = document.querySelector('#abertura'), v = el.querySelector('video'), aviso = el.querySelector('b'), leg = el.querySelector('p'), EMB = window.__DADOS;
let pref = {}; try { pref = JSON.parse(localStorage.getItem('fiapo2-pref')) || {}; } catch { }
const dado = async n => { if (EMB) { const b = atob(EMB[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; } const r = await fetch(new URL('../dados/' + n, import.meta.url)); if (!r.ok) throw Error(n); return r.blob(); };
const espera = ms => new Promise(r => setTimeout(r, ms));
// o filme já vem baixando enquanto a pessoa escolhe a dificuldade; k conta quanto chegou, de 0 a 1 (null: o servidor não disse o tamanho)
let cedo;
const FILME = APP ? 'alta/historia.mp4' : 'historia.mp4'; // instalado: em 1080p
async function baixaFilme(b) { if (EMB) return dado('historia.mp4'); const r = await fetch(new URL('../dados/' + FILME, import.meta.url)); if (!r.ok) throw Error('historia.mp4'); const total = +r.headers.get('content-length'), l = total && r.body?.getReader(); if (!l) return r.blob(); b.k = 0; const P = []; for (let n = 0; ;) { const { done, value } = await l.read(); if (done) return new Blob(P); P.push(value); b.k = Math.min(1, (n += value.length) / total); } }
const pedeFilme = () => { if (!cedo) { const b = cedo = { k: null, pronto: false }; b.p = baixaFilme(b); b.p.then(() => { b.pronto = true; }, () => { if (cedo === b) cedo = null; }); } return cedo; };
export const adiantaFilme = () => { if (!EMB) pedeFilme(); };
// as estrelas acendem com o que já chegou, mas nunca tão depressa que não dê para ver
async function esperaFilme(pulou) {
  const b = pedeFilme(), tela = telaDeCarga(el.querySelector('#espera'), 'A história já vai começar…'), t0 = performance.now(), s = () => (performance.now() - t0) / 1000; el.classList.add('vindo');
  const tique = setInterval(() => tela.anda(Math.min(s() / 2, b.pronto ? 1 : b.k ?? Math.min(.8, s() / 5))), 80);
  try { const r = await Promise.race([Promise.all([b.p, espera(2300)]), espera(45000).then(() => { throw Error('demorou'); }), pulou]); return r[0]; } finally { clearInterval(tique); }
}
async function tocar(arquivo, filme) {
  if (el.hidden) return; // o jogo recarregou sozinho (trocou o gráfico, saiu para o menu): não repete
  el.classList.toggle('historia', filme); aviso.textContent = ''; let fim, pula; const acabou = new Promise(r => fim = r), pulou = new Promise((_, r) => pula = r); pulou.catch(() => { }); let guarda = 0, pode = 0, url, falas = [];
  if (filme) pode = setTimeout(() => { aviso.textContent = 'Pular'; aviso.onclick = () => pula(Error('pulou')); }, 5000); // demorou para baixar: dá para seguir sem o filme
  try {
    v.onended = v.onerror = () => fim(); const dados = filme ? await esperaFilme(pulou) : await Promise.race([dado(arquivo), espera(6000).then(() => { throw Error('demorou'); })]);
    if (filme) try { falas = JSON.parse(await new Response(await dado('historia.json')).text()); } catch { }
    v.ontimeupdate = () => { const f = falas.find(f => v.currentTime >= f[0] && v.currentTime < f[1]); leg.textContent = f ? f[2] : ''; };
    // como blob funciona igual no APK, no site e na página única
    clearTimeout(pode); pode = 0; aviso.textContent = ''; aviso.onclick = null; url = URL.createObjectURL(new Blob([dados], { type: 'video/mp4' })); v.src = url; const vol = pref.conf?.efeitos ?? (pref.mudo ? 0 : .8); v.volume = vol; v.muted = !vol;
    const toca = async () => { await v.play(); el.classList.remove('vindo'); aviso.textContent = pode ? 'Pular' : ''; el.classList.add('toca'); clearTimeout(guarda); guarda = setTimeout(fim, ((v.duration || 60) - v.currentTime + 3) * 1000); };
    try { await toca(); } catch (e) { if (e.name !== 'NotAllowedError') throw e; // navegador só libera som depois de um toque
      aviso.textContent = 'Toque para começar'; el.classList.add('toque'); await new Promise(r => { el.onclick = r; onkeydown = r; }); el.classList.remove('toque'); aviso.textContent = ''; await toca(); }
    document.onvisibilitychange = () => { if (document.hidden) { v.pause(); clearTimeout(guarda); } else if (!v.ended) toca().catch(fim); };
    pode = setTimeout(() => { aviso.textContent = 'Pular'; onkeydown = () => fim(); (filme ? aviso : el).onclick = () => fim(); }, 900); // no filme só o botão pula: um toque sem querer não estraga a história
    await acabou;
  } catch (e) { console.info('Abertura pulada:', e.message); }
  clearTimeout(guarda); clearTimeout(pode); leg.textContent = ''; document.onvisibilitychange = v.ontimeupdate = el.onclick = aviso.onclick = onkeydown = null; el.classList.add('sai'); v.pause(); await espera(400); el.hidden = true; el.classList.remove('sai', 'toca', 'historia', 'vindo'); el.querySelector('#espera').innerHTML = ''; v.removeAttribute('src'); v.load(); if (url) URL.revokeObjectURL(url);
}
export const abertura = tocar('abertura.mp4', false);
// volume e tela são os da hora em que a pessoa aperta Novo jogo
export const filme = volume => { pref = { conf: { efeitos: volume } }; el.hidden = false; return tocar('historia.mp4', true).finally(() => { cedo = null; }); };
