// Os oito capítulos em dois jogos: a Parte I (1 a 4) salva Beira-Céu; a Parte II (5 a 8) salva os outros lugares.
// n, parte, nome do lugar, o caso, cor e resumo. pronto = dá para jogar.
export const PARTES = { 1: 'Quem Roubou a Noite?', 2: 'Quem Roubou o Amanhã?' };
export const FASES = [
  { n: 1, parte: 1, pronto: true, nome: 'Beira-Céu', sub: 'A cidade sem noite', cor: '#4fb7e8', livre: true, d: 'Roubaram as estrelas que seguram a cidade no céu. Todas, numa noite só. Siga as pistas antes que Beira-Céu desça de vez.' },
  { n: 2, parte: 1, pronto: true, nome: 'Recife do Assobio', sub: 'As vozes no fundo do mar', cor: '#37b7a5', d: 'Uma névoa fechou o mar e roubou as vozes. E, lá de dentro, alguém assobia o sinal secreto da vó Filó.' },
  { n: 3, parte: 1, pronto: true, nome: 'Sertão dos Dois Ventos', sub: 'A cidade sem letras', cor: '#f08a3c', d: 'As letras estão sumindo de tudo: placa, carta e livro. E a encomenda do roubo parece ter o nome da Nara.' },
  { n: 4, parte: 1, pronto: true, nome: 'O Museu de Vidro', sub: 'O caso da cidade que sumiu', cor: '#7b6be0', d: 'Nara volta para casa, e a casa não está mais lá. Roubaram Beira-Céu inteira. A Curadora espera no fundo do mar.' },
  { n: 5, parte: 2, nome: 'Cidade dos Relógios', sub: 'O caso das horas', cor: '#d6325a', d: 'Uma cidade presa nas cinco da tarde, e um ladrão arrependido como parceiro.' },
  { n: 6, parte: 2, nome: 'Ladeira das Cores', sub: 'O caso das cores', cor: '#e2762a', d: 'O carnaval mais bonito do mundo amanheceu cinza.' },
  { n: 7, parte: 2, nome: 'Mata do Sono Solto', sub: 'O caso dos sonhos', cor: '#3f8f56', d: 'Ninguém sonha mais. E a mata está cheia de sonhos sem dono.' },
  { n: 8, parte: 2, nome: 'O Museu de Tudo', sub: 'O caso do amanhã', cor: '#f2b01e', d: 'Roubaram o dia seguinte. E só uma pessoa sabia de tudo, o tempo todo.' },
];
