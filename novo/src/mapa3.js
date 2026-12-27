// Fase 3, Sertão dos Dois Ventos: o desenho do sertão (alturas, caminhos, lugares e de que é feito o chão).
// Aqui já foi mar: em volta de tudo, no lugar da água, só areia.
export function sertao({ suave, lerp, ruido, fbm, borda }) {
  const LONGE = [9999, 9999], { abs, hypot, sin, max, min } = Math;
  const LUGAR = { inicio: [0, 80], praca: [0, 26], dunas: [-62, 8], canion: [75, 2], leste: [107, 0], templo: [0, -46], arena: [0, -116], oasis: [-100, 52], natal: LONGE, enigmas: LONGE, lagoa: [-100, 52], arvore: LONGE, moinho: LONGE, bosque: LONGE, pier: LONGE, ilhota: LONGE, cachoeira: LONGE };
  const LUGARES = [
    { id: 's-porteira', nome: 'Porteira do Sertão', x: 0, z: 78, r: 17 }, { id: 's-vila', nome: 'Vila Sem Letra', x: 0, z: 26, r: 24 }, { id: 's-dunas', nome: 'Dunas do Cochilo', x: -62, z: 8, r: 31 }, { id: 's-canion', nome: 'Cânion do Eco Seco', x: 74, z: 2, r: 34 }, { id: 's-leste', nome: 'Mirante do Fim da Linha', x: 107, z: 0, r: 14 },
    { id: 's-templo', nome: 'Templo do Vento', x: 0, z: -46, r: 21 }, { id: 's-pedra', nome: 'Pedra da Falena', x: 0, z: -116, r: 24 }, { id: 's-oasis', nome: 'Oásis do Sapo Cantor', x: -100, z: 52, r: 17 }, { id: 's-navio', nome: 'Cemitério de Âncoras', x: 52, z: 58, r: 17 }, { id: 's-lajedo', nome: 'Lajedo dos Calangos', x: -48, z: -52, r: 18 },
  ];
  const PISOS = [[0, 26, 7.5, 7.5, 1], [0, -46, 12, 12, 1], [0, -116, 19, 19, 1]];
  const CAMINHOS = [
    { l: 2.7, p: [[0, 84, 2], [.8, 70, 2.1], [-1.4, 58, 2.3], [0, 44, 3]] },
    { l: 2.2, p: [[-18, 22, 3], [-28, 18, 2.6], [-36, 13, 3.4], [-43.5, 7.5, 4.6], [-50.5, 3.2, 7.8], [-57, 1.7, 10.9], [-63, 2.6, 13.6]] },
    { l: 2.3, p: [[17, 24, 3], [25, 27, 4], [35, 24.6, 7.6], [41, 16.5, 12]] },
    { l: 2.4, p: [[0, 6, 3], [2, -7, 4.4], [-2.4, -19, 7], [0, -30, 9]] },
    { l: 2, p: [[-30, 30, 2.6], [-50, 40, 2.4], [-70, 47, 2.2], [-88, 51, 2]] },
    { l: 2, p: [[14, 40, 3], [28, 50, 2.4], [42, 56, 2.2]] },
  ];
  // [x, z, raio, altura, borda]: chapadas e lugares planos
  const PLANOS = [[0, 26, 22, 3, 9], [0, 78, 9, 2, 8], [46, -10, 8, 10.6, 3], [40, -25, 8.4, 8.6, 3.4], [56, 25, 6, 8.4, 3.2], [42, 5, 11.6, 12, 2.4], [110, 20, 11, 11.6, 3], [98, 33, 7, 8, 3.2], [111, -20, 11.6, 15.4, 3], [97, -33, 8, 9.6, 3.4], [107, 0, 11.4, 14, 2.6], [0, -46, 16.5, 9, 3.4], [0, -116, 19.4, 10, 3], [52, 58, 11, 2.2, 8], [-48, -52, 9, 4.6, 4]];
  const LAGOA = { x: -100, z: 52, r: 6.2, n: 1.5 }, OASIS = 17;
  // o vento empurra a areia de oeste para leste: subida comprida de um lado, tombo curto do outro
  const onda = (x, z) => { const u = x * .03 + z * .012 + fbm(x * .012, z * .012) * 3.1, f = u - Math.floor(u); return f < .6 ? suave(0, .6, f) : 1 - suave(.6, 1, f); };
  const areia = (x, z) => { const d = hypot(x + 62, z - 8), b = borda(x, z); return { d, b, a: 1 + 7.4 * suave(40, 16, d) + 5 * suave(24, 9, b) }; };
  function conta(x, z, noCaminho) {
    const n = fbm(x * .055, z * .055) - .5, n2 = ruido(x * .16, z * .16) - .5, A = areia(x, z);
    let h = 1.5 + onda(x, z) * A.a + (fbm(x * .03, z * .03) - .4) * 1.6; h += 4.5 * suave(9, 0, hypot(x + 66, z - 3)) ; // a Duna Mãe fica mais alta no meio
    h = lerp(h, 1.4 + n2 * .5, suave(33, 25, hypot((x - 74) * .82, (z - 2) * .9))); // o fundo do cânion, liso, por onde já correu água
    for (const [a, b, r, alt, bo] of PLANOS) { const d = hypot(x - a, z - b) + n * 7 * min(1, r / 24) + n2 * 1.4; h = lerp(h, alt, suave(r + bo, r, d)); }
    const o = hypot(x - LAGOA.x, z - LAGOA.z); h = lerp(h, 1.9 + n2 * .4, suave(OASIS + 7, OASIS - 3, o));
    const [d, ch] = noCaminho(x, z); if (d < 4) h = lerp(ch, h, suave(-.4, 4, d));
    if (o < LAGOA.r + 3) h = min(h, LAGOA.n + .4 - 1.7 * suave(LAGOA.r + 1.6, LAGOA.r - 3.4, o + (ruido(x * .35, z * .35) - .5) * 2.2));
    return lerp(.9, h, suave(0, 8, A.b)); // na beira encontra o mar de areia
  }
  // de que é o chão: quanto é areia e quanto pode ter mato (0 a 1)
  function solo(x, z, h) {
    const A = areia(x, z), n = (ruido(x * .09, z * .09) - .5) * .7; let s = max(suave(44, 30, A.d), suave(26, 12, A.b), suave(34, 27, hypot((x - 74) * .82, (z - 2) * .9)) * suave(4, 2.4, h), .34 + n);
    for (const [a, b, r, , bo] of PLANOS) s *= suave(r - 2, r + bo + 2, hypot(x - a, z - b)); const o = hypot(x - LAGOA.x, z - LAGOA.z); s = max(s, suave(20, 12, abs(o - 26) + 6) * .8) * suave(9, 13, o);
    return [min(1, s), max(suave(16, 10, o), (1 - s) * .62)];
  }
  return { LUGAR, LUGARES, PISOS, CAMINHOS, CORRENTES: [], conta, solo, LAGOA, QUEDA: { x: 9999, z: 9999, y0: 0, y1: 0, larg: 1 } };
}
