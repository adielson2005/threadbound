// Quem Roubou a Noite?: junta tudo e roda o laço principal.
import * as THREE from 'three';
import { U } from './materiais.js';
import { carregarModelos, boneco } from './modelos.js';
import { criarCena } from './cena.js';
import { criarCenario } from './cenario.js';
import { altura, LUGAR, CAP } from './mapa.js';
import { IR, irPara, liberado } from './capitulo.js';
import { TODOS } from './recados.js';
import { criarChegada } from './chegada.js';
import { GENTE2, carregarGente2 } from './gente2.js';
import { criarRecife } from './recife.js';
import { criarCoro } from './coro.js';
import { criarNevoa } from './nevoa.js';
import { criarVida2 } from './vida2.js';
import { GENTE3, carregarGente3 } from './gente3.js';
import { criarSertao } from './sertao.js';
import { criarPistas } from './pistas.js';
import { criarRainha } from './rainha.js';
import { criarVida3 } from './vida3.js';
import { GENTE4, carregarGente4 } from './gente4.js';
import { criarMuseu } from './museu.js';
import { criarAurora } from './aurora.js';
import { criarVida4 } from './vida4.js';
import { visao } from './fisica.js';
import { carregarPersonagens } from './personagens.js';
import { criarHeroi, giraPara } from './heroi.js';
import { criarInimigos } from './inimigos.js';
import { criarChefe } from './chefe.js';
import { criarHistoria } from './historia.js';
import { criarHud, criarControles } from './hud.js';
import { abertura, filme } from './abertura.js';
import { telaDeCarga } from './carregando.js';
import { criarEfeitos } from './efeitos.js';
import { DIF } from './dificuldade.js';
import { criarTempo } from './tempo.js';
import { criarCorpos } from './corpos.js';
import { criarVida } from './vida.js';
import { criarLoja } from './loja.js';
import { criarPovo } from './povo.js';
import { criarExtras } from './extras.js';
import { criarMomentos } from './momentos.js';
import { criarCatastrofes } from './catastrofes.js';
import { carregarEstampas } from './estampas.js';
import { alvoFps, APP, escalaPara, FOLGA, gpu, NOMES, nivelIdeal, Ritmo } from './aparelho.js';
import { criarEpilogo } from './epilogo.js';
import { iniciarSom, trilha, som, pausarSom, ouvir } from './som.js';
import { baixarVozes, duracao, passoVoz } from './vozes.js';
const $ = s => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a, b) => Math.max(a, Math.min(b, v));
const guarda = { ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, por(k, v) { try { const t = JSON.stringify(v); localStorage.setItem(k, t); return localStorage.getItem(k) === t; } catch { return false; } }, tirar(k) { try { localStorage.removeItem(k); } catch { } } };
const EMB = window.__DADOS; // versão em arquivo único: os dados vêm dentro da página
const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const base = new URL('../dados/', import.meta.url || location.href); let feito = 0; const total = CAP === 4 ? 15 : 11 + 2 * (CAP - 1); // quem vem do outro capítulo continua a viagem na tela de carregamento
const carga = telaDeCarga($('#carga'), IR?.vem === 'voo' ? ['Voando para Beira-Céu…', 'Voando para o Recife do Assobio…', 'Voando para o Sertão dos Dois Ventos…', 'Mergulhando até o Museu de Vidro…'][CAP - 1] : /volta|final/.test(IR?.vem) ? 'Voltando para casa…' : 'Procurando pistas…', IR?.vem === 'final' ? 'voo' : IR?.vem || 'carga'), andou = () => { feito++; carga.anda(feito / total * .78); };
const ler = async (n, t, quieto) => { let r; if (EMB) { let d = b64(EMB[n] || window.__GZ[n]); if (!EMB[n]) d = await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); delete (EMB[n] ? EMB : window.__GZ)[n]; r = t === 'json' ? JSON.parse(new TextDecoder().decode(d)) : d; } else { const q = await (baixa[n] || fetch(casa(n))); if (!q.ok) throw Error('Não achei ' + n); r = await (t === 'json' ? q.json() : q.arrayBuffer()); } if (!quieto) andou(); return r; };
// jogos salvos antes da história nova usavam outros nomes
const lerVaga = n => { const s = guarda.ler('fiapo2-save-' + n); if (!s) return null; s.p ??= [0, 0, 28]; s.conchas ??= s.fuxicos || 0; const f = s.estrelas || s.fios || {}; s.estrelas = { vermelha: !!(f.vermelha || f.vermelho), azul: !!f.azul, amarela: !!(f.amarela || f.amarelo) }; delete s.fios; if (s.compras?.agulha) s.compras.espada = 1; return s; };
{ const v = guarda.ler('fiapo2-save'); if (v) { const n = [1, 2, 3].find(q => !guarda.ler('fiapo2-save-' + q)); if (n) { guarda.por('fiapo2-save-' + n, v); guarda.tirar('fiapo2-save'); } } } // antes só havia um jogo salvo
const pref = guarda.ler('fiapo2-pref') || {}; if (pref.conf && !pref.conf.ritmo && pref.conf.nivel !== 'lindo') pref.conf.nivel = 'auto'; // antes não havia o automático
const J = window.__fio = { estado: 'menu', cam: { yaw: Math.PI, pitch: .3, dist: 6.2, p: V(), o: V(), livre: 0, k: 1 }, ancoras: [], vaga: 1, dif: 'normal', get D() { return DIF[this.dif] || DIF.normal; }, tempo: 0, dano: 0, conf: { musica: pref.mudo ? 0 : .7, efeitos: pref.mudo ? 0 : .8, vozes: pref.mudo ? 0 : .9, camera: .5, botoes: 1, canhoto: false, vibra: true, mapa: false, desastres: true, nivel: 'auto', ritmo: 'auto', fps: false, ...pref.conf, ...(pref.nivel && { nivel: pref.nivel }) } };
J.nivel = J.conf.nivel === 'auto' ? guarda.ler('fiapo2-nivel') || nivelIdeal() : J.conf.nivel; // o que está em uso; o automático lembra do que este aparelho aguentou
const TEX = EMB || !APP ? 'leve/' : /lindo|maximo/.test(J.nivel) ? 'alta/' : ''; // no aparelho, abre direto com as texturas boas; na internet, elas chegam depois, com o jogo já aberto
const casa = n => n.startsWith('basis') ? new URL('../../vendor/basis/' + n, base) : new URL(n, base);
const baixa = EMB ? {} : Object.fromEntries(['modelos.json', 'modelos.bin', 'bonecos.json', 'bonecos.bin', 'pecas.json', 'pecas.bin', 'nara.glb', 'ravi.glb', 'basis_transcoder.wasm', TEX + 'estampas-cor.ktx2', TEX + 'estampas-rel.ktx2', ...(CAP > 1 ? ['recife.json', 'recife.bin'] : []), ...(CAP > 2 ? [CAP === 3 ? 'sertao' : 'museu'].flatMap(n => [n + '.json', n + '.bin']) : [])].map(n => { const p = fetch(casa(n)); p.catch(() => { }); return [n, p]; })); // já vai baixando durante a abertura
J.vibra = n => J.conf.vibra && navigator.vibrate?.(n);
const direto = () => guarda.por('fiapo2-direto', 1); // recarregar por dentro do jogo não repete a abertura
J.pref = () => guarda.por('fiapo2-pref', { conf: J.conf }); let trem = 0, pausaG = 0, lentoT = 0, lentoK = 1;
J.tremer = f => trem = Math.max(trem, f); J.pausaGolpe = t => pausaG = Math.max(pausaG, t); const fila = []; J.depois = (t, f) => fila.push({ t, f }); // espera em tempo de jogo (para na pausa)
J.lento = (k, t) => { lentoK = k; lentoT = t; };
async function carregar() {
  await abertura; await new Promise(r => setTimeout(r, 60)); const t0 = performance.now(); // deixa a tela de carregamento aparecer antes do trabalho pesado
  const voltaram = CAP === 1 ? [1, 2, 3].map(lerVaga).filter(s => s?.c2?.etapa >= 8) : [], quase = voltaram.some(s => s.c3?.etapa >= 8); // quem já trouxe o povo do recife para casa, e quem já está perto do fim
  await carregarModelos(ler, ...(CAP > 1 || voltaram.length ? ['recife'] : []), ...(CAP > 2 ? [CAP === 3 ? 'sertao' : 'museu'] : quase ? ['museu'] : [])); const gente = J.gente = await carregarPersonagens(ler), { nara, ravi } = gente; if (CAP === 4) await carregarGente4(gente, J.nivel === 'leve'); else if (CAP === 3) await carregarGente3(gente, J.nivel === 'leve'); else if (CAP === 2 || voltaram.length) await carregarGente2(gente, J.nivel === 'leve'); if (quase) await carregarGente4(gente, J.nivel === 'leve', false);
  const S = J.S = criarCena($('#tela'), J.nivel); await carregarEstampas(ler, S.R, TEX); J.cenaRaiz = S.cena; J.nara = nara; J.ravi = ravi; J.M = criarCenario(S.cena, S.nivel); J.E = criarEfeitos(S.cena); J.T = criarTempo(J, J.M); J.T.passo(0, true);
  J.inimigos = criarInimigos(J); J.hud = criarHud(J); J.C = criarControles(J); J.heroi = criarHeroi(J); if (CAP === 2) criarNevoa(J); J.chefe = [criarChefe, criarCoro, criarRainha, criarAurora][CAP - 1](J); J.H = [criarHistoria, criarRecife, criarSertao, criarMuseu][CAP - 1](J); criarPistas(J); if (CAP === 1) { criarChegada(J); if (quase) criarEpilogo(J); } J.C2 = criarCorpos(J, (n, t) => ler(n, t, true)); J.C2.iniciar(); J.vida = [criarVida, criarVida2, criarVida3, criarVida4][CAP - 1](J, J.H); J.H.maisUsos(J.vida.usar); J.cat = criarCatastrofes(J); arvoresVivas(); J.hud.rotulos(); criarLoja(J, guarda); J.povo = criarPovo(J); criarExtras(J); criarMomentos(J); J.detalhes(); J.aplicarGente(); J.vestir();
  carga.anda(.89); await new Promise(r => setTimeout(r)); J.heroi.ir(...MENU, Math.PI); try { await S.preparar(); } catch { } try { J.E.ensaiar(J.heroi.p); await S.aquecer(k => carga.anda(.89 + k * .07)); await calibrar(); } catch (e) { console.warn('calibrar', e); } quadro(performance.now()); carga.anda(1); await new Promise(r => setTimeout(r, Math.max(350, 1500 - performance.now() + t0))); document.body.classList.add('pronto'); setTimeout(carga.fim, 700); J.pronto = true; J.texturas(); setTimeout(() => baixarVozes(EMB ? document.baseURI : base), 400); if (IR) atender(IR);
}
// árvores: ranger, cair no chão com estrondo e derrubar frutas quando levam um golpe
function arvoresVivas() { const M = J.M, C = J.C2, FR = [['concha', .55], ['melancia', .1], ['coco', .1], ['coracao', .08]]; M.aoRanger = () => som('quebra'); M.aoCair = (q, v, d) => { const n = Math.min(1, v / 2), x = q.x + Math.sin(d) * 3.4 * q.e, z = q.z + Math.cos(d) * 3.4 * q.e; if (Math.hypot(q.x - J.heroi.p.x, q.z - J.heroi.p.z) < 40) { som('estrondo'); J.tremer(.35 * n); } T1.set(x, altura(x, z) + .5, z); J.E.solta(T1, 26 * n, { cor: ['#7cba55', '#c9e08a', '#fff1d6'], v: 5, up: 3, e: .45, T: .8, r: 1.6 }); if (n > .6) { C.explodir(T1, 2.6, 6); if (Math.hypot(x - J.heroi.p.x, z - J.heroi.p.z) < 1.8) J.heroi.ferir(1, T1, 7); } };
  M.golpear = (p, yaw, alc) => { for (const q of M.arv) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d > alc + .5 || Math.abs(q.y - p.y) > 2) continue; if (Math.abs(((Math.atan2(dx, dz) - yaw + 9.4248) % 6.2832) - 3.1416) > 1.1 && d > .8) continue; if (!M.sacode(q)) continue; som('toc'); T1.set(q.x, q.y + 3.4 * q.e, q.z); J.E.solta(T1, 12, { cor: J.T.estacao() === 2 ? ['#e8762a', '#ffc13a'] : J.T.estacao() === 3 ? '#ffffff' : ['#7cba55', '#b6dd74'], v: 2, up: .6, e: .28, f: 2, g: 3, T: 1.3, r: 1.3 }); if (J.tempo < (q.fruta || 0)) continue; q.fruta = J.tempo + 90; J.contar?.('arvore'); let r = Math.random(); for (const [n, k] of FR) if ((r -= k) < 0) { if (n === 'concha') J.soltarConchas(T1.setY(q.y + 2), 1 + (Math.random() * 3 | 0)); else if (n === 'coracao') J.soltarCoracao(T1.setY(q.y + 2)); else C.criar(n, q.x - dx / d * 1.1, q.y + 3 * q.e, q.z - dz / d * 1.1, { v: V(-dx / d * 1.5, 0, -dz / d * 1.5), giro: 4 }); break; } } }; }
