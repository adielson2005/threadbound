// Livro de ponto da agência: Nara assina para salvar o jogo. Detetive que se preza avisa onde está.
// Cada um vira a mesa para quem chega; a estrela em cima dele acende e fica acesa depois de usada.
import * as THREE from 'three';
import { altura, CAP } from './mapa.js';
import { cilindro } from './fisica.js';
import { boneco, arriscar } from './modelos.js';
import { materialPano, comum } from './materiais.js';
import { giraPara } from './heroi.js';
import { estrelinhas } from './carregando.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), c = V(), q = new THREE.Quaternion(), CIMA = V(0, 1, 0), ACESA = new THREE.Color('#ffd257'), $ = s => document.querySelector(s);
// lugar, x, z, para onde a mesa olha quando não há ninguém por perto e, em cima de um convés, a altura dele
const LUGARES = CAP === 4 ? [['Porta da Cidade Velha', 4.6, 79, -.6], ['Rotunda das Horas', -5.6, 37.2, .4], ['Sala das Estrelas', -78.6, 24.4, -.6], ['Sala das Vozes', 76.6, 5.4, .8], ['Sala das Letras', 63.4, 63.6, 1.1], ['Sala do Mesmo Dia', -4.4, -28.4, .3], ['Sala da Cidade', 5.6, -69.2, -.4]] : CAP === 3 ? [['Porteira', 3.4, 73.6, -.5], ['Vila Sem Letra', -3.4, 17.4, .6], ['Dunas do Cochilo', -31, 14.6, 1.2], ['Beira do Cânion', 37.6, 11.2, 1.4], ['Mirante do Eco', 103, 6, -.8], ['Oásis do Sapo', -91.6, 56.4, -1.9], ['Cemitério de Âncoras', 45.6, 62.4, 1.2], ['Templo do Vento', 4.4, -33.4, -.4], ['Pedra da Falena', -5, -101.4, .4]] : CAP === 2 ? [['Banco da Preguiça', 4.6, 72, -2.6], ['Vila das Palafitas', 5, 28.4, -1, 3.2], ['Navio Boa Viagem', -53.6, 9.6, 1.6], ['Jardim de Coral', 62.4, 11.4, -.6], ['Passo da Baleia', 2.6, -5.4, 0], ['Ilhota do Náufrago', -101.6, 53, .6], ['Teatro do Silêncio', 8.6, -106.4, -.6]] : [['Praia', -2.4, 45.6, .5], ['Praça', -7.6, 20.6, .9], ['Caminho do moinho', -26.6, 4.6, 1.2], ['Moinho', -40.4, -20.6, .9], ['Píer', -50.6, 37.4, 2.2], ['Ilhota', -107.6, 30.4, 1.9], ['Bosque dos ipês', 30.8, -6.4, -.6], ['Dormideira', -2.6, -43.4, .5], ['Ilha do Noel', -86.8, -64.4, .6], ['Ilha dos Enigmas', 110.4, 5.2, -1.5]];
const INCL = 34 * Math.PI / 180, DIST = 1.02, T = { entra: .45, escreve: 1.5, salvo: 2.15, fim: 3.5 }; // segundos
// as páginas são desenhadas com a letra do jogo; a da direita recebe o nome enquanto a caneta anda
const LP = 320, AP = 448; function folha(g, lado, k = 0) {
  g.fillStyle = '#fbf3df'; g.fillRect(0, 0, LP, AP); g.strokeStyle = '#a9bce8'; g.lineWidth = 2.5; for (let y = 74; y < AP; y += 50) { g.beginPath(); g.moveTo(14, y); g.lineTo(LP - 14, y); g.stroke(); }
  g.fillStyle = '#2b49b8'; g.textBaseline = 'alphabetic';
  if (!lado) { g.font = '58px Caneta, cursive'; (CAP === 4 ? ['Vico', 'Filó', 'Nara', 'Trovão', '(ninguém)'] : CAP === 3 ? ['Cota', 'Firmino', 'Betânia', 'Tuca', 'Farofa'] : ['Juca', 'Filó', 'Anselmo', 'Tião', 'Rosa']).forEach((n, i) => g.fillText(n, 34 + i % 2 * 12, 120 + i * 66)); return; }
  g.font = '64px Caneta, cursive'; g.fillText('Passei aqui:', 30, 122); if (k <= 0) return;
  g.save(); g.beginPath(); g.rect(0, 130, 24 + Math.min(1, k / .8) * (LP - 40), 190); g.clip(); g.font = '178px Caneta, cursive'; g.fillText('Nara', 30, 282); g.restore();
  if (k > .8) { const r = (k - .8) / .2; g.strokeStyle = '#2b49b8'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(36, 322); g.quadraticCurveTo(36 + 120 * r, 306, 36 + 246 * r, 318); g.stroke(); }
}
function pagina(lado, k) { const e = document.createElement('canvas'); e.width = LP; e.height = AP; const g = e.getContext('2d'), t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const p = { t, pinta(k) { folha(g, lado, k); t.needsUpdate = true; }, m: comum(new THREE.MeshLambertMaterial({ map: t }), null, 'folha') }; p.pinta(k); return p; }
export function criarCadernos(J) {
  const h = J.heroi, R = J.cenaRaiz, L = [], pg = { nomes: pagina(0), vazia: pagina(1, 0), cheia: pagina(1, 1), viva: pagina(1, 0) }; document.fonts?.load('60px Caneta').then(() => { pg.nomes.pinta(); pg.vazia.pinta(0); pg.cheia.pinta(1); }).catch(() => { });
  const gP = new THREE.PlaneGeometry(.435, .609).rotateX(-Math.PI / 2);
  for (const [lugar, x, z, olha, piso] of LUGARES) {
    const g = boneco('caderno'), y = piso ?? altura(x, z); arriscar(g); g.position.set(x, y - .03, z); R.add(g); cilindro(x, z, .4, y - 1, y + 1.15, { vaza: true });
    const mesa = g.pecas.mesa, sup = new THREE.Group(); sup.position.set(0, .93 - .84, .04); sup.rotation.x = INCL; mesa.add(sup); mesa.rotation.y = olha;
    const folhas = [[-1, pg.nomes], [1, pg.vazia]].map(([l, p]) => { const m = new THREE.Mesh(gP, p.m); m.position.set(l * .24, .1235, -.01); m.receiveShadow = true; sup.add(m); return m; });
    const caneta = boneco('caneta'); arriscar(caneta); sup.add(caneta); const mE = materialPano({ brilho: .15 }), est = boneco('estrela', mE); arriscar(est); est.scale.setScalar(.42); est.position.set(0, .93, -.47); mesa.add(est);
    L.push({ nome: 'caderno', lugar, y, id: L.length, g, x, z, r: 2.1, olha, mesa, sup, folhas, caneta, est, mE, luz: 0, aceso: false });
  }
  const repouso = o => { o.caneta.position.set(.54, .09, -.27); o.caneta.quaternion.setFromEuler(new THREE.Euler(-.12, .4, -.2)); }; L.forEach(repouso);
  const acende = (o, ja) => { o.aceso = true; if (ja) o.luz = 1; o.folhas[1].material = pg.cheia.m; };
  // --- a tela: estrelinhas que acendem com o andamento e o aviso ---
  const tela = $('#salva'); tela.innerHTML = `<div class="fila">${estrelinhas(5)}</div><p></p><small></small>`; const est = [...tela.querySelectorAll('.est')], diz = tela.querySelector('p'), onde = tela.querySelector('small');
  const S = { o: null, t: 0, ok: false, k: 0 };
  const C = { L, S, voltar(ids) { for (const i of ids || []) if (L[i]) acende(L[i], true); },
    // o caderno aceso mais perto (de onde ela volta quando cai na luta)
    perto(p, max = 48) { let m = null, md = max; for (const o of L) { if (!o.aceso) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < md) { md = d; m = o; } } return m && { x: m.x + Math.sin(m.olha) * 1.3, z: m.z + Math.cos(m.olha) * 1.3, yaw: m.olha + Math.PI, y: m.y }; },
    usar(o) {
      if (S.o) return; S.o = o; S.t = 0; S.k = 0; S.dito = false; S.ate = T.fim; J.estado = 'salvando'; J.C.zera(); h.v.set(0, 0, 0); S.de = h.p.clone(); const dx = h.p.x - o.x, dz = h.p.z - o.z, d = Math.hypot(dx, dz) || 1; S.para = { x: o.x + dx / d * DIST, z: o.z + dz / d * DIST }; S.yaw = Math.atan2(dx, dz); h.seguro.copy(h.p);
      const antes = o.aceso; o.aceso = true; S.ok = J.salvar(); if (!S.ok) o.aceso = antes; // grava logo: se o aplicativo fechar no meio, já está salvo
      pg.viva.pinta(0); o.folhas[1].material = pg.viva.m; document.body.classList.add('cena'); est.forEach(e => e.classList.remove('acesa')); diz.textContent = 'Salvando…'; onde.textContent = ''; tela.hidden = false; void tela.offsetWidth; tela.classList.add('v'); som('abre');
    },
    apressa() { if (S.o && S.t > T.salvo + .3) S.t = S.ate; },
    passo(dt, t) {
      for (const o of L) {
        const d = Math.hypot(h.p.x - o.x, h.p.z - o.z), eu = S.o === o; o.g.visible = d < 60; if (!o.g.visible) continue; o.sup.visible = d < 24;
        o.mesa.rotation.y = giraPara(o.mesa.rotation.y, eu ? S.yaw : d < 5.5 && Math.abs(h.p.y - o.g.position.y) < 3 ? Math.atan2(h.p.x - o.x, h.p.z - o.z) : o.olha, Math.min(1, (eu ? 12 : 5) * dt));
        const vai = eu ? S.dito && S.ok ? 1 : 0 : o.aceso ? 1 : 0; o.luz += (vai - o.luz) * Math.min(1, 7 * dt); const u = o.mE.userData, p = o.pula = Math.max(0, (o.pula || 0) - dt * 1.6); u.uTinge.value.set('#6f7ce0').lerp(ACESA, o.luz); u.uBrilho.value = .3 + o.luz * .5;
        o.est.position.y = .93 + Math.sin(t * 1.8 + o.id) * .025 + Math.sin(p * 3.14) * .35; o.est.rotation.y = Math.sin(t * .9 + o.id * 2) * .5 + p * 6.28; o.est.scale.setScalar(.42 * (1 + p * .35));
        if (J.estado !== 'menu' && d < 40 && Math.random() < dt * (o.aceso ? 1.6 : .8)) { o.est.getWorldPosition(a); J.E.solta(a, 1, { cor: o.aceso ? '#ffd23f' : '#9fb4ff', v: .5, up: .5, e: .16, f: 1, br: 2, T: 1, r: .35 }); }
      }
      const o = S.o; if (!o) return; S.t += dt; const s = S.t, e = Math.min(1, s / .35);
      h.p.x = S.de.x + (S.para.x - S.de.x) * e; h.p.z = S.de.z + (S.para.z - S.de.z) * e; h.alvoYaw = S.yaw + Math.PI; h.yaw = giraPara(h.yaw, h.alvoYaw, Math.min(1, 12 * dt));
      const k = Math.max(0, Math.min(1, (s - T.entra) / T.escreve)); if (k > 0 && k !== S.k) { pg.viva.pinta(k); if (k < 1 && (k * 9 | 0) !== (S.k * 9 | 0)) som('risca'); } S.k = k; if (!S.dito) { const n = Math.min(5, Math.floor(s / T.salvo * 5)); est.forEach((x, i) => i < n && x.classList.add('acesa')); }
      // a caneta segue as letras e aponta para a mão dela
      const w = Math.min(1, s / T.entra) * (1 - Math.max(0, Math.min(1, (s - T.salvo) / .3))); repouso(o); if (w > 0) { const l = Math.min(1, k / .8), r = Math.max(0, (k - .8) / .2), ex = r > 0 ? r : l, py = r > 0 ? 318 : 225 + Math.sin(l * 34) * 48; c.set(.24 + ((30 + ex * 262) / LP - .5) * .435, .13 + (r > 0 && r < .15 ? .03 : 0) + (1 - w) * .3, -.01 + (py / AP - .5) * .609); o.caneta.position.lerp(c, w); S.ponta ??= V(); o.sup.localToWorld(S.ponta.copy(o.caneta.position)); h.pega = S.ponta; h.pegaK = w; (J.nara.ossos.RightHand).getWorldPosition(b); o.sup.worldToLocal(b).sub(o.caneta.position); if (b.y < .12) b.y = .12; q.setFromUnitVectors(CIMA, b.normalize()); o.caneta.quaternion.slerp(q, w); } else h.pegaK = 0;
      if (s >= T.salvo && !S.dito) { S.dito = true; est.forEach(x => x.classList.add('acesa')); if (S.ok) { acende(o); o.pula = 1; diz.textContent = 'Jogo salvo!'; onde.textContent = o.lugar; som('salvo'); J.vibra(25); h.festejar(1.1); o.est.getWorldPosition(a); J.E.solta(a, 22, { cor: ['#ffd23f', '#fff', '#8fd6ff'], v: 3, up: 3, e: .26, f: 1, br: 2, T: .9 }); if (h.vida < h.max) { h.vida = h.max; J.hud.vida(); } } else { est.forEach(x => x.classList.remove('acesa')); o.folhas[1].material = o.aceso ? pg.cheia.m : pg.vazia.m; diz.textContent = 'Não consegui salvar'; onde.textContent = 'O aparelho está sem espaço ou não deixa guardar o jogo.'; som('alerta'); S.ate = T.fim + 1.4; } }
      if (S.t >= S.ate) { S.o = null; h.pegaK = 0; repouso(o); tela.classList.remove('v'); setTimeout(() => { if (!S.o) tela.hidden = true; }, 300); document.body.classList.remove('cena'); J.C.zera(); J.cam.yaw = h.yaw; J.estado = 'jogo'; }
    },
    // câmera: por cima do ombro enquanto ela escreve; depois abre para mostrar a estrela acesa
    camera(cp, co) { const o = S.o, y = o.g.position.y, sn = Math.sin(S.yaw), cs = Math.cos(S.yaw), em = (v, l, al, f) => v.set(o.x + l * cs + f * sn, y + al, o.z - l * sn + f * cs), ret = innerWidth < innerHeight; if (S.dito) { em(cp, -1.9, 1.8, ret ? -3.8 : -2.4); em(co, .1, ret ? .9 : 1, .4); } else { if (S.t < .28) em(cp, -.1, 3.1, 1.3); else em(cp, ret ? .08 : -.05, ret ? 2.3 : 1.98, ret ? .62 : .6); em(co, ret ? .08 : .02, .8, ret ? .2 : .25); } return S.dito ? 4.5 : 8; } };
  tela.addEventListener('pointerdown', () => C.apressa()); return C;
}
