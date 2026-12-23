# Fiapo: O Fio do Mundo

Aventura 3D de plataforma e luta para celular, com sessões curtas. O mundo inteiro é feito de pano, linha, botão e madeira.
O que está marcado **[demo]** já existe em `novo/`; o resto é plano.

## A história

Muitas ilhas flutuam no mar, presas umas às outras pelos **Fios do Mundo**. Quem costurava os fios era **Aurélia**. Ela sumiu, e na noite em que o primeiro fio foi cortado a boneca **Brisa** acordou na praia de Maré Alta.

- **Começo:** quem corta os fios é **Ravi**, antigo aprendiz de Aurélia. O fio é feito de lembrança, e cada ponto custou a memória de alguém. A irmã dele, **Ilma**, foi esquecida por todos, menos por ele.
- **Meio:** o remendo no peito de Brisa é do vestido de Ilma. Ela não sumiu: está guardada em Brisa. Quem enganou Ravi foi **o Novelo**, a coisa no fundo do mar que engole cada fio cortado.
- **Fim:** Brisa e Ravi entram juntos no Novelo. A escolha é costurar o mundo de um jeito novo, em que lembrar é dividido entre todos e ninguém é apagado.

Tema: remendar não é esconder o rasgo.

## Personagens

| Quem | Papel | Roupa e forma |
|---|---|---|
| **Brisa** [demo] | Heroína, boneca de pano | Vestido lilás com remendo de coração, laço, cabelo longo que balança, cachecol amarelo |
| **Dona Celeste** [demo] | Dá a agulha e a sombrinha; troca roupas por fuxico | Óculos dourados, coque, xale de tricô, vestido de chita |
| **Bento** [demo] | Neto de Celeste, primeira missão | Boné verde-água virado para trás, jardineira laranja, sempre atrás de uma bola |
| **Tomé** [demo] | Faroleiro, conta o segredo do fio | Barba branca, capa e chapéu de chuva amarelos |
| **Nuvem** [demo] | Pônei alado de lã, leva para a próxima fase | Crina colorida |
| **Zefa Rendeira** | Fase 3, ensina a renda | A desenhar |

Traço de desenho animado: contorno de tinta, cor chapada com sombra seca, cabeça grande, corpo fino e olhos enormes. O cenário continua macio, de pano. Todos têm corpo inteiro animado e rosto vivo: piscam, seguem quem está perto com os olhos e mexem a boca ao falar. Brisa se espreguiça, procura e dança quando fica parada, e festeja quando ganha algo.

Roupas de Brisa [demo]: Lilás de Aurélia, Chita Vermelha, Renda do Mar, Noite de São João, Fio de Ouro (com os 5 botões dourados).

### Vilões

- **Retalho** [demo]: pano com raiva; avisa com `!!` antes de bater.
- **Traça** [demo]: voa e mergulha.
- **Ravi, o Corta-Fios** [demo]: chefe da fase 1, em três partes. Usa combo, investida e salto com onda no chão. Quando sobe no carretel, chove agulha e só a LINHA derruba ele.
- **Retalho do Sino Grande**, **Rainha Traça**, **Guardião do Canteiro**, **O Novelo**: chefes das próximas fases.

## Como se joga [demo]

| Ação | Celular | Teclado |
|---|---|---|
| Andar | Arrastar no lado esquerdo | WASD ou setas |
| Olhar | Arrastar no lado direito | Mouse |
| Pular, pulo duplo | Botão azul | Espaço |
| Planar | Segurar o pulo no ar | Segurar Espaço |
| Atacar | Botão laranja; no ar, mergulho | Clique ou J |
| Esquivar | Botão verde | Shift |
| Linha | Botão rosa, quando acende | L ou Q |
| Falar, abrir | Botão que aparece na tela | E |

**Física.** A queda é mais pesada que a subida (36 contra 23 m/s²), soltar o pulo cedo faz um pulo baixo, e há uma pequena tolerância ao sair da borda (0,13 s) e ao apertar o pulo antes de tocar o chão (0,15 s). A linha é um pêndulo: soltar na subida guarda a velocidade. A sombrinha desce devagar e sobe nas colunas de vento. Tambores jogam para cima, e plataformas levam quem está nelas.

**Luta.** Três golpes em sequência, mira automática no inimigo próximo, esquiva que atravessa o ataque. Todo ataque inimigo avisa antes, na pose ou no chão.