// --- combate ---
J.alvoProximo = (p, r, yaw) => { let m = null, ms = 1e9; for (const e of [...J.inimigos.L, J.chefe]) { if (!e.alvo) continue; const dx = e.p.x - p.x, dz = e.p.z - p.z, d = Math.hypot(dx, dz) - e.r; if (d > r || Math.abs(e.p.y - p.y) > 3.2) continue; let g = Math.abs(((Math.atan2(dx, dz) - yaw + 9.4248) % 6.2832) - 3.1416); const s = d + g * 1.1; if (s < ms) { ms = s; m = e; } } return m; };
J.acertar = (p, yaw, g, dano) => { let n = J.C2.golpe(p, yaw, g); if (!g.arvore) { g.arvore = true; J.M.golpear(p, yaw, g.alc); } for (const e of [...J.inimigos.L, J.chefe]) { if (!e.alvo || g.feitos.has(e)) continue; const dx = e.p.x - p.x, dz = e.p.z - p.z, d = Math.hypot(dx, dz) - e.r; if (d > g.alc || e.p.y - p.y > (g.alto || 2.6) || p.y - e.p.y > 2.4) continue; const q = Math.abs(((Math.atan2(dx, dz) - yaw + 9.4248) % 6.2832) - 3.1416); if (q > g.ang && d > .3) continue; g.feitos.add(e); const t = (g.dano + dano - 1) * J.D.forca; if (e.chefe ? e.ferir(t, p) : J.inimigos.ferir(e, t, p, g.empurra)) { n++; const fim = g.i === 2 || g.alto === 2; J.pausaGolpe(fim ? .1 : .055); J.tremer(fim ? .28 : .12); J.vibra(fim ? 26 : 14); J.cam.soco = Math.max(J.cam.soco || 0, fim ? 1 : .4); const k = Math.min(1, e.r / Math.max(.2, Math.hypot(dx, dz))); T1.set(e.p.x - dx * k, Math.max(p.y + .95, e.p.y + .5), e.p.z - dz * k); J.E.impacto(T1, { r: fim ? 2.1 : 1.35, cor: fim ? '#ff9a3c' : '#ffd23f', T: fim ? .26 : .19 }); if (e.chefe) som(fim ? 'acertoForte' : 'acerto', e.p); } } return n; };
J.renascer = () => { const h = J.heroi, H = J.H; H.quedas++; $('#cortina').classList.add('v'); J.estado = 'espera'; J.depois(.48, () => { J.nevoa?.zerar(); const v = typeof H.volta === 'function' && H.volta(); if (v) h.ir(...v); else if (J.chefe.ativo) h.ir(0, -104, Math.PI); else h.ir(h.seguro.x, h.seguro.z, J.cam.yaw, h.seguro.y + .1); h.inv = 1.4; J.estado = 'jogo'; $('#cortina').classList.remove('v'); }); };
J.aoMorrer = () => { trilha(null); J.lento(.35, .8); J.H.quedas++; J.depois(1.7, () => { J.estado = 'pausa'; J.hud.tela('#morte'); }); };
J.tentarDeNovo = () => { const h = J.heroi; h.morta = false; h.vida = h.max; J.nara.camada = null; J.hud.vida(); J.hud.tela(null); J.estado = 'jogo'; J.C.zera(); J.nevoa?.zerar(); if (J.chefe.ativo) { J.chefe.parar(); J.H.recomecarLuta(); return; } if (CAP > 1) { J.H.recomeco(); return; } const cad = J.H.etapa >= 4 && J.H.cad.perto(h.p); const [x, z, y] = cad ? [cad.x, cad.z, cad.yaw] : J.H.etapa < 4 ? [0, 30, 0] : h.p.x > 26 ? [32, -3, -2] : h.p.x < -70 ? [-58, 34, 1.5] : h.p.x < -22 ? [-26, 3, 2.5] : h.p.z < -30 ? [2, -42, 0] : [0, 26, 0]; h.ir(x, z, y || Math.PI); if (J.H.etapa === 2) J.H.praca(); else { if (J.H.bosque === 1) { J.H.bosque = 0; J.inimigos.limpar(e => e.grupo === 'bosque'); } trilha('vila'); } };
J.lerVaga = lerVaga; J.salvar = () => { J.armario.guardar(); if (J.estado === 'menu') return true; const foi = guarda.por('fiapo2-save-' + J.vaga, { ...J.H.guardar(), quando: Date.now() }); liberado(); return foi; }; J.recarregar = () => { direto(); location.reload(); };
J.detalhes = () => { for (const k of ['nara', 'bento', 'celeste', 'jatoba', 'noel', 'ravi', ...Object.keys(GENTE2), ...Object.keys(GENTE3), ...Object.keys(GENTE4)]) J.gente[k]?.detalhe(J.nivel === 'leve'); };
J.texturas = () => { if (!EMB && !navigator.connection?.saveData) carregarEstampas((n, t) => ler(n, t, true), J.S.R, J.nivel === 'maximo' || APP && J.nivel === 'lindo' ? 'alta/' : '', true).catch(() => { }); };
J.trocarGrafico = async (n, sozinho) => { if (J.trocando) return; if (!sozinho) { J.conf.nivel = n; J.pref(); if (n === 'auto') { guarda.tirar('fiapo2-nivel'); n = nivelIdeal(); } } if (n === J.nivel) return; const era = J.nivel; J.trocando = true; J.nivel = n; J.teto = 1; await new Promise(r => setTimeout(r, 60)); J.S.trocar(n); J.M.trocar(J.S.nivel); J.detalhes(); J.povo.refazer(); lentos = somaT = nq = 0; try { await J.S.preparar(); if ((n === 'leve') !== (era === 'leve')) await J.S.aquecer(); } catch { } J.trocando = false; J.texturas(); };
J.passear = () => { J.hud.tela(null); J.estado = 'jogo'; J.hud.objetivo(J.H.objetivo()[0], true); trilha('vila'); if (!(J.H.final >= 2)) J.H.quatro?.(); };
// --- câmera e cenas ---
// de que lado filmar a conversa: o que tiver menos gente entre a câmera e quem fala
const ladoLivre = (n, x, z, L) => { const gente = [...Object.values(J.H.npcs), ...Object.values(J.H.atores || {}).filter(q => q.g), ...(J.povo?.L || [])].filter(q => q.g.visible && q.g.position !== n), h = J.heroi; let m = 9e9, r = 1;
  for (const l of [1, -1]) { const mx = (h.p.x + n.x) / 2, mz = (h.p.z + n.z) / 2, cx = mx - z * L * .85 * l - x * L * .55, cz = mz + x * L * .85 * l - z * L * .55; let v = 0; for (const q of gente) { const p = q.g.position; for (const [ax, az] of [[n.x, n.z], [mx, mz]]) { const X = ax - cx, Z = az - cz, k = Math.max(0, Math.min(1, ((p.x - cx) * X + (p.z - cz) * Z) / (X * X + Z * Z))), e = Math.hypot(cx + X * k - p.x, cz + Z * k - p.z); if (e < 1.1 && k < .93) v += (1.1 - e) * (1.6 - k); } } if (v < m - .05) { m = v; r = l; } } return r; };
