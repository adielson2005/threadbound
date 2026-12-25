// Capítulo 1: moradores, falas, missões, coletáveis, plataformas e cenas.
import * as THREE from 'three';
import { altura, LUGAR } from './mapa.js';
import { chao, cilindro, caixa, remover } from './fisica.js';
import { boneco, instancias, geometria } from './modelos.js';
import { solidosDe, solidoBoneco } from './casca.js';
import { materialPano, U } from './materiais.js';
import { criarMorador } from './moradores.js';
import { criarBrinquedos } from './brinquedos.js';
import { criarCadernos } from './cadernos.js';
import { criarTravessias } from './travessias.js';
import { criarEnigmas } from './enigmas.js';
import { criarNatal } from './noel.js';
import { giraPara } from './heroi.js';
import { som, trilha } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V();
export const FASES = [
  { n: 1, nome: 'Vila de Maré Alta', sub: 'A menina que ninguém lembra', cor: '#4fb7e8', livre: true, d: 'Junte as três estrelas que caíram, acorde a Árvore do Céu e enfrente Ravi, o Apaga-Estrelas.' },
  { n: 2, nome: 'Recife das Vozes', sub: 'Quem canta na névoa?', cor: '#37b7a5', d: 'Os esquecidos vieram parar aqui e cantam para não sumir. Siga as vozes antes que a névoa suba.' },
  { n: 3, nome: 'Sertão do Vento', sub: 'A cidade sem nomes', cor: '#f08a3c', d: 'Uma cidade inteira esqueceu quem é. Só Zefa anotou tudo, e a Rainha Mariposa quer o caderno dela.' },
  { n: 4, nome: 'Jardim Submerso', sub: 'O quarto da Ilma', cor: '#7b6be0', d: 'No fundo do mar está a casa que Ravi perdeu. Nara conhece cada canto dela. Como?' },
  { n: 5, nome: 'Cidade dos Relógios', sub: 'O preço do trato', cor: '#d6325a', d: 'Ravi descobre que o Breu mentiu e luta ao seu lado. Mas o céu está quase vazio, e Bento começa a esquecer.' },
  { n: 6, nome: 'O Breu', sub: 'Voltar para o céu ou ficar?', cor: '#f2b01e', d: 'O mundo só acende se a última estrela subir. Nara tem uma noite para achar outro jeito.' },
];
const F = { // falas: [quem, texto]
  bento1: [['Bento', 'NARA! Achei você! Procurei na praia inteira!'], ['Bento', 'Olha pro céu. Não sobrou NENHUMA estrela. A última caiu no mar faz três noites.'], ['Bento', 'Quando uma estrela apaga, todo mundo esquece quem nasceu com ela. Ontem ninguém sabia mais o nome do padeiro!'], ['Bento', 'A vó Celeste tá na praça, na barraca listrada. Vai lá. Só... não fica triste com o que ela falar, tá?']],
  bento2: [['Bento', 'Escrevi seu nome na minha mão. Se eu esquecer, é só ler.'], ['Bento', 'Ah! Tem cinco luas de ouro escondidas na ilha. Quem acha todas ganha um vestido!'], ['Bento', 'E viu a neve? Tem um velhinho de vermelho na ilha atrás do moinho! E no fim do bosque abriram uma travessia maluca.']],
  celeste1: [['Celeste', 'Bom dia, menina bonita! Você é nova na vila? É filha de quem?'], ['Nara', 'Vó... sou eu. A Nara.'], ['Celeste', 'Nara... Que nome lindo. Desculpa, meu bem. Eu não conheço nenhuma Nara.'], ['Celeste', 'Mas esta espada acendeu quando você chegou, e ela só acende para quem tem estrela. PEGA! Atrás de você!']],
  celeste2: [['Celeste', 'Eu não sei quem você é, menina. Mas você acabou de salvar esta vila.'], ['Celeste', 'Quem apagou o céu foi Ravi. Só três estrelas escaparam dele e caíram aqui: a VERMELHA no alto do moinho, a AZUL na ilhota depois do píer, a AMARELA no bosque dos ipês.'], ['Celeste', 'Leva as três até a Árvore do Céu, antes que ele ache. Se ela florescer, todo mundo lembra. Quem sabe até eu, de você.'], ['Celeste', 'Fica com a minha sombrinha: no ar, SEGURE o pulo e ela te carrega. E onde brilhar uma estrela-guia, use o LAÇO para balançar!']],
  celeste3: [['Celeste', 'Vermelha no moinho, azul depois do píer, amarela no bosque. E come alguma coisa, viu, menina?']],
  celeste4: [['Celeste', 'Eu ainda não lembro de você. Mas gosto quando você chega. Isso conta?']],
  lembra1: [['Lembrança', 'Você está caindo. De muito alto. Tudo em volta é luz.'], ['Nara', 'Isso... aconteceu comigo?']],
  lembra2: [['Lembrança', 'Uma menina de vestido lilás corre e ri: "Ravi, me espera!"'], ['Nara', 'Ravi? E esse vestido... é igual ao meu.']],
  lembra3: [['Lembrança', 'Um menino sozinho na janela olha para o céu quase vazio. "Por favor", ele pede. "Só uma."'], ['Nara', 'Essa janela... é da casa do Bento. Preciso chegar à árvore.']],
  jatoba0: [['Jatobá', 'Sou o Jatobá. Cuido desta árvore faz quarenta anos. Ou cinquenta? Ando esquecendo. Era nela que as estrelas nasciam.'], ['Jatobá', 'Sem três estrelas nos galhos, ela não acorda mais.']],
  jatoba1: [['Jatobá', 'As três! Então ainda dá tempo.'], ['Jatobá', 'Escuta. O Ravi não é um monstro. Ele tinha uma irmã, a Ilma. Ela foi a primeira pessoa que todo mundo esqueceu.'], ['Jatobá', 'Aí uma coisa escura falou com ele, lá do fundo do mar: o Breu. "Me dá o céu inteiro e eu devolvo a sua irmã."'], ['Jatobá', 'Pendura as estrelas. A árvore vai abrir um caminho de folhas até a ilha dele. Vai, menina. Antes que eu esqueça por que esperei tanto.']],
  jatoba2: [['Jatobá', 'As folhas aguentam. Se cair no mar, a árvore te traz de volta.']],
  ravi1: [['Ravi', 'Então sobrou alguém com luz. Me entrega as três estrelas, menina.'], ['Nara', 'Por sua causa, a minha avó não sabe quem eu sou!'], ['Ravi', 'A MINHA irmã foi esquecida primeiro. Ninguém me ajudou. Disseram que eu tinha inventado ela!'], ['Ravi', 'Faltam só essas três e ela volta. Sai da frente, ou eu apago você também.']],
  ravi2: [['Ravi', 'Espera. Essa estrela no seu vestido... fui eu que dei. Para a Ilma.'], ['Nara', 'Não sei de onde ela veio. Eu só lembro de cair.'], ['Ravi', 'Cair... A estrela da Ilma era a última do céu. Ela caiu no mar faz três noites.'], ['Ravi', 'Na mesma noite em que VOCÊ apareceu na praia. Ninguém te esqueceu, Nara. Antes daquela noite, você não existia.']],
  fim: [['Celeste', 'O padeiro! É o Joaquim! Eu lembro, lembro de TODO MUNDO! Mas... menina, de você eu continuo sem lembrar.'], ['Bento', 'Nara... eu preciso te contar uma coisa. Eu nunca tive irmã.'], ['Bento', 'Naquela noite eu pedi uma. Para a última estrela do céu.'], ['Nara', 'Então a última estrela... sou eu.'], ['Bento', 'O Nuvem leva você até o Recife. Lá deve ter um jeito de acender o céu SEM você ir embora. Promete que volta?'], ['Nara', 'Prometo. Não apaga o meu nome da mão.']],
};
export function criarHistoria(J) {
  const R = J.cenaRaiz, h = J.heroi, H = { etapa: 0, estrelas: { vermelha: false, azul: false, amarela: false }, conchas: 0, luas: 0, itens: [], npcs: {}, baus: [], tempo: 0, quedas: 0, roupas: ['lilas'], roupa: 'lilas', visual: {}, tem: {}, compras: {} };
  const chaoY = (x, z) => chao(x, 60, z).y;
  // --- moradores ---
  const npc = (id, nome, x, z, olha, r) => H.npcs[nome] = criarMorador(J, id, nome, x, z, olha, r);
  npc('bento', 'Bento', 2.4, 49, 0); npc('celeste', 'Celeste', 5.4, 19.4, -.9); npc('jatoba', 'Jatobá', 5.6, -46.4, .5);
  const nuvem = boneco('nuvem'); nuvem.scale.setScalar(1.12); nuvem.visible = false; R.add(nuvem); H.nuvem = nuvem;
  // --- plataformas de almofada ---
  const plats = []; const almofada = (x, y, z, o = {}) => { const g = boneco('almofada'); g.position.set(x, y, z); R.add(g); const e = o.e || 1; g.scale.setScalar(e); const f = caixa(x, z, 1.5 * e, 1.5 * e, 0, y - .75 * e, y, { move: !!o.vai, plataforma: true }); plats.push({ g, f, o, p: V(x, y, z), af: 0 }); return f; };
  J.formaMovel = () => plats.find(q => q.o?.vai).f;
  const tambor = (x, z, forca = 17, dy = 0) => { const g = boneco('tambor'), y = altura(x, z) + dy; g.position.set(x, y - .08, z); R.add(g); const f = cilindro(x, z, 1.15, y - 1, y + .84, { quica: forca }); f.aoQuicar = () => g.userData.b = 1; plats.push({ g, tambor: true }); return f; };
  tambor(-34.2, -5.6, 17.5); tambor(12, 53, 14); tambor(-7, -9, 13.5); tambor(33, -20, 15); tambor(-52, 25.5, 15);
  J.M.vento(-40.5, -14.5, 2.3, 12.4, 23.5); almofada(-36, 20.6, -18.5); almofada(-37, 21.6, -26, { vai: t => [0, 0, Math.sin(t * .8) * 3.6] }); almofada(-45, 22.6, -33, { e: 1.25 });
  almofada(-99, 1.5, 27.9, { e: 1.3 });
  almofada(-56, 16.5, -30); almofada(-59, 19.4, -23, { vai: t => [0, Math.sin(t * .9) * 1.2, 0] });
  // --- estrelas-guia (onde o laço de luz prende) ---
  const ancora = (x, y, z) => { const g = boneco('estrelaGuia', materialPano({ brilho: .5 })); g.position.set(x, y, z); R.add(g); J.ancoras.push({ p: g.position, g, alc: 15.5 }); };
  ancora(-78, 10.2, 34); ancora(-87.5, 10.6, 31); ancora(-96.5, 11, 28); ancora(-26, 13.5, 3); ancora(22, 12, 2); ancora(-4, 14.5, -19); ancora(14, 12.5, -30); ancora(24, 13, -20); ancora(0, 12, 33);
  // --- coletáveis ---
  const gF = geometria('concha'), mF = materialPano({ brilho: .25 }), mC = materialPano({ brilho: .4 }), nF = 320, iF = new THREE.InstancedMesh(gF, mF, nF), ob = new THREE.Object3D(); iF.castShadow = true; iF.frustumCulled = false; R.add(iF); const lote = [];
  const concha = (x, z, dy = 1, y = null) => lote.push({ p: V(x, (y ?? chaoY(x, z)) + dy, z), v: V(), vivo: true, fixo: true, id: lote.length });
  const linhaF = (pts, n, dy = .95) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], 0, p[1]))); for (let i = 0; i < n; i++) { const p = c.getPointAt(i / (n - 1)); concha(p.x, p.z, dy); } };
  linhaF([[0, 66], [1.5, 54], [0, 40], [0, 30]], 9); linhaF([[-18, 9], [-26, 2], [-32, -3]], 6); linhaF([[18, 9], [27, 2], [36, -6]], 7); linhaF([[1, 2], [3, -12], [-3, -26], [2, -38]], 9); linhaF([[-22, 24], [-36, 31], [-50, 34]], 7); linhaF([[-56, 34], [-69, 34]], 5);
  for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; concha(-71 - t * 7 - 1, 34 - t, 0, 5.2 - Math.sin(t * 3.14) * 1.2); concha(-80 - t * 7, 34 - t * 2.6, 0, 6.6 - Math.sin(t * 3.14) * 2.2); concha(-89 - t * 6, 31 - t * 3, 0, 6.8 - Math.sin(t * 3.14) * 2.2); }
  for (let i = 0; i < 6; i++) { concha(-40.5, -14.5, 0, 14 + i * 1.5); const t = i / 6 * 6.283; concha(-112 + Math.cos(t) * 4, 26 + Math.sin(t) * 4); concha(-34.2, -5.6, 0, 9.6 + i * .9); concha(Math.cos(t) * 3.6, 16 + Math.sin(t) * 3.6); }

  const especiais = []; const especial = (tipo, x, y, z, e = 1, dado = {}) => { const m = materialPano({ brilho: tipo === 'estrela' ? .55 : .5 }); if (dado.cor) m.userData.uTinge.value.set(dado.cor); const g = boneco(tipo, m); g.position.set(x, y, z); g.scale.setScalar(e); R.add(g); const q = { tipo, g, p: V(x, y, z), vivo: true, ...dado }; especiais.push(q); return q; };
  [[18, 25], [-26, -12], [-98, 37], [0, 16], [32, -26]].forEach(([x, z], i) => especial('luaOuro', x, chaoY(x, z) + .9, z, 1, { ouro: true, id: i }));
  const FV = especial('estrela', -45, 24, -33, 1.5, { estrela: 'vermelha', cor: '#ff3b2e' }), FA = especial('estrela', -112, altura(-112, 26) + 1.5, 26, 1.5, { estrela: 'azul', cor: '#2f9bff' }), FM = especial('estrela', 46, altura(46, -12) + 6, -12, 1.5, { estrela: 'amarela', cor: '#ffd21e', preso: true }); H.tres = { vermelha: FV, azul: FA, amarela: FM };
  { const g = instancias('cesto', [{ x: 46, z: -12, y: altura(46, -12) - .05 }, { x: -112, z: 26, y: altura(-112, 26) - .05 }]); R.add(g); solidosDe(g); cilindro(46, -12, 1.4, 5, 7.0, { fina: true }); cilindro(-112, 26, 1.4, 3, 4.75, { fina: true }); }
  const bau = (x, z, ry, dentro) => { const g = boneco('bau'); g.position.set(x, chaoY(x, z), z); g.rotation.y = ry; R.add(g); solidoBoneco(g); cilindro(x, z, .7, g.position.y - .5, g.position.y + .9, { fina: true }); H.baus.push({ g, x, z, dentro, aberto: false, nome: 'bau', r: 2.1, id: H.baus.length }); };
  bau(-12, 60, 2, 'concha'); bau(-52, -13, 2.4, 'coracao'); bau(60, -20, -1.2, 'concha'); bau(-106, 21, .8, 'coracao');
  H.brinq = criarBrinquedos(J, H, { concha, bau }); H.cad = criarCadernos(J);
  // ilhas novas: sempre depois do resto, para as conchas e os baús dos jogos salvos manterem o número
  const n0 = R.children.length; H.trav = criarTravessias(J, H, { concha }); H.enig = criarEnigmas(J, H, { concha }); H.natal = criarNatal(J, H, { trav: H.trav, enig: H.enig, criar: npc }); { const [x, z] = LUGAR.enigmas; bau(x, z, -1.4, 'coracao'); const b = H.baus.at(-1); b.preso = () => H.enig.feito.every(Boolean) ? null : `Trancado. Enigmas resolvidos: ${H.enig.feito.filter(Boolean).length}/3`; } for (let i = 0; i < 7; i++) { const w = i / 7 * 6.283; concha(-94 + Math.cos(w) * 5.2, -79.5 + Math.sin(w) * 4.4); }
  // lugares novos do rio e da lagoa
  bau(-22, -42.5, .9, 'concha'); bau(16.2, -12, 3.4, 'coracao'); for (const [x, z] of [[-15.8, -40.8], [-17.6, -42.8], [-19.4, -41.2]]) concha(x, z, 1, 1.8); for (let i = 0; i < 6; i++) concha(16 - i * .55, -20.5 - i * 4.4, 0, 2.6 - i * .2); for (let i = 0; i < 5; i++) concha(13 + (i - 2) * 1.5, -29, 0, 3.9 - Math.abs(i - 2) * .22); H.total = lote.length;
  // o que é pequeno e está longe nas ilhas novas não vai para a placa de vídeo
  const longe = []; R.updateMatrixWorld(true); for (const o of R.children.slice(n0)) { const c = new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere()); if (o === H.npcs.Noel.g || !(c.radius > 0)) continue; const L = []; o.traverse(m => m.isMesh && L.push(m)); longe.push({ o, L, r: c.radius, x: c.center.x - o.position.x, z: c.center.z - o.position.z, v: true }); } let tL = 0;
  const poupar = dt => { if ((tL -= dt) > 0) return; tL = .25; const p = J.S.cam.position, k = J.S.nivel.pos ? 1.5 : 1; for (const q of longe) { const v = Math.hypot(p.x - q.x - q.o.position.x, p.z - q.z - q.o.position.z) - q.r < (q.r > 3.5 ? 95 : q.r > 1.2 ? 62 : 42) * k; if (v !== q.v) { q.v = v; for (const m of q.L) m.layers.mask = v ? 1 : 0; } } };
  const usaveis = [...H.trav.usar, ...H.enig.usar, H.natal.usar[1]]; H.maisUsos = L => usaveis.push(...L);
  J.soltarConchas = (p, n) => { for (let i = 0; i < n; i++) { let o = lote.find(f => !f.fixo && !f.vivo); if (!o) { if (lote.length >= nF) break; o = { p: V(), v: V() }; lote.push(o); } o.vivo = true; o.t = 0; o.p.copy(p); o.p.y += .8; const q = Math.random() * 6.28; o.v.set(Math.cos(q) * 3, 6 + Math.random() * 2, Math.sin(q) * 3); } };
  J.soltarCoracao = p => { const q = especial('coracao', p.x, p.y + 1, p.z, 1.3, { cura: true }); q.v = V(0, 5, 0); };
  const ganhar = H.ganhar = n => { H.conchas += n; J.hud.conchas(H.conchas); };
  // --- ponte de folhas da árvore até a arena ---
  const ponte = []; { const A = V(1, 11, -65), B = V(0, 6.05, -96.5), n = 17, g = geometria('folha'), m = materialPano({ brilho: .12 }); for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = A.clone().lerp(B, t); p.y += Math.sin(t * 3.14) * 1.2; const o = new THREE.Mesh(g, m); o.position.copy(p);  o.rotation.x = Math.atan2(-(4.95 - Math.cos(t * 3.14) * 3.77) / 31.5, 1) * -1; o.visible = false; R.add(o); const f = caixa(p.x, p.z, 1.5, 1.05, 0, p.y - .4, p.y, { plataforma: true }); f.ativa = false; ponte.push({ o, f, p, k: 0 }); } }
  H.abrirPonte = ja => { H.ponteT = ja ? 99 : 0; };
  H.acenderCeu = () => J.M.acenderCeu(true);
  // --- objetivos ---
  const P = (x, z, y = null) => V(x, (y ?? altura(x, z)) + 2.6, z);
  H.objetivo = () => {
    const f = H.estrelas, n = f.vermelha + f.azul + f.amarela;
    switch (H.etapa) {
      case 0: return ['Fale com o Bento', [{ p: P(2.4, 49), c: '#ffc62e' }]];
      case 1: return ['Ache a vó Celeste na praça', [{ p: P(5.4, 19.4), c: '#ffc62e' }]];
      case 2: return ['Defenda a praça', []];
      case 3: return ['Fale com a Celeste', [{ p: P(5.4, 19.4), c: '#ffc62e' }]];
      case 4: return [`Pegue as estrelas  ${n}/3`, [!f.vermelha && { p: h.p.y > 19 ? V(-45, 25, -33) : h.p.y > 11.5 && h.p.x < -28 ? V(-40.5, 15, -14.5) : P(-34.2, -5.6), c: '#ff4a3a' }, !f.azul && { p: h.p.x < -58 ? P(-112, 26) : P(-60, 34, 1.4), c: '#3aa0ff' }, !f.amarela && { p: P(46, -12), c: '#ffd21e' }].filter(Boolean)];
      case 5: return ['Leve as estrelas à Árvore do Céu', [{ p: P(5.6, -46.4), c: '#ffc62e' }]];
      case 6: return ['Atravesse a ponte de folhas', [{ p: V(0, 8, -100), c: '#ff5a3c' }]];
      case 7: return ['Derrote Ravi', []];
      default: return ['', []];
    } };
  const avanca = n => { H.etapa = n; J.T.livre = true; J.hud.objetivo(H.objetivo()[0], true); J.salvar(); };
  H.avanca = avanca;
  const conversa = (id, depois) => J.hud.dialogo(F[id], () => { depois?.(); });
  H.falar = n => {
    const e = H.etapa; som('botao'); if (n.nome === 'bau') { const p = n.preso?.(); if (p) J.hud.dica(p); else abrir(n); return; } if (n.fazer) { n.fazer(n); return; } if (n.usar) { n.usar(); return; } if (n.nome === 'caderno') { H.dCad = 1; H.cad.usar(n); return; }
    n.alvo = true; J.camFala(n);
    if (n.nome === 'Bento') conversa(e === 0 ? 'bento1' : 'bento2', () => { if (e === 0) { avanca(1); J.hud.dica('Toque duas vezes no pulo para ir mais alto.'); } });
    if (n.nome === 'Celeste') { if (e <= 1) conversa('celeste1', () => { h.temEspada = true; J.hud.poderes(); som('item'); J.hud.ganhou('Espada-Estrela', 'Três toques fazem o combo. No ar, você mergulha.'); avanca(2); J.depois(.9, H.praca); }); else if (e === 3) conversa('celeste2', () => { h.temSombrinha = true; J.hud.poderes(); som('item'); J.hud.ganhou('Sombrinha de Frevo', 'No ar, segure o pulo para planar. O vento leva você para cima.'); avanca(4); }); else if (e === 2) return; else J.hud.escolha((e > 4 ? F.celeste4 : F.celeste3)[0], [['Ver a barraca', () => J.hud.loja('barraca')], ['Até logo', () => { }]]); }
    if (n.nome === 'Jatobá') { if (e < 5) conversa('jatoba0'); else if (e === 5) conversa('jatoba1', acender); else conversa('jatoba2'); }
  };
  function abrir(b) { b.aberto = true; som('item'); J.E.solta(a.copy(b.g.position).setY(b.g.position.y + .8), 16, { cor: ['#ffd23f', '#fff'], v: 2, up: 4, e: .25, f: 1, br: 2, T: .8 }); if (b.dentro === 'coracao') { h.max++; h.vida = h.max; J.hud.vida(); J.hud.ganhou('Coração Extra', 'Sua vida máxima aumentou!'); } else { J.soltarConchas(b.g.position, 12); } J.salvar(); }
  function acender() { J.cena([{ p: V(18, 17, -30), o: V(2, 20, -52), t: 2.2, txt: 'As três estrelas voltam para os galhos...' }, { p: V(-16, 22, -44), o: V(2, 26, -60), t: 3, ini: () => { som('vitoria'); H.arvoreAcesa = true; J.tremer(.2); } }, { p: V(17, 21, -72), o: V(0, 7, -92), t: 3.4, txt: '...e as folhas crescem até a ilha de Ravi.', ini: () => H.abrirPonte() }], () => { avanca(6); }); }
  // as três estrelas penduradas nos galhos, com pétalas caindo
  const penduradas = [['#ff3b2e', -5.2, -4.6, 2.6], ['#2f9bff', .6, -5.6, 5.4], ['#ffd21e', 5.6, -4.4, 1.6]].map(([c, x, y, z]) => { const m = materialPano({ brilho: .7 }); m.userData.uTinge.value.set(c); const g = boneco('estrela', m); g.position.copy(J.M.topoArvore).add(V(x, y, z)); g.scale.setScalar(2.1); g.visible = false; R.add(g); return g; });
  // --- bosque: a briga pela estrela amarela ---
  let onda = 0; const ondas = [[['borrao', 39, -14], ['borrao', 53, -14], ['mariposa', 46, -20]], [['mariposa', 40, -7], ['mariposa', 53, -8], ['borrao', 46, -21], ['borrao', 38, -16]], [['borrao', 46, -21, { forte: true }], ['mariposa', 38, -10], ['mariposa', 54, -10]]];
  // borrões soltos pela ilha
  H.povoar = () => { J.inimigos.limpar(); if (H.etapa >= 4) { for (const [t, x, z] of [['borrao', -30, -5], ['borrao', -38, 1], ['borrao', -48, -28], ['mariposa', -40, -26], ['borrao', 2, -20], ['borrao', -5, -30], ['mariposa', 8, -36], ['borrao', -40, 30], ['mariposa', -46, 34], ['borrao', -108, 30], ['borrao', -116, 23], ['borrao', 28, 4]]) J.inimigos.novo(t, x, z, {}); } onda = 0; H.bosque = H.estrelas.amarela ? 2 : 0; };
  H.pegarEstrela = q => { h.festejar(1.9); q.vivo = false; q.g.visible = false; H.estrelas[q.estrela] = true; som('item'); J.pausaGolpe(.12); J.E.solta(q.p, 30, { cor: [q.cor, '#fff', '#ffd23f'], v: 5, up: 5, e: .3, f: 1, br: 2, T: 1 }); const n = H.estrelas.vermelha + H.estrelas.azul + H.estrelas.amarela; J.hud.ganhou('Estrela ' + { vermelha: 'Vermelha', azul: 'Azul', amarela: 'Amarela' }[q.estrela], n === 3 ? 'São as três! Leve à árvore.' : `Faltam ${3 - n}.`); avanca(n === 3 ? 5 : 4); const lembrar = () => { if (J.estado === 'jogo' && h.noChao && !J.emLuta && !h.morta) conversa('lembra' + n); else J.depois(.5, lembrar); }; J.depois(2.4, lembrar); };
  // --- entrada da arena ---
  H.entrarArena = () => { h.v.set(0, 0, 0); const c = J.chefe; c.mostrar = true; c.p.set(0, 6, -112); c.yaw = 0; J.cam.yaw = Math.PI; trilha(null); J.cena([{ p: V(7, 10, -98), o: V(0, 7.6, -112), t: 1.6, ini: () => { h.ir(0, -107.6, Math.PI); } }, { p: V(1.5, 7.7, -108.8), o: V(-.2, 7.75, -112), t: 1.5 }], () => { J.estado = 'jogo'; J.camFala({ g: J.ravi.raiz, x: 0, z: -112 }); conversa('ravi1', () => lutar()); }); };
  function lutar() { trilha('chefe'); J.chefe.comecar(); J.hud.chefe('Ravi, o Apaga-Estrelas'); if (H.etapa !== 7) avanca(7); U.alvoTinta = 1; }
  H.lutar = lutar;
  H.recomecarLuta = () => { J.inimigos.limpar(e => e.grupo === 'chefe'); h.ir(0, -104, Math.PI); J.chefe.p.set(0, 6, -119); lutar(); };
  J.aoVencer = () => { trilha(null); H.venceu = true; J.hud.chefe(null); J.inimigos.L.filter(e => e.grupo === 'chefe').forEach(e => { e.vida = 0; J.inimigos.ferir(e, 1, h.p, 3); }); J.depois(2.3, () => { som('vitoria'); U.alvoTinta = 0; const c = J.chefe; c.ativo = false; c.mostrar = true; c.P.parar(); c.P.tocar('guarda', { t0: 0, t1: .6, segura: true, v: .5 }); c.yaw = Math.atan2(h.p.x - c.p.x, h.p.z - c.p.z); h.golpe = null; J.camFala({ g: J.ravi.raiz, x: c.p.x, z: c.p.z }); conversa('ravi2', final); }); };
  function final() { J.chefe.mostrar = false; J.E.solta(a.copy(J.chefe.p).setY(7), 40, { cor: ['#b3123b', '#3f6b50', '#ffd23f'], v: 5, up: 5, e: .3, f: 3, T: 1.2 }); som('dash'); H.acenderCeu(); J.T.ceuAceso = true; J.T.mudar('sol', 200, true); J.T.ir(20.6); trilha('vila'); nuvem.visible = true; H.visita(true); H.pouso = 0; h.ir(0, -106, 0);
    J.cena([{ p: V(-12, 10, -92), o: V(4, 26, -120), t: 3.4, txt: 'Uma por uma, as estrelas voltam para o céu.' }, { p: V(7, 8.4, -112), o: V(1.5, 8, -102), t: 3 }], () => { J.camFala(H.npcs.Bento); conversa('fim', () => { H.voo = 0; J.cena([{ p: V(10, 9, -92), o: V(0, 9, -104), t: 1.8 }, { p: V(24, 30, -70), o: V(0, 26, -130), t: 5, txt: 'Para o céu ficar aceso, a última estrela precisa voltar. E Nara não quer ir.' }], () => { H.etapa = 8; J.salvar(true); J.turma?.abrir(); J.hud.fim(H); }); }); }); }
  // Celeste e Bento atravessam a ponte para a despedida e depois voltam para casa
  H.visita = sim => { for (const [n, x, z] of [['Celeste', -2.6, -103.2], ['Bento', -1.2, -101.8]]) { const q = H.npcs[n]; q.lar ??= { ...q.casa }; const p = sim ? { x, z } : q.lar; q.x = p.x; q.z = p.z; q.casa = { ...p }; q.y = undefined; q.parado = sim; q.bp?.set(p.x + 1.4, 20, p.z + 1); } };
  // --- a cada quadro ---
  H.perto = () => { if (J.emLuta || !h.noChao) return null; let m = null, md = 1e9; for (const n of [...Object.values(H.npcs), ...H.baus, ...H.cad.L, ...usaveis]) { if (n.aberto || (n.se && !n.se()) || (n.nome === 'caderno' && !H.etapa)) continue; const d = Math.hypot(h.p.x - n.x, h.p.z - n.z); if (d < n.r && d < md && Math.abs(h.p.y - n.g.position.y) < 1.5 && !(n.nome === 'Celeste' && H.etapa === 2)) { md = d; m = n; } } if (!m && !J.C2?.naMao) { const o = J.C2?.perto(h.p); if (o) m = { nome: 'objeto', rot: 'Pegar', o, g: { position: h.p }, x: o.p.x, z: o.p.z, fazer: () => J.C2.pegar(o) }; } if (J.C2?.naMao) m = { nome: 'objeto', rot: 'Soltar', x: h.p.x, z: h.p.z, g: { position: h.p }, r: 9, fazer: () => J.C2.largar(false) }; return m; };
  H.plataformas = (dt, t) => { poupar(dt); H.brinq.passo(dt, t); H.trav.passo(dt, t); H.enig.passo(dt, t); H.natal.passo(dt, t); for (const q of plats) { if (q.tambor) { const b = q.g.userData.b = (q.g.userData.b || 0) * Math.exp(-7 * dt); q.g.scale.set(1 + b * .18, 1 - b * .4 * Math.cos(b * 9), 1 + b * .18); continue; } const cima = h.formaChao === q.f; q.af += ((cima ? .1 : 0) - q.af) * Math.min(1, 8 * dt); if (q.o.vai) { const [x, y, z] = q.o.vai(t), f = q.f, nx = q.p.x + x, ny = q.p.y + y, nz = q.p.z + z; f.vx = (nx - f.x) / dt; f.vy = (ny - f.y1) / dt; f.vz = (nz - f.z) / dt; f.y0 += ny - f.y1; f.x = nx; f.y1 = ny; f.z = nz; q.g.position.set(nx, ny - q.af, nz); } else q.g.position.y = q.p.y - q.af; q.g.rotation.z = Math.sin(t * .9 + q.p.x) * .025; } };
  H.passo = (dt, t) => {
    if (J.estado === 'jogo') H.tempo += dt;
    for (const n of Object.values(H.npcs)) n.passo(dt, t);
    let nv = 0; const alc = J.S.nivel.pos ? 6400 : 2600; lote.forEach((o, i) => { if (o.vivo) { const X = h.p.x - o.p.x, Y = h.p.y + .8 - o.p.y, Z = h.p.z - o.p.z, d = Math.hypot(X, Y, Z); if (o.fixo && !o.puxa && X * X + Z * Z > alc) return; if (!o.fixo && !o.puxa) { o.t += dt; o.v.y -= 18 * dt; o.p.addScaledVector(o.v, dt); const y = chao(o.p.x, o.p.y, o.p.z).y + .45; if (o.p.y < y) { o.p.y = y; o.v.y *= -.45; o.v.x *= .7; o.v.z *= .7; } if (o.t > 12) o.vivo = false; }
        if (d < (H.compras.ima ? 5.5 : 2.4) && (o.fixo || o.t > .45)) o.puxa = true; if (o.puxa) { const s = 13 * dt / d; o.p.x += X * s; o.p.y += Y * s; o.p.z += Z * s; } if (d < .65) { o.vivo = false; o.puxa = false; if (o.fixo) H.itens.push(o.id); ganhar(1); J.contar?.('concha'); som('moeda'); J.E.solta(o.p, 5, { cor: ['#ffd23f', '#ff9a3c'], v: 2, up: 1.5, e: .16, f: 1, br: 1.8, T: .35 }); }
        ob.position.copy(o.p); ob.position.y += Math.sin(t * 2.4 + i) * .08; ob.rotation.set(0, t * 2.2 + i * .5, 0); ob.scale.setScalar(1); ob.updateMatrix(); if (nv < nF) iF.setMatrixAt(nv++, ob.matrix); } }); iF.count = nv; iF.visible = J.estado !== 'menu'; iF.instanceMatrix.needsUpdate = true;
    for (let i = especiais.length - 1; i >= 0; i--) { const q = especiais[i]; if (!q.vivo) continue; q.g.rotation.y = t * 1.6 + i; if (q.v) { q.v.y -= 16 * dt; q.p.y += q.v.y * dt; const y = chao(q.p.x, q.p.y, q.p.z).y + .5; if (q.p.y < y) { q.p.y = y; q.v.y = 0; } } q.g.position.copy(q.p); q.g.position.y += Math.sin(t * 2 + i) * .14; if (q.estrela && Math.random() < dt * 9 && q.p.distanceToSquared(h.p) < 3600) J.E.solta(q.p, 1, { cor: q.cor, v: .8, up: 1.4, e: .28, f: 1, br: 2, T: .9, r: .6 });
      if (q.preso || q.p.distanceTo(a.copy(h.p).setY(h.p.y + .8)) > (q.estrela ? 1.7 : 1.2)) continue; if (q.estrela) { if (H.etapa >= 4) H.pegarEstrela(q); else if (!q.avisou) { q.avisou = true; J.hud.dica('Uma estrela caída! Fale com a Celeste primeiro.'); } } else if (q.cura) { if (h.vida < h.max) { h.vida++; J.hud.vida(); } som('vida'); q.vivo = false; R.remove(q.g); especiais.splice(i, 1); } else if (q.ouro) { q.vivo = false; q.g.visible = false; H.luas++; H['ouro' + q.id] = 1; som('item'); J.E.solta(q.p, 20, { cor: '#ffd23f', v: 4, up: 4, e: .28, f: 1, br: 2, T: .8 }); if (H.luas === 5) { H.roupas.push('ouro'); J.hud.ganhou('Vestido Luar de Ouro', 'Você achou as cinco luas! Está em Roupas.'); } else J.hud.dica(`Lua de ouro ${H.luas}/5`); J.salvar(); } }
    H.cad.passo(dt, t);
    for (const b of H.baus) b.g.pecas.tampa.rotation.x += ((b.aberto ? -1.9 : 0) - b.g.pecas.tampa.rotation.x) * Math.min(1, 7 * dt);
    for (const q of J.ancoras) if (q.g) { q.g.rotation.y = Math.atan2(J.S.cam.position.x - q.p.x, J.S.cam.position.z - q.p.z); const s = 1 + Math.sin(t * 3 + q.p.x) * .06 + (J.ancoraMira === q ? .3 : 0); q.g.scale.setScalar(q.g.scale.x + (s - q.g.scale.x) * Math.min(1, 10 * dt)); }
    if (H.ponteT !== undefined) { H.ponteT += dt; ponte.forEach((q, i) => { const k = Math.max(0, Math.min(1, (H.ponteT - i * .15) * 2.2)); if (k > 0 && !q.f.ativa) { q.f.ativa = true; q.o.visible = true; if (H.ponteT < 20) { som('moeda'); J.E.solta(q.p, 6, { cor: ['#8fdc5a', '#ffd6ea'], v: 2, up: 2, e: .3, f: 1, br: 2 }); } } q.o.position.y = q.p.y - .02 + (1 - k) * 3 + Math.sin(t * 1.2 + i * .5) * .03; q.o.scale.setScalar(Math.max(.001, k)); }); }
    penduradas.forEach((g, i) => { g.visible = !!H.arvoreAcesa; g.rotation.y = Math.sin(t * .9 + i * 2) * .5; }); if (H.arvoreAcesa && Math.random() < dt * 8 && h.p.z < -20) J.E.solta(a.copy(J.M.topoArvore).add(V((Math.random() - .5) * 15, -3, (Math.random() - .5) * 12)), 1, { cor: ['#ffb3d4', '#fff', '#ffd85a'], v: .6, up: -.4, e: .3, f: 3, g: .8, T: 4 });
    if (H.pouso !== undefined && nuvem.visible) { const n = nuvem, q = n.pecas; let bate = 0; if (H.voo === undefined) { H.pouso = Math.min(1, H.pouso + dt / 4.6); const k = 1 - (1 - H.pouso) ** 3; n.position.set(3 + (1 - k) * 50, 6 + (1 - k) * 34, -103.4 - (1 - k) * 40); n.rotation.set(0, -1.25 * k - 1.2 * (1 - k), 0); bate = 1 - k; } else { H.voo += dt; const v = Math.max(0, H.voo - 1.2); n.position.set(3 - v * 1.2, 6 + v * v * 1.1 + v, -103.4 - v * v * 1.8); n.rotation.set(-Math.min(.35, v * .3), giraPara(n.rotation.y, Math.PI, Math.min(1, 3 * dt)), 0); bate = Math.min(1, H.voo * 2); h.montada = n; } const w = Math.sin(t * (bate > .1 ? 11 : 2)) * (.15 + bate * .75); q.asaE.rotation.z = -w - .2; q.asaD.rotation.z = w + .2; q.cabeca.rotation.x = Math.sin(t * 1.7) * .06; q.rabo.rotation.x = Math.sin(t * 2.3) * .15 + bate * .7; for (let i = 0; i < 4; i++) q['perna' + i].rotation.x = bate > .15 ? (i < 2 ? -.8 : .7) + Math.sin(t * 6 + i) * .12 : 0; }
    // gatilhos
    if (J.estado !== 'jogo' || h.montada) return;
    if (H.etapa === 2 && !H.esperaPraca) { if (H.viuPraca && !J.inimigos.vivos('praca')) { H.esperaPraca = true; trilha('vila'); h.vida = h.max; J.hud.vida(); J.depois(.7, () => avanca(3)); } if (J.inimigos.vivos('praca')) H.viuPraca = true; }
    if (H.etapa === 4 && !H.estrelas.amarela && H.bosque === 0 && Math.hypot(h.p.x - 46, h.p.z + 12) < 12.5) { H.bosque = 1; onda = 0; trilha('luta'); J.hud.dica('Vença os borrões para soltar a estrela.'); }
    if (H.bosque === 1) { if (Math.hypot(h.p.x - 46, h.p.z + 12) > 34) { H.bosque = 0; trilha('vila'); J.inimigos.limpar(e => e.grupo === 'bosque'); } else if (!J.inimigos.vivos('bosque')) { if (onda < 3) { for (const [tp, x, z, o] of ondas[onda]) J.inimigos.novo(tp, x, z, { surgir: true, alcance: 40, grupo: 'bosque', ...o }); onda++; J.hud.dica(`Onda ${onda} de 3`); } else { H.bosque = 2; trilha('vila'); som('vitoria'); FM.preso = false; } } }
    if (H.bosque === 2 && FM.vivo) { const y = altura(46, -12) + 1.5; FM.p.y += (y - FM.p.y) * Math.min(1, 2 * dt); FM.preso = false; }
    if (H.etapa === 6 && h.p.z < -97.5 && h.noChao) { H.etapa = 7; J.salvar(); H.entrarArena(); } else if (H.etapa === 7 && !J.chefe.ativo && !H.venceu && h.p.z < -97.5 && h.noChao) H.entrarArena();
    if (!H.dCad && H.etapa >= 1 && !J.emLuta) { if (H.cad.L.some(o => o.aceso)) H.dCad = 1; else if (H.cad.L.some(o => Math.hypot(o.x - h.p.x, o.z - h.p.z) < 6 && Math.abs(o.g.position.y - h.p.y) < 3)) { H.dCad = 1; J.hud.dica('Escreva o nome de Nara no caderno para salvar o jogo.'); } }
    if (h.p.x < -52 && h.p.x > -72 && H.etapa === 4 && !H.dLinha) { H.dLinha = 1; J.hud.dica('Corra, pule do píer e use o laço para balançar.'); }
    if (h.p.y > 12.2 && h.p.x < -30 && H.etapa === 4 && !H.dVento) { H.dVento = 1; J.hud.dica('Entre na coluna de vento, pule e segure para subir.'); }
  };
  H.vestir = id => { H.roupa = id; J.vestir(); J.salvar(); };
  H.guardar = () => ({ v: 1, extras: J.extras?.guardar(), ceu: J.T.guardar(), vida: J.vida.guardar(), dif: J.dif, etapa: H.etapa === 3 ? 3 : H.etapa === 2 ? 1 : H.etapa, estrelas: H.estrelas, conchas: H.conchas, itens: H.itens, ouro: [0, 1, 2, 3, 4].filter(i => H['ouro' + i]), baus: H.baus.filter(b => b.aberto).map(b => b.id), roupas: H.roupas, roupa: H.roupa, visual: H.visual, tem: H.tem, compras: H.compras, max: h.max, dano: h.dano, tempo: H.tempo, quedas: H.quedas, recorde: H.recorde, cad: H.cad.L.filter(o => o.aceso).map(o => o.id), enig: H.enig.guardar(), natal: H.natal.guardar(), p: h.seguro.toArray() });
  H.praca = () => { J.inimigos.limpar(e => e.grupo === 'praca'); for (const [x, z] of [[-3, 9], [3.5, 8], [0, 20.5]]) J.inimigos.novo('borrao', x, z, { surgir: true, alcance: 40, grupo: 'praca' }); trilha('luta'); };
  H.carregar = s => { J.extras?.carregar(s.extras); J.T.carregar(s.ceu); J.T.livre = s.etapa > 0; J.T.ceuAceso = s.etapa >= 8; Object.assign(H, { etapa: s.etapa, estrelas: { ...s.estrelas }, conchas: s.conchas, itens: [...s.itens], roupas: s.roupas, roupa: s.roupa, compras: s.compras || {}, visual: { ...s.visual }, tem: { ...s.tem }, tempo: s.tempo, quedas: s.quedas, recorde: s.recorde }); for (const i of s.itens) if (lote[i]) lote[i].vivo = false; for (const i of s.ouro) { H['ouro' + i] = 1; H.luas++; especiais.filter(q => q.ouro && q.id === i).forEach(q => { q.vivo = false; q.g.visible = false; }); } for (const i of s.baus) H.baus[i].aberto = true; H.cad.voltar(s.cad); H.enig.carregar(s.enig); H.natal.carregar(s.natal, s.enig); J.vida.carregar(s.vida); for (const k in s.estrelas) if (s.estrelas[k]) { H.tres[k].vivo = false; H.tres[k].g.visible = false; } h.max = s.max; h.vida = s.max; h.dano = s.dano; h.temEspada = s.etapa >= 2; h.temSombrinha = s.etapa >= 4; if (s.etapa >= 6) { H.arvoreAcesa = true; H.abrirPonte(true); } H.povoar(); if (s.etapa === 2) H.praca(); };
  return H;
}