**Ciclo.** Explorar, juntar fuxicos, comprar roupa ou melhoria na barraca, abrir um caminho novo, enfrentar o chefe.

## Interface

Céu azul-claro, painéis brancos inclinados, laranja e amarelo para a ação principal, verde-limão para o que está escolhido. Vida e fuxicos à esquerda, objetivo no centro, minimapa e pausa à direita. Os botões ficam no arco do polegar, com o ataque maior que os outros. O botão da linha só acende quando há onde prender. Funciona deitado e em pé.

## As seis fases

| # | Fase | Ideia central | Novo poder | Chefe |
|---|---|---|---|---|
| 1 | **Vila de Maré Alta** [demo] | Vila aberta com três desafios em qualquer ordem | Agulha, sombrinha, linha | Ravi |
| 2 | **Recife das Vozes** | Névoa que sobe e desce; sinos a seguram | Sino de bolso | Retalho do Sino Grande |
| 3 | **Sertão de Renda** | Dunas de renda e redemoinhos | Renda: ponte curta no ar | Rainha Traça |
| 4 | **Jardim Submerso** | Descer por cordas com gravidade leve | Botão pesado: afunda e quebra | Guardião do Canteiro |
| 5 | **Cidade dos Carretéis** | Engrenagens, esteiras e teares | Ravi luta ao lado | Mestre Tear |
| 6 | **A Costura Final** | Subida em espiral dentro do Novelo | Todos juntos | O Novelo |

Cada fase apresenta uma ideia em lugar seguro, usa a ideia com risco, mistura com o que já se sabe e cobra tudo no chefe.

### Fase 1, passo a passo [demo]

1. **Praia:** andar e pular. Bento avisa do fio cortado.
2. **Praça:** Celeste entrega a agulha e os retalhos atacam: primeira luta.
3. **Três Fios de Cor**, em qualquer ordem:
   - *Vermelho, moinho:* tambor, coluna de vento, plataforma móvel (altura).
   - *Azul, píer:* balançar na linha sobre a água (embalo).
   - *Amarelo, bosque dos ipês:* ondas de inimigos (luta).
4. **Farol:** com os três fios, Tomé acende a luz e a ponte se costura.
5. **Ilha das Tesouras:** Ravi, em três partes. Depois da luta ele reconhece o remendo.
6. **Partida:** Nuvem chega e o fio aponta para o Recife.

Extras: 5 botões de ouro, baús, telhados e uma ilhota.

**Brinquedos infláveis** (opcionais, empurram e não tiram vida):
- *Escorregador:* do platô do moinho até a praça. Dá para desviar para os lados e pular no meio.
- *Circuito da Feira*, no campo leste: almofadas, ponte com três bolas que balançam, gira-gira com duas barras e o arco final, que guarda o melhor tempo.
- *Bolas soltas:* chutar, bater ou quicar em cima.

## Rumo do projeto

1. **Agora:** testar a demo em celular real e ajustar controle, câmera e desempenho.
2. **Fase 2 e fase 3**, com os novos poderes.
3. **Fases 4 a 6** e o final.
4. **Acabamento:** trilha gravada, vozes curtas, conquistas, tamanho de texto e modo canhoto.

## Mapa do código

`src/jogo.js` laço principal e câmera · `heroi.js` física e golpes · `fisica.js` colisões e vento · `mapa.js` relevo · `cenario.js` vila, mar e plantas · `historia.js` missões, falas e fases · `inimigos.js` e `chefe.js` · `hud.js` controles e telas · `materiais.js` e `estampas.js` tecidos · `personagens.js` corpos, cabelo e roupas · `rosto.js` olhos, boca e expressões · `moradores.js` rotina dos moradores · `brinquedos.js` escorregador, circuito e bolas · `som.js` música e efeitos.

`ferramentas/modelos.py` esculpe o cenário, `bonecos.py` esculpe os personagens no esqueleto, `gerar-apk.sh` monta o APK e `pagina-unica.js` junta tudo numa página só.

**Interface:** tudo parece costurado (pano creme, pesponto, botões de roupa). Menu com Brisa ao vivo; na pausa e na mochila a câmera vira para ela e o painel fica do outro lado. Começar um jogo novo com outro salvo pede confirmação.
