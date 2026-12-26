// Vozes gravadas: um pacote por capítulo, baixado com calma depois que o jogo abre. Cada frase traz a
// própria trilha de boca (30 desenhos por segundo), e o lábio e a cabeça acompanham a fala.
import { CAP } from './mapa.js';
import { saidaVoz, abaixar } from './som.js';
export const Boca = { quem: null, abre: 0, larga: 0, forca: 0, dur: 0, t: 0 };
const RITMO = 30, prontas = new Map(); let ix = null, D = null, chegou = 0, vez = 0, tocando = null;
const chave = (q, t) => { let x = 2166136261; const s = q + '|' + t; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return (x >>> 0).toString(36); };
const linha = (q, t) => ix?.[chave(q, t)]; // [onde começa, tamanho, duração, boca]
export const duracao = (q, t) => { const l = linha(q, t); return l && saidaVoz()?.on && chegou >= l[0] + l[1] ? l[2] : 0; };
// as frases vêm na ordem da história: dá para falar as primeiras antes de o pacote terminar de chegar
export async function baixarVozes(pasta) {
  if (ix || navigator.connection?.saveData) return;
  try { const r = await fetch(new URL('vozes.json', pasta)); if (!r.ok) return; const j = (await r.json())[CAP]; const b = await fetch(new URL(`voz${CAP}.bin`, pasta)); if (!b.ok) return; const d = new Uint8Array(j.n); ix = j.f; D = d;
    if (b.body) { const l = b.body.getReader(); for (;;) { const { done, value } = await l.read(); if (done) break; d.set(value.subarray(0, d.length - chegou), chegou); chegou = Math.min(d.length, chegou + value.length); } } else { d.set(new Uint8Array(await b.arrayBuffer())); chegou = d.length; }
  } catch (e) { console.info('vozes: ' + e.message); } }
const abrir = (q, t) => { const l = linha(q, t), s = saidaVoz(); if (!l || !s || chegou < l[0] + l[1]) return null; const k = chave(q, t); let p = prontas.get(k); if (!p) { p = s.c.decodeAudioData(D.slice(l[0], l[0] + l[1]).buffer).catch(() => null); prontas.set(k, p); if (prontas.size > 14) prontas.delete(prontas.keys().next().value); } return p; };
export const prepara = L => { if (saidaVoz()?.on) for (const [q, t] of L.slice(0, 9)) abrir(q, t); };
export function calar(seco) { vez++; if (tocando) { const { f, g, c } = tocando; tocando = null; try { g.gain.setTargetAtTime(0, c.currentTime, seco ? .01 : .03); f.stop(c.currentTime + .15); } catch { } } Boca.quem = null; Boca.dur = 0; abaixar(0); }
// quem: dono da voz; como: nome que está na tela (antes de lembrar, todo mundo é "Alguém"); tom: mais fina ou mais grossa
export function dizer(q, t, { como = q, tom = 1, forte = 1, baixinho = false } = {}) {
  calar(); const s = saidaVoz(), l = linha(q, t); if (!s?.on || !l) return 0; const p = abrir(q, t); if (!p) return 0; const v = vez; Boca.quem = como; Boca.dur = l[2] / tom; Boca.t = 0; if (!baixinho) abaixar(1);
  p.then(b => { if (v !== vez) return; if (!b) return calar(); const f = s.c.createBufferSource(), g = s.c.createGain(); f.buffer = b; f.playbackRate.value = tom; g.gain.value = forte; f.connect(g).connect(s.no); const t0 = s.c.currentTime + .02; f.start(t0); tocando = { f, g, c: s.c, t0, m: l[3], tom, dur: l[2] }; });
  return l[2] / tom; }
// esforço da Nara (pulo, golpe, tombo…): sorteia uma das gravações, sem repetir a última e sem cortar ninguém que esteja falando
const ultima = {}; let folga = 0;
export function esforco(tipo, chance = 1, quantos = 3) {
  if (tocando || Boca.quem || !ix || Math.random() > chance || (folga > 0 && tipo !== 'dor')) return; let i = 1 + Math.random() * quantos | 0; if (i === ultima[tipo]) i = i % quantos + 1; ultima[tipo] = i; folga = .9;
  dizer('Nara', '!' + tipo + i, { tom: .97 + Math.random() * .07, forte: .8, baixinho: true }); }
export function passoVoz(dt) {
  folga -= dt;
  let a = 0, w = 0; const T = tocando; if (T) { const p = (T.c.currentTime - T.t0 - (T.c.outputLatency || 0) * .7) * T.tom; Boca.t = Math.max(0, p); if (p > T.dur + .08) calar(); else if (p > 0) { const x = p * RITMO, i = x | 0, k = x - i, c = j => { const n = T.m.charCodeAt(Math.min(j, T.m.length - 1)) - 48; return [(n / 5 | 0) / 7, n % 5 / 2 - 1]; }, [a0, w0] = c(i), [a1, w1] = c(i + 1); a = a0 + (a1 - a0) * k; w = w0 + (w1 - w0) * k; } }
  const r = 1 - Math.exp(-38 * dt); Boca.abre += (a - Boca.abre) * r; Boca.larga += (w - Boca.larga) * r; Boca.forca += (a - Boca.forca) * (1 - Math.exp(-9 * dt)); }
// a cabeça marca as sílabas fortes; sem voz, balança de leve
export const aceno = t => Boca.dur ? (Boca.forca - .3) * .26 + Math.sin(t * 1.9) * .03 : Math.sin(t * 7) * .06;
