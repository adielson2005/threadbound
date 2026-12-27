// O Museu de Vidro montado: a Rotunda das Horas, as três asas, a Sala do Mesmo Dia, a Sala da Cidade e a última
// sala; embaixo, a cidade velha afundada e o jardim do fundo do mar. O que gira, abre ou briga está em museu.js.
import * as THREE from 'three';
import { altura, LUGAR } from './mapa.js';
import { SALAS, PASSOS, POCO, FUNDO } from './mapa4.js';
import { instancias, bonecoTinta, boneco, PANO, riscar } from './modelos.js';
import { solidoBoneco } from './casca.js';
import { U, ligaTempo, GLSL_TEMPO, comum } from './materiais.js';
import { criarFundo, criarRedoma } from './solo4.js';
import { Lote } from './leveza.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const MOLES4 = new Set(['flamula', 'livrao']), VAZA4 = ['pilarMuseu', 'pilarQuebrado', 'arcoMuseu', 'posteMar', 'estatua', 'poltrona', 'escrivaninha', 'pedestal'];
// vidro do museu: quase nada de frente, borda clara e um risco de brilho. uK: quanto aparece
const vidros = []; export const vidro = (k = 1, cor = '#d8f6ff') => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: ligaTempo({ uTempo: U.tempo, uSol: U.sol, uCorSol: U.corSol, uCor: { value: new THREE.Color(cor) }, uK: { value: k } }),
  vertexShader: 'varying vec3 vP,vN; void main(){ vec4 p=vec4(position,1.); vec3 n=normal;\n#ifdef USE_INSTANCING\n p=instanceMatrix*p; n=mat3(instanceMatrix)*n;\n#endif\n p=modelMatrix*p; vP=p.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `varying vec3 vP,vN; uniform vec3 uSol,uCorSol,uCor; uniform float uTempo,uK; ${GLSL_TEMPO} void main(){ vec3 v=normalize(cameraPosition-vP), n=normalize(vN); float q=abs(dot(v,n)), f=pow(1.-q,2.2); vec3 h=normalize(v+uSol); float b=pow(abs(dot(h,n)),90.); float r=smoothstep(.10,.0,abs(fract(dot(n.xz,vec2(.8,.5))*1.3+vP.y*.10)-.5)-.02)*.16; vec3 c=uCor*(.45+.6*uLuz)+uCorSol*b; gl_FragColor=vec4(c,clamp((.07+f*.62+r+b*.7)*uK,0.,.9));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }); vidros.push(m); return m; };
