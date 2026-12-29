// Qual capítulo esta página mostra. Cada capítulo é um mundo separado: trocar grava um recado e
// recarrega o jogo já no mundo certo. Sem lugar para guardar, o recado vai no nome da janela.
const K = 'fiapo2-cap', le = f => { try { const v = JSON.parse(f()); return v && v.cap ? v : null; } catch { return null; } };
const grava = v => { const t = JSON.stringify(v); try { localStorage.setItem(K, t); } catch { } try { window.name = t; } catch { } };
const recado = le(() => localStorage.getItem(K)) || le(() => window.name) || { cap: 1 }, doEndereco = +(/^#cap([234])$/.exec(location.hash) || [])[1];
// Até que capítulo a história já chegou neste aparelho, somando os três jogos salvos. Só conta o que foi jogado de verdade
// (quem começava direto num capítulo ganhava os anteriores prontos, sem o que se ganha andando por eles). Uma vez aberto, fica.
export function liberado() {
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, feito = c => c?.etapa >= 8 && !!(c.vida || c.cad?.length); let n = +ler('fiapo2-aberto') || 1; const era = n;
  for (const q of [1, 2, 3]) { const s = ler('fiapo2-save-' + q); if (!s) continue; if (feito(s)) n = Math.max(n, 2); if (feito(s.c2)) n = Math.max(n, 3); if (feito(s.c3)) n = Math.max(n, s.c4?.museu || s.c4?.etapa >= 5 ? 4 : 3); }
  if (n > era) try { localStorage.setItem('fiapo2-aberto', n); } catch { } return n;
}
const noEndereco = doEndereco && (doEndereco === recado.cap || doEndereco <= liberado()) ? doEndereco : 0;
export const CAP = noEndereco || ([2, 3, 4].includes(recado.cap) ? recado.cap : 1);
export const IR = recado.ir || null; if (IR) grava({ cap: CAP }); // o pedido de começar vale uma vez só
export function irPara(cap, ir) { grava({ cap, ir }); try { localStorage.setItem('fiapo2-direto', '1'); } catch { } if (doEndereco) history.replaceState(null, '', location.pathname + location.search); location.reload(); }
