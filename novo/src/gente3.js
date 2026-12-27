// O povo da Vila Sem Letra, no Sertão dos Dois Ventos.
import { NARA } from './pecas.js';
const G = v => ({ ...NARA, chapeu: '', lenco: null, corSob: null, ...v });
export const GENTE3 = {
  zefa: G({ nome: 'Cota', pele: '#a06a48', olho: '#4a6fd0', tamOlho: .9, sob: 1, cabelo: 'coque', corCabelo: '#e6dfea', rosto: 'oculos', corRosto: '#2b49b8', corRoupa: '#fff0d2', est: 25, esc: 2.2, corDetalhe: '#d1503c', sapato: 'sandalia', lenco: '#2b49b8', cab: .97, corpo: .022 }),
  tonho: G({ nome: 'Firmino', pele: '#7d4e38', olho: '#3a2a22', tamOlho: .84, cilio: 0, sob: 2, cabelo: 'curto', corCabelo: '#2a1e22', chapeu: 'palha', rosto: 'bigode', roupa: 'jardineira', corRoupa: '#b5482a', corDetalhe: '#f3dfae', sapato: 'sandalia', lenco: '#d8283a', cab: .96, corpo: .018 }),
  quiteria: G({ nome: 'Betânia', pele: '#6f4532', olho: '#8a5226', tamOlho: .92, cabelo: 'black', corCabelo: '#1f161c', chapeu: 'flores', roupa: 'carimbo', corRoupa: '#e0702a', est: 16, esc: 2.6, corDetalhe: '#ffe2a8', sapato: 'sandalia', cab: .98, corpo: .03 }),
  biu: G({ nome: 'Tuca', pele: '#b07c58', olho: '#3f8f56', cilio: 0, sob: 1, cabelo: 'cachos', corCabelo: '#6b3a20', chapeu: 'cangaco', roupa: 'moletom', corRoupa: '#3f9f7a', est: 0, sapato: 'descalco', cab: 1.06 }),
};
export async function carregarGente3(gente, leve) { for (const id in GENTE3) { const p = await gente.novo(GENTE3[id], leve); p.id = id; gente[id] = p; } }
