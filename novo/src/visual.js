// O que dá para vestir: skins, cabelos, chapéus, rastros, sombrinhas e espadas; quanto custa e como fica.
import * as THREE from 'three';
import { NARA, existe } from './pecas.js';
import { geometria } from './modelos.js';
const VEST = { roupa: 'vestido', corRoupa: null, corDetalhe: null, est: null, esc: 5, sapato: 'bota', corSapato: null, chapeu: 'laco', corChapeu: null, corFita: null, rosto: '', costas: '', lenco: '#ffc62e' };
const tom = c => ({ corDetalhe: c, corSapato: c, corFita: c });
// v: o que muda no visual; preco -1 = só achando as cinco luas; missao = também se ganha do Noel
export const ROUPAS = {
  // "lilas" é o nome antigo da roupa do começo, guardado nos jogos salvos
  lilas: { nome: 'Detetive', d: 'Casaco, cinto, lupa e um lápis no chapéu. A roupa da agência.', preco: 0, v: { roupa: 'detetive', chapeu: 'detetive', lenco: '#2b49b8' } },
  vestido: { nome: 'Vestido Lilás', d: 'Para quando a detetive está de folga.', preco: 0, v: {} },
  chita: { nome: 'Chita Vermelha', d: 'Flor por todo lado.', preco: 15, v: { corRoupa: '#d8203f', est: 1, esc: 2.6, ...tom('#ffc62e'), lenco: '#2f9f6a' } },
  mar: { nome: 'Onda do Mar', d: 'Azul de dia sem nuvem.', preco: 20, v: { corRoupa: '#1f83c4', est: 3, esc: 5, ...tom('#ffffff'), lenco: '#ff7a5a' } },
  moletom: { nome: 'Moletom da Vila', d: 'Capuz, bolso e uma estrela no peito.', preco: 20, v: { roupa: 'moletom', sapato: 'tenis', chapeu: 'bone', corChapeu: '#ee5a3a', lenco: null } },
  junina: { nome: 'Noite de São João', d: 'Xadrez de quem dança quadrilha.', preco: 25, v: { corRoupa: '#f0842a', est: 2, esc: 4.5, ...tom('#6b4aa0'), chapeu: 'palha', lenco: '#6b4aa0' } },
  jardim: { nome: 'Jardineira', d: 'Boa para mexer na terra.', preco: 25, v: { roupa: 'jardineira', sapato: 'galocha', chapeu: 'palha', lenco: null } },
  carimbo: { nome: 'Saia de Carimbó', d: 'Gira e a saia abre inteira.', preco: 35, v: { roupa: 'carimbo', sapato: 'descalco', chapeu: 'flores', lenco: null } },
  marajo: { nome: 'Marajoara', d: 'Desenhos da cerâmica da ilha de Marajó.', preco: 40, v: { corRoupa: '#b5482a', est: 16, esc: 2.6, ...tom('#3a2024'), sapato: 'sandalia', chapeu: 'flores', lenco: '#f0a63a' } },
  onca: { nome: 'Onça-Pintada', d: 'Até as orelhas.', preco: 40, v: { corRoupa: '#f0a63a', est: 17, esc: 3.2, ...tom('#5a2f1c'), chapeu: 'onca', lenco: '#5a2f1c' } },
  saci: { nome: 'Saci Serelepe', d: 'Gorro vermelho e pé no chão.', preco: 45, v: { roupa: 'jardineira', corRoupa: '#d8203f', est: 0, esc: 5, sapato: 'descalco', chapeu: 'saci', lenco: null } },
  arraial: { nome: 'Arraial de Fitas', d: 'O chapéu de fitas dos cortejos de Belém.', preco: 50, v: { roupa: 'carimbo', corRoupa: '#1f6fd0', est: 15, esc: 3.4, corDetalhe: '#ffc62e', sapato: 'sandalia', chapeu: 'fitas', lenco: null } },
  cangaceira: { nome: 'Cangaceira', d: 'Couro, moeda e estrela na testa.', preco: 50, v: { roupa: 'cangaceira', sapato: 'sandalia', chapeu: 'cangaco', lenco: '#d8283a' } },
  boto: { nome: 'Terno do Boto', d: 'Tira o chapéu? Nunca.', preco: 55, v: { roupa: 'terno', sapato: 'tenis', corSapato: '#fffaf0', chapeu: 'boto', lenco: null } },
  noel: { nome: 'Roupa de Papai Noel', d: 'Quente até na Ilha do Arrepio.', preco: 60, missao: true, v: { roupa: 'noel', sapato: 'natal', chapeu: 'gorro', lenco: '#3f8f56' } },
  astro: { nome: 'Astronauta', d: 'Para quem quer devolver a estrela na mão.', preco: 70, v: { roupa: 'astronauta', sapato: 'galocha', corSapato: '#f4f2fb', chapeu: 'capacete', lenco: null } },
  ouro: { nome: 'Luar de Ouro', d: 'Só para quem achou as cinco luas.', preco: -1, v: { corRoupa: '#f2b01e', est: 15, esc: 3, ...tom('#b3123b'), chapeu: 'coroa', lenco: '#b3123b' } },
  perola: { nome: 'Madrepérola', d: 'Só para quem achou as cinco pérolas do recife.', preco: -2, v: { corRoupa: '#f3e6f7', est: 3, esc: 3.4, ...tom('#7fd8d0'), chapeu: 'flores', lenco: '#ff9ac4' } },
  gibao: { nome: 'Gibão de Couro', d: 'Couro velho, linha nova. Só para quem achou os cinco fósseis.', preco: -3, v: { roupa: 'cangaceira', corRoupa: '#a8623a', est: 0, esc: 5, ...tom('#ffd257'), sapato: 'sandalia', chapeu: 'cangaco', corChapeu: '#8a4a2a', lenco: '#2b49b8' } },
  curadora: { nome: 'Casaco da Curadora', d: 'Emprestado da tia Aurora. Só para quem achou os cinco segundos.', preco: -4, v: { roupa: 'detetive', corRoupa: '#4a3f8f', est: 0, esc: 5, corDetalhe: '#ffe2a8', sapato: 'bota', corSapato: '#2c2450', chapeu: 'detetive', corChapeu: '#4a3f8f', lenco: '#b9e6f4' } },
};
export const CABELOS = { ondas: ['Ondas', 0], curto: ['Curto', 10], chanel: ['Chanel', 10], rabo: ['Rabo de cavalo', 12], trancas: ['Tranças', 15], coque: ['Coque', 12], cachos: ['Cachos', 15], black: ['Black power', 18], moicano: ['Moicano', 18] };
export const CHAPEUS = { laco: ['Laço', 0], detetive: ['Chapéu de detetive', 10], bone: ['Boné', 12], palha: ['Chapéu de palha', 12], flores: ['Coroa de flores', 15], onca: ['Orelhas de onça', 18], saci: ['Gorro do Saci', 18], boto: ['Chapéu do Boto', 20], cangaco: ['Chapéu de couro', 22], fitas: ['Chapéu de fitas', 25], gorro: ['Gorro de Natal', 20], capacete: ['Capacete', 28], coroa: ['Coroa', 40] };
export const SAPATOS = { bota: 'Botinha', tenis: 'Tênis', galocha: 'Galocha', sandalia: 'Sandália', natal: 'Bota de Natal', descalco: 'Descalço' }, ROSTOS_X = { oculos: 'Óculos', estrela: 'Óculos de estrela', barba: 'Barba', bigode: 'Bigode' }, COSTAS = { mochila: 'Mochila', asas: 'Asas', capa: 'Capa' };
export const TRAJES = { vestido: 'Vestido', detetive: 'Detetive', jardineira: 'Jardineira', carimbo: 'Carimbó', moletom: 'Moletom', cangaceira: 'Cangaceira', terno: 'Terno', astronauta: 'Astronauta', noel: 'Natal' };
export const RASTROS = {
  nada: { nome: 'Sem rastro', preco: 0 }, estrelas: { nome: 'Estrelinhas', preco: 20, cor: ['#ffd23f', '#fff3b0'], f: 1, up: .8, v: .5, e: .26 }, flores: { nome: 'Pétalas', preco: 20, cor: ['#ff8fc0', '#ffffff', '#ffd23f'], f: 2, up: 1, v: .7, e: .3, g: 2 }, bolhas: { nome: 'Bolhas', preco: 25, cor: ['#bff0ff', '#e8dcff'], f: 0, up: 1.6, v: .5, e: .34 }, folhas: { nome: 'Folhas', preco: 20, cor: ['#7cba55', '#e8762a', '#ffc13a'], f: 3, up: 1.2, v: 1.1, e: .3, g: 2.4 }, neve: { nome: 'Neve', preco: 25, cor: ['#ffffff', '#cfe8ff'], f: 1, up: .5, v: .6, e: .2, g: 1 }, fogo: { nome: 'Fagulhas', preco: 35, cor: ['#ff7a2a', '#ffd23f', '#ff3b2e'], f: 1, up: 2, v: .5, e: .3 }, arco: { nome: 'Arco-íris', preco: 50, cor: ['#ff4b4b', '#ff9a3c', '#ffe03c', '#4fd36a', '#3aa0ff', '#a06bff'], f: 0, up: .1, v: .12, e: .42, arco: true },
};
export const SOMBRINHAS = { frevo: ['Frevo', 0, null], melancia: ['Melancia', 20, ['#e8394a', '#2f9a4a', '#e8394a', '#2f9a4a']], praia: ['Praia', 20, ['#1f83c4', '#fffaf0', '#1f83c4', '#fffaf0']], algodao: ['Algodão-doce', 25, ['#ff9ac8', '#a9dcff', '#ffd0e6', '#c8b4ff']], sertao: ['Pôr do sol', 25, ['#ff7a3c', '#ffc62e', '#d6325a', '#8a4ac0']], noite: ['Noite estrelada', 30, ['#1c2466', '#ffd257', '#2f3f9c', '#1c2466']] };
export const ESPADAS = { estrela: ['Espada Centelha', 0, null, '#fff0c0'], rubi: ['Rubi', 20, '#ff6a7a', '#ff8a8a'], mata: ['Folha da mata', 20, '#7af0a0', '#a8ffb8'], gelo: ['Gelo do Arrepio', 25, '#a8d8ff', '#bfe8ff'], roxa: ['Trovão', 30, '#c49bff', '#d8b8ff'], ouro: ['Ouro velho', 45, '#ffd24a', '#ffe58a'] };
export const AJUDAS = { coracao: ['Coração extra', 'Mais um coração na vida máxima.', 30], espada: ['Espada polida', 'Golpes mais fortes.', 35], folego: ['Fôlego de boto', 'Nada o dobro do tempo em mar aberto.', 40], ima: ['Ímã de conchas', 'As conchas vêm de mais longe.', 40] };
const P0 = ['#e0452f', '#ffc62e', '#2f7fb8', '#4fae7a'].map(c => new THREE.Color(c)); const guardaS = {};
// troca as quatro cores dos gomos da sombrinha
export function copaDe(id) { const cs = SOMBRINHAS[id]?.[2], g0 = geometria('sombrinha'); if (!cs) return g0; if (guardaS[id]) return guardaS[id]; const g = g0.clone(), a = g0.attributes.aCor, n = new Uint8Array(a.count * 4), N = cs.map(c => new THREE.Color(c)), c = new THREE.Color(); for (let i = 0; i < a.count; i++) { c.setRGB(a.getX(i) ** 2, a.getY(i) ** 2, a.getZ(i) ** 2); let m = -1, md = .035; P0.forEach((p, k) => { const d = (p.r - c.r) ** 2 + (p.g - c.g) ** 2 + (p.b - c.b) ** 2; if (d < md) { md = d; m = k; } }); if (m >= 0) c.copy(N[m]); n[i * 4] = Math.sqrt(c.r) * 255; n[i * 4 + 1] = Math.sqrt(c.g) * 255; n[i * 4 + 2] = Math.sqrt(c.b) * 255; n[i * 4 + 3] = a.getW(i) * 255; } g.setAttribute('aCor', new THREE.BufferAttribute(n, 4, true)); return guardaS[id] = g; }
export const vestirSkin = (base, id) => ({ ...base, ...VEST, ...ROUPAS[id]?.v });
// visual final da pessoa que está sendo jogada: quem ela é + skin + cabelo, chapéu
export function visualDe(quem, roupa, v = {}) {
  const base = { ...NARA, ...quem }, L = roupa && roupa !== 'propria' && ROUPAS[roupa] ? vestirSkin(base, roupa) : base;
  if (v.cabelo && existe('cabelo', v.cabelo)) L.cabelo = v.cabelo; if (v.corCabelo) L.corCabelo = v.corCabelo; if (v.chapeu === 'nenhum') L.chapeu = ''; else if (v.chapeu) { L.chapeu = v.chapeu; L.corChapeu = L.corFita = null; } return L;
}
// os moradores em peças, para quando alguém resolve mudar a cara deles
export const GENTE = {
  bento: { nome: 'Juca', pele: '#b07c60', olho: '#a35a24', cilio: 0, sob: 2, cabelo: 'cachos', corCabelo: '#5a3324', chapeu: 'bone', roupa: 'jardineira', sapato: 'tenis', cab: 1.02, corpo: .008 },
  celeste: { nome: 'Filó', pele: '#a87459', olho: '#8a5226', tamOlho: .9, cabelo: 'coque', corCabelo: '#f0ebf5', chapeu: '', rosto: 'oculos', roupa: 'carimbo', sapato: 'sandalia', cab: .96, corpo: .028 },
  jatoba: { nome: 'Anselmo', pele: '#e6b698', olho: '#2f8fd0', tamOlho: .86, cilio: 0, sob: 2, cabelo: 'curto', corCabelo: '#fffaf2', chapeu: 'palha', rosto: 'barba', roupa: 'moletom', corRoupa: '#5cab52', sapato: 'galocha', corSapato: '#8a5636', cab: .95, corpo: .032 },
  noel: { nome: 'Noel', pele: '#d79a78', olho: '#3f8f56', tamOlho: .85, cilio: 0, sob: 2, cabelo: 'curto', corCabelo: '#fffaf2', chapeu: 'gorro', rosto: 'barba', roupa: 'terno', corRoupa: '#d8283a', corDetalhe: '#fffaf0', sapato: 'natal', cab: .96, corpo: .06 },
};
