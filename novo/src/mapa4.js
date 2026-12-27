// Fase 4, O Museu de Vidro: a cidade velha no fundo do mar, embaixo de uma redoma. Cada sala é um pedaço de
// cidade sobre uma pedra alta; entre uma e outra, o fundo do mar. O chão é de ladrilho, com areia nas beiradas.
export const FUNDO = -14; // onde está a areia lá embaixo
// id, x, z, raio, altura
export const SALAS = { entrada: [0, 77, 12.5, 3], rotunda: [0, 24, 24, 4], estrelas: [-87, 14, 20, 8], vozes: [87, -4, 20, 9], letras: [76, 58.5, 17, 7], jardim: [-82, 63, 11, 5], dia: [0, -40, 17, 8], cidade: [0, -80, 14, 10], arena: [0, -116, 19, 12], poltrona: [38, -86, 5.6, 10] };
// ilhotas de passagem, cada uma com a sua ampulheta pequena
export const PASSOS = { oeste: [-45.4, 19, 4.2, 5], leste: [44.9, 9, 4.2, 5], sul: [41, 42.7, 4.2, 5], voz: [94, -42.4, 3.4, 8] };
// o buraco no meio da Sala das Letras: x, z, raio
export const POCO = [76, 58.5, 8.6];
export function museu({ suave, lerp, ruido, fbm, borda }) {
  const LONGE = [9999, 9999], { hypot, min, max } = Math, em = k => SALAS[k].slice(0, 2);
  const LUGAR = { inicio: [0, 80], praca: em('rotunda'), arena: em('arena'), estrelas: em('estrelas'), vozes: em('vozes'), letras: em('letras'), dia: em('dia'), cidade: em('cidade'), natal: LONGE, enigmas: LONGE, lagoa: LONGE, arvore: LONGE, moinho: LONGE, bosque: LONGE, pier: LONGE, ilhota: LONGE, cachoeira: LONGE };
  const LUGARES = [
    { id: 'm-entrada', nome: 'Porta da Cidade Velha', x: 0, z: 77, r: 15 }, { id: 'm-rotunda', nome: 'Rotunda das Horas', x: 0, z: 24, r: 27 }, { id: 'm-estrelas', nome: 'Sala das Estrelas', x: -87, z: 14, r: 23 }, { id: 'm-vozes', nome: 'Sala das Vozes', x: 87, z: -4, r: 23 }, { id: 'm-letras', nome: 'Sala das Letras', x: 76, z: 58.5, r: 20 },
    { id: 'm-jardim', nome: 'Jardim Afundado', x: -82, z: 63, r: 14 }, { id: 'm-dia', nome: 'Sala do Mesmo Dia', x: 0, z: -40, r: 20 }, { id: 'm-cidade', nome: 'Sala da Cidade', x: 0, z: -80, r: 16 }, { id: 'm-arena', nome: 'A Última Sala', x: 0, z: -116, r: 22 },
  ];
  const TUDO = [...Object.values(SALAS), ...Object.values(PASSOS)], PISOS = TUDO.map(([x, z, r]) => [x, z, r * .72, r * .72, 1]);
  const CAMINHOS = [{ l: 3.1, p: [[0, 68, 3], [0, 58, 3], [0, 46, 4]] }, { l: 2.7, p: [[0, 2, 4], [0, -10, 5.4], [0, -25, 8]] }, { l: 2.6, p: [[0, -55, 8], [0, -68, 10]] }, { l: 2.6, p: [[0, -92, 10], [0, -100, 12]] }];
  function conta(x, z, noCaminho) {
    const n = fbm(x * .16, z * .16) - .5, n2 = ruido(x * .5, z * .5) - .5; let h = FUNDO;
    for (const [a, b, r, alt] of TUDO) { const d = hypot(x - a, z - b) + n * min(3.4, r * .16) + n2 * .5; h = max(h, lerp(FUNDO, alt - .55 * suave(r * .84, r, d), suave(r + 2.3, r, d))); }
    { const [a, b, r] = POCO, d = hypot(x - a, z - b) + n2 * .5; if (d < r + 1.6) h = lerp(FUNDO, h, suave(r - .7, r + 1.1, d)); }
    const [d, ch] = noCaminho(x, z); if (d < 2.4) h = max(h, lerp(ch, FUNDO, suave(-.1, 2.3, d + n)));
    return h;
  }
  // quanto é areia juntada na beira das salas, e quanto pode nascer capim do mar
  function solo(x, z, h) {
    let m = 9; for (const [a, b, r] of TUDO) m = min(m, hypot(x - a, z - b) - r); const n = (fbm(x * .1 + 3, z * .1) - .5) * 9 + (ruido(x * .6, z * .6) - .5) * 1.6, s = suave(-5.4, -2.2, m + n) * suave(1, 2, h);
    return [s, s * suave(.46, .6, fbm(x * .19 + 7, z * .19))];
  }
  return { LUGAR, LUGARES, PISOS: [], TAPETES: PISOS, CAMINHOS, CORRENTES: [], conta, solo, LAGOA: { x: 9999, z: 9999, r: 6, n: -50 }, QUEDA: { x: 9999, z: 9999, y0: 0, y1: 0, larg: 1 } };
}
