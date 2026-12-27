// Fase 2, Recife do Assobio: o desenho do recife (alturas, passagens, lugares). Só dados e contas.
export function recife({ suave, lerp, ruido, fbm }) {
  const LONGE = [9999, 9999];
  const LUGAR = { inicio: [0, 78], praca: [0, 30], navio: [-64, 6], jardim: [66, 2], baleia: [-10, -38], arena: [0, -118], naufrago: [-100, 50], arco: [26, -62], sopro: [-10, -45.6], natal: LONGE, enigmas: LONGE, lagoa: LONGE, arvore: LONGE, moinho: LONGE, bosque: LONGE, pier: LONGE, ilhota: LONGE, cachoeira: LONGE };
  const LUGARES = [
    { id: 'r-banco', nome: 'Banco da Preguiça', x: 0, z: 74, r: 20 }, { id: 'r-vila', nome: 'Vila das Palafitas', x: 0, z: 30, r: 21 }, { id: 'r-buzios', nome: 'Baixio dos Búzios', x: -36, z: 22, r: 13 }, { id: 'r-navio', nome: 'Navio Boa Viagem', x: -64, z: 6, r: 21 },
    { id: 'r-passo', nome: 'Passo das Conchas', x: 38, z: 20, r: 13 }, { id: 'r-jardim', nome: 'Jardim de Coral', x: 66, z: 2, r: 22 }, { id: 'r-baleia', nome: 'Remanso da Baleia', x: -10, z: -34, r: 25 }, { id: 'r-arco', nome: 'Arco do Eco', x: 26, z: -62, r: 17 }, { id: 'r-teatro', nome: 'Teatro do Silêncio', x: 0, z: -118, r: 24 }, { id: 'r-naufrago', nome: 'Ilhota do Náufrago', x: -100, z: 50, r: 16 },
  ];
  // [x, z, raio, altura, borda]: primeiro o raso azul-claro, depois o que sai da água
  const ZONAS = [
    [0, 30, 40, -2.1, 16], [-62, 8, 32, -1.9, 12], [66, 4, 33, -1.9, 12], [0, 74, 24, -1.5, 12], [-33, 22, 18, -1.6, 12], [36, 20, 18, -1.6, 12], [-3, -4, 16, -1.9, 12], [-100, 50, 19, -1.7, 10], [0, -118, 25, -2.1, 7], [26, -51, 6, -1.7, 5], [26, -73, 6, -1.7, 5], [-80, 32, 16, -1.8, 12],
    [0, 78, 12.5, 1.6, 8], [0, 62, 6, 1.1, 8], [-64, 6, 16.5, 3.4, 6], [-72, 0, 7, 5.2, 4],
    [66, 2, 20, 2.4, 6], [68, 0, 12.5, 5.7, 3], [70, -2, 6, 9.4, 2.4], [-100, 50, 11, 2.3, 6], [0, -118, 19.5, 5, 3.5], [-3, -8, 4.5, .9, 5], [36, 14, 4.5, 2.2, 3], [-34, 16, 4, 2.4, 3], [-40, 34, 3.6, 1.2, 4],
  ];
  const PISOS = [[68, 4.4, 2.6, 2.6, 1]];
  const CAMINHOS = [
    { l: 2.3, p: [[0, 72, 1.6], [.6, 63, 1.1], [0, 56, .75]] },
    { l: 2.2, p: [[-25.5, 30, .5], [-31, 25, .55], [-38, 25, .6], [-44, 18, 1.2], [-50, 13, 3.2]] },
    { l: 2.2, p: [[25.5, 30, .5], [31, 24, .55], [39, 22, .6], [45, 14, 1.2], [51, 9, 2.4]] },
    { l: 2, p: [[0, 4.6, .5], [-1, -2, .6], [-4, -9, .9], [-8, -15, .5]] },
    { l: 2.2, p: [[20.2, -101.2, -.4], [16.8, -104, 1.6], [12.4, -107.7, 5]] },
    { l: 1.8, p: [[52, 8, 2.4], [58, 10, 2.4], [62, 15, 2.4], [70, 16, 2.4]] },
  ];
  // correntes que levam de volta para a vila
  const CORRENTES = [
    { l: 3.2, v: 6, p: [[-58, 34], [-44, 42], [-28, 44], [-14, 48]] }, { l: 3.2, v: 6, p: [[62, 32], [46, 40], [30, 44], [14, 48]] }, { l: 3.4, v: 7, p: [[-26, -108], [-36, -86], [-36, -58], [-30, -30], [-20, -8]] },
  ];
  const PLANOS = [[0, 78, 8, 1.6], [-64, 6, 13, 3.4], [66, 2, 17.5, 2.4], [68, 0, 11, 5.7], [70, -2, 5, 9.4], [0, -118, 17, 5], [-100, 50, 8, 2.3]];
  function conta(x, z, noCaminho) {
    const n = fbm(x * .055, z * .055) - .5, n2 = ruido(x * .16, z * .16) - .5; let h = -8;
    for (const [a, b, r, alt, borda] of ZONAS) { const d = Math.hypot(x - a, z - b) + n * 13 * Math.min(1, r / 24) + n2 * 1.6; const q = lerp(-8, alt, suave(r + borda, r, d)); if (q > h) h = q; }
    if (h > .6 || h < -.8 && h > -4) h += n2 * .7;
    for (const [a, b, r, alt] of PLANOS) { const d = Math.hypot(x - a, z - b), k = suave(r + 2.4, r, d); if (k > 0 && alt > h - 1.2) h = lerp(h, alt, k); }
    const [d, ch] = noCaminho(x, z); if (d < 4) h = lerp(ch, h, suave(-.4, 4, d));
    return h;
  }
  return { LUGAR, LUGARES, PISOS, CAMINHOS, CORRENTES, conta, LAGOA: { x: 9999, z: 9999, r: 0, n: -50 }, QUEDA: { x: 9999, z: 9999, y0: 0, y1: 0, larg: 1 } };
}
