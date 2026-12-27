// Tela de carregamento: a vila à noite e nove estrelas desenhadas que se acendem conforme o jogo (ou o filme) chega.
// Só CSS anima, então ela continua viva enquanto o mundo é montado e o resto da página está ocupado.
const EMB = window.__DADOS, arte = n => EMB ? 'data:image/webp;base64,' + EMB[n + '.webp'] : new URL(`../dados/${n}.webp`, import.meta.url).href;
// lugar (% da tela), tamanho e inclinação de cada estrela, da esquerda para a direita
const E = [[9, 33, 1, -12], [19, 19, 1.25, 8], [30, 27, .9, -6], [40, 12, 1.15, 14], [50, 23, 1.6, -4], [60, 11, 1.1, -14], [70, 26, .95, 9], [81, 18, 1.3, -9], [91, 32, 1, 12]];
const ponta = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 21 : 41, a = i * Math.PI / 5; return [50 + Math.sin(a) * r, 52 - Math.cos(a) * r]; }), meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(v => v.toFixed(1)).join(' ');
const forma = 'M' + meio(ponta[9], ponta[0]) + ponta.map((p, i) => `Q${p.map(v => v.toFixed(1)).join(' ')} ${meio(p, ponta[(i + 1) % 10])}`).join('') + 'Z';
// uma fila de estrelas apagadas, para outras telas (salvar)
export const estrelinhas = n => Array.from({ length: n }, (_, i) => `<i class="est" style="--e:1;--g:${[-10, 8, -4, 12, -8][i % 5]}deg;--i:${i}"><svg viewBox="0 0 100 100"><path d="${forma}"/></svg></i>`).join('');
// qual: 'carga' (a vila), 'voo' (Nara no Trovão, indo) ou 'volta' (todo mundo na baleia, voltando)
export function telaDeCarga(el, texto, qual = 'carga') {
  const viaja = qual !== 'carga'; el.classList.add('carga'); if (viaja) el.classList.add('viagem', qual); // na viagem as estrelas ficam numa fila embaixo, para não tapar ninguém
  el.innerHTML = `<div class="arte"></div>${E.map(([x, y, e, g], i) => `<i class="est" style="left:${viaja ? `calc(50% + ${i - 4} * 7.4vmin)` : x + '%'};top:${viaja ? 91 : y}%;--e:${viaja ? .72 : e};--g:${g}deg;--i:${i}"><svg viewBox="0 0 100 100"><path d="${forma}"/></svg></i>`).join('')}<p class="diz" role="status"></p>`;
  const fundo = el.firstChild, img = new Image(); img.onload = () => { fundo.style.backgroundImage = `url("${img.src}")`; fundo.classList.add('veio'); }; img.src = arte(qual);
  const est = [...el.querySelectorAll('.est')], diz = el.lastChild; diz.textContent = texto;
  return { anda(k) { const n = Math.round(k * E.length); est.forEach((s, i) => i < n && s.classList.add('acesa')); }, diz(t) { diz.textContent = t; }, fim() { el.classList.remove('carga', 'viagem', 'voo', 'volta'); el.innerHTML = ''; } };
}