let fala = null, cine = null; let ladoF = 0, corteF = false; J.camFala = n => { if (n !== fala) { corteF = !!fala; ladoF = 0; } fala = n; }; J.camLivre = () => { fala = null; };
J.cena = (planos, depois) => { if (innerWidth < innerHeight) for (const q of planos) if (q.largo) { q.largo = false; q.p.sub(q.o).multiplyScalar(1.55).add(q.o); } J.estado = 'cena'; J.C.zera(); cine = { planos, i: -1, t: 0, depois }; document.body.classList.add('cena', 'filme'); prox(); };
function prox() { const c = cine; c.i++; c.t = 0; const p = c.planos[c.i]; if (!p) { cine = null; document.body.classList.remove('cena', 'filme'); J.hud.legenda(''); J.estado = 'jogo'; J.cam.pos0 = true; c.depois?.(); return; } c.de = p.corta ? { p: p.p.clone().add(T1.copy(p.p).sub(p.o).multiplyScalar(.1)), o: p.o.clone() } : c.i ? { p: J.cam.p.clone(), o: J.cam.o.clone() } : { p: p.p.clone().add(V(0, .6, 0)), o: p.o.clone() }; p.ini?.(); if (p.txt) p.t = Math.max(p.t, duracao('Narrador', p.txt) + .45); J.hud.legenda(p.txt); }
J.pularCena = () => { if (!cine) return; const c = cine; while (cine === c) { c.i < c.planos.length && prox(); } };
const T1 = V(), T2 = V(), T3 = V(), MENU = [[1.5, 64], [2, 77], [1.6, 70], [1.2, 78]][CAP - 1];
// retrato de corpo inteiro: a personagem fica num lado da tela (lado 1 = direita) e a interface no outro
function enquadra(x, y, z, ang, d, lado, k, desvio = .47) { const c = J.cam, q = J.S.cam, tg = Math.tan(q.fov * Math.PI / 360), pe = q.aspect < 1, s = Math.sin(ang), co = Math.cos(ang), D = pe ? d * 1.5 : d, r = pe ? 0 : -lado * D * tg * q.aspect * desvio; T2.set(x + s * D + co * r, y + 1.2, z + co * D - s * r); T1.set(x + co * r, y + (pe ? lado > 0 ? .75 : -1.15 : .88), z - s * r); c.p.lerp(T2, k); c.o.lerp(T1, k); }
let vezDela = false, falaH = null, altF = [1, 1];
function camera(dt) {
  const c = J.cam, h = J.heroi, k = J.S.cam;
  const vit = J.estado === 'pausa' && J.vitrine; if (!vit && J.vit) { h.yaw = J.vit.yaw; J.vit = null; }
  if (J.estado === 'menu') { const t = J.tempo * .25, y = altura(...MENU); enquadra(h.p.x, y, h.p.z, .2 + Math.sin(t) * .1, 3.7, J.painel ? -1 : 1, 1); }
  else if (J.foto) J.extras.camera(c.p, c.o);
  else if (vit) { // Nara ao vivo do lado do painel: acha um lado livre e vira para a câmera
    if (!J.vit) { const L = k.aspect < 1 ? .2 : 1.15 * k.aspect; let m = 0, a0 = h.yaw; for (const g of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, 3.14]) { const q = h.yaw + g; let v = 1; for (const [dy, l] of [[1, 0], [.5, 0], [.5, L], [1, L]]) { T1.set(h.p.x, h.p.y + dy, h.p.z); T2.set(h.p.x + Math.sin(q) * 4.3 + Math.cos(q) * l, h.p.y + 1.25, h.p.z + Math.cos(q) * 4.3 - Math.sin(q) * l); v = Math.min(v, visao(T1, T2)); if (l) for (const b of J.M.bancos || []) { const k = Math.max(0, Math.min(1, ((b.x - h.p.x) * (T2.x - h.p.x) + (b.z - h.p.z) * (T2.z - h.p.z)) / (4.3 * 4.3 + l * l))); if (k > .1 && Math.hypot(h.p.x + (T2.x - h.p.x) * k - b.x, h.p.z + (T2.z - h.p.z) * k - b.z) < 1.5) v = Math.min(v, .5); } } if (altura(T2.x, T2.z) > T2.y - .4) v *= .4; if (v > m + .05) { m = v; a0 = q; } if (v > .97) break; } J.vit = { yaw: h.yaw, ang: a0, d: Math.max(2.2, 3.9 * Math.min(1, m)) }; if (h.noChao) h.yaw = a0; }
    enquadra(h.p.x, h.p.y, h.p.z, J.vit.ang, J.vit.d, -1, 1 - Math.exp(-7 * dt), .6); }
  else if (cine?.planos[cine.i].segue) { const q = cine, p = q.planos[q.i]; q.t += dt; p.segue(c.p, c.o, q.t); if (q.t > p.t) prox(); }
  else if (cine) { const q = cine, p = q.planos[q.i]; q.t += dt; let s = Math.min(1, q.t / p.t); s = s * s * (3 - 2 * s); c.p.lerpVectors(q.de.p, p.p, q.i ? s : 1); if (!q.i) c.p.lerpVectors(T1.copy(p.p).add(T2.copy(p.p).sub(p.o).multiplyScalar(.12)), p.p, s); c.o.lerpVectors(q.de.o, p.o, s); if (q.t > p.t + .35) prox(); }
  else if (J.estado === 'salvando') { const s = 1 - Math.exp(-J.H.cad.camera(T2, T1) * dt); c.p.lerp(T2, s); c.o.lerp(T1, s); }
  else if (fala) { const n = fala.g.position, dx = n.x - h.p.x, dz = n.z - h.p.z, d = Math.hypot(dx, dz) || 1; T1.set((h.p.x + n.x) / 2, 0, (h.p.z + n.z) / 2); const L = Math.max(2.5, d * 1.02), y = Math.max(h.p.y, n.y); if (!ladoF) ladoF = ladoLivre(n, dx / d, dz / d, L); const bocaDe = (P, py) => { const b = P?.rosto?.boca; return b ? b.getWorldPosition(T3).y - py : 1; }; if (corteF || fala !== falaH) { falaH = fala; altF = [bocaDe(fala.P, n.y), bocaDe(h.P, h.p.y)]; } const lugar = eu => { const q = eu ? h.p : n, D = eu ? L * 1.08 : L, k = eu ? .62 : -.62, bo = q.y + cl(altF[+eu], .5, 2.2), oy = bo + (eu ? .07 : -.16); T1.set((h.p.x + n.x) / 2, oy, (h.p.z + n.z) / 2); T2.set(T1.x - dz / d * D * .7 * ladoF + dx / d * D * k, bo + .3, T1.z + dx / d * D * .7 * ladoF + dz / d * D * k); T1.lerp(T3.set(q.x, oy, q.z), .62); return visao(T1, T2); };
    // quem fala aparece de frente: quando é a vez da Nara, a câmera troca de ombro e sobe um pouco, por causa do chapéu
    const dela = J.hud.quem === 'Nara' && d > .9; if (dela !== vezDela) { vezDela = dela; corteF = true; } let vi = lugar(dela); if (dela && vi < .8) vi = lugar(false); T2.sub(T1).multiplyScalar(vi).add(T1); const s = corteF && c.p.distanceTo(T2) > 2 ? 1 : 1 - Math.exp(-5 * dt); corteF = false; c.p.lerp(T2, s); c.o.lerp(T1, s); if (h.noChao) { h.alvoYaw = Math.atan2(dx, dz); h.yaw = giraPara(h.yaw, h.alvoYaw, Math.min(1, 8 * dt)); } c.yaw = giraPara(c.yaw, Math.atan2(dx, dz), .04); }
  else {
    const E = J.C, [mx, my] = E.camera, sens = .0022 + .006 * J.conf.camera; if (mx || my) c.livre = 1.3; c.livre = Math.max(0, c.livre - dt); c.yaw -= mx * sens; c.pitch = cl(c.pitch + my * sens * .8, -.25, 1.15); const s = Math.hypot(h.v.x, h.v.z);
    const luta = J.chefe.ativo; if (luta && c.livre <= 0) { const q = J.chefe.p, a = Math.atan2(q.x - h.p.x, q.z - h.p.z) - .3, alto = J.chefe.cam ? J.chefe.cam.alto : q.y > 8 ? .12 : .44; c.yaw = giraPara(c.yaw, a, 1 - Math.exp(-2.6 * dt)); c.pitch += (alto - c.pitch) * Math.min(1, 2 * dt); }
    else if (c.livre <= 0 && s > 1.5) { const a = Math.atan2(h.v.x, h.v.z); let d = (a - c.yaw) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; c.yaw += Math.sin(d) * (h.laco || h.planando ? 2.2 : 1.35) * dt * Math.min(1, s / 6); c.pitch += ((h.laco ? .12 : h.planando ? .42 : .3) - c.pitch) * Math.min(1, 1.2 * dt); }
    const alvo = luta ? 8.8 : h.laco ? 8.4 : h.planando ? 7.6 : J.emLuta ? 7 : 6; c.dist += (alvo - c.dist) * Math.min(1, 2.5 * dt); const ret = innerWidth < innerHeight ? 1.3 : 1;
    c.y = c.pos0 ? h.p.y : (c.y ?? h.p.y) + (h.p.y - (c.y ?? h.p.y)) * (1 - Math.exp(-(h.noChao || Math.abs(h.p.y - (c.y ?? 0)) > 2.2 ? 9 : 3.2) * dt)); T1.set(h.p.x, c.y + 1.35, h.p.z); if (luta && J.chefe.cam) { const q = J.chefe.p, k = Math.min(.3, 2.2 / Math.max(1, Math.hypot(q.x - h.p.x, q.z - h.p.z))); T1.x += (q.x - h.p.x) * k; T1.z += (q.z - h.p.z) * k; T1.y += J.chefe.cam.sobe; } else if (luta) T1.lerp(T3.set(J.chefe.p.x, Math.max(c.y + 1.2, J.chefe.p.y + 1.5), J.chefe.p.z), J.chefe.p.y > 8 ? .2 : .3); const cp = Math.cos(c.pitch), D = c.dist * ret; T2.set(T1.x - Math.sin(c.yaw) * cp * D, T1.y + Math.sin(c.pitch) * D, T1.z - Math.cos(c.yaw) * cp * D); const v = visao(T1, T2); c.k = v < c.k ? v : c.k + (v - c.k) * Math.min(1, 3 * dt); T2.sub(T1).multiplyScalar(c.k).add(T1); T2.y = Math.max(T2.y, altura(T2.x, T2.z) + .35, .4);
    const q = c.pos0 ? 1 : 1 - Math.exp(-16 * dt); c.p.lerp(T2, q); c.o.lerp(T1, c.pos0 ? 1 : 1 - Math.exp(-20 * dt)); c.pos0 = false;
  }
  k.position.copy(c.p); if (trem > .01) { trem *= Math.exp(-6 * dt); const t = J.tempo * 55; k.position.x += Math.sin(t) * trem * .28; k.position.y += Math.cos(t * 1.3) * trem * .28; } k.lookAt(c.o);
  // a lente abre um pouco no embalo e no impulso, e fecha num soquinho quando o golpe acerta
  { const jogando = J.estado === 'jogo' && !cine; c.soco = Math.max(0, (c.soco || 0) - dt * 7); const alvo = jogando ? (h.embalo || 0) * 5 + (h.dash > 0 ? 7 : 0) + (h.mergulho && h.v.y < 0 ? 5 : 0) : fala && J.estado === 'fala' ? -9 : 0; c.abre = (c.abre || 0) + (alvo - (c.abre || 0)) * Math.min(1, dt * (alvo > (c.abre || 0) ? 7 : 4)); const fv = (k.userData.fov || 52) + c.abre - c.soco * 3; if (Math.abs(k.fov - fv) > .02) { k.fov = fv; k.updateProjectionMatrix(); } }
  T1.subVectors(c.o, c.p); ouvir(c.p, Math.atan2(T1.x, T1.z));
}
const pv = V(); const proj = p => { pv.set(p.x, p.y, p.z).project(J.S.cam); const tras = pv.z > 1; return { x: (tras ? -pv.x : pv.x) * innerWidth / 2 + innerWidth / 2, y: -pv.y * innerHeight / 2 + innerHeight / 2, tras }; };
// --- laço ---
// o lugar dela na sela; é refeito depois que o bicho anda, senão ela fica um quadro para trás e parece flutuar
const naSela = h => { const m = h.montada; if (m.sela) { h.p.set(0, m.sela[0], m.sela[1]).multiplyScalar(m.scale.x).applyEuler(m.rotation).add(m.position); h.p.y -= .77 * (m.tam || 1); } else { h.p.copy(m.position); h.p.y += .62; } h.yaw = h.alvoYaw = m.rotation.y; };
let ult = 0, somaT = 0, nq = 0, lentos = 0; J.passo = (dt, desenha = true) => {
  J.tempo += dt; let d = dt; if (pausaG > 0) { pausaG -= dt; d = dt * .04; } if (lentoT > 0) { lentoT -= dt; d *= lentoK; } const h = J.heroi, E = J.C, t = J.tempo; U.tempo.value = t; E.ler(dt); U.tinta.value += ((U.alvoTinta || 0) * .85 - U.tinta.value) * Math.min(1, dt * 1.2); J.momentos.passo(d); J.T.passo(d); U.onda.value += (.5 + U.chuva.value * .7 + Math.max(0, U.vento.value - 1) * .35 - U.onda.value) * Math.min(1, dt * .3);
  if (J.estado !== 'pausa') for (let i = fila.length - 1; i >= 0; i--) if ((fila[i].t -= dt) <= 0) fila.splice(i, 1)[0].f();
  const joga = J.estado === 'jogo';
  if (J.estado !== 'pausa') { J.H.plataformas(d, t); if (joga && E.fala) { if (J.C2.naMao) J.C2.largar(false); else if (J.pertoDe) J.H.falar(J.pertoDe); } if (joga && E.golpe && J.C2.naMao) { J.C2.largar(true); E.golpe = false; } const e = joga ? E : { x: 0, z: 0 }; if (J.estado !== 'espera' && J.estado !== 'menu' && !h.montada) h.passo(d, e); if (J.estado === 'menu') { h.v.set(0, 0, 0); h.yaw = h.alvoYaw = .2; } if (h.montada) { naSela(h); h.v.set(0, 0, 0); h.noChao = true; h.laco = null; } h.pose(d, t); if (joga || J.estado === 'fala' || J.estado === 'espera') J.inimigos.passo(d, t); J.nevoa?.passo(d, t); J.chefe.passo(d, t); J.H.passo(d, t); if (h.montada) { naSela(h); h.corpo.position.copy(h.p); h.corpo.rotation.y = h.yaw; } J.povo?.passo(d, t); J.extras?.passo(d, t); J.C2.passo(d, t); J.vida.passo(d, t); J.pistas.passo(d, t); J.cat.passo(d); J.M.arvores(d); for (const f of J.M.animar) f(t); J.E.animar(d); if (joga && !E.vazio) J.hud.vida0 !== h.vida && (J.hud.vida0 = h.vida, J.hud.vida()); }
  if (J.estado === 'pausa' && (J.vitrine || J.foto) && h.noChao && !h.laco && !h.montada) { T3.copy(h.v); h.v.set(0, 0, 0); h.pose(dt, t); h.v.copy(T3); J.E.animar(dt); } if (J.foto || J.estado === 'pesca') J.extras.pose(t);
  passoVoz(dt); camera(dt); { const S = J.S, q = (J.estado === 'fala' && fala) || J.foto ? 1 : J.estado === 'menu' ? .8 : 0; S.foco += (q - S.foco) * Math.min(1, dt * 4); if (S.foco < .02) S.foco = 0; S.distFoco = J.cam.p.distanceTo(J.cam.o); } J.S.cam.updateMatrixWorld(); J.hud.quadro(dt, proj); E.limpa(); J.dano = Math.max(0, J.dano - dt * 2.4); J.S.fim.uniforms.uDano.value = J.dano * .6; U.heroi.value.copy(J.estado === 'menu' || cine ? T3.copy(J.S.cam.position).lerp(J.cam.o, .25) : h.p); if (cine || J.estado === 'menu') U.heroi.value.y = h.p.y; J.E.m.uniforms.uH.value = J.S.R.domElement.height; J.M.agua.passo(J.S.cam.position); if (desenha) J.S.desenhar(cine ? T3.copy(J.cam.o) : h.p);
};
const ritmo = new Ritmo();
function quadro(ms) {
  requestAnimationFrame(quadro); if (J.manual || J.filmando || document.hidden || J.trocando) { ult = ms; return; }
  const parado = J.estado === 'pausa' && !J.foto && !J.vitrine; if (!ritmo.vez(ms, parado ? 24 : alvoFps(J.conf.ritmo))) return; const real = ms - ult, t0 = performance.now(); ult = ms; J.passo(Math.min(.05, real / 1000 || .016)); if (J.conf.fps) contaFps(ms); if (J.estado === 'jogo' && real < 1000) ajusta(real, performance.now() - t0);
}
// mostrador de quadros por segundo (Ajustes, Tela)
let fT = 0, fN = 0, fPior = 0, fUlt = 0, placa; function contaFps(ms) { fN++; fPior = Math.max(fPior, ms - fUlt); fUlt = ms; if (ms - fT < 500) return; const c = J.S.R.domElement; $('#fps').textContent = `${Math.round(fN * 1000 / (ms - fT))} fps  pior ${Math.round(fPior)} ms  ${c.width}x${c.height}  ${J.nivel}  ${placa ??= (gpu().match(/^ANGLE \([^,]*, *([^,]*?)(?: Direct3D| \(0x|,|\)$)/)?.[1] || gpu()).slice(0, 48)}`; fT = ms; fN = fPior = 0; }
// Medição na tela de carregamento: desenha alguns quadros de verdade, vê quanto este aparelho demora e escolhe o gráfico e o
// tamanho da imagem antes de o jogo começar. Assim ninguém começa travando para só depois melhorar.
async function calibrar() {
  const S = J.S; if (/SwiftShader|llvmpipe|Basic Render/i.test(gpu()) && !J.mede) { if (!navigator.webdriver) S.escalar(J.teto = .55); return; } // sem placa de vídeo: já começa no menor tamanho
  const h = J.heroi, alvo = J.conf.ritmo === '30' ? 24 : FOLGA; let limite = performance.now() + 3500; const vista = () => { const [x, z] = CAP === 4 ? [0, 24] : [0, 20], y = altura(x, z); U.heroi.value.set(x, y, z); S.cam.position.set(x, y + 2.9, z + 6); S.cam.lookAt(x, y + 1.4, z); T3.set(x, y, z); }, respira = () => new Promise(r => setTimeout(r));
  const p0 = S.cam.position.clone(), q0 = S.cam.quaternion.clone(); vista(); const mede = async () => { vista(); await respira(); return J.mede ? J.mede(J.nivel, S.escala) : S.cronometrar(T3); };
  for (let i = 0, t = performance.now(); i < 12 && performance.now() - t < 300; i++) S.cronometrar(T3, 1); // a placa sai do modo de economia
  for (let v = 0; v < 4 && performance.now() < limite; v++) {
    const cheia = await mede(); let e = 1; if (cheia > alvo) { S.escalar(.65); const menor = await mede(); e = escalaPara(cheia, menor, .65, alvo); S.escalar(1); }
    const auto = J.conf.nivel === 'auto', i = NOMES.indexOf(J.nivel); J.medida = { ms: cheia, e, nivel: J.nivel };
    if (e < .74 && auto && i > 0) { v = v < 2 ? v : 4; await J.trocarGrafico(NOMES[i - 1], true); J.desceu = true; limite = performance.now() + 1500; continue; } // nem com a imagem menor: um gráfico mais simples fica melhor
    if (auto && !J.desceu && cheia < alvo * (i === 0 ? .30 : .42) && i < 2) { await J.trocarGrafico(NOMES[i + 1], true); continue; } // sobra muito: dá para ficar mais bonito
    S.escalar(Math.max(.55, e)); J.teto = S.escala; break; // durante o jogo a imagem não passa deste tamanho: folga vira quadros por segundo
  }
  if (J.conf.nivel === 'auto') guarda.por('fiapo2-nivel', J.nivel); S.cam.position.copy(p0); S.cam.quaternion.copy(q0); U.heroi.value.copy(h.p); somaT = nq = 0;
}
// Durante o jogo: se o quadro passar do orçamento, vê de quem é a culpa. Placa lenta: a imagem diminui o tanto certo, de uma
// vez. Processador lento: gráfico mais simples. Se nada muda o tempo, é a tela que está limitada (economia de bateria do
// celular): volta tudo como estava e para de tentar por um bom tempo.
let antes = null, preso = 0, paciencia = 8, conta = 0, folgas = 0;
function ajusta(real, cpu) {
  somaT += Math.min(real, 100); conta += cpu; if (++nq < 60 && somaT < 2500) return; const m = somaT / nq, c = conta / nq, S = J.S, bom = J.conf.ritmo === '30' ? 33.4 : 16.7; somaT = nq = conta = 0; if (preso > 0) { preso--; antes = null; return; }
  if (m > bom * 1.06) {
    folgas = 0; if (antes && m > antes.m * .94) { if (antes.e !== undefined) S.escalar(antes.e); antes = null; preso = paciencia; paciencia = Math.min(120, paciencia * 3); return; }
    const i = NOMES.indexOf(J.nivel), desce = () => { if (J.conf.nivel !== 'auto' || i <= 0) { const g = J.M.grama; g.corte = Math.max(.25, g.corte * .6); preso = 4; return; } lentos = 0; antes = null; preso = 2; guarda.por('fiapo2-nivel', NOMES[i - 1]); J.trocarGrafico(NOMES[i - 1], true); };
    if (c > m * .75) { if (++lentos > 1) desce(); return; } // o processador gasta quase o quadro inteiro
    const cabe = S.escala * Math.sqrt(bom * .9 / m); if (S.escala > .62 && !(cabe < .5 && i > 0 && J.conf.nivel === 'auto')) { antes = { m, e: S.escala }; S.escalar(Math.max(.55, Math.min(S.escala * .93, cabe))); } else if (++lentos > 1) desce(); // imagem pequena demais fica feia: melhor um gráfico mais simples
  } else { const teto = J.teto || 1; lentos = 0; antes = null; if (m < bom * 1.04 && S.escala < teto - .01 && ++folgas > 8) { folgas = 0; S.escalar(Math.min(teto, S.escala * 1.08)); if ((J.subiu = (J.subiu || 0) + 1) > 3) preso = 60; } }
}
document.addEventListener('visibilitychange', () => { pausarSom(document.hidden || J.filmando); if (document.hidden && J.estado === 'jogo') { J.salvar(); J.hud.pausa(); } });
// às vezes o aparelho derruba a placa de vídeo (memória cheia, muito tempo no fundo) e a tela ficaria preta: guarda o jogo e abre de novo no mesmo ponto
$('#tela').addEventListener('webglcontextlost', () => { const jogando = document.body.classList.contains('jogando'); if (J.estado === 'jogo') J.salvar(); J.estado = 'caiu'; let foi = false; const q = guarda.ler('fiapo2-caiu'); guarda.por('fiapo2-caiu', Date.now()); if (Date.now() - q < 6e4 && J.conf.nivel === 'auto') guarda.por('fiapo2-nivel', 'leve'); // caiu de novo em seguida: pesado demais
  const volta = () => { if (foi || document.hidden) return; foi = true; jogando && lerVaga(J.vaga) ? irPara(CAP, { vaga: J.vaga }) : J.recarregar(); }; $('#tela').addEventListener('webglcontextrestored', volta); document.addEventListener('visibilitychange', volta); setTimeout(volta, 2500); });
