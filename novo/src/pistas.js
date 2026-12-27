// Pistas: o que Nara acha pelo caminho, o Caderno do Caso e a lista de suspeitos.
// Três pistas de cada caso vêm com a história; as outras ficam no cenário, com uma lupa em cima, para quem olha para o chão.
// As folhas soltas são de um livro que conta o que Nara está fazendo. Quem escreve é a resposta da Parte II.
import * as THREE from 'three';
import { altura, LUGAR, CAP } from './mapa.js';
import { comum } from './materiais.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = s => document.querySelector(s);
// id, caso, o que vai para o caderno
const PISTAS = [
  ['vermelha', 1, 'Pegadas só da ponta do pé, no alto do moinho.'], ['azul', 1, 'Caco de pote com etiqueta: "Acervo nº 1. As estrelas."'], ['amarela', 1, 'Fio de lã vermelha. Cachecol, neste calor?'], ['barco', 1, 'Marca de barco na areia. E nenhum remo.'], ['banquinho', 1, 'Banquinho com o nome raspado. Sobrou um A.'],
  ['grave', 2, 'A névoa tinha etiqueta: "Acervo nº 2".'], ['media', 2, 'Uma senhora de luva branca, com uma lupa igual à minha.'], ['aguda', 2, 'Uma velhinha com cheiro de livro. Chora escondido.'], ['canoa', 2, 'Barco sem remo, com uma luva branca no banco.'],
  ['musica', 3, 'A senhora de luva pediu uma música que não acabasse.'], ['moeda', 3, 'Pagou a tinta com uma moeda da cidade velha.'], ['botao', 3, 'Botão dourado com o desenho da nossa agência.'], ['ancora', 3, 'Âncora da cidade velha, caída no meio do sertão.'], ['nar', 3, 'Encomenda nº 3 assinada "Nar...". A letra é outra!'],
  ['folha1', 0, '"Nara se abaixou, pegou a folha e leu em voz alta."'], ['folha2', 0, '"Ela achou a segunda antes da hora. Que orgulho."'], ['folha3', 0, '"Falta um capítulo só. Eu podia parar aqui."'],
];
const CASOS = [
  { n: 1, nome: 'As estrelas', susp: [['noel', 'Papai Noel', 'só entrega'], ['anselmo', 'Seu Anselmo', 'tem calcanhar demais'], ['guto', 'Guto', 'esquece a tampa'], ['vico', 'Alguém leve, de cachecol', '']], fim: ['Quem levou: Vico Mão-Leve.', 'Quem mandou: a Curadora.'] },
  { n: 2, nome: 'As vozes', susp: [['vico', 'Vico Mão-Leve', 'está de folga'], ['coro', 'Coro Mudo', 'não tem bico'], ['soneca', 'Alguém com muito fôlego', '']], fim: ['Quem levou: o Coro Mudo.', 'Quem assobia: a Soneca. E quem ensinou?'] },
  { n: 3, nome: 'As letras', susp: [['vico', 'Vico Mão-Leve', 'preso no museu'], ['filo', 'Vó Filó', 'letra de galinha'], ['aurora', 'Uma ex-detetive', '']], fim: ['Quem comeu: a Falena.', 'Aurora: irmã da vó Filó. Eu tenho uma TIA-AVÓ?', 'Quem assinou: Nar...?'] },
];
// o que dá para examinar no cenário: onde, o que Nara diz e quando
const CENA = {
  1: [
    { id: 'barco', x: -8.6, z: 68.4, tipo: 'sulco', falas: [['Nara', 'Marca de barco na areia. E nenhuma marca de remo.'], ['Nara', 'Ou esse barco anda sozinho, ou tem alguém nesta história que eu ainda não estou vendo.']] },
    { id: 'banquinho', x: 4.1, z: 17.8, r: 1.7, se: J => J.H.modo !== 'casa' && J.H.etapa !== 2, falas: [['Nara', 'Este banquinho está aqui desde que eu nasci, e a vó não deixa ninguém sentar.'], ['Nara', 'O nome foi raspado. Só sobrou um A.']] },
    { id: 'folha1', x: -7.2, z: -37.4, tipo: 'folha', texto: 'Nara se abaixou, pegou a folha e leu em voz alta.', falas: [['Nara', 'Uma folha solta de livro. Está escrito assim:'], ['Folha', '"Nara se abaixou, pegou a folha e leu em voz alta."'], ['Nara', '...Juca? JUCA! Que brincadeira é essa?']] },
  ],
  2: [
    { id: 'canoa', x: LUGAR.naufrago?.[0] + 3.4, z: LUGAR.naufrago?.[1] + 2.9, r: 2.2, falas: [['Nara', 'Um barco sem remo. A madeira está seca, então ele acabou de chegar.'], ['Nara', 'E tem uma luva branca no banco. Uma só.']] },
    { id: 'folha2', x: 60.6, z: 8.6, tipo: 'folha', texto: 'Ela achou a segunda antes da hora. Que orgulho.', falas: [['Nara', 'Outra folha daquele livro!'], ['Folha', '"Ela achou a segunda antes da hora. Que orgulho."'], ['Nara', 'Quem escreve isto está me VENDO?']] },
  ],
  3: [
    { id: 'ancora', x: 53.4, z: 55.6, r: 2.4, falas: [['Nara', 'Uma âncora, no meio do sertão. Está gravado: Cidade Velha.'], ['Nara', 'Cidade que flutua tem âncora, para o vento não levar. Esta aqui CAIU. E a cidade? Caiu também?']] },
    { id: 'folha3', x: 104.6, z: 3.4, tipo: 'folha', texto: 'Falta um capítulo só. Eu podia parar aqui.', falas: [['Nara', 'Terceira folha. Vamos ver o que você sabe desta vez.'], ['Folha', '"Falta um capítulo só. Eu podia parar aqui. Assim ela não ia embora nunca."'], ['Nara', 'Que jeito de falar é esse? Eu CONHEÇO esse jeito de falar.']] },
  ],
}[CAP];
const tela = (w, h, f) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const p = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); f(g); t.needsUpdate = true; }; p(); document.fonts?.load('40px Caneta').then(p).catch(() => { }); return t; };
const quebra = (g, txt, x, y, larg, alt) => { let l = ''; for (const p of txt.split(' ')) { if (l && g.measureText(l + ' ' + p).width > larg) { g.fillText(l, x, y); y += alt; l = p; } else l = l ? l + ' ' + p : p; } g.fillText(l, x, y); };
const deitado = (w, d, t) => { const m = comum(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), null, 'folha'), o = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); o.renderOrder = 1; return o; };
const FORMA = {
  // duas fileiras de dedos, sem calcanhar nenhum
  pegadas: () => deitado(1.5, 2.2, tela(192, 288, g => { g.fillStyle = '#3b2f4a'; g.globalAlpha = .72; for (let i = 0; i < 4; i++) { const x = i % 2 ? 122 : 66, y = 250 - i * 68; g.beginPath(); g.ellipse(x, y, 15, 12, 0, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x - 14 + k * 9.4, y - 19 - Math.sin(k + .6) * 4, 4.2, 0, 7); g.fill(); } } })),
  sulco: () => deitado(2.6, 6, tela(128, 288, g => { g.strokeStyle = '#b98f5a'; g.lineCap = 'round'; for (const [x, w, a] of [[64, 26, .35], [64, 9, .75], [34, 4, .4], [94, 4, .4]]) { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(x, 274); g.quadraticCurveTo(x + 5, 140, x - (x - 64) * .6, 16); g.stroke(); } })),
  // caco de pote com a etiqueta de papel ainda colada
  caco: () => { const o = new THREE.Group(), q = new THREE.CylinderGeometry(.5, .56, .8, 14, 3, true, -.9, 1.8), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .2) p.setY(i, p.getY(i) + Math.sin(i * 2.7) * .13); q.computeVertexNormals(); const v = new THREE.Mesh(q, comum(new THREE.MeshLambertMaterial({ color: '#c9f0fb', transparent: true, opacity: .55, side: THREE.DoubleSide }), null, 'folha')); o.add(v); const e = new THREE.Mesh(new THREE.CylinderGeometry(.55, .57, .36, 10, 1, true, -.55, 1.1), comum(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: tela(256, 96, g => { g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 256, 96); g.strokeStyle = '#8a5a33'; g.lineWidth = 3; g.strokeRect(6, 6, 244, 84); g.fillStyle = '#25222e'; g.textAlign = 'center'; g.font = '36px Caneta, cursive'; g.fillText('Acervo nº 1', 128, 42); g.fillText('As estrelas', 128, 78); }) }), null, 'folha')); o.add(e); v.position.y = e.position.y = .36; o.rotation.set(-.35, .4, .12); const f = new THREE.Group(); f.add(o); return f; },
  // fio de lã desenrolado no chão
  fio: () => { const L = []; for (let i = 0; i < 44; i++) { const w = i * .78, r = .1 + (i % 11) * .028 + Math.sin(i * 1.3) * .05; L.push(V(Math.cos(w) * r + i * .021 - .4, .05 + Math.abs(Math.sin(i * 1.7)) * .05, Math.sin(w) * r + Math.sin(i * .21) * .3)); } const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 190, .019, 5), comum(new THREE.MeshLambertMaterial({ color: '#d8263f' }), null, 'folha')); o.castShadow = true; return o; },
  folha: d => { const q = new THREE.PlaneGeometry(.72, .96, 5, 7), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 3.4 + .6) * .07 + p.getX(i) ** 2 * .3); q.rotateX(-Math.PI / 2); q.computeVertexNormals(); const o = new THREE.Mesh(q, comum(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: tela(192, 256, g => { g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 192, 256); g.fillStyle = '#25222e'; g.font = '31px Caneta, cursive'; quebra(g, d.texto, 18, 48, 158, 34); }) }), null, 'folha')); o.position.y = .1; o.castShadow = true; const f = new THREE.Group(); f.add(o); return f; },
};
export function criarPistas(J) {
  const h = J.heroi, R = J.cenaRaiz, W = J.pistas = { p: {}, r: {} }, nome = Object.fromEntries(PISTAS.map(q => [q[0], q[2]]));
  // --- a lupa que flutua em cima do que dá para examinar ---
  const lupa = tela(128, 128, g => { g.lineCap = 'round'; for (const [c, w] of [['#fff', 24], ['#2b49b8', 12]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(54, 52, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(77, 76); g.lineTo(106, 107); g.stroke(); } g.strokeStyle = '#7f9cf5'; g.lineWidth = 6; g.beginPath(); g.arc(54, 52, 17, 3.5, 4.6); g.stroke(); });
  const L = CENA.map(d => { const y = altura(d.x, d.z), g = d.tipo ? FORMA[d.tipo](d) : new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lupa, transparent: true, depthWrite: false, fog: false })); g.position.set(d.x, y + (d.tipo === 'folha' ? .02 : .03), d.z); s.position.set(d.x, y + 1.5, d.z); s.scale.setScalar(.01); R.add(g, s); const n = { ...d, nome: 'pista', rot: 'Examinar', r: d.r || 1.9, g, s, y, k: 0 }; n.se = () => !W.p[d.id] && J.H.etapa > 0 && !J.emLuta && (!d.se || d.se(J)); n.fazer = () => { J.camFala({ g, x: d.x, z: d.z }); som('abre'); J.hud.dialogo(d.falas, () => { W.anotar(d.id); if (d.tipo === 'folha') { g.visible = false; J.H.ganhar?.(10); } }); }; return n; });
  W.L = L; J.H.maisUsos(L);
  // --- as três pistas das estrelas, cada uma do lado de onde a estrela caiu ---
  const DE = CAP === 1 ? { vermelha: ['pegadas', [-45, null, -33], .7], azul: ['caco', [-110.6, null, 28.2], 1.3], amarela: ['fio', [47.8, null, -9.8], 1.25] } : {}, solta = {};
  for (const id in DE) { const [f, [x, , z], e] = DE[id], g = FORMA[f]({}); g.scale.setScalar(e); g.position.set(x, altura(x, z) + (f === 'pegadas' ? .04 : f === 'caco' ? .22 : .1), z); g.visible = false; R.add(g); solta[id] = g; }
  // a dica no canto da tela só aparece quando a conversa termina
  const aviso = t => { if (J.estado === 'jogo') { som('risca'); J.hud.ganhou('Pista anotada', t); } else J.depois(.4, () => aviso(t)); };
  W.anotar = (id, quieto) => { if (W.p[id]) return; W.p[id] = 1; if (!quieto) { aviso(nome[id]); J.contar?.('pista'); J.salvar(); } };
  W.riscar = id => { (W.r[CAP] ??= {})[id] = 1; };
  W.achar = (id, falar) => { const g = solta[id], novo = !W.p[id]; if (!g) { W.anotar(id); return falar(); } g.visible = true; if (id === 'vermelha') { const q = J.pisoEm?.(-45, -33); g.position.y = (q ?? 22.6) + .03; }
    const p = g.position, d = h.p.x - p.x || .1, e = h.p.z - p.z || .1, l = Math.hypot(d, e); g.rotation.y = Math.atan2(-d, -e); // a câmera vê a pista do lado de lá, com os pés da Nara no fundo
    J.cena([{ p: V(p.x - d / l * 1.5, p.y + 1.5, p.z - e / l * 1.5), o: p.clone().setY(p.y + .15), t: 1.5, corta: true, ini: () => som('abre') }], () => { J.camFala({ g, x: p.x, z: p.z }); if (novo) W.anotar(id); falar(); }); };
  W.passo = (dt, t) => { for (const n of L) { const on = n.se() && J.estado === 'jogo', d = Math.hypot(h.p.x - n.x, h.p.z - n.z); n.k += ((on && d < 24 ? 1 : 0) - n.k) * Math.min(1, 7 * dt); n.s.visible = n.k > .02; if (n.s.visible) { n.s.position.y = n.y + (d < n.r ? 2.3 : 1.45) + Math.sin(t * 2.4 + n.x) * .1; n.s.scale.setScalar(.62 * n.k * (d < n.r ? .8 : 1)); n.s.material.rotation = Math.sin(t * 1.6 + n.z) * .12; } if (n.tipo === 'folha' && n.g.visible) { if (W.p[n.id]) n.g.visible = false; n.g.children[0].rotation.set(Math.sin(t * 2.1) * .06, Math.sin(t * .7) * .1, Math.sin(t * 2.7) * .05); } } };
  // jogo salvo antigo: as pistas que a história já deu entram no caderno
  W.guardar = () => ({ p: Object.keys(W.p), r: W.r });
  W.carregar = s => { W.p = Object.fromEntries((s.caso?.p || []).map(k => [k, 1])); W.r = { ...s.caso?.r }; const c = s.c2, f = s.c3; for (const k in s.estrelas) if (s.estrelas[k]) W.p[k] = 1; for (const k in c?.vozes) if (c.vozes[k]) W.p[k] = 1; for (const [k, id] of [['dunas', 'musica'], ['canion', 'moeda'], ['bode', 'botao']]) if (f?.folhas?.[k] > 1) W.p[id] = 1; if (f?.etapa >= 8) W.p.nar = 1; const risca = (n, L) => { W.r[n] = { ...W.r[n], ...Object.fromEntries(L.map(k => [k, 1])) }; }; if (s.etapa >= 6) risca(1, ['anselmo', 'guto']); if (c?.etapa >= 5) risca(2, ['vico', 'coro']); if (f?.etapa >= 5) risca(3, ['vico', 'filo']); };
  // --- Caderno do Caso ---
  let aba = CAP; const resolvido = n => n < CAP || (J.H.etapa >= 8) && n === CAP || (n === 2 ? (J.H.c2 || J.H.base?.c2)?.etapa >= 8 : n === 3 && J.H.c3?.etapa >= 8), folhas = () => PISTAS.filter(q => !q[1] && W.p[q[0]]);
  const pintar = () => {
    const abas = CASOS.filter(c => c.n === 1 || resolvido(c.n - 1) || c.n <= CAP); if (aba && !abas.some(c => c.n === aba)) aba = 1; $('#caso .abas2').innerHTML = abas.map(c => `<button data-c="${c.n}" aria-selected="${c.n === aba}">${c.nome}</button>`).join('') + (folhas().length ? `<button data-c="0" aria-selected="${!aba}">???</button>` : '');
    if (!aba) { $('#caso .miolo').innerHTML = `<h3>Folhas soltas</h3>${PISTAS.filter(q => !q[1]).map(q => W.p[q[0]] ? `<p class="solta">${q[2]}</p>` : '<p class="solta falta">...</p>').join('')}<p class="juca">Juca: alguém está escrevendo a gente. Eu não gostei do jeito que ele fez o meu cabelo.</p>`; return; }
    const c = CASOS[aba - 1], ok = resolvido(aba), r = W.r[aba] || {}, P = PISTAS.filter(q => q[1] === aba); $('#caso .miolo').innerHTML = `<h3>Pistas <em>${P.filter(q => W.p[q[0]]).length}/${P.length}</em></h3><ul>${P.map(q => W.p[q[0]] ? `<li>${q[2]}</li>` : '<li class="falta">?</li>').join('')}</ul><h3>Suspeitos</h3><div class="susp">${c.susp.map(([id, n, pq]) => { const fora = ok ? pq : r[id] || id === 'noel'; return `<p class="${fora && pq ? 'fora' : ''}"><s>${n}</s>${fora && pq ? `<small>${pq}</small>` : ''}</p>`; }).join('')}${aba === 3 && W.p.nar ? '<p><s>Nara</s><small>é o procedimento. Juca</small></p>' : ''}</div>${ok ? `<h3>Caso resolvido</h3>${c.fim.map(q => `<p class="fim">${q}</p>`).join('')}` : ''}`; };
  $('#caso .abas2').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { aba = +b.dataset.c; som('botao'); pintar(); $('#caso .miolo').scrollTop = 0; } };
  W.abrir = () => { aba = CAP; pintar(); J.hud.tela('#caso'); }; W.conta = () => { const P = PISTAS.filter(q => q[1] === CAP); return `Pistas ${P.filter(q => W.p[q[0]]).length}/${P.length}`; };
  return W;
}
