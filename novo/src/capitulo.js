// Qual capítulo esta página mostra. Cada capítulo é um mundo separado: trocar grava um recado e
// recarrega o jogo já no mundo certo. Sem lugar para guardar, o recado vai no nome da janela.
const K = 'fiapo2-cap', le = f => { try { const v = JSON.parse(f()); return v && v.cap ? v : null; } catch { return null; } };
const grava = v => { const t = JSON.stringify(v); try { localStorage.setItem(K, t); } catch { } try { window.name = t; } catch { } };
const recado = le(() => localStorage.getItem(K)) || le(() => window.name) || { cap: 1 }, noEndereco = +(/^#cap([234])$/.exec(location.hash) || [])[1];
export const CAP = noEndereco || ([2, 3, 4].includes(recado.cap) ? recado.cap : 1);
export const IR = recado.ir || null; if (IR) grava({ cap: CAP }); // o pedido de começar vale uma vez só
export function irPara(cap, ir) { grava({ cap, ir }); try { localStorage.setItem('fiapo2-direto', '1'); } catch { } if (noEndereco) history.replaceState(null, '', location.pathname + location.search); location.reload(); }