// pedido que veio de antes de recarregar: a história segue sem parar. Se o navegador pedir um toque para
// liberar o som e a tela cheia, o primeiro toque do jogador serve.
function atender(q) { J.vaga = q.vaga || 1; addEventListener('pointerup', () => { iniciarSom(); telaCheia(); }, { once: true }); if (q.novo) J.jogar(null, q.dif); else comecar(lerVaga(J.vaga)); }
// vem: que viagem aparece no carregamento ('voo' no Trovão, 'volta' na baleia)
J.irCapitulo = (cap, vem) => { J.salvar(); J.hud.cortina(() => irPara(cap, { vaga: J.vaga, vem }), true); };
// capítulos 2 a 4: o mesmo jogo salvo, com a parte do recife guardada em `c2`, a do sertão em `c3` e a do museu em `c4`
function comecar2(s) {
  J.dif = s.dif || 'normal'; iniciarSom(); som('botao'); J.C.zera(); J.hud.tela(null); document.body.classList.add('jogando'); const h = J.heroi, H = J.H; h.temEspada = h.temSombrinha = true; H.carregar(s); J.armario.entrar(); if (s.etapa >= 8) J.turma.abrir(); J.vestir();
  J.hud.vida(); J.hud.conchas(H.conchas); J.hud.poderes(); H.comecar(CAP === 4 ? !s.c4?.museu : !s['c' + CAP]?.etapa); }
