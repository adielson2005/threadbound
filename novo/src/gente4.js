// A Curadora do Museu de Vidro: Aurora, irmã da vó Filó. De coque branco, casaco comprido e luvas.
import { NARA } from './pecas.js';
const G = v => ({ ...NARA, chapeu: '', lenco: null, corSob: null, ...v });
export const GENTE4 = {
  ilma: G({ nome: 'Aurora', pele: '#c9926e', olho: '#7a5fd0', tamOlho: .88, sob: 1, cabelo: 'coque', corCabelo: '#f8f4fc', rosto: 'oculos', corRosto: '#e0a848', roupa: 'detetive', corRoupa: '#4a3f8f', corDetalhe: '#ffe2a8', sapato: 'bota', corSapato: '#2c2450', lenco: '#b9e6f4', cab: .97, corpo: .012 }),
};
// os reflexos da luta são a mesma pessoa, em versão leve
export async function carregarGente4(gente, leve, reflexos = true) { for (const [id, r] of [['ilma', 'ilma'], ...(reflexos ? [['ilma', 'reflexo1'], ['ilma', 'reflexo2']] : [])]) { const p = await gente.novo(GENTE4[id], leve || id !== r); p.id = r; gente[r] = p; } }