// perfil de um pote: raio e altura do corpo; o gargalo fica por conta da conta
export const pote = (r = 1, h = 1.6, n = 28) => new THREE.LatheGeometry([[.02, 0], [r * .86, 0], [r, r * .12], [r, h * .72], [r * .92, h * .82], [r * .7, h * .91], [r * .66, h * .94], [r * .66, h]].map(([x, y]) => new THREE.Vector2(x, y)), n);
// o que está em exposição: modelo, tamanho, altura dentro do pote e o que diz a etiqueta
export const VITRINES = [
  ['pipa', .5, .5, 'Um domingo de vento. 1983.', 'rotunda', -13.6, 9.2], ['melancia', .8, .3, 'A última fatia. Ninguém teve coragem.', 'rotunda', 13.4, 10.4], ['bola', .55, .42, 'Bola que o vizinho furou. Cheia de novo.', 'rotunda', -10.8, -13.2], ['sapo', .8, .25, 'Sapo. Entrou sozinho e não quer sair.', 'rotunda', 11.6, -12.6],
  ['estrela', .36, .5, 'Poeira de estrela. Não assoprar.', 'estrelas', -9, 9.4], ['espelho', .4, .1, 'Espelho que ainda lembra de quem passou.', 'estrelas', -10.4, -8.2], ['conchaCantora', .34, .2, 'O fim de uma conversa. Falta o começo.', 'vozes', 9.8, 8.4], ['tamborMar', .5, .2, 'Um compasso errado de alegria.', 'vozes', 10.6, -7.2], ['caderno', .6, .2, 'Lista de compras da mamãe. Faltou o sal.', 'letras', 11.6, 4.4], ['arara', .5, .3, 'Arara que só sabia uma palavra. Era "tchau".', 'jardim', 5.4, 3.2],
];
export function montarMuseu({ cena, M, L, por, cilindro, caixa, cai, rnd, nivel }) {
  const poe = (n, q) => { (L[n] ??= []).push(q); return q; }, sala = k => SALAS[k], roda = (k, w, d) => [sala(k)[0] + Math.sin(w) * d, sala(k)[1] + Math.cos(w) * d], grande = (nome, x, y, z, ry = 0, e = 1, chao = true, solido = true) => { const g = bonecoTinta(nome, PANO); g.riscos.forEach(o => riscar.por(o)); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(e); cena.add(g); if (solido) solidoBoneco(g, { chao }); return g; };
  M.bancos = []; M.vitrines = []; criarFundo(cena, U.ruido.value); M.redoma = criarRedoma(cena, U.ruido.value);
  const pilar = (x, z, y = altura(x, z), e = 1) => { const q = poe('pilarMuseu', { x, z, y: y - .15, ry: 0, e }); cilindro(x, z, 1.05 * e, y - 1, y + 8.9 * e, { vaza: true }); return q; };
  const lampada = (x, z, ry = 0, y = altura(x, z)) => { poe('posteMar', { x, y, z, ry }); M.luzes.push({ x: x + Math.cos(ry) * .7, y: y + 2.4, z: z - Math.sin(ry) * .7, f: 1.2 }); cilindro(x, z, .16, y - 1, y + 2.4, { vaza: true }); };
  const arco = (x, z, ry, e = 1) => { const y = altura(x, z) - .2, q = poe('arcoMuseu', { x, y, z, ry, e }); for (const l of [-1, 1]) cilindro(x + Math.cos(ry) * l * 3.9 * e, z - Math.sin(ry) * l * 3.9 * e, 1.0 * e, y - 1, y + 6 * e, { vaza: true }); return q; };
  const estante = (x, z, ry) => { const q = por('estante', x, z, { ry, dy: -.05 }); caixa(x, z, 1.7, .5, ry, q.y - .5, q.y + 3.7); M.luzes.push({ x: x + Math.sin(ry) * 1.2, y: q.y + 1.8, z: z + Math.cos(ry) * 1.2, f: .9 }); };
  const banco = (x, z, a, b) => { const q = por('banco', x, z, { ry: Math.atan2(a - x, b - z) }); M.bancos.push(q); caixa(x, z, .95, .35, q.ry, q.y - .5, q.y + .56, { vaza: true }); };
  // estandartes entre dois pilares: fio e pano pendurado
  const flamula = (x, y, z, ry) => poe('flamula', { x, y, z, ry, e: 1 });

  // --- Porta da Cidade Velha ---
  const [ex, ez] = sala('entrada'); M.porta = grande('portaMuseu', 0, altura(0, 62) - .15, 62, 0, 1, true, false); M.porta.casca = null; for (const l of [-1, 1]) caixa(l * 3.95, 62, 1.0, 1.0, 0, 2, 11); caixa(0, 62, 5.2, 1, 0, 9.9, 13);
  // parede de vidro dos dois lados da porta: só se entra por ela
  { const m = vidro(.9), alt = 30, y0 = -4; for (const l of [-1, 1]) for (let i = 0; i < 5; i++) { const x = l * (9 + i * 8), o = new THREE.Mesh(new THREE.PlaneGeometry(8, alt), m); o.position.set(x, y0 + alt / 2, 62); o.renderOrder = 5; cena.add(o); } const t = new THREE.Mesh(new THREE.PlaneGeometry(10, alt - 14.6), m); t.position.set(0, y0 + alt - (alt - 14.6) / 2, 62); t.renderOrder = 5; cena.add(t); for (const l of [-1, 1]) cai(l * 25, 62, 20.2, .2, 0, -20, 60, { fina: false }); cai(0, 62, 6, .2, 0, 10.4, 60, { fina: false });
    const lt = comum(new THREE.MeshLambertMaterial({ color: '#e0a848' }), null, 'latao4'), B = []; for (const l of [-1, 1]) for (let i = 0; i <= 5; i++) B.push([l * (5 + i * 8), y0 + alt / 2, .22, alt, .22]); for (const y of [2.5, 9.5, 16.5, y0 + alt]) for (const l of [-1, 1]) B.push([l * 25, y, 40, .2, .2]); B.push([0, 17, 10, .2, .2], [0, y0 + alt, 10, .2, .2]); const o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lt, B.length), T = new THREE.Object3D(); B.forEach(([x, y, a, b, c], i) => { T.position.set(x, y, 62); T.scale.set(a, b, c); T.updateMatrix(); o.setMatrixAt(i, T.matrix); }); o.frustumCulled = false; o.castShadow = false; cena.add(o); }
  for (const [x, z, ry] of [[-6.4, 70.6, 0], [6.4, 70.6, 3.14], [-8.6, 82, .6], [8.6, 81.4, 2.4]]) lampada(x, z, ry); for (const [x, z, ry] of [[-9.8, 75.6, .8], [9.8, 76, 4]]) { const q = por('pilarQuebrado', x, z, { ry, dy: -.1 }); cilindro(x, z, 1.1, q.y - 1, q.y + 2.8); } { const q = por('estatua', 6.2, 85.4, { ry: 3.6 }); cilindro(q.x, q.z, .9, q.y - 1, q.y + 3); } banco(1.4, 87, 0, 62);

  // --- Rotunda das Horas ---
  const [rx, rz] = sala('rotunda'), ry0 = altura(rx, rz); M.relogio = grande('relogioMar', rx, ry0 - .1, rz, Math.PI, 1.06); cilindro(rx, rz, 4.5, ry0 - 1, ry0 + .8);
  M.asas = { oeste: PASSOS.oeste, leste: PASSOS.leste, sul: PASSOS.sul }; const rumo = k => Math.atan2(PASSOS[k][0] - rx, PASSOS[k][1] - rz);
  for (const w of [rumo('oeste'), rumo('leste')]) { const [x, z] = roda('rotunda', w, 20.6); arco(x, z, w); } arco(0, rz + 20.8, 0); arco(0, rz - 20.6, 0, 1.05);
  { const w = rumo('sul'), [x, z] = roda('rotunda', w, 21.2); M.pilarSombra = [pilar(x, z)]; }
  const VOLTA = [.62, 1.55 - .32, 2.62, 3.66, 4.12, 5.36, 5.86, 6.283 - .62 + .28]; VOLTA.forEach((w, i) => { const [x, z] = roda('rotunda', w, 20.4); if (i % 3 === 1) { const q = por('pilarQuebrado', x, z, { ry: w * 2, dy: -.1 }); cilindro(x, z, 1.1, q.y - 1, q.y + 2.8); } else { pilar(x, z); flamula(x - Math.sin(w) * 1.05, altura(x, z) + 7.4, z - Math.cos(w) * 1.05, w + Math.PI); } });
  for (const w of [2.3, 3.98]) { const [x, z] = roda('rotunda', w, 17.4); estante(x, z, w + Math.PI); } for (const [x, z, ry] of [[-6.2, 17, .7], [6.2, 17, 2.4], [-6.2, 31.4, -.7], [6.6, 31.4, 3.9]]) lampada(x, z, ry); for (const [x, z] of [[-9, 38.6], [9.2, 38.2], [-14.6, 30], [15.2, 17]]) banco(x, z, rx, rz);

  // --- as três asas ---
  for (const [k, w] of [['estrelas', Math.atan2(PASSOS.oeste[0] - sala('estrelas')[0], PASSOS.oeste[1] - sala('estrelas')[1])], ['vozes', Math.atan2(PASSOS.leste[0] - sala('vozes')[0], PASSOS.leste[1] - sala('vozes')[1])], ['letras', Math.atan2(PASSOS.sul[0] - sala('letras')[0], PASSOS.sul[1] - sala('letras')[1])]]) {
    const [x0, z0, r] = sala(k); for (let i = 0; i < 7; i++) { const a = w + (i + 1) * .785, [x, z] = roda(k, a, r - 3.1); if (i === 3 && k !== 'letras') { estante(...roda(k, a, r - 4), a + Math.PI); continue; } if (i % 2) pilar(x, z); else { const q = por('pilarQuebrado', x, z, { ry: a, dy: -.1 }); cilindro(x, z, 1.1, q.y - 1, q.y + 2.8); } }
    for (const l of [-1, 1]) { const [x, z] = roda(k, w + l * .42, r - 4.4); lampada(x, z, w + l); } for (const l of [2.3, 4.1]) { const [x, z] = roda(k, w + l, r - 6.4); banco(x, z, x0, z0); } }
  { const [x0, z0] = sala('estrelas'), w = Math.atan2(PASSOS.oeste[0] - x0, PASSOS.oeste[1] - z0), [x, z] = roda('estrelas', w, 18); M.pilarSombra.push(pilar(x, z)); const [a, b] = roda('estrelas', w - .5, 17); { const q = por('estatua', a, b, { ry: w }); cilindro(a, b, .9, q.y - 1, q.y + 3); } }
  M.pilarVoz = pilar(sala('vozes')[0] + 1.6, sala('vozes')[1] - 2.6);
  for (const k in PASSOS) { const [x, z, r] = PASSOS[k]; lampada(x + 1.8, z - 2.2, 1); if (k !== 'sul') { const q = por('pedrinhas', x - 2, z + 1.8, { ry: 1 }); q.y += .02; } }

  // --- Jardim Afundado, segredo do sudoeste ---
  { const [x, z] = sala('jardim'); for (const [X, Z, ry] of [[-4.6, -2, .4], [3.6, 5.6, 2.8]]) lampada(x + X, z + Z, ry); for (const [n, X, Z, e] of [['coralMesa', -5.4, 4.4, .8], ['coralGalho', 1.2, 7.4, .9], ['coralTubo', -7.6, 1, .8], ['coralLeque', 6.6, -3.6, .8]]) por(n, x + X, z + Z, { ry: X, e, dy: -.1 }); const q = por('estatua', x - 1.4, z + 1.2, { ry: 1.2 }); cilindro(q.x, q.z, .9, q.y - 1, q.y + 3); }

  // --- Sala do Mesmo Dia: a pracinha copiada, com casas de verdade em volta ---
  { const [x, z] = sala('dia'); for (const [n, w, d] of [['casaA', 1.95, 13.2], ['casaB', 2.75, 13.6], ['casaC', 3.55, 13.6], ['casaA', 4.35, 13.2]]) { const [X, Z] = roda('dia', w, d); if (Math.abs(X) < 5.2) continue; const q = por(n, X, Z, { ry: w + Math.PI, e: .82, dy: -.05 }); caixa(X, Z, 2, 1.9, w + Math.PI, q.y - 1, q.y + 4.6); } arco(x, z + 13.8, 0); arco(x, z - 13.4, 0); for (const [X, Z, ry] of [[-6.8, 8.6, .8], [6.8, 8.6, 2.4], [-7.2, -9.4, 0], [7.2, -9.4, 3.1]]) lampada(x + X, z + Z, ry); banco(x - 9.6, z + 1.4, x, z); banco(x + 9.8, z + 1, x, z); }

  // --- Sala da Cidade e a poltrona ---
  { const [x, z] = sala('cidade'), y = altura(x, z); for (const [X, Z] of [[-8.6, 7.4], [8.6, 7.4], [-10, -5.4], [10, -6.4]]) pilar(x + X, z + Z); for (const [X, Z, ry] of [[-5.4, 9.8, .8], [5.4, 9.8, 2.4], [-5.6, -10, 0], [5.6, -10, 3.1]]) lampada(x + X, z + Z, ry); const q = por('escrivaninha', x - 8.4, z + 1, { ry: 1.35 }); caixa(q.x, q.z, 1.2, .62, q.ry, q.y - .5, q.y + 1.1); M.luzes.push({ x: q.x + 1, y: q.y + 1.8, z: q.z - .6, f: 1.2, sempre: 1 }); estante(x + 10.6, z + 1, -1.57); }
  { const [x, z] = sala('poltrona'), y = altura(x, z); const p = por('poltrona', x, z, { ry: -.7, e: 1.25 }); M.poltrona = p; por('tapete', x, z, {}); L.tapete.length = 0; delete L.tapete; const e = por('pedestal', x - 1.9, z + 1.5, { ry: -.7, e: .8 }); poe('livrao', { x: e.x, z: e.z, y: e.y + .82, ry: -.7, e: .9 }); M.luzes.push({ x: x - 1, y: y + 2.2, z: z + 1.4, f: 1.4, sempre: 1 }); }

  // --- a última sala ---
  for (let i = 0; i < 10; i++) { const w = .42 + i * .5968, [X, Z] = roda('arena', w, 17.6); if (Math.abs(X) < 4.6 && Z > sala('arena')[1]) continue; if (i % 2) { pilar(X, Z); flamula(X - Math.sin(w) * 1.05, altura(X, Z) + 7.4, Z - Math.cos(w) * 1.05, w + Math.PI); } else estante(X, Z, w + Math.PI); }
  for (const w of [.36, -.36, 2.6, -2.6]) { const [X, Z] = roda('arena', w, 15.4); lampada(X, Z, w); }

  // --- potes em exposição: um vidro só, desenhado de uma vez ---
  const PO = [], TA = []; for (const [n, e, dy, txt, k, X, Z] of VITRINES) { const x = sala(k)[0] + X, z = sala(k)[1] + Z, p = por('pedestal', x, z, { ry: Math.atan2(-X, -Z) }), y = p.y + 1; caixa(x, z, .6, .6, p.ry, p.y - .5, y + 1.5, { vaza: true }); poe(n, { x, z, y: y + dy, ry: p.ry + (n === 'pipa' ? 0 : .3), e }); PO.push([x, y, z, .55, 1]); TA.push([x, y, z]); M.vitrines.push({ x, z, y: p.y, txt, n }); }
  M.vitrines.forEach(q => { const l = L[q.n]; if (!l) return; for (const o of l) o.solto = 1; }); const enfeite = {}; for (const q of M.vitrines) { enfeite[q.n] ??= L[q.n].filter(o => o.solto); L[q.n] = L[q.n].filter(o => !o.solto); if (!L[q.n].length) delete L[q.n]; } for (const n in enfeite) Lote.de(instancias(n, enfeite[n], PANO, 0), cena); // dentro do vidro não precisa de colisão
  { const g = pote(.55, 1.55, 24), o = new THREE.InstancedMesh(g, vidro(1), PO.length), T = new THREE.Object3D(); PO.forEach(([x, y, z], i) => { T.position.set(x, y, z); T.updateMatrix(); o.setMatrixAt(i, T.matrix); }); o.renderOrder = 4; o.frustumCulled = false; cena.add(o); Lote.de(instancias('rolha', PO.map(([x, y, z]) => ({ x, y: y + 1.38, z, ry: x, e: .39 }))), cena); }

  // --- lá embaixo: a cidade velha afundada, corais e algas. Só para olhar, então nada disso tem colisão ---
  const longe = {}, bota = (n, x, z, e, o = {}) => (longe[n] ??= []).push({ x, z, y: FUNDO + .4 + (o.dy || 0), ry: o.ry ?? rnd(0, 6.283), e, rx: o.rx || 0, rz: o.rz || 0, ...(o.cor && { cor: o.cor }) }), vago = (x, z, d) => ![...Object.values(SALAS), ...Object.values(PASSOS)].some(([a, b, r]) => Math.hypot(x - a, z - b) < r + d) && !(Math.abs(x) < 6 && z < 74 && z > -104);
  const RUA = [['casaA', -30, 46], ['casaB', -22, 54], ['casaC', -36, 62], ['casaB', -40, -8], ['casaA', -30, -14], ['casaC', -26, -28], ['casaA', 30, -8], ['casaC', 34, -22], ['casaB', 26, -34], ['casaA', 28, 56], ['casaB', 40, 62], ['casaC', 44, 24], ['casaA', -34, -44], ['casaB', 32, -52], ['casaC', -30, -66], ['casaA', 30, -70], ['casaC', -48, 40], ['casaB', -92, 44], ['casaA', 96, 28], ['casaC', 92, -34], ['casaB', -96, -22]];
  for (const [n, x, z] of RUA) if (vago(x, z, 5.5)) bota(n, x, z, 1.7, { rz: rnd(-.14, .14), rx: rnd(-.12, .12), dy: -1.1, cor: '#8fb8d8' });
  if (vago(-50, -30, 4)) bota('torreRelogio', -50, -30, 1.5, { rz: .24, dy: -1, cor: '#93b4dc' }); bota('moinho', 52, -44, 1.3, { rz: -.2, dy: -1.4, cor: '#93b4dc' });
  for (let i = 0; i < 1400 && Object.values(longe).reduce((s, l) => s + l.length, 0) < (nivel.pos ? 230 : 130); i++) { const w = rnd(0, 6.283), r = 18 + 112 * Math.sqrt(rnd()), x = Math.cos(w) * r, z = -14 + Math.sin(w) * r; if (!vago(x, z, 3.2)) continue; const n = ['coralGalho', 'coralMesa', 'coralTubo', 'coralLeque', 'coralCerebro', 'alga', 'alga', 'anemona', 'rochaMar', 'coralGalho2', 'alga'][i % 11]; bota(n, x, z, rnd(1.5, 3) * (n === 'alga' ? 1.5 : 1)); }
  for (const n in longe) for (let k = 0; k < (/^casa/.test(n) ? 2 : 1); k++) { Lote.de(instancias(n, longe[n], PANO, k), cena, false); // lá fora: só o que aparece, simples de longe
  }
  return { casas: [], arv: [] };
}