function comecar(s, dif = 'normal') { if (CAP > 1) return comecar2(s || { cap: CAP }); if (s) dif = s.dif || 'normal'; if (s && !s.etapa) s = null; J.dif = dif; iniciarSom(); som('botao'); J.C.zera(); J.hud.tela(null); document.body.classList.add('jogando'); if (!s) document.body.classList.add('novato'); trilha('vila'); const h = J.heroi; if (s) { J.H.carregar(s); J.armario.entrar(); if (s.etapa >= 8) J.turma.abrir(); J.vestir(); h.ir(...(s.etapa === 7 ? [2, -46, Math.PI] : [s.p[0], s.p[2], Math.PI])); if (s.etapa === 7) J.H.etapa = 6; } else { J.extras.zerar(); guarda.tirar('fiapo2-save-' + J.vaga); h.max = h.vida = J.D.vida; } const pos = () => { J.hud.vida(); J.hud.conchas(J.H.conchas); J.hud.poderes(); J.hud.objetivo(J.H.objetivo()[0], true); }; if (s) { J.estado = 'jogo'; J.cam.pos0 = true; pos(); if (J.H.espera) J.H.chegada(); else J.H.quatro?.(); return; }
  h.ir(1.5, 64, Math.PI); const longe = v => { J.T.limpa = v; J.T.passo(0, true); }; J.cena([{ segue: (p, o, t) => { const k = Math.min(1, t / 6), e = k * k * (3 - 2 * k); p.set(190 - 60 * e, 96 - 50 * e, 252 - 46 * e); o.set(8, 14 - 6 * e, -8 + 30 * e); }, p: V(), o: V(), t: 5.6, txt: 'Beira-Céu flutua acima das nuvens. Quem segura são as estrelas.', ini: () => { longe(.34); som('nuvem'); } }, { corta: true, p: V(5, 3.8, 59.5), o: V(2.9, 2.75, 65.3), t: 4, txt: 'Nara tinha doze anos, um ajudante e nenhum caso. Até aquela manhã.', ini: () => { longe(1); J.hud.titulo(1); som('chama'); } }], () => { pos(); J.hud.dica(matchMedia('(pointer:coarse)').matches ? J.conf.canhoto ? 'Direita anda. Esquerda olha em volta.' : 'Esquerda anda. Direita olha em volta.' : 'WASD anda, Espaço pula, clique ataca, Shift esquiva, Q lança o laço, E fala.'); }); J.H.povoar(); }
