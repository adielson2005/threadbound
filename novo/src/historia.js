// Fase 1: moradores, falas, missões, coletáveis, plataformas e cenas.
import * as THREE from 'three';
import { altura, LUGAR } from './mapa.js';
import { chao, cilindro, caixa, remover } from './fisica.js';
import { boneco, instancias, geometria } from './modelos.js';
import { materialPano, U } from './materiais.js';
import { fio } from './cenario.js';
import { giraPara } from './heroi.js';
import { som, trilha } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V();
export const FASES = [
  { n: 1, nome: 'Vila de Maré Alta', sub: 'O dia em que o céu descosturou', cor: '#4fb7e8', livre: true, d: 'Aprenda a lutar, balançar na linha e planar. Junte os três Fios de Cor, acenda o farol e enfrente Ravi.' },
  { n: 2, nome: 'Recife das Vozes', sub: 'Quem canta na névoa?', cor: '#37b7a5', d: 'Seis ilhotas e uma maré de névoa que sobe e desce. Sinos seguram a névoa. Chefe: o Retalho do Sino Grande.' },
  { n: 3, nome: 'Sertão de Renda', sub: 'O vento que borda a areia', cor: '#f08a3c', d: 'Dunas de renda, redemoinhos que levantam a sombrinha e a vila de Zefa Rendeira. Chefe: a Rainha Traça.' },
  { n: 4, nome: 'Jardim Submerso', sub: 'O que Aurélia escondeu', cor: '#7b6be0', d: 'Um jardim no fundo de um poço de luz. Descida por cordas e gravidade leve. Chefe: o Guardião do Canteiro.' },
  { n: 5, nome: 'Cidade dos Carretéis', sub: 'A oficina de Ravi', cor: '#d6325a', d: 'Engrenagens, esteiras de pano e teares gigantes. Aqui Ravi conta a verdade e troca de lado.' },
  { n: 6, nome: 'A Costura Final', sub: 'Desfazer o Novelo', cor: '#f2b01e', d: 'Uma subida em espiral por dentro do Novelo. Brisa e Ravi lutam juntos para costurar o mundo sem apagar ninguém.' },
];
const F = { // falas: [quem, texto]
  bento1: [['Bento', 'Brisa! Você ACORDOU! A vó Celeste disse que boneca de pano não acorda, mas eu sabia!'], ['Bento', 'Olha pro céu. Cortaram um dos Fios do Mundo! Agora a ilha tá se soltando das outras...'], ['Bento', 'A vó tá na praça, na barraca listrada. Corre lá! Anda com o direcional e PULA duas vezes pra ir mais alto!']],
  bento2: [['Bento', 'Eu queria ir junto, mas a vó diz que eu descosturo à toa.'], ['Bento', 'Tem cinco botões de ouro escondidos na vila. Dizem que um deles fica em cima de um telhado!']],
  celeste1: [['Celeste', 'Minha menina... Aurélia te costurou com um pedacinho da roupa de cada um daqui. Você é a vila inteira numa boneca só.'], ['Celeste', 'Quem cortou o fio foi Ravi. Ele era aprendiz dela. Agora os retalhos do chão estão se levantando, com raiva.'], ['Celeste', 'Toma. É a agulha de Aurélia. Quem costura também sabe se defender. CUIDADO, atrás de você!']],
  celeste2: [['Celeste', 'Que coragem! Você luta como ela costurava: um ponto de cada vez.'], ['Celeste', 'Leva também minha sombrinha de frevo. No ar, SEGURE o pulo e ela te carrega. Se o vento soprar de baixo, você sobe!'], ['Celeste', 'Para emendar o fio, o farol precisa de três Fios de Cor: o VERMELHO está no alto do moinho, o AZUL na ilhota depois do píer, o AMARELO no bosque dos ipês.'], ['Celeste', 'Viu um botão dourado no céu? Use a LINHA e balance! E passa na barraca: troco roupa nova por fuxico.']],
  celeste3: [['Celeste', 'Vermelho no moinho, azul depois do píer, amarelo no bosque. E come alguma coisa, viu?']],
  tome0: [['Tomé', 'Eu sou o Tomé, guardo este farol faz quarenta anos. Sem os três Fios de Cor ele não acende. Fala com a Celeste, na praça.']],
  tome1: [['Tomé', 'Os três fios! Ah, Aurélia... ela sabia que esse dia ia chegar.'], ['Tomé', 'Presta atenção, menina. O Fio do Mundo não é de algodão. É feito de LEMBRANÇA. Cada ponto que segura a ilha custou a memória de alguém.'], ['Tomé', 'Ravi tinha uma irmã, Ilma. Um dia ela sumiu, e só ele lembra o nome dela. Por isso ele corta.'], ['Tomé', 'Vou acender a luz. Ela costura uma ponte até a ilha onde ele espera. Vai com cuidado, e vai com o coração.']],
  tome2: [['Tomé', 'A ponte de luz está firme. Se cair, eu te acendo o caminho de novo.']],
  ravi1: [['Ravi', 'Então a Aurélia costurou uma ajudante antes de sumir. Que delicado.'], ['Brisa', 'Você está derrubando a ilha! Tem gente morando nela!'], ['Ravi', 'Tem gente DENTRO dela. Dentro do fio. A minha irmã está presa em cada ponto dessa costura!'], ['Ravi', 'Sai da frente, boneca. Ou eu te desfaço linha por linha.']],
  ravi2: [['Ravi', 'Esse remendo no seu peito... esse tecido... é do vestido da Ilma.'], ['Brisa', 'Eu... lembro dela. Lembro de uma canção. Ela não sumiu, Ravi. Ela está em mim.'], ['Ravi', 'Então o Novelo mentiu pra mim. Cada fio que eu cortei... foi pra dentro dele.'], ['Ravi', 'Ele está acordando, embaixo do mar. Me procura no Recife, boneca. Se você ainda quiser me ouvir.']],
  fim: [['Bento', 'BRISA! O Nuvem veio! O pônei de lã veio te buscar!'], ['Celeste', 'Vai, minha menina. A vila está segura por hoje. O resto do mundo ainda está por um fio.']],
};
export function criarHistoria(J) {
  const R = J.cenaRaiz, h = J.heroi, H = { etapa: 0, fios: { vermelho: false, azul: false, amarelo: false }, fuxicos: 0, botoes: 0, itens: [], npcs: {}, baus: [], tempo: 0, quedas: 0, roupas: ['lilas'], roupa: 'lilas', compras: {} };
  const chaoY = (x, z) => chao(x, 60, z).y;
  // --- moradores ---
  const npc = (id, nome, x, z, olha, r = 2.7) => { const g = boneco(id); g.position.set(x, altura(x, z), z); g.rotation.y = olha; R.add(g); cilindro(x, z, .42, g.position.y - 1, g.position.y + 1.6, { vaza: true }); return H.npcs[nome] = { g, nome, x, z, yaw: olha, base: olha, r, fase: x }; };
  npc('bento', 'Bento', 2.4, 49, 0); npc('celeste', 'Celeste', 5.4, 19.4, -.9); npc('tome', 'Tomé', 5.6, -46.4, .5);
  const nuvem = boneco('nuvem'); nuvem.scale.setScalar(1.12); nuvem.visible = false; R.add(nuvem); H.nuvem = nuvem;
  // --- plataformas de almofada ---
  const plats = []; const almofada = (x, y, z, o = {}) => { const g = boneco('almofada'); g.position.set(x, y, z); R.add(g); const e = o.e || 1; g.scale.setScalar(e); const f = caixa(x, z, 1.5 * e, 1.5 * e, 0, y - .75 * e, y, { move: !!o.vai, plataforma: true }); plats.push({ g, f, o, p: V(x, y, z), af: 0 }); return f; };
  J.formaMovel = () => plats.find(q => q.o?.vai).f;
  const tambor = (x, z, forca = 17, dy = 0) => { const g = boneco('tambor'), y = altura(x, z) + dy; g.position.set(x, y - .08, z); R.add(g); const f = cilindro(x, z, 1.15, y - 1, y + .84, { quica: forca }); f.aoQuicar = () => g.userData.b = 1; plats.push({ g, tambor: true }); return f; };
  tambor(-34.2, -5.6, 17.5); tambor(12, 53, 14); tambor(-7, -9, 13.5); tambor(33, -20, 15); tambor(-52, 25.5, 15);
  J.M.vento(-40.5, -14.5, 2.3, 12.4, 23.5); almofada(-36, 20.6, -18.5); almofada(-37, 21.6, -26, { vai: t => [0, 0, Math.sin(t * .8) * 3.6] }); almofada(-45, 22.6, -33, { e: 1.25 });
  almofada(-99, 1.5, 27.9, { e: 1.3 });
  almofada(-56, 16.5, -30); almofada(-59, 19.4, -23, { vai: t => [0, Math.sin(t * .9) * 1.2, 0] });
  // --- botões dourados (âncoras da linha) ---
  const ancora = (x, y, z) => { const g = boneco('botaoAncora', materialPano({ brilho: .5 })); g.position.set(x, y, z); R.add(g); J.ancoras.push({ p: g.position, g, alc: 15.5 }); };
  ancora(-78, 10.2, 34); ancora(-87.5, 10.6, 31); ancora(-96.5, 11, 28); ancora(-26, 13.5, 3); ancora(22, 12, 2); ancora(-4, 14.5, -19); ancora(14, 12.5, -30); ancora(24, 13, -20); ancora(0, 12, 33);
  // --- coletáveis ---
  const gF = geometria('fuxico'), mF = materialPano({ brilho: .25 }), mC = materialPano({ brilho: .4 }), nF = 150, iF = new THREE.InstancedMesh(gF, mF, nF), ob = new THREE.Object3D(); iF.castShadow = true; iF.frustumCulled = false; R.add(iF); const fux = [];
  const fuxico = (x, z, dy = 1, y = null) => fux.push({ p: V(x, (y ?? chaoY(x, z)) + dy, z), v: V(), vivo: true, fixo: true, id: fux.length });
  const linhaF = (pts, n, dy = .95) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], 0, p[1]))); for (let i = 0; i < n; i++) { const p = c.getPointAt(i / (n - 1)); fuxico(p.x, p.z, dy); } };
  linhaF([[0, 66], [1.5, 54], [0, 40], [0, 30]], 9); linhaF([[-18, 9], [-26, 2], [-32, -3]], 6); linhaF([[18, 9], [27, 2], [36, -6]], 7); linhaF([[1, 2], [3, -12], [-3, -26], [2, -38]], 9); linhaF([[-22, 24], [-36, 31], [-50, 34]], 7); linhaF([[-56, 34], [-69, 34]], 5);
  for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; fuxico(-71 - t * 7 - 1, 34 - t, 0, 5.2 - Math.sin(t * 3.14) * 1.2); fuxico(-80 - t * 7, 34 - t * 2.6, 0, 6.6 - Math.sin(t * 3.14) * 2.2); fuxico(-89 - t * 6, 31 - t * 3, 0, 6.8 - Math.sin(t * 3.14) * 2.2); }
  for (let i = 0; i < 6; i++) { fuxico(-40.5, -14.5, 0, 14 + i * 1.5); const t = i / 6 * 6.283; fuxico(-112 + Math.cos(t) * 4, 26 + Math.sin(t) * 4); fuxico(-34.2, -5.6, 0, 9.6 + i * .9); fuxico(Math.cos(t) * 3.6, 16 + Math.sin(t) * 3.6); }
  H.total = fux.length;
  const especiais = []; const especial = (tipo, x, y, z, e = 1, dado = {}) => { const m = materialPano({ brilho: tipo === 'fio' ? .9 : .5 }); if (dado.cor) m.userData.uTinge.value.set(dado.cor); const g = boneco(tipo, m); g.position.set(x, y, z); g.scale.setScalar(e); R.add(g); const q = { tipo, g, p: V(x, y, z), vivo: true, ...dado }; especiais.push(q); return q; };
  [[18, 25], [-26, -12], [-98, 37], [0, 16], [32, -26]].forEach(([x, z], i) => especial('botaoAncora', x, chaoY(x, z) + .9, z, .5, { ouro: true, id: i }));
  const FV = especial('fio', -45, 24, -33, 1.5, { fio: 'vermelho', cor: '#ff3b2e' }), FA = especial('fio', -112, altura(-112, 26) + 1.5, 26, 1.5, { fio: 'azul', cor: '#2f9bff' }), FM = especial('fio', 46, altura(46, -12) + 6, -12, 1.5, { fio: 'amarelo', cor: '#ffd21e', preso: true }); H.fio3 = { vermelho: FV, azul: FA, amarelo: FM };
  { const g = instancias('cesto', [{ x: 46, z: -12, y: altura(46, -12) - .05 }, { x: -112, z: 26, y: altura(-112, 26) - .05 }]); R.add(g); cilindro(46, -12, 1.4, 5, 7.0); cilindro(-112, 26, 1.4, 3, 4.75); }
  const bau = (x, z, ry, dentro) => { const g = boneco('bau'); g.position.set(x, chaoY(x, z), z); g.rotation.y = ry; R.add(g); cilindro(x, z, .7, g.position.y - .5, g.position.y + .9); H.baus.push({ g, x, z, dentro, aberto: false, nome: 'bau', r: 2.1, id: H.baus.length }); };
  bau(-12, 60, 2, 'fuxico'); bau(-52, -13, 2.4, 'coracao'); bau(60, -20, -1.2, 'fuxico'); bau(-106, 21, .8, 'coracao');
  J.soltarFuxicos = (p, n) => { for (let i = 0; i < n; i++) { let o = fux.find(f => !f.fixo && !f.vivo); if (!o) { if (fux.length >= nF) break; o = { p: V(), v: V() }; fux.push(o); } o.vivo = true; o.t = 0; o.p.copy(p); o.p.y += .8; const q = Math.random() * 6.28; o.v.set(Math.cos(q) * 3, 6 + Math.random() * 2, Math.sin(q) * 3); } };
  J.soltarCoracao = p => { const q = especial('coracao', p.x, p.y + 1, p.z, 1.3, { cura: true }); q.v = V(0, 5, 0); };
  const ganhar = n => { H.fuxicos += n; J.hud.fuxicos(H.fuxicos); };
  // --- ponte de luz do farol até a arena ---
  const ponte = []; { const A = V(1, 11, -65), B = V(0, 6.05, -96.5), n = 17, g = geometria('pier'), m = materialPano({ brilho: 1.1 }); m.userData.uTinge.value.set('#ffd98a'); for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = A.clone().lerp(B, t); p.y += Math.sin(t * 3.14) * 1.2; const o = new THREE.Mesh(g, m); o.position.copy(p); o.scale.set(1.35, .5, .5); o.rotation.x = Math.atan2(-(4.95 - Math.cos(t * 3.14) * 3.77) / 31.5, 1) * -1; o.visible = false; R.add(o); const f = caixa(p.x, p.z, 1.5, 1.05, 0, p.y - .4, p.y, { plataforma: true }); f.ativa = false; ponte.push({ o, f, p, k: 0 }); } }
  H.abrirPonte = ja => { H.ponteT = ja ? 99 : 0; };
  let fioNovo = null; H.costurarCeu = () => { fioNovo ??= fio(R, [J.M.topoFarol, V(6, 46, -90), V(10, 58, -170), V(20, 40, -290)], .36, '#ffb52e', 2); fioNovo.material.opacity = 1; };
  // --- objetivos ---
  const P = (x, z, y = null) => V(x, (y ?? altura(x, z)) + 2.6, z);
  H.objetivo = () => {
    const f = H.fios, n = f.vermelho + f.azul + f.amarelo;
    switch (H.etapa) {
      case 0: return ['Fale com Bento na trilha da praia', [{ p: P(2.4, 49), c: '#ffc62e' }]];
      case 1: return ['Encontre Dona Celeste na praça', [{ p: P(5.4, 19.4), c: '#ffc62e' }]];
      case 2: return ['Defenda a praça dos retalhos', []];
      case 3: return ['Fale com Dona Celeste', [{ p: P(5.4, 19.4), c: '#ffc62e' }]];
      case 4: return [`Junte os Fios de Cor  ${n}/3`, [!f.vermelho && { p: h.p.y > 19 ? V(-45, 25, -33) : h.p.y > 11.5 && h.p.x < -28 ? V(-40.5, 15, -14.5) : P(-34.2, -5.6), c: '#ff4a3a' }, !f.azul && { p: h.p.x < -58 ? P(-112, 26) : P(-60, 34, 1.4), c: '#3aa0ff' }, !f.amarelo && { p: P(46, -12), c: '#ffd21e' }].filter(Boolean)];
      case 5: return ['Leve os fios ao Tomé, no farol', [{ p: P(5.6, -46.4), c: '#ffc62e' }]];
      case 6: return ['Atravesse a ponte de luz', [{ p: V(0, 8, -100), c: '#ff5a3c' }]];
      case 7: return ['Derrote Ravi, o Corta-Fios', []];
      default: return ['', []];
    } };
  const avanca = n => { H.etapa = n; J.hud.objetivo(H.objetivo()[0], true); J.salvar(); };
  H.avanca = avanca;
  const conversa = (id, depois) => J.hud.dialogo(F[id], () => { depois?.(); });
  H.falar = n => {
    const e = H.etapa; som('botao'); if (n.nome === 'bau') { abrir(n); return; }
    n.alvo = true; J.camFala(n);
    if (n.nome === 'Bento') conversa(e === 0 ? 'bento1' : 'bento2', () => { if (e === 0) avanca(1); });
    if (n.nome === 'Celeste') { if (e <= 1) conversa('celeste1', () => { h.temAgulha = true; J.hud.poderes(); som('item'); J.hud.ganhou('Agulha de Aurélia', 'Toque em ATACAR. Três toques fazem o combo. No ar, ela mergulha.'); avanca(2); J.depois(.9, H.praca); }); else if (e === 3) conversa('celeste2', () => { h.temSombrinha = true; J.hud.poderes(); som('item'); J.hud.ganhou('Sombrinha de Frevo', 'No ar, SEGURE o pulo para planar. O vento de baixo te leva para cima.'); avanca(4); }); else if (e === 2) return; else J.hud.escolha(F.celeste3[0], [['Ver a barraca', () => J.hud.loja()], ['Até logo', () => { }]]); }
    if (n.nome === 'Tomé') { if (e < 5) conversa('tome0'); else if (e === 5) conversa('tome1', acender); else conversa('tome2'); }
  };
  function abrir(b) { b.aberto = true; som('item'); J.E.solta(a.copy(b.g.position).setY(b.g.position.y + .8), 16, { cor: ['#ffd23f', '#fff'], v: 2, up: 4, e: .25, f: 1, br: 2, T: .8 }); if (b.dentro === 'coracao') { h.max++; h.vida = h.max; J.hud.vida(); J.hud.ganhou('Coração de Retalho', 'Sua vida máxima aumentou!'); } else { J.soltarFuxicos(b.g.position, 12); } J.salvar(); }
  function acender() { J.cena([{ p: V(18, 17, -30), o: V(2, 20, -52), t: 2.2, txt: 'Os três fios se enrolam na lâmpada do farol...' }, { p: V(-16, 22, -44), o: V(2, 26, -60), t: 3, ini: () => { som('vitoria'); H.farolAceso = true; J.tremer(.2); } }, { p: V(17, 21, -72), o: V(0, 7, -92), t: 3.4, txt: '...e a luz costura uma ponte sobre o mar.', ini: () => H.abrirPonte() }], () => { avanca(6); }); }
  // luz do farol
  const feixe = new THREE.Mesh(new THREE.ConeGeometry(4.6, 60, 24, 1, true).translate(0, -30, 0).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float d; void main(){ d=length(position)/60.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float d; void main(){ gl_FragColor=vec4(vec3(1.,.85,.5),(1.-d)*.22*smoothstep(0.,.05,d)); }' })); feixe.position.copy(J.M.topoFarol).y -= 2.2; feixe.visible = false; feixe.renderOrder = 5; R.add(feixe);
  // --- bosque: a briga pelo fio amarelo ---
  let onda = 0; const ondas = [[['retalho', 39, -14], ['retalho', 53, -14], ['traca', 46, -20]], [['traca', 40, -7], ['traca', 53, -8], ['retalho', 46, -21], ['retalho', 38, -16]], [['retalho', 46, -21, { forte: true }], ['traca', 38, -10], ['traca', 54, -10]]];
  // retalhos soltos pela ilha
  H.povoar = () => { J.inimigos.limpar(); if (H.etapa >= 4) { for (const [t, x, z] of [['retalho', -30, -5], ['retalho', -38, 1], ['retalho', -48, -28], ['traca', -40, -26], ['retalho', 2, -20], ['retalho', -5, -30], ['traca', 8, -36], ['retalho', -40, 30], ['traca', -46, 34], ['retalho', -108, 30], ['retalho', -116, 23], ['retalho', 28, 4]]) J.inimigos.novo(t, x, z, {}); } onda = 0; H.bosque = H.fios.amarelo ? 2 : 0; };
  H.pegarFio = q => { q.vivo = false; q.g.visible = false; H.fios[q.fio] = true; som('item'); J.pausaGolpe(.12); J.E.solta(q.p, 30, { cor: [q.cor, '#fff', '#ffd23f'], v: 5, up: 5, e: .3, f: 1, br: 2, T: 1 }); const n = H.fios.vermelho + H.fios.azul + H.fios.amarelo; J.hud.fios(H.fios); J.hud.ganhou('Fio de Cor ' + { vermelho: 'Vermelho', azul: 'Azul', amarelo: 'Amarelo' }[q.fio], n === 3 ? 'Os três fios estão com você. O farol espera!' : `Faltam ${3 - n} para acender o farol.`); avanca(n === 3 ? 5 : 4); };
  // --- entrada da arena ---
  H.entrarArena = () => { h.v.set(0, 0, 0); const c = J.chefe; c.mostrar = true; c.p.set(0, 6, -112); c.yaw = 0; J.cam.yaw = Math.PI; trilha(null); J.cena([{ p: V(7, 10, -98), o: V(0, 7.6, -112), t: 1.6, ini: () => { h.ir(0, -107.6, Math.PI); } }, { p: V(1.5, 7.7, -108.8), o: V(-.2, 7.75, -112), t: 1.5 }], () => { J.estado = 'jogo'; J.camFala({ g: J.ravi.raiz, x: 0, z: -112 }); conversa('ravi1', () => lutar()); }); };
  function lutar() { trilha('chefe'); J.chefe.comecar(); J.hud.chefe('Ravi, o Corta-Fios'); if (H.etapa !== 7) avanca(7); U.alvoTinta = 1; }
  H.lutar = lutar;
  H.recomecarLuta = () => { J.inimigos.limpar(e => e.grupo === 'chefe'); h.ir(0, -104, Math.PI); J.chefe.p.set(0, 6, -119); lutar(); };
  J.aoVencer = () => { trilha(null); H.venceu = true; J.hud.chefe(null); J.inimigos.L.filter(e => e.grupo === 'chefe').forEach(e => { e.vida = 0; J.inimigos.ferir(e, 1, h.p, 3); }); J.depois(2.3, () => { som('vitoria'); U.alvoTinta = 0; const c = J.chefe; c.ativo = false; c.mostrar = true; c.P.parar(); c.P.tocar('guarda', { t0: 0, t1: .6, segura: true, v: .5 }); c.yaw = Math.atan2(h.p.x - c.p.x, h.p.z - c.p.z); h.golpe = null; J.camFala({ g: J.ravi.raiz, x: c.p.x, z: c.p.z }); conversa('ravi2', final); }); };
  function final() { J.chefe.mostrar = false; J.E.solta(a.copy(J.chefe.p).setY(7), 40, { cor: ['#b3123b', '#3f6b50', '#ffd23f'], v: 5, up: 5, e: .3, f: 3, T: 1.2 }); som('dash'); H.costurarCeu(); trilha('vila'); nuvem.visible = true; H.pouso = 0; h.ir(0, -106, 0);
    J.cena([{ p: V(-12, 10, -92), o: V(4, 26, -120), t: 3.4, txt: 'O fio volta para o céu, ponto por ponto.' }, { p: V(7, 8.4, -112), o: V(1.5, 8, -102), t: 3 }], () => { J.camFala({ g: nuvem, x: 3, z: -103.4 }); conversa('fim', () => { H.voo = 0; J.cena([{ p: V(10, 9, -92), o: V(0, 9, -104), t: 1.8 }, { p: V(24, 30, -70), o: V(0, 26, -130), t: 5, txt: 'Próxima parada: o Recife das Vozes.' }], () => { H.etapa = 8; J.salvar(true); J.hud.fim(H); }); }); }); }
  // --- a cada quadro ---
  H.perto = () => { if (J.emLuta || !h.noChao) return null; let m = null, md = 1e9; for (const n of [...Object.values(H.npcs), ...H.baus]) { if (n.aberto) continue; const d = Math.hypot(h.p.x - n.x, h.p.z - n.z); if (d < n.r && d < md && Math.abs(h.p.y - n.g.position.y) < 1.5 && !(n.nome === 'Celeste' && H.etapa === 2)) { md = d; m = n; } } return m; };
  H.plataformas = (dt, t) => { for (const q of plats) { if (q.tambor) { const b = q.g.userData.b = (q.g.userData.b || 0) * Math.exp(-7 * dt); q.g.scale.set(1 + b * .18, 1 - b * .4 * Math.cos(b * 9), 1 + b * .18); continue; } const cima = h.formaChao === q.f; q.af += ((cima ? .1 : 0) - q.af) * Math.min(1, 8 * dt); if (q.o.vai) { const [x, y, z] = q.o.vai(t), f = q.f, nx = q.p.x + x, ny = q.p.y + y, nz = q.p.z + z; f.vx = (nx - f.x) / dt; f.vy = (ny - f.y1) / dt; f.vz = (nz - f.z) / dt; f.y0 += ny - f.y1; f.x = nx; f.y1 = ny; f.z = nz; q.g.position.set(nx, ny - q.af, nz); } else q.g.position.y = q.p.y - q.af; q.g.rotation.z = Math.sin(t * .9 + q.p.x) * .025; } };
  H.passo = (dt, t) => {
    if (J.estado === 'jogo') H.tempo += dt;
    for (const n of Object.values(H.npcs)) { const d = Math.hypot(h.p.x - n.x, h.p.z - n.z), q = n.g.pecas; n.yaw = giraPara(n.yaw, d < 6 ? Math.atan2(h.p.x - n.x, h.p.z - n.z) : n.base, Math.min(1, 4 * dt)); n.g.rotation.y = n.yaw; const r = Math.sin(t * 2.2 + n.fase); n.g.scale.set(1 - r * .008, 1 + r * .014, 1 - r * .008); const fala = J.hud.quem === n.nome; q.cabeca.rotation.set(fala ? Math.sin(t * 9) * .06 : r * .025, Math.sin(t * .7 + n.fase) * .12, Math.sin(t * 1.1 + n.fase) * .04); const ac = d < 9 && d > 3.5; q.bracoD.rotation.set(fala ? -.7 + Math.sin(t * 7) * .3 : 0, 0, ac && n.nome !== 'Tomé' ? 2.3 + Math.sin(t * 9) * .35 : .05 + r * .04); q.bracoE.rotation.set(fala ? -.4 + Math.cos(t * 6) * .25 : 0, 0, -.05 - r * .04); if (n.nome === 'Bento' && ac) n.g.position.y = altura(n.x, n.z) + Math.abs(Math.sin(t * 6)) * .2; }
    fux.forEach((o, i) => { if (!o.vivo) { ob.position.set(0, -99, 0); ob.scale.setScalar(.001); } else { const X = h.p.x - o.p.x, Y = h.p.y + .8 - o.p.y, Z = h.p.z - o.p.z, d = Math.hypot(X, Y, Z); if (!o.fixo && !o.puxa) { o.t += dt; o.v.y -= 18 * dt; o.p.addScaledVector(o.v, dt); const y = chao(o.p.x, o.p.y, o.p.z).y + .45; if (o.p.y < y) { o.p.y = y; o.v.y *= -.45; o.v.x *= .7; o.v.z *= .7; } if (o.t > 12) o.vivo = false; }
        if (d < 2.4 && (o.fixo || o.t > .45)) o.puxa = true; if (o.puxa) { const s = 13 * dt / d; o.p.x += X * s; o.p.y += Y * s; o.p.z += Z * s; } if (d < .65) { o.vivo = false; o.puxa = false; if (o.fixo) H.itens.push(o.id); ganhar(1); som('moeda'); J.E.solta(o.p, 5, { cor: ['#ffd23f', '#ff9a3c'], v: 2, up: 1.5, e: .16, f: 1, br: 1.8, T: .35 }); }
        ob.position.copy(o.p); ob.position.y += Math.sin(t * 2.4 + i) * .08; ob.rotation.set(0, t * 2.2 + i * .5, 0); ob.scale.setScalar(1); } ob.updateMatrix(); iF.setMatrixAt(i, ob.matrix); }); iF.count = fux.length; iF.instanceMatrix.needsUpdate = true;
    for (let i = especiais.length - 1; i >= 0; i--) { const q = especiais[i]; if (!q.vivo) continue; q.g.rotation.y = t * 1.6 + i; if (q.v) { q.v.y -= 16 * dt; q.p.y += q.v.y * dt; const y = chao(q.p.x, q.p.y, q.p.z).y + .5; if (q.p.y < y) { q.p.y = y; q.v.y = 0; } } q.g.position.copy(q.p); q.g.position.y += Math.sin(t * 2 + i) * .14; if (q.fio && Math.random() < dt * 9 && q.p.distanceToSquared(h.p) < 3600) J.E.solta(q.p, 1, { cor: q.cor, v: .8, up: 1.4, e: .28, f: 1, br: 2, T: .9, r: .6 });
      if (q.preso || q.p.distanceTo(a.copy(h.p).setY(h.p.y + .8)) > (q.fio ? 1.7 : 1.2)) continue; if (q.fio) { if (H.etapa >= 4) H.pegarFio(q); else if (!q.avisou) { q.avisou = true; J.hud.dica('Um Fio de Cor! Fale com Dona Celeste primeiro.'); } } else if (q.cura) { if (h.vida < h.max) { h.vida++; J.hud.vida(); } som('vida'); q.vivo = false; R.remove(q.g); especiais.splice(i, 1); } else if (q.ouro) { q.vivo = false; q.g.visible = false; H.botoes++; H['ouro' + q.id] = 1; som('item'); J.E.solta(q.p, 20, { cor: '#ffd23f', v: 4, up: 4, e: .28, f: 1, br: 2, T: .8 }); if (H.botoes === 5) { H.roupas.push('ouro'); J.hud.ganhou('Vestido Fio de Ouro', 'Você achou os cinco botões! Vista na mochila.'); } else J.hud.dica(`Botão de ouro ${H.botoes}/5`); J.salvar(); } }
    for (const b of H.baus) b.g.pecas.tampa.rotation.x += ((b.aberto ? -1.9 : 0) - b.g.pecas.tampa.rotation.x) * Math.min(1, 7 * dt);
    for (const q of J.ancoras) if (q.g) { q.g.rotation.y = Math.atan2(J.S.cam.position.x - q.p.x, J.S.cam.position.z - q.p.z); const s = 1 + Math.sin(t * 3 + q.p.x) * .06 + (J.ancoraMira === q ? .3 : 0); q.g.scale.setScalar(q.g.scale.x + (s - q.g.scale.x) * Math.min(1, 10 * dt)); }
    if (H.ponteT !== undefined) { H.ponteT += dt; ponte.forEach((q, i) => { const k = Math.max(0, Math.min(1, (H.ponteT - i * .15) * 2.2)); if (k > 0 && !q.f.ativa) { q.f.ativa = true; q.o.visible = true; if (H.ponteT < 20) { som('moeda'); J.E.solta(q.p, 6, { cor: '#ffd98a', v: 2, up: 2, e: .3, f: 1, br: 2 }); } } q.o.position.y = q.p.y - .02 + (1 - k) * 3 + Math.sin(t * 1.2 + i * .5) * .03; q.o.scale.set(1.35 * k, .5, .5); }); }
    feixe.visible = !!H.farolAceso; if (feixe.visible) feixe.rotation.y = t * .5;
    if (H.pouso !== undefined && nuvem.visible) { const n = nuvem, q = n.pecas; let bate = 0; if (H.voo === undefined) { H.pouso = Math.min(1, H.pouso + dt / 4.6); const k = 1 - (1 - H.pouso) ** 3; n.position.set(3 + (1 - k) * 50, 6 + (1 - k) * 34, -103.4 - (1 - k) * 40); n.rotation.set(0, -1.25 * k - 1.2 * (1 - k), 0); bate = 1 - k; } else { H.voo += dt; const v = Math.max(0, H.voo - 1.2); n.position.set(3 - v * 1.2, 6 + v * v * 1.1 + v, -103.4 - v * v * 1.8); n.rotation.set(-Math.min(.35, v * .3), giraPara(n.rotation.y, Math.PI, Math.min(1, 3 * dt)), 0); bate = Math.min(1, H.voo * 2); h.montada = n; } const w = Math.sin(t * (bate > .1 ? 11 : 2)) * (.15 + bate * .75); q.asaE.rotation.z = -w - .2; q.asaD.rotation.z = w + .2; q.cabeca.rotation.x = Math.sin(t * 1.7) * .06; q.rabo.rotation.x = Math.sin(t * 2.3) * .15 + bate * .7; for (let i = 0; i < 4; i++) q['perna' + i].rotation.x = bate > .15 ? (i < 2 ? -.8 : .7) + Math.sin(t * 6 + i) * .12 : 0; }
    // gatilhos
    if (J.estado !== 'jogo') return;
    if (H.etapa === 2 && !H.esperaPraca) { if (H.viuPraca && !J.inimigos.vivos('praca')) { H.esperaPraca = true; trilha('vila'); h.vida = h.max; J.hud.vida(); J.depois(.7, () => avanca(3)); } if (J.inimigos.vivos('praca')) H.viuPraca = true; }
    if (H.etapa === 4 && !H.fios.amarelo && H.bosque === 0 && Math.hypot(h.p.x - 46, h.p.z + 12) < 12.5) { H.bosque = 1; onda = 0; trilha('luta'); J.hud.dica('Vença os retalhos para soltar o Fio Amarelo!'); }
    if (H.bosque === 1) { if (Math.hypot(h.p.x - 46, h.p.z + 12) > 34) { H.bosque = 0; trilha('vila'); J.inimigos.limpar(e => e.grupo === 'bosque'); } else if (!J.inimigos.vivos('bosque')) { if (onda < 3) { for (const [tp, x, z, o] of ondas[onda]) J.inimigos.novo(tp, x, z, { surgir: true, alcance: 40, grupo: 'bosque', ...o }); onda++; J.hud.dica(`Onda ${onda} de 3`); } else { H.bosque = 2; trilha('vila'); som('vitoria'); FM.preso = false; } } }
    if (H.bosque === 2 && FM.vivo) { const y = altura(46, -12) + 1.5; FM.p.y += (y - FM.p.y) * Math.min(1, 2 * dt); FM.preso = false; }
    if (H.etapa === 6 && h.p.z < -97.5 && h.noChao) { H.etapa = 7; J.salvar(); H.entrarArena(); } else if (H.etapa === 7 && !J.chefe.ativo && !H.venceu && h.p.z < -97.5 && h.noChao) H.entrarArena();
    if (h.p.x < -52 && h.p.x > -72 && H.etapa === 4 && !H.dLinha) { H.dLinha = 1; J.hud.dica('Corra, pule do píer e toque em LINHA para balançar nos botões dourados!'); }
    if (h.p.y > 12.2 && h.p.x < -30 && H.etapa === 4 && !H.dVento) { H.dVento = 1; J.hud.dica('Entre na coluna de vento, pule e SEGURE o pulo para subir.'); }
  };
  H.vestir = id => { H.roupa = id; J.brisa.vestir(id); J.salvar(); };
  H.guardar = () => ({ v: 1, etapa: H.etapa === 3 ? 3 : H.etapa === 2 ? 1 : H.etapa, fios: H.fios, fuxicos: H.fuxicos, itens: H.itens, ouro: [0, 1, 2, 3, 4].filter(i => H['ouro' + i]), baus: H.baus.filter(b => b.aberto).map(b => b.id), roupas: H.roupas, roupa: H.roupa, compras: H.compras, max: h.max, dano: h.dano, tempo: H.tempo, quedas: H.quedas, p: h.seguro.toArray() });
  H.praca = () => { J.inimigos.limpar(e => e.grupo === 'praca'); for (const [x, z] of [[-3, 9], [3.5, 8], [0, 20.5]]) J.inimigos.novo('retalho', x, z, { surgir: true, alcance: 40, grupo: 'praca' }); trilha('luta'); };
  H.carregar = s => { Object.assign(H, { etapa: s.etapa, fios: { ...s.fios }, fuxicos: s.fuxicos, itens: [...s.itens], roupas: s.roupas, roupa: s.roupa, compras: s.compras || {}, tempo: s.tempo, quedas: s.quedas }); for (const i of s.itens) if (fux[i]) fux[i].vivo = false; for (const i of s.ouro) { H['ouro' + i] = 1; H.botoes++; especiais.filter(q => q.ouro && q.id === i).forEach(q => { q.vivo = false; q.g.visible = false; }); } for (const i of s.baus) H.baus[i].aberto = true; for (const k in s.fios) if (s.fios[k]) { H.fio3[k].vivo = false; H.fio3[k].g.visible = false; } h.max = s.max; h.vida = s.max; h.dano = s.dano; h.temAgulha = s.etapa >= 2; h.temSombrinha = s.etapa >= 4; if (s.etapa >= 6) { H.farolAceso = true; H.abrirPonte(true); } H.povoar(); if (s.etapa === 2) H.praca(); };
  return H;
}
