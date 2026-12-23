// Estampas de tecido pintadas em canvas no carregamento -> texturas em camadas (com mipmaps).
// Camada = índice da técnica em ferramentas/escultor.py. cor: rgb pintado + alfa (quanto cobre a cor
// do modelo); rel: relevo (normal xy), claridade.
import * as THREE from 'three';
export const T = 256, CAMADAS = 15;
const G = (a, b = a) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
let semente = 7; const R = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
// repete o desenho nas 9 posições em volta: a estampa emenda sem costura
const emenda = (x, f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { x.save(); x.translate(i * T, j * T); f(x); x.restore(); } };
const disco = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };

function flor(x, h, a, b, r, cor, miolo, giro) {
  for (let i = 0; i < 6; i++) {
    const t = giro + i / 6 * 6.283, px = a + Math.cos(t) * r * .58, py = b + Math.sin(t) * r * .58;
    x.fillStyle = cor; x.beginPath(); x.ellipse(px, py, r * .5, r * .36, t, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = r * .07; x.beginPath(); x.moveTo(a + Math.cos(t) * r * .3, b + Math.sin(t) * r * .3); x.lineTo(a + Math.cos(t) * r * .82, b + Math.sin(t) * r * .82); x.stroke();
    h.fillStyle = 'rgba(190,190,190,1)'; h.beginPath(); h.ellipse(px, py, r * .46, r * .32, t, 0, 7); h.fill();
  }
  disco(x, a, b, r * .28, miolo); disco(x, a, b, r * .12, '#7a3b10');
}
const desenhos = {
  1(x, h) { // chita: flores grandes e folhas
    emenda(x, x => { for (const [a, b, r, t] of [[60, 60, 30, .4], [190, 40, 24, 2], [128, 140, 34, 3.6], [30, 190, 22, 5], [215, 200, 30, 1]]) for (const s of [0, 2.4]) {
      x.save(); x.translate(a, b); x.rotate(t + s); x.fillStyle = '#1f8a5b'; x.beginPath(); x.ellipse(r * 1.15, 0, r * .55, r * .22, .2, 0, 7); x.fill(); x.strokeStyle = '#8fdca0'; x.lineWidth = 2; x.beginPath(); x.moveTo(r * .7, 0); x.lineTo(r * 1.6, 0); x.stroke(); x.restore(); } });
    const f = [[60, 60, 34, '#ffd23f', '#e0452f'], [190, 40, 26, '#ffffff', '#ffc62e'], [128, 140, 40, '#ff8fb4', '#ffe58a'], [30, 190, 24, '#ffffff', '#ff8a3c'], [215, 200, 34, '#ffb03c', '#d6325a']];
    for (const q of f) emenda(x, x => { h.save(); h.setTransform(x.getTransform()); flor(x, h, q[0], q[1], q[2], q[3], q[4], q[0]); h.restore(); });
    emenda(x, x => { for (const [a, b] of [[120, 60], [100, 215], [240, 110], [165, 235], [15, 110], [180, 100]]) disco(x, a, b, 5, '#ffe58a'); });
  },
  2(x, h) { // xadrez vichy
    x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 32, T); x.fillRect(0, i * 64, T, 32); }
    h.fillStyle = 'rgba(100,100,100,.5)'; for (let i = 0; i < 8; i++) { h.fillRect(i * 32, 0, 3, T); h.fillRect(0, i * 32, T, 3); }
  },
  3(x, h) { emenda(x, x => { h.save(); h.setTransform(x.getTransform()); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = 32 + i * 64 + (j % 2) * 32, b = 32 + j * 64; disco(x, a, b, 13, 'rgba(255,255,255,.92)'); disco(h, a, b, 13, '#c0c0c0'); } h.restore(); }); },
  4(x, h) { // madeira
    for (let i = 0; i < 4; i++) { const s = 64 * i; x.fillStyle = `rgba(${i % 2 ? '255,220,170' : '80,35,10'},.13)`; x.fillRect(s, 0, 64, T); h.fillStyle = '#404040'; h.fillRect(s, 0, 4, T); x.fillStyle = 'rgba(60,25,10,.5)'; x.fillRect(s, 0, 3, T);
      for (let k = 0; k < 5; k++) { const a = s + 9 + k * 11 + R() * 4, w = 2 + R() * 3; for (const [c, o] of [[x, 'rgba(70,30,12,.28)'], [h, 'rgba(90,90,90,.8)']]) { c.strokeStyle = o; c.lineWidth = 2; c.beginPath(); for (let y = 0; y <= T; y += 8) c.lineTo(a + Math.sin(y / T * 6.283 * 2 + k) * w, y); c.stroke(); } } }
  },
  5(x, h) { // palha trançada
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = (i + j) % 2, a = i * 32, b = j * 32; for (let k = 0; k < 4; k++) { x.fillStyle = `rgba(${k % 2 ? '255,235,180' : '110,60,20'},.25)`; h.fillStyle = `rgb(${[120, 200, 190, 110][k]},0,0)`.replace(/rgb\((\d+),0,0\)/, 'rgb($1,$1,$1)'); const q = v ? [a + 1, b + k * 8, 30, 7] : [a + k * 8, b + 1, 7, 30]; x.fillRect(...q); h.fillRect(...q); } }
  },
  6(x, h) { emenda(x, x => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = i * 64 + 32, b = j * 64 + 32; x.strokeStyle = 'rgba(214,150,110,.8)'; x.lineWidth = 4; x.beginPath(); x.arc(a, b, 22, 0, 7); x.stroke(); for (let k = 0; k < 6; k++) disco(x, a + Math.cos(k * 1.047) * 12, b + Math.sin(k * 1.047) * 12, 4.5, 'rgba(190,110,90,.85)'); disco(x, a + 32, b + 32, 8, 'rgba(190,110,90,.7)'); } }); h.drawImage(x.canvas, 0, 0); },
  7(x, h) { // telhado de colcha: retalhos com pesponto
    const cs = ['255,255,255', '120,30,20', '255,214,90', '60,20,60', '255,150,140', '255,255,255'];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = i * 64, b = j * 64, k = (i * 7 + j * 3 + (i * j) % 3) % 6; x.fillStyle = `rgba(${cs[k]}${k === 0 || k === 5 ? ',.05)' : ',.13)'}`; x.fillRect(a, b, 64, 64);
      if (k === 0) for (let m = 0; m < 4; m++) for (let n = 0; n < 4; n++) disco(x, a + 8 + m * 16, b + 8 + n * 16, 3.4, 'rgba(255,255,255,.75)');
      if (k === 2) { x.fillStyle = 'rgba(255,255,255,.4)'; for (let m = 0; m < 4; m++) x.fillRect(a + m * 16, b, 7, 64); }
      if (k === 4) flor(x, x.canvas.getContext('2d'), a + 32, b + 32, 22, 'rgba(255,240,220,.8)', '#ffc62e', i);
      const g = h.createRadialGradient(a + 32, b + 32, 4, a + 32, b + 32, 42); g.addColorStop(0, '#d8d8d8'); g.addColorStop(1, '#303030'); h.fillStyle = g; h.fillRect(a, b, 64, 64);
      x.strokeStyle = 'rgba(255,246,224,.95)'; x.lineWidth = 2.6; x.setLineDash([7, 5]); x.strokeRect(a + 5, b + 5, 54, 54); x.setLineDash([]); }
  },
  8(x, h) { // tricô: fileiras de V
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) for (const l of [-1, 1]) for (const [c, o] of [[x, 'rgba(255,255,255,.03)'], [h, '#e8e8e8']]) { c.save(); c.translate(i * 16 + 8 + l * 3.7, j * 16 + 8); c.rotate(l * .5); c.fillStyle = o; c.beginPath(); c.ellipse(0, 0, 3.6, 9, 0, 0, 7); c.fill(); c.restore(); }
  },
  9(x, h) { // pedra: mosaico arredondado
    const P = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) P.push([(i + .2 + R() * .6) * T / 5, (j + .2 + R() * .6) * T / 5, R()]);
    const a = x.createImageData(T, T), b = h.createImageData(T, T);
    for (let y = 0; y < T; y++) for (let u = 0; u < T; u++) { let d1 = 1e9, d2 = 1e9, c = 0; for (const p of P) { let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - y); dx = Math.min(dx, T - dx); dy = Math.min(dy, T - dy); const d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; c = p[2]; } else if (d < d2) d2 = d; }
      const e = Math.min(1, (d2 - d1) / 9), i = (y * T + u) * 4, v = c > .5 ? 255 : 90; a.data.set([v, v * .93, v, e < .45 ? 0 : 34], i); if (e < .45) a.data.set([90, 60, 85, 105], i); const q = 60 + e * 150; b.data.set([q, q, q, 255], i); }
    x.putImageData(a, 0, 0); h.putImageData(b, 0, 0);
  },
  10(x, h) { x.fillStyle = 'rgba(255,255,255,.62)'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 64, T, 32); h.fillStyle = '#5c5c5c'; for (let i = 0; i < 8; i++) h.fillRect(0, i * 32, T, 3); },
  13(x, h) { // cabelo: fios em pé, com mechas claras e escuras
    for (let i = 0; i < 90; i++) { const a = R() * T, w = 1 + R() * 4, k = R(), c = k > .5 ? `rgba(255,205,150,${.01 + R() * .02})` : `rgba(20,5,10,${.012 + R() * .03})`, f = 1 + (R() * 2 | 0), q = 3 + R() * 5, g = R() * 6; emenda(x, x => { h.save(); h.setTransform(x.getTransform()); for (const [z, o] of [[x, c], [h, k > .5 ? 'rgba(215,215,215,.5)' : 'rgba(40,40,40,.5)']]) { z.strokeStyle = o; z.lineWidth = w; z.beginPath(); for (let y = 0; y <= T; y += 8) z.lineTo(a + Math.sin(y / T * 6.283 * f + g) * q, y); z.stroke(); } h.restore(); }); }
  },
  14(x, h) { // brim: diagonal miúda e pesponto
    for (let i = -32; i < 64; i++) for (const [z, o] of [[x, i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(10,10,50,.12)'], [h, i % 2 ? '#a8a8a8' : '#585858']]) { z.strokeStyle = o; z.lineWidth = 4; z.beginPath(); z.moveTo(i * 8, 0); z.lineTo(i * 8 + T, T); z.stroke(); }
  },
};
export function criarEstampas() {
  const cor = new Uint8Array(T * T * 4 * CAMADAS), rel = new Uint8Array(T * T * 4 * CAMADAS);
  for (let c = 0; c < CAMADAS; c++) {
    const x = G(T).getContext('2d', { willReadFrequently: true }), h = G(T).getContext('2d', { willReadFrequently: true }); h.fillStyle = '#808080'; h.fillRect(0, 0, T, T);
    desenhos[c]?.(x, h);
    const a = x.getImageData(0, 0, T, T).data, b = h.getImageData(0, 0, T, T).data, H = new Float32Array(T * T);
    const liso = c === 4 || c === 9 || c >= 11, forca = c === 13 ? .28 : c === 14 ? .6 : c === 4 || c === 9 ? .9 : c === 8 || c === 5 ? 1.5 : 1;
    // trama do pano em cima de tudo que não é madeira nem pedra
    for (let i = 0; i < T * T; i++) { const u = i % T, v = i / T | 0; H[i] = b[i * 4] / 255 * 3 * forca + (liso ? 0 : .17 * (((u >> 1) + (v >> 1)) % 2 ? Math.sin((u % 4) * 1.57) : Math.sin((v % 4) * 1.57))); }
    const o = c * T * T * 4;
    for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
      const i = v * T + u, dx = H[v * T + (u + 1) % T] - H[v * T + (u + T - 1) % T], dy = H[((v + 1) % T) * T + u] - H[((v + T - 1) % T) * T + u];
      rel[o + i * 4] = 128 - Math.max(-1, Math.min(1, dx * .5)) * 127; rel[o + i * 4 + 1] = 128 - Math.max(-1, Math.min(1, dy * .5)) * 127; rel[o + i * 4 + 2] = 160 + (b[i * 4] - 128) * .62; rel[o + i * 4 + 3] = 255;
      for (let k = 0; k < 4; k++) cor[o + i * 4 + k] = a[i * 4 + k];
    }
  }
  const faz = (d, srgb) => { const t = new THREE.DataArrayTexture(d, T, T, CAMADAS); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { cor: faz(cor, true), rel: faz(rel) };
}