// jogo novo começa pelo filme; o mundo fica parado enquanto ele passa
// quem começa pelo capítulo 2 ou 3 ganha um jogo salvo com o que veio antes já vivido
const direto2 = dif => ({ v: 1, cap: 2, etapa: 8, dif, estrelas: { vermelha: true, azul: true, amarela: true }, conchas: 0, itens: [], ouro: [], baus: [], roupas: ['lilas'], roupa: 'lilas', compras: {}, max: DIF[dif].vida, dano: 1, tempo: 0, quedas: 0, cad: [], p: [0, 0, 28], rec: { ...TODOS }, extras: { album: { feitos: ['fim'] } } });
const direto3 = dif => ({ ...direto2(dif), cap: 3, volta: 1, extras: { album: { feitos: ['fim', 'recado', 'r-fim'] } }, rec: Object.fromEntries(Object.keys(TODOS).map(k => [k, 2])), c2: { etapa: 8, vozes: { grave: true, media: true, aguda: true }, per: [] } });
const direto4 = dif => ({ ...direto3(dif), cap: 4, extras: { album: { feitos: ['fim', 'recado', 'r-fim', 's-fim'] } }, c3: { etapa: 8, folhas: { dunas: 2, canion: 2, bode: 2 }, fos: [] } });
J.jogar = async (s, dif, desde = 1) => { if (desde > liberado()) desde = 1; if (!s && desde > 1) { s = [direto2, direto3, direto4][desde - 2](dif); guarda.por('fiapo2-save-' + J.vaga, { ...s, quando: Date.now() }); } const cap = s?.cap || 1; if (cap !== CAP) { telaCheia(); irPara(cap, { vaga: J.vaga, ...(!s && { novo: 1, dif }) }); return; } telaCheia(); if (!s?.etapa) { if (J.filmando) return; J.filmando = true; pausarSom(true); await filme(J.conf.efeitos); J.filmando = false; pausarSom(document.hidden); } comecar(s, dif); };
function telaCheia() { if (!matchMedia('(pointer:coarse)').matches || /; wv\)/.test(navigator.userAgent)) return; try { document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape').catch(() => { })).catch(() => { }); } catch { } }
J.comecar = comecar; addEventListener('contextmenu', e => e.preventDefault());
carregar().catch(e => { console.error(e); carga.diz('Não consegui abrir o jogo: ' + e.message); });
