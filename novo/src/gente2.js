// O povo do Recife do Assobio: quem mora nas palafitas e quem estava preso dentro do Coro.
import { NARA } from './pecas.js';
const G = v => ({ ...NARA, chapeu: '', lenco: null, corSob: null, ...v });
export const GENTE2 = {
  nonato: G({ nome: 'Noronha', pele: '#a8714f', olho: '#5a3a22', tamOlho: .84, cilio: 0, sob: 2, cabelo: 'curto', corCabelo: '#f4f0f6', chapeu: 'palha', rosto: 'barba', roupa: 'jardineira', corRoupa: '#2f6fae', corDetalhe: '#f2e2c0', sapato: 'galocha', corSapato: '#e0a43a', cab: .95, corpo: .024 }),
  marilu: G({ nome: 'Jaci', pele: '#8c5a3f', olho: '#3f8f7a', cabelo: 'trancas', corCabelo: '#2c1c22', corRoupa: '#ff7a5a', est: 3, esc: 5, corDetalhe: '#7fe0d0', sapato: 'descalco', cab: 1.05 }),
  socorro: G({ nome: 'Nilda', pele: '#9a6446', olho: '#6a3f1e', tamOlho: .92, cabelo: 'coque', corCabelo: '#3a2430', roupa: 'carimbo', corRoupa: '#1fa08c', corDetalhe: '#ffd257', chapeu: 'flores', sapato: 'sandalia', cab: .97, corpo: .035 }),
  dico: G({ nome: 'Zeca', pele: '#6f4532', olho: '#2f2320', cilio: 0, cabelo: 'black', corCabelo: '#1f161c', roupa: 'jardineira', corRoupa: '#f0a32a', est: 0, sapato: 'descalco', cab: 1.03 }),
  damiao: G({ nome: 'Abelardo', pele: '#7d4e38', olho: '#30527a', tamOlho: .85, cilio: 0, sob: 2, cabelo: 'curto', corCabelo: '#4a4450', chapeu: 'boto', rosto: 'bigode', roupa: 'terno', corRoupa: '#2c3f7a', corDetalhe: '#ffd257', sapato: 'galocha', cab: .96, corpo: .04 }),
  anaflor: G({ nome: 'Coralina', pele: '#c08a68', olho: '#3f8f4a', cabelo: 'cachos', corCabelo: '#8a3f26', chapeu: 'flores', corRoupa: '#e85a8c', est: 1, esc: 2.6, corDetalhe: '#ffe9b0', sapato: 'sandalia', cab: .99 }),
  nina: G({ nome: 'Bebel', pele: '#a5704e', olho: '#6a4fb0', cabelo: 'chanel', corCabelo: '#241a30', corRoupa: '#6fb8f0', est: 3, esc: 4, corDetalhe: '#ffffff', sapato: 'descalco', cab: 1.08 }),
};
export async function carregarGente2(gente, leve, quem = Object.keys(GENTE2)) { for (const id of quem) { const p = await gente.novo(GENTE2[id], leve); p.id = id; gente[id] = p; } }
