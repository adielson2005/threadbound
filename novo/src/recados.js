// Os recados ligam os dois capítulos: cada morador de Maré Alta sente falta de alguém que a névoa levou,
// e manda uma lembrança. No Recife, a lembrança certa devolve o nome de quem mandou.
// J.H.rec guarda 1 (está com Nara) ou 2 (entregue).
export const RECADOS = [
  { de: 'joaquim', quem: 'Joaquim', para: 'Nina', n: 'Pãozinho de baleia', pede: ['Toda manhã eu faço um pãozinho em forma de baleia. Ninguém pede. Eu faço assim mesmo.', 'Leva este com você? Se alguém abrir um sorriso quando olhar para ele, me conta quem é.'], chega: 'O pãozinho do meu PAI! Olha, a baleia está sorrindo. O Joaquim sempre faz ela sorrindo!', sem: 'Meu pai! Eu lembrei! É o JOAQUIM, ele faz pão em forma de baleia!' },
  { de: 'raimundo', quem: 'Seu Raimundo', para: 'Damião', n: 'Apito de latão', pede: ['Uma vez eu perdi a hora, e o navio saiu sem mim. Entrou na névoa e nunca mais voltou.', 'Fiquei com o apito do capitão, só não lembro mais o nome dele. Entrega por mim?'], chega: 'Meu apito! O Raimundo guardou esse tempo todo? Atrasado, dorminhoco... e o melhor marinheiro que eu já tive.', sem: 'O Raimundo! Aquele atrasado perdeu a hora do embarque e se salvou. Que sorte a dele!' },
  { de: 'jatoba', quem: 'Jatobá', para: 'Ana Flor', n: 'Semente de ipê', pede: ['A árvore floresceu, e eu virei para o lado para mostrar a alguém. Não tinha ninguém.', 'Leva esta semente. Se achar quem saiba plantar até no fundo do mar, é dela.'], chega: 'Uma semente de ipê, embrulhada em folha. Só meu pai embrulha assim! Ele cuida de uma árvore enorme. É o JATOBÁ!', sem: 'Meu pai cuida de uma árvore enorme, lá em terra. JATOBÁ! Ele deve estar tão velhinho.' },
  { de: 'dandara', quem: 'Dandara', para: 'Dico', n: 'Fita de carimbó', pede: ['Eu danço, e o meu pé fica esperando um tambor que não vem.', 'Amarra esta fita no primeiro tambor que você ouvir. Quem tocar vai entender.'], chega: 'Essa fita é da minha irmã! Eu toco e ela dança! Dan... DANDARA! O nome voltou no ritmo!' },
  { de: 'iracema', quem: 'Iracema', para: 'Marilu', n: 'Vasinho das onças', pede: ['Eu pinto sempre duas onças, uma do lado da outra. Uma sou eu. E a outra?', 'Leva este vasinho. Vai que a outra onça está lá, esperando.'], chega: 'Duas onças! Meu avô chamava a gente assim: onça e oncinha. A oncinha sou eu! A Iracema é minha IRMÃ!' },
  { de: 'teo', quem: 'Téo', para: 'Socorro', n: 'Colher mordida', pede: ['Liguei a máquina de lembrar! Ela só disse uma coisa: FALTA A TIA. Que tia?', 'Achei esta colher de pau na gaveta, toda mordida. Deve ser pista. Leva?'], chega: 'Minha colher! Quem mordeu o cabo foi o Téo, meu sobrinho, quando nasceu o primeiro dente. Ai, meu menino...' },
];
export const TODOS = Object.fromEntries(RECADOS.map(r => [r.de, 1]));
export const conta = (rec, n = 1) => RECADOS.filter(r => (rec?.[r.de] || 0) >= n).length;
export const paraQuem = nome => RECADOS.find(r => r.para === nome);
export const deQuem = id => RECADOS.find(r => r.de === id);
