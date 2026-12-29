// Descobre em que aparelho o jogo está rodando e escolhe os gráficos e o ritmo de quadros.
// No "Automático", o jogo ainda mede a si mesmo enquanto se joga e troca de nível se for preciso (jogo.js).
const toque = matchMedia('(pointer:coarse)').matches, ua = navigator.userAgent;
export const APP = location.protocol === 'jogo:' || /\bwv\b|appassets/.test(ua + location.host) || !!window.Android; // arquivos no próprio aparelho: abrir os pesados não custa nada
let placa = null;
export function gpu() {
  if (placa !== null) return placa; placa = '';
  try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); placa = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''; g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { } return placa;
}
export function nivelIdeal() {
  const g = gpu(), mem = navigator.deviceMemory || (toque ? 4 : 8), nuc = navigator.hardwareConcurrency || 4; let m;
  if (/SwiftShader|llvmpipe|Basic Render|Software/i.test(g)) return 'leve';
  if (/iPhone|iPad|Apple GPU/.test(g + ua) && (toque || /Mobile/.test(ua)) || /iPad/.test(ua)) return nuc >= 6 ? 'lindo' : 'medio';
  if ((m = g.match(/Adreno\D*(\d{3})/i))) return +m[1] >= 730 ? 'lindo' : +m[1] >= 618 ? 'medio' : 'leve';
  if ((m = g.match(/Mali-G(\d+)/i))) { const n = +m[1], serie = n >= 100 ? n : n * 10; return serie >= 715 ? 'lindo' : n === 57 || n === 68 || n >= 76 && n < 100 || n >= 610 ? 'medio' : 'leve'; }
  if (/Mali|PowerVR|Adreno|Tegra/i.test(g)) return /Xclipse/i.test(g) ? 'lindo' : 'leve'; if (/Xclipse|Immortalis/i.test(g)) return 'lindo';
  if (toque) return mem <= 3 || nuc <= 4 ? 'leve' : 'medio';
  if (/NVIDIA|GeForce|RTX|GTX|Radeon RX|Radeon Pro|Arc|Apple M|Radeon\(TM\) RX/i.test(g)) return 'lindo';
  if (/Intel|Radeon|Vega|AMD|Apple/i.test(g)) return /HD Graphics|\bUHD\b|GMA|Radeon(?:\(TM\))? (?:HD|R[2-7])\b/.test(g) ? 'leve' : 'medio'; // Iris Xe e Radeon novos aguentam o médio; o resto começa leve
  return mem <= 4 ? 'leve' : 'medio';
}
// Ritmo: mede de quanto em quanto tempo a tela pede um quadro e pula os que sobram. Tela de 120 Hz num celular
// desenharia o dobro para nada, com o aparelho esquentando. Só pula em múltiplos inteiros, para não engasgar.
export class Ritmo {
  constructor() { this.d = []; this.hz = 60; this.k = 0; }
  // devolve true se este quadro deve ser desenhado
  vez(ms, alvo) {
    const q = ms - (this.ult ?? ms); this.ult = ms; if (q > 3 && q < 100) { this.d.push(q); if (this.d.length >= 40) { this.d.sort((a, b) => a - b); this.hz = 1000 / this.d[8]; this.d.length = 0; } }
    const n = alvo ? Math.max(1, Math.floor(this.hz / alvo + .12)) : 1; return ++this.k % n === 0;
  }
}
export const alvoFps = o => o === '30' ? 30 : o === 'livre' ? 0 : toque ? 60 : 0;
export const NOMES = ['leve', 'medio', 'lindo', 'maximo'];
// Quanto um quadro pode custar (ms) na medição do carregamento. Sobra um tanto para brigas e lugares cheios:
// no computador a mira é passar de 100 quadros por segundo; no celular, 60 firmes sem esquentar.
export const FOLGA = toque ? 11.5 : 9.5;
// Dado o tempo com a imagem inteira e com ela reduzida, qual tamanho cabe no orçamento? (parte do custo não depende dos pontos)
export function escalaPara(cheia, menor, e, alvo) { const b = Math.max(0, (cheia - menor) / (1 - e * e)), a = Math.max(0, cheia - b); return b < .2 || a >= alvo ? (cheia <= alvo ? 1 : 0) : Math.min(1, Math.sqrt((alvo - a) / b)); }
