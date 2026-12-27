// Capítulo 1: moradores, falas, missões, coletáveis, plataformas e cenas.
import * as THREE from 'three';
import { altura, LUGAR } from './mapa.js';
import { chao, cilindro, caixa } from './fisica.js';
import { criarCoisas } from './coisas.js';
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
import { RECADOS, conta, deQuem } from './recados.js';
import { asas, voar, rota, junto } from './voo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V();
const F = { // falas: [quem, texto, som]
  bento1: [['Bento', 'NARA! Achei você! Procurei na praia inteira!'], ['Bento', 'Olha pro céu. Não sobrou NENHUMA estrela. A última caiu no mar faz três noites.'], ['Bento', 'Quando uma estrela apaga, todo mundo esquece quem nasceu com ela. Ontem ninguém sabia mais o nome do padeiro!'], ['Bento', 'A vó Celeste tá na praça, na barraca listrada. Vai lá. Só... não fica triste com o que ela falar, tá?']],
  bento2: [['Bento', 'Escrevi seu nome na minha mão. Se eu esquecer, é só ler.'], ['Bento', 'De noite o mar canta, já ouviu? São duas notinhas. Parece que ele chama você: Naaa... ra.', 'chama'], ['Bento', 'Ah! Tem cinco luas de ouro escondidas na ilha. Quem acha todas ganha um vestido!'], ['Bento', 'E viu a neve? Tem um velhinho de vermelho na ilha atrás do moinho! E no fim do bosque abriram uma travessia maluca.']],
  celeste1: [['Celeste', 'Bom dia, menina bonita! Você é nova na vila? É filha de quem?'], ['Nara', 'Vó... sou eu. A Nara.'], ['Celeste', 'Nara... Que nome lindo. Desculpa, meu bem, ando esquecendo tudo. Este banquinho aqui eu guardo para alguém, e nem sei mais para quem.'], ['Celeste', 'Mas esta espada acendeu quando você chegou, e ela só acende para quem tem estrela. PEGA! Atrás de você!']],
  celeste2: [['Celeste', 'Eu não sei quem você é, menina. Mas você acabou de salvar esta vila.'], ['Celeste', 'Quem apagou o céu foi Ravi. Só três estrelas escaparam dele e caíram aqui: a VERMELHA no alto do moinho, a AZUL na ilhota depois do píer, a AMARELA no bosque dos ipês.'], ['Celeste', 'Leva as três até a Árvore do Céu, antes que ele ache. Se ela florescer, todo mundo lembra. Quem sabe até eu, de você.'], ['Celeste', 'Fica com a minha sombrinha: no ar, SEGURE o pulo e ela te carrega. Alguém riscou uma estrela no cabo para me dar sorte. Quem foi, eu não lembro.'], ['Celeste', 'E onde brilhar uma estrela-guia, use o LAÇO para balançar!']],
  celeste3: [['Celeste', 'Vermelha no moinho, azul depois do píer, amarela no bosque. E não senta no banquinho, viu? Está guardado.']],
  celeste4: [['Celeste', 'Eu ainda não lembro de você. Mas gosto quando você chega. Isso conta?']],
  celesteFesta: [['Celeste', 'A vila inteira dançando, e eu aqui, do lado de um banquinho vazio.'], ['Celeste', 'As estrelas me devolveram todo mundo, menos quem senta aqui. Ele saiu de barco. Disso eu tenho certeza.'], ['Celeste', 'Leva a minha sombrinha aberta, menina. Quem riscou a estrela no cabo vai reconhecer de longe.']],
  celesteCasa: [['Celeste', 'Senta, meu bem. O seu banquinho é esse, com o nome torto.'], ['Celeste', 'O Nonato conta a mesma história todo dia. Eu finjo que esqueci, só para ouvir de novo.']],
  bentoFesta: [['Bento', 'O Nuvem já comeu três cenouras. Ele aguenta a noite toda!'], ['Bento', 'Fala com o povo antes de ir. Todo mundo está com saudade de alguém, e ninguém sabe de quem.']],
  bentoZefa: [['Bento', 'NARA! A tinta parou de sumir! Olha! Está até mais forte!'], ['Nara', 'A Zefa escreveu também. Em tinta de estrela.'], ['Bento', 'E a Ilma? Você achou a Ilma?'], ['Nara', 'Ainda não. O Ravi achou a casa dela, no fundo do mar. A porta só abre por fora.'], ['Bento', 'Então ele precisa de alguém do lado de fora. Que bom que ele tem você.']],
  bentoCasa: [['Bento', 'Passei a caneta na mão de novo. Duas vezes. Ela continua sumindo.'], ['Bento', 'Mas eu lembro, tá? Nara. Nara. NARA.']],
  jatobaCasa: [['Jatobá', 'A Ana Flor chegou e foi direto abraçar a árvore. Depois me abraçou. Nessa ordem!']],
  nonatoCasa: [['Nonato', 'Tanto mar que eu vi, e o melhor lugar do mundo era um banquinho.'], ['Nonato', 'É duro que só. Não troco por nada.']],
  lembra1: [['Lembrança', 'Você está caindo. De muito alto. Tudo em volta é luz.'], ['Lembrança', 'Lá embaixo, dentro do mar, alguém canta duas notas: "Naaa... ra."', 'chama'], ['Nara', 'Isso aconteceu comigo? E quem está cantando o meu nome?']],
  lembra2: [['Lembrança', 'Uma menina de vestido lilás corre e ri: "Ravi, me espera!"'], ['Nara', 'Ravi? E esse vestido... é igual ao meu.']],
  lembra3: [['Lembrança', 'Um menino sozinho na janela olha para o céu quase vazio. "Por favor", ele pede. "Só uma."'], ['Nara', 'Essa janela... é da casa do Bento. Preciso chegar à árvore.']],
  jatoba0: [['Jatobá', 'Sou o Jatobá. Cuido desta árvore faz quarenta anos. Ou cinquenta? Ando esquecendo. Era nela que as estrelas nasciam.'], ['Jatobá', 'Sem três estrelas nos galhos, ela não acorda mais.']],
  jatoba1: [['Jatobá', 'As três! Então ainda dá tempo.'], ['Jatobá', 'Escuta. O Ravi não é um monstro. Ele tinha uma irmã, a Ilma. Numa noite de névoa o mar levou a menina, e de manhã ninguém mais sabia que ela existiu. Só ele.'], ['Jatobá', 'A névoa é o bafo do Breu, a coisa escura que mora no fundo. Foi o Breu que falou com ele: "Me dá o céu inteiro e eu devolvo a sua irmã."'], ['Jatobá', 'Pendura as estrelas. A árvore vai abrir um caminho de folhas até a ilha dele. Vai, menina. Antes que eu esqueça por que esperei tanto.']],
  jatoba2: [['Jatobá', 'As folhas aguentam. Se cair no mar, a árvore te traz de volta.']],
  ravi1: [['Ravi', 'Então sobrou alguém com luz. Me entrega as três estrelas, menina.'], ['Nara', 'Por sua causa, a minha avó não sabe quem eu sou!'], ['Ravi', 'A névoa levou a MINHA irmã, e ninguém me ajudou. Disseram que eu tinha inventado ela!'], ['Ravi', 'Faltam só essas três e ela volta. Sai da frente, ou eu apago você também.']],
  ravi2: [['Ravi', 'Espera. Essa estrela no seu vestido... fui eu que dei. Para a Ilma.'], ['Nara', 'Não sei de onde ela veio. Eu só lembro de cair.'], ['Ravi', 'Cair... A estrela da Ilma nunca apagou, porque eu nunca esqueci. Era a última do céu. Ela caiu no mar faz três noites.'], ['Ravi', 'Na mesma noite em que VOCÊ apareceu na praia. Ninguém te esqueceu, Nara. Antes daquela noite, você não existia.'], ['Voz do mar', '"Naaa... ra..."', 'chama'], ['Ravi', 'Toda noite essa cantoria, lá do Recife das Vozes. O Breu diz que é só o vento.'], ['Nara', 'O vento não sabe o meu nome.']],
  fim: [['Celeste', 'O padeiro! É o Joaquim! Eu lembro da vila TODA! Mas... menina, de você eu continuo sem lembrar.'], ['Bento', 'Nara... eu preciso te contar uma coisa. Eu nunca tive irmã.'], ['Bento', 'Naquela noite eu pedi uma, para a última estrela do céu. Aí o mar cantou um nome, e eu escrevi na mão.'], ['Nara', 'Então a última estrela... sou eu.'], ['Bento', 'O Jatobá disse que o céu só fica aceso se ela voltar para lá. Eu não quero que você volte!'], ['Nara', 'Quem canta o meu nome deve saber outro jeito. Eu vou atrás dessa voz.'], ['Celeste', 'No Recife? Ninguém passa da névoa... Engraçado. Acho que já falei isso para alguém, na beira do mar.'], ['Nara', 'Eu passo. E volto. Não apaga o meu nome da mão, Bento.']],
  volta1: [['Nonato', 'Dona Celeste. Demorei muito?'], ['Celeste', 'NONATO! Seu teimoso... O café esfriou faz uns quarenta anos.'], ['Celeste', 'Eu guardei o seu lugar. Nem sabia mais para quem, mas guardei.'], ['Nonato', 'Foi essa menina que cantou até eu lembrar o caminho.'], ['Celeste', 'Nara... De você eu continuo sem lembrar, meu bem. Acho que não tem mesmo o que lembrar. Então eu fiz outra coisa.']],
  volta2: [['Celeste', 'Este é o seu. Para começar a lembrar de hoje em diante.'], ['Bento', 'Eu que pintei o nome! Ficou torto, mas é o seu!'], ['Nara', 'Vó...'], ['Celeste', 'Vó. Gostei. Pode continuar me chamando assim.']],
  volta3: [['Bento', 'Nara... olha a minha mão. Eu não lavei, juro. A tinta está sumindo sozinha.'], ['Jatobá', 'E ontem apagou mais uma. Enquanto o lugar da última estrela estiver vazio, o céu não se segura.'], ['Damião', 'Quem anota tudo é a Zefa, no Sertão do Vento: cada nome e cada estrela. Se existe outro jeito, está no caderno dela.'], ['Nara', 'Então amanhã cedo eu vou. Hoje eu fico aqui, no meu banquinho.']],
};
// o que cada um conta depois de voltar para casa
const EM_CASA = { 'Nina': 'A Dorminhoca me leva e me traz! Meu pai só pede para eu não dar pão demais para ela.', 'Dico': 'Fiz uma música com o seu nome. Só tem duas notas, e a vila inteira já sabe cantar!', 'Damião': 'Um capitão estranha terra firme. Mas o Raimundo chegou na hora hoje. É um milagre, menina.', 'Ana Flor': 'Plantei a semente. Meu pai fica olhando para ela como quem espera visita.', 'Marilu': 'Eu ainda canto meu nome toda manhã. Agora é só de alegria: Ma-ri-LU!', 'Socorro': 'O caldo está no fogo, e o Téo já mordeu a colher de novo. Ai, que saudade que eu tinha disso.' };
export function criarHistoria(J) {
  const R = J.cenaRaiz, h = J.heroi, H = { falas: F, etapa: 0, estrelas: { vermelha: false, azul: false, amarela: false }, conchas: 0, luas: 0, rec: {}, itens: [], npcs: {}, baus: [], tempo: 0, quedas: 0, roupas: ['lilas'], roupa: 'lilas', visual: {}, tem: {}, compras: {} };
  const C = criarCoisas(J, H), { almofada, tambor, ancora, concha, linhaF, especial, bau, ganhar, abrir, chaoY } = C;
  // --- moradores ---
  const npc = (id, nome, x, z, olha, r) => H.npcs[nome] = criarMorador(J, id, nome, x, z, olha, r);
  npc('bento', 'Bento', 2.4, 49, 0); npc('celeste', 'Celeste', 5.4, 19.4, -.9); npc('jatoba', 'Jatobá', 5.6, -46.4, .5);
  const nuvem = boneco('nuvem'); nuvem.scale.setScalar(1.12); nuvem.sela = [1.4, -.2]; nuvem.visible = false; R.add(nuvem); H.nuvem = nuvem;
  // --- banquinhos: o que Celeste guarda sem saber para quem, e o que ela faz para Nara no fim do capítulo 2 ---
  const banquinho = (x, z, ry) => { const g = boneco('banquinho'), y = altura(x, z); g.position.set(x, y - .01, z); g.rotation.y = ry; R.add(g); const f = cilindro(x, z, .3, y - 1, y + .46, { vaza: true }); return { g, f }; };
  banquinho(4.1, 17.8, -.9); const BN = banquinho(4.6, 21.3, -.72), banquinhoNara = H.banquinhoNara = v => { BN.g.visible = BN.f.ativa = v; if (v && !BN.nome) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 128; const pinta = () => { x.clearRect(0, 0, 256, 128); x.font = '400 96px Caneta'; x.textAlign = 'center'; x.fillStyle = '#2b49b8'; x.translate(128, 90); x.rotate(-.09); x.fillText('Nara', 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); tx.needsUpdate = true; }, tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; BN.nome = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); BN.nome.position.y = .492; BN.g.add(BN.nome); pinta(); document.fonts?.load('96px Caneta').then(pinta); } }; banquinhoNara(false);
  const tocaTambor = (mao, t) => { const b = t * 7.8; mao(-1, [.4, -.7, .55], [-.15, -.5 + Math.max(0, Math.sin(b)) * .8, .8], .95); mao(1, [.4, -.7, .55], [-.15, -.5 + Math.max(0, Math.sin(b + 3.1)) * .8, .8], .95); };
  // --- plataformas de almofada ---
  J.formaMovel = () => C.plats.find(q => q.o?.vai).f;
  tambor(-34.2, -5.6, 17.5); tambor(12, 53, 14); tambor(-7, -9, 13.5); tambor(33, -20, 15); tambor(-52, 25.5, 15);
  J.M.vento(-40.5, -14.5, 2.3, 12.4, 23.5); almofada(-36, 20.6, -18.5); almofada(-37, 21.6, -26, { vai: t => [0, 0, Math.sin(t * .8) * 3.6] }); almofada(-45, 22.6, -33, { e: 1.25 });
  almofada(-99, 1.5, 27.9, { e: 1.3 });
  almofada(-56, 16.5, -30); almofada(-59, 19.4, -23, { vai: t => [0, Math.sin(t * .9) * 1.2, 0] });
  // --- estrelas-guia (onde o laço de luz prende) ---
  ancora(-78, 10.2, 34); ancora(-87.5, 10.6, 31); ancora(-96.5, 11, 28); ancora(-26, 13.5, 3); ancora(22, 12, 2); ancora(-4, 14.5, -19); ancora(14, 12.5, -30); ancora(24, 13, -20); ancora(0, 12, 33);
  // --- coletáveis ---
  linhaF([[0, 66], [1.5, 54], [0, 40], [0, 30]], 9); linhaF([[-18, 9], [-26, 2], [-32, -3]], 6); linhaF([[18, 9], [27, 2], [36, -6]], 7); linhaF([[1, 2], [3, -12], [-3, -26], [2, -38]], 9); linhaF([[-22, 24], [-36, 31], [-50, 34]], 7); linhaF([[-56, 34], [-69, 34]], 5);
  for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; concha(-71 - t * 7 - 1, 34 - t, 0, 5.2 - Math.sin(t * 3.14) * 1.2); concha(-80 - t * 7, 34 - t * 2.6, 0, 6.6 - Math.sin(t * 3.14) * 2.2); concha(-89 - t * 6, 31 - t * 3, 0, 6.8 - Math.sin(t * 3.14) * 2.2); }
  for (let i = 0; i < 6; i++) { concha(-40.5, -14.5, 0, 14 + i * 1.5); const t = i / 6 * 6.283; concha(-112 + Math.cos(t) * 4, 26 + Math.sin(t) * 4); concha(-34.2, -5.6, 0, 9.6 + i * .9); concha(Math.cos(t) * 3.6, 16 + Math.sin(t) * 3.6); }

  [[18, 25], [-26, -12], [-98, 37], [0, 16], [32, -26]].forEach(([x, z], i) => especial('luaOuro', x, chaoY(x, z) + .9, z, 1, { ouro: true, id: i }));
  const FV = especial('estrela', -45, 24, -33, 1.5, { estrela: 'vermelha', cor: '#ff3b2e' }), FA = especial('estrela', -112, altura(-112, 26) + 1.5, 26, 1.5, { estrela: 'azul', cor: '#2f9bff' }), FM = especial('estrela', 46, altura(46, -12) + 6, -12, 1.5, { estrela: 'amarela', cor: '#ffd21e', preso: true }); H.tres = { vermelha: FV, azul: FA, amarela: FM };
  { const g = instancias('cesto', [{ x: 46, z: -12, y: altura(46, -12) - .05 }, { x: -112, z: 26, y: altura(-112, 26) - .05 }]); R.add(g); solidosDe(g); cilindro(46, -12, 1.4, 5, 7.0, { fina: true }); cilindro(-112, 26, 1.4, 3, 4.75, { fina: true }); }
  bau(-12, 60, 2, 'concha'); bau(-52, -13, 2.4, 'coracao'); bau(60, -20, -1.2, 'concha'); bau(-106, 21, .8, 'coracao');
  H.brinq = criarBrinquedos(J, H, { concha, bau }); H.cad = criarCadernos(J);
  // ilhas novas: sempre depois do resto, para as conchas e os baús dos jogos salvos manterem o número
  const n0 = R.children.length; H.trav = criarTravessias(J, H, { concha }); H.enig = criarEnigmas(J, H, { concha }); H.natal = criarNatal(J, H, { trav: H.trav, enig: H.enig, criar: npc }); { const [x, z] = LUGAR.enigmas; bau(x, z, -1.4, 'coracao'); const b = H.baus.at(-1); b.preso = () => H.enig.feito.every(Boolean) ? null : `Trancado. Enigmas resolvidos: ${H.enig.feito.filter(Boolean).length}/3`; } for (let i = 0; i < 7; i++) { const w = i / 7 * 6.283; concha(-94 + Math.cos(w) * 5.2, -79.5 + Math.sin(w) * 4.4); }
  // lugares novos do rio e da lagoa
  bau(-22, -42.5, .9, 'concha'); bau(16.2, -12, 3.4, 'coracao'); for (const [x, z] of [[-15.8, -40.8], [-17.6, -42.8], [-19.4, -41.2]]) concha(x, z, 1, 1.8); for (let i = 0; i < 6; i++) concha(16 - i * .55, -20.5 - i * 4.4, 0, 2.6 - i * .2); for (let i = 0; i < 5; i++) concha(13 + (i - 2) * 1.5, -29, 0, 3.9 - Math.abs(i - 2) * .22); H.total = C.lote.length;
  // o que é pequeno e está longe nas ilhas novas não vai para a placa de vídeo
  const longe = []; R.updateMatrixWorld(true); for (const o of R.children.slice(n0)) { const c = new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere()); if (o === H.npcs.Noel.g || !(c.radius > 0)) continue; const L = []; o.traverse(m => m.isMesh && L.push(m)); longe.push({ o, L, r: c.radius, x: c.center.x - o.position.x, z: c.center.z - o.position.z, v: true }); } let tL = 0;
  const poupar = dt => { if ((tL -= dt) > 0) return; tL = .25; const p = J.S.cam.position, k = J.S.nivel.pos ? 1.5 : 1; for (const q of longe) { const v = Math.hypot(p.x - q.x - q.o.position.x, p.z - q.z - q.o.position.z) - q.r < (q.r > 3.5 ? 95 : q.r > 1.2 ? 62 : 42) * k; if (v !== q.v) { q.v = v; for (const m of q.L) m.layers.mask = v ? 1 : 0; } } };
  const usaveis = [...H.trav.usar, ...H.enig.usar, H.natal.usar[1]]; H.maisUsos = L => usaveis.push(...L);
  // --- ponte de folhas da árvore até a arena ---
  const ponte = []; { const A = V(1, 11, -65), B = V(0, 6.05, -96.5), n = 17, g = geometria('folha'), m = materialPano({ brilho: .12 }); for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = A.clone().lerp(B, t); p.y += Math.sin(t * 3.14) * 1.2; const o = new THREE.Mesh(g, m); o.position.copy(p);  o.rotation.x = Math.atan2(-(4.95 - Math.cos(t * 3.14) * 3.77) / 31.5, 1) * -1; o.visible = false; R.add(o); const f = caixa(p.x, p.z, 1.5, 1.05, 0, p.y - .4, p.y, { plataforma: true }); f.ativa = false; ponte.push({ o, f, p, k: 0 }); } }
  H.abrirPonte = ja => { H.ponteT = ja ? 99 : 0; };
  // --- objetivos ---
  const P = (x, z, y = null) => V(x, (y ?? altura(x, z)) + 2.6, z);
  H.objetivo = () => {
    const f = H.estrelas, n = [f.vermelha, f.azul, f.amarela].filter(Boolean).length;
    switch (H.etapa) {
      case 0: return ['Fale com o Bento', [{ p: P(2.4, 49), c: '#ffc62e' }]];
      case 1: return ['Ache a vó Celeste na praça', [{ p: P(5.4, 19.4), c: '#ffc62e' }]];
      case 2: return ['Defenda a praça', []];
      case 3: return ['Fale com a Celeste', [{ p: P(5.4, 19.4), c: '#ffc62e' }]];
      case 4: return [`Pegue as estrelas  ${n}/3`, [!f.vermelha && { p: h.p.y > 19 ? V(-45, 25, -33) : h.p.y > 11.5 && h.p.x < -28 ? V(-40.5, 15, -14.5) : P(-34.2, -5.6), c: '#ff4a3a' }, !f.azul && { p: h.p.x < -58 ? P(-112, 26) : P(-60, 34, 1.4), c: '#3aa0ff' }, !f.amarela && { p: P(46, -12), c: '#ffd21e' }].filter(Boolean)];
      case 5: return ['Leve as estrelas à Árvore do Céu', [{ p: P(5.6, -46.4), c: '#ffc62e' }]];
      case 6: return ['Atravesse a ponte de folhas', [{ p: V(0, 8, -100), c: '#ff5a3c' }]];
      case 7: return ['Derrote Ravi', []];
      default: { if (H.modo === 'casa' && !(H.c3?.etapa >= 8)) return ['Voe com o Nuvem até o Sertão do Vento', [{ p: V(NV[0], altura(...NV) + 2.6, NV[1]), c: '#ffc62e' }]]; if (H.modo !== 'festa') return ['Passeie pela vila e ache os segredos', []]; const n = conta(H.rec), nv = { p: V(NV[0], altura(...NV) + 2.6, NV[1]), c: '#ffc62e' }; if (n >= 6) return ['Suba no Nuvem e vá atrás da voz', [nv]]; const q = perto1(); return [`Junte os recados da vila  ${n}/6`, q ? [nv, { p: q, c: '#ff9ac4' }] : [nv]]; }
    } };
  // o morador mais perto que ainda não mandou recado
  const perto1 = () => { let m = null, d = 1e9; for (const r of RECADOS) { if (H.rec[r.de]) continue; const n = r.de === 'jatoba' ? H.npcs['Jatobá'] : J.povo?.L.find(q => q.id === r.de); if (!n) continue; const D = Math.hypot(n.x - h.p.x, n.z - h.p.z); if (D < d) { d = D; m = n; } } return m && a.set(m.x, m.g.position.y + 2.3, m.z).clone(); };
  const avanca = n => { H.etapa = n; J.T.livre = true; J.hud.objetivo(H.objetivo()[0], true); J.salvar(); };
  H.avanca = avanca;
  const conversa = (id, depois) => J.hud.dialogo(F[id], () => { depois?.(); });
  H.falar = n => {
    const e = H.etapa; som('botao'); if (n.nome === 'bau') { const p = n.preso?.(); if (p) J.hud.dica(p); else abrir(n); return; } if (n.fazer) { n.fazer(n); return; } if (n.usar) { n.usar(); return; } if (n.nome === 'caderno') { H.dCad = 1; H.cad.usar(n); return; }
    n.alvo = true; J.camFala(n);
    if (n.nome === 'Bento') conversa(e === 0 ? 'bento1' : H.modo === 'casa' ? H.c3?.etapa >= 8 ? 'bentoZefa' : 'bentoCasa' : H.modo ? 'bentoFesta' : 'bento2', () => { if (e === 0) { avanca(1); J.hud.dica('Toque duas vezes no pulo para ir mais alto.'); } });
    if (EM_CASA[n.nome]) { J.hud.dialogo([[n.nome, EM_CASA[n.nome]]]); return; } if (n.nome === 'Nonato') { conversa('nonatoCasa'); return; } if (n.nome === 'Celeste' && H.modo && !n.dito) { n.dito = 1; conversa(H.modo === 'casa' ? 'celesteCasa' : 'celesteFesta'); return; }
    if (n.nome === 'Celeste') { if (e <= 1) conversa('celeste1', () => { h.temEspada = true; J.hud.poderes(); som('item'); J.hud.ganhou('Espada-Estrela', 'Três toques fazem o combo. No ar, você mergulha.'); avanca(2); J.depois(.9, H.praca); }); else if (e === 3) conversa('celeste2', () => { h.temSombrinha = true; J.hud.poderes(); som('item'); J.hud.ganhou('Sombrinha de Frevo', 'No ar, segure o pulo para planar. O vento leva você para cima.'); avanca(4); }); else if (e === 2) return; else J.hud.escolha((H.modo === 'casa' ? F.celesteCasa : e > 4 ? F.celeste4 : F.celeste3)[0], [['Ver a barraca', () => J.hud.loja('barraca')], ['Até logo', () => { }]]); }
    if (n.nome === 'Jatobá') { if (H.pedir('jatoba')) return; if (H.modo === 'casa') conversa('jatobaCasa'); else if (e < 5) conversa('jatoba0'); else if (e === 5) conversa('jatoba1', acender); else conversa('jatoba2'); }
  };
  function acender() { J.cena([{ p: V(18, 17, -30), o: V(2, 20, -52), t: 2.2, txt: 'As três estrelas voltam para os galhos...' }, { p: V(-16, 22, -44), o: V(2, 26, -60), t: 3, ini: () => { som('vitoria'); H.arvoreAcesa = true; J.tremer(.2); } }, { p: V(17, 21, -72), o: V(0, 7, -92), t: 3.4, txt: '...e as folhas crescem até a ilha de Ravi.', ini: () => H.abrirPonte() }], () => { avanca(6); }); }
  // as três estrelas penduradas nos galhos, com pétalas caindo
  const penduradas = [['#ff3b2e', -5.2, -4.6, 2.6], ['#2f9bff', .6, -5.6, 5.4], ['#ffd21e', 5.6, -4.4, 1.6]].map(([c, x, y, z]) => { const m = materialPano({ brilho: .7 }); m.userData.uTinge.value.set(c); const g = boneco('estrela', m); g.position.copy(J.M.topoArvore).add(V(x, y, z)); g.scale.setScalar(2.1); g.visible = false; R.add(g); return g; });
  // --- bosque: a briga pela estrela amarela ---
  let onda = 0; const ondas = [[['borrao', 39, -14], ['borrao', 53, -14], ['mariposa', 46, -20]], [['mariposa', 40, -7], ['mariposa', 53, -8], ['borrao', 46, -21], ['borrao', 38, -16]], [['borrao', 46, -21, { forte: true }], ['mariposa', 38, -10], ['mariposa', 54, -10]]];
  // borrões soltos pela ilha
  H.povoar = () => { J.inimigos.limpar(); if (H.etapa >= 4) { for (const [t, x, z] of [['borrao', -30, -5], ['borrao', -38, 1], ['borrao', -48, -28], ['mariposa', -40, -26], ['borrao', 2, -20], ['borrao', -5, -30], ['mariposa', 8, -36], ['borrao', -40, 30], ['mariposa', -46, 34], ['borrao', -108, 30], ['borrao', -116, 23], ['borrao', 28, 4]]) J.inimigos.novo(t, x, z, {}); } onda = 0; H.bosque = H.estrelas.amarela ? 2 : 0; };
  H.pegarEstrela = q => { h.festejar(1.9); q.vivo = false; q.g.visible = false; H.estrelas[q.estrela] = true; som('item'); J.pausaGolpe(.12); J.E.solta(q.p, 30, { cor: [q.cor, '#fff', '#ffd23f'], v: 5, up: 5, e: .3, f: 1, br: 2, T: 1 }); const n = ['vermelha', 'azul', 'amarela'].filter(k => H.estrelas[k]).length; J.hud.ganhou('Estrela ' + { vermelha: 'Vermelha', azul: 'Azul', amarela: 'Amarela' }[q.estrela], n === 3 ? 'São as três! Leve à árvore.' : `Faltam ${3 - n}.`); avanca(n === 3 ? 5 : 4); const lembrar = () => { if (J.estado === 'jogo' && h.noChao && !J.emLuta && !h.morta) conversa('lembra' + n); else J.depois(.5, lembrar); }; J.depois(2.4, lembrar); };
  // --- entrada da arena ---
  H.entrarArena = () => { h.v.set(0, 0, 0); const c = J.chefe; c.mostrar = true; c.p.set(0, 6, -112); c.yaw = 0; J.cam.yaw = Math.PI; trilha(null); J.cena([{ p: V(7, 10, -98), o: V(0, 7.6, -112), t: 1.6, ini: () => { h.ir(0, -107.6, Math.PI); } }, { p: V(1.5, 7.7, -108.8), o: V(-.2, 7.75, -112), t: 1.5 }], () => { J.estado = 'jogo'; J.camFala({ g: J.ravi.raiz, x: 0, z: -112 }); conversa('ravi1', () => lutar()); }); };
  function lutar() { trilha('chefe'); J.chefe.comecar(); J.hud.chefe('Ravi, o Apaga-Estrelas'); if (H.etapa !== 7) avanca(7); U.alvoTinta = 1; }
  H.lutar = lutar;
  H.recomecarLuta = () => { J.inimigos.limpar(e => e.grupo === 'chefe'); h.ir(0, -104, Math.PI); J.chefe.p.set(0, 6, -119); lutar(); };
  J.aoVencer = () => { trilha(null); H.venceu = true; J.hud.chefe(null); J.inimigos.L.filter(e => e.grupo === 'chefe').forEach(e => { e.vida = 0; J.inimigos.ferir(e, 1, h.p, 3); }); J.depois(2.3, () => { som('vitoria'); U.alvoTinta = 0; const c = J.chefe; c.ativo = false; c.mostrar = true; c.P.parar(); c.P.tocar('guarda', { t0: 0, t1: .6, segura: true, v: .5 }); c.yaw = Math.atan2(h.p.x - c.p.x, h.p.z - c.p.z); h.golpe = null; J.camFala({ g: J.ravi.raiz, x: c.p.x, z: c.p.z }); conversa('ravi2', final); }); };
  function final() {
    J.chefe.mostrar = false; J.E.solta(a.copy(J.chefe.p).setY(7), 40, { cor: ['#b3123b', '#3f6b50', '#ffd23f'], v: 5, up: 5, e: .3, f: 3, T: 1.2 }); som('dash'); J.M.acenderCeu(); J.T.ceuAceso = true; J.T.mudar('sol', 200, true); J.T.ir(20.6); trilha('vila'); nuvem.visible = true; H.visita(true); H.pouso = 0; h.ir(0, -106, 0);
    J.cena([{ p: V(-12, 10, -92), o: V(4, 26, -120), t: 3.4, txt: 'Uma por uma, as estrelas voltam para o céu.' }, { p: V(2, 9, -96), o: V(6, 64, -166), t: 3.4, txt: 'Menos uma. Bem no meio, ficou um lugar vazio.' }, { p: V(7, 8.4, -112), o: V(1.5, 8, -102), t: 2, corta: true }], () => { J.camFala(H.npcs.Bento); conversa('fim', () => J.hud.cortina(() => { H.etapa = 8; J.turma?.abrir(); H.festa(); J.salvar(true); })); });
  }
  // --- a festa de despedida: todo mundo na praça, e o Nuvem esperando ---
  const FESTA = { joaquim: [-4.4, 21.8, 2.2], dandara: [1.2, 23.6, 2.8], raimundo: [-6.9, 15.4, 1.5], teo: [5.4, 13, -1], iracema: [-3.6, 10.4, .4] }, NV = [-7, 23];
  const pousado = () => { H.pouso = undefined; nuvem.visible = true; nuvem.position.set(NV[0], altura(...NV), NV[1]); nuvem.rotation.set(0, 1.1, 0); H.calmo = true; h.montada = null; };
  const lugares = festa => { H.visita(false); const q = H.npcs; q['Jatobá'].mudar(...(festa ? [2.8, 10, -.2] : [5.6, -46.4, .5])); const [x, z] = festa ? [-4.8, 25] : [2.4, 49]; q.Bento.mudar(x, z, 0); q.Bento.bp.set(x + 1.4, 20, z + 1); H.postos = festa ? FESTA : { dandara: [1.4, 24.2, .9] }; J.povo?.reunir(); };
  H.FESTA = FESTA; H.festa = ja => {
    H.modo = 'festa'; J.T.livre = J.T.ceuAceso = true; J.M.acenderCeu(true); pousado(); lugares(true); H.povoar(); trilha('vila'); if (ja) return;
    J.T.mudar('sol', 400, true); J.T.ir(20.2); h.ir(0, 28.4, Math.PI); J.cam.pos0 = true; J.extras.fogos = 9; const y = altura(4, 18);
    J.cena([{ p: V(11, y + 5.4, 33), o: V(0, y + 1.6, 16), t: 4.4, txt: 'Naquela noite teve festa em Maré Alta. E em toda mesa sobrou um lugar.' }, { p: V(1.2, y + 1.5, 20.6), o: V(4.5, y + .8, 18.2), t: 3.4, corta: true, txt: 'Todo mundo sentia falta de alguém. Ninguém sabia de quem.' }], () => { J.hud.objetivo(H.objetivo()[0], true); J.hud.dica('Converse com o povo e leve os recados. Depois, suba no Nuvem.'); J.depois(9, () => J.estado === 'jogo' && J.hud.ganhou('Criador de personagens', 'Mude a Nara ou crie gente nova. Está no menu de pausa.')); });
  };
  // cada morador entrega uma lembrança para quem a névoa levou
  H.pedir = (id, fala) => { const r = deQuem(id); if (H.modo !== 'festa' || !r || H.rec[id]) return false; J.hud.dialogo(r.pede.map(t => [fala || r.quem, t, null, r.quem]), () => { H.rec[id] = 1; som('item'); J.hud.ganhou(r.n, 'Leve com você para o Recife.'); J.hud.objetivo(H.objetivo()[0], true); J.salvar(); }); return true; };
  // --- a partida: Nara monta no Nuvem e a viagem continua na tela de carregamento ---
  let parte = null; const SAIDA = () => { const y = altura(...NV); return rota([[NV[0], y, NV[1]], [-6.6, y + .6, 25.4], [-4, y + 5, 36], [5, y + 12, 56], [22, y + 17, 92], [48, y + 22, 150], [84, y + 26, 226]]); };
  H.partir = () => {
    J.T.mudar('sol', 200, true); J.T.ir(21.2); parte = { t: 0, c: SAIDA() }; h.montada = nuvem; H.calmo = false; som('nuvem'); const n = conta(H.rec);
    J.cena([{ p: V(-11.2, altura(-10, 24) + 1.5, 25.4), largo: true, o: V(-6.2, altura(...NV) + 1.9, NV[1] - .4), t: 2.6, txt: n ? 'Nara partiu naquela mesma noite, com os bolsos cheios de recados.' : 'Nara partiu naquela mesma noite.' }, { segue: junto(nuvem, [3.4, 1.9, -6.4], [-.6, .9, 5]), p: V(), o: V(), t: 5, txt: 'Lá longe, no meio do mar, alguém cantava o nome dela.', ini: () => { if (parte.t < 2.4) parte.t = 2.4; som('chama'); } }], () => J.irCapitulo(2, 'voo'));
  };
  // Celeste e Bento atravessam a ponte para a despedida e depois voltam para casa
  H.visita = sim => { for (const [n, x, z] of [['Celeste', -2.6, -103.2], ['Bento', -1.2, -101.8]]) { const q = H.npcs[n]; q.lar ??= { ...q.casa }; const p = sim ? { x, z } : q.lar; q.x = p.x; q.z = p.z; q.casa = { ...p }; q.y = undefined; q.parado = sim; q.bp?.set(p.x + 1.4, 20, p.z + 1); } };
  C.aoPegar = q => { if (q.estrela) { if (H.etapa >= 4) H.pegarEstrela(q); else if (!q.avisou) { q.avisou = true; J.hud.dica('Uma estrela caída! Fale com a Celeste primeiro.'); } } else if (q.ouro) { q.vivo = false; q.g.visible = false; H.luas++; H['ouro' + q.id] = 1; som('item'); J.E.solta(q.p, 20, { cor: '#ffd23f', v: 4, up: 4, e: .28, f: 1, br: 2, T: .8 }); if (H.luas === 5) { H.roupas.push('ouro'); J.hud.ganhou('Vestido Luar de Ouro', 'Você achou as cinco luas! Está em Roupas.'); } else J.hud.dica(`Lua de ouro ${H.luas}/5`); J.salvar(); } };
  // --- a cada quadro ---
  H.perto = () => { if (J.emLuta || !h.noChao) return null; let m = null, md = 1e9; for (const n of [...Object.values(H.npcs), ...H.baus, ...H.cad.L, ...usaveis]) { if (n.aberto || (n.se && !n.se()) || (n.nome === 'caderno' && !H.etapa)) continue; const d = Math.hypot(h.p.x - n.x, h.p.z - n.z); if (d < n.r && d < md && Math.abs(h.p.y - n.g.position.y) < 1.5 && !(n.nome === 'Celeste' && H.etapa === 2)) { md = d; m = n; } } if (!m && !J.C2?.naMao) { const o = J.C2?.perto(h.p); if (o) m = { nome: 'objeto', rot: 'Pegar', o, g: { position: h.p }, x: o.p.x, z: o.p.z, fazer: () => J.C2.pegar(o) }; } if (J.C2?.naMao) m = { nome: 'objeto', rot: 'Soltar', x: h.p.x, z: h.p.z, g: { position: h.p }, r: 9, fazer: () => J.C2.largar(false) }; return m; };
  H.plataformas = (dt, t) => { poupar(dt); H.brinq.passo(dt, t); H.trav.passo(dt, t); H.enig.passo(dt, t); H.natal.passo(dt, t); C.mover(dt, t); };
  let tMar = 20; H.passo = (dt, t) => {
    if (J.estado === 'jogo') H.tempo += dt;
    for (const n of Object.values(H.npcs)) n.passo(dt, t);
    C.passo(dt, t); H.cad.passo(dt, t);
    if (H.ponteT !== undefined) { H.ponteT += dt; ponte.forEach((q, i) => { const k = Math.max(0, Math.min(1, (H.ponteT - i * .15) * 2.2)); if (k > 0 && !q.f.ativa) { q.f.ativa = true; q.o.visible = true; if (H.ponteT < 20) { som('moeda'); J.E.solta(q.p, 6, { cor: ['#8fdc5a', '#ffd6ea'], v: 2, up: 2, e: .3, f: 1, br: 2 }); } } q.o.position.y = q.p.y - .02 + (1 - k) * 3 + Math.sin(t * 1.2 + i * .5) * .03; q.o.scale.setScalar(Math.max(.001, k)); }); }
    penduradas.forEach((g, i) => { g.visible = !!H.arvoreAcesa; g.rotation.y = Math.sin(t * .9 + i * 2) * .5; }); if (H.arvoreAcesa && Math.random() < dt * 8 && h.p.z < -20) J.E.solta(a.copy(J.M.topoArvore).add(V((Math.random() - .5) * 15, -3, (Math.random() - .5) * 12)), 1, { cor: ['#ffb3d4', '#fff', '#ffd85a'], v: .6, up: -.4, e: .3, f: 3, g: .8, T: 4 });
    if (parte) { parte.t += dt; const k = Math.max(0, parte.t - 1.2) / 8.4; voar(nuvem, parte.c, k * k * (1.6 - .6 * k), t, dt, Math.max(0, 1 - k * 9)); if (parte.t < 1.4) asas(nuvem, t, parte.t / 1.4); }
    else if (H.calmo && nuvem.visible) asas(nuvem, t, 0);
    else if (H.pouso !== undefined && nuvem.visible) { H.pouso = Math.min(1, H.pouso + dt / 4.6); const k = 1 - (1 - H.pouso) ** 3; nuvem.position.set(3 + (1 - k) * 50, 6 + (1 - k) * 34, -103.4 - (1 - k) * 40); nuvem.rotation.set(0, -1.25 * k - 1.2 * (1 - k), 0); asas(nuvem, t, 1 - k); }
    if (!H.epil && H.etapa > 0 && (tMar -= dt) < 0) { tMar = 34 + Math.random() * 30; if (J.estado === 'jogo' && H.modo !== 'casa' && J.T.noite > .6 && h.p.z > 40 && !J.emLuta) som('chama'); }
    H.epil?.(dt, t);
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
  // --- de volta em casa: quem a névoa levou agora mora aqui de novo ---
  const CASA = [['nonato', 'Nonato', 4.1, 17.8, -.9], ['nina', 'Nina', -3.2, 20.2, .6], ['dico', 'Dico', 3, 24.8, -2.2], ['damiao', 'Damião', 10.6, 56, 2.4], ['anaflor', 'Ana Flor', 3.2, -44.6, .9], ['marilu', 'Marilu', -6.4, 12.6, 1.2], ['socorro', 'Socorro', 5.6, 11.6, -.7]];
  H.gente = () => { for (const [id, nome, x, z, o] of CASA) if (J.gente[id]) { if (!H.npcs[nome]) npc(id, nome, x, z, o); else H.npcs[nome].mudar(x, z, o); H.npcs[nome].senta = nome === 'Nonato'; } if (H.npcs.Dico) { H.npcs.Dico.gesto = tocaTambor; if (!H.tb) { H.tb = boneco('tamborMar'); R.add(H.tb); H.tb.f = cilindro(0, 0, .38, 0, 1); } const [x, z] = [3 + Math.sin(-2.2) * .62, 24.8 + Math.cos(-2.2) * .62], y = altura(x, z); H.tb.position.set(x, y, z); Object.assign(H.tb.f, { x, z, y0: y - .3, y1: y + .8 }); } };
  H.casa = () => { H.modo = 'casa'; H.volta = 1; J.T.livre = J.T.ceuAceso = true; J.M.acenderCeu(true); pousado(); H.gente(); lugares(false); banquinhoNara(true); H.povoar(); };
  usaveis.push({ g: { position: nuvem.position }, x: NV[0], z: NV[1], r: 2.9, nome: 'nuvem', get rot() { return H.modo === 'casa' ? 'Voar com o Nuvem' : 'Voar para o Recife'; }, se: () => H.calmo && !J.emLuta, fazer: () => H.modo === 'festa' ? H.partir() : H.modo === 'casa' ? J.hud.escolha(['Nuvem', 'Para onde o vento sopra hoje?'], [['Sertão do Vento', () => J.irCapitulo(3, 'voo')], ['Recife das Vozes', () => J.irCapitulo(2, 'voo')], ['Ficar em casa', () => { }]]) : J.irCapitulo(2, 'voo') });
  H.guardar = () => ({ v: 1, cap: 1, c2: H.c2, c3: H.c3, rec: H.rec, volta: H.volta, extras: J.extras?.guardar(), ceu: J.T.guardar(), vida: J.vida.guardar(), dif: J.dif, etapa: H.etapa === 3 ? 3 : H.etapa === 2 ? 1 : H.etapa, estrelas: H.estrelas, conchas: H.conchas, itens: H.itens, ouro: [0, 1, 2, 3, 4].filter(i => H['ouro' + i]), baus: H.baus.filter(b => b.aberto).map(b => b.id), roupas: H.roupas, roupa: H.roupa, visual: H.visual, tem: H.tem, compras: H.compras, max: h.max, dano: h.dano, tempo: H.tempo, quedas: H.quedas, recorde: H.recorde, cad: H.cad.L.filter(o => o.aceso).map(o => o.id), enig: H.enig.guardar(), natal: H.natal.guardar(), p: h.seguro.toArray() });
  H.praca = () => { J.inimigos.limpar(e => e.grupo === 'praca'); for (const [x, z] of [[-3, 9], [3.5, 8], [0, 20.5]]) J.inimigos.novo('borrao', x, z, { surgir: true, alcance: 40, grupo: 'praca' }); trilha('luta'); };
  H.carregar = s => { H.c2 = s.c2; H.c3 = s.c3; H.rec = { ...s.rec }; H.volta = s.volta; J.extras?.carregar(s.extras); J.T.carregar(s.ceu); J.T.livre = s.etapa > 0; J.T.ceuAceso = s.etapa >= 8; Object.assign(H, { etapa: s.etapa, estrelas: { ...s.estrelas }, conchas: s.conchas, itens: [...s.itens], roupas: s.roupas, roupa: s.roupa, compras: s.compras || {}, visual: { ...s.visual }, tem: { ...s.tem }, tempo: s.tempo, quedas: s.quedas, recorde: s.recorde }); for (const i of s.itens) if (C.lote[i]) C.lote[i].vivo = false; for (const i of s.ouro) { H['ouro' + i] = 1; H.luas++; C.especiais.filter(q => q.ouro && q.id === i).forEach(q => { q.vivo = false; q.g.visible = false; }); } for (const i of s.baus) H.baus[i].aberto = true; H.cad.voltar(s.cad); H.enig.carregar(s.enig); H.natal.carregar(s.natal, s.enig); J.vida.carregar(s.vida); for (const k in s.estrelas) if (s.estrelas[k]) { H.tres[k].vivo = false; H.tres[k].g.visible = false; } h.max = s.max; h.vida = s.max; h.dano = s.dano; h.temEspada = s.etapa >= 2; h.temSombrinha = s.etapa >= 4; if (s.etapa >= 6) { H.arvoreAcesa = true; H.abrirPonte(true); } H.povoar(); if (s.etapa === 2) H.praca(); if (s.etapa >= 8) { if (!(s.c2?.etapa >= 8)) H.festa(true); else if (s.volta) H.casa(); else H.espera = true; } };
  return H;
}
