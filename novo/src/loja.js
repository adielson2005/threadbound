// Ateliê Ponto Cruz (loja de skins) e o criador de personagens. As duas telas provam tudo ao vivo na
// própria heroína: tocar numa peça já veste, o botão embaixo compra, usa ou guarda.
import { ROUPAS, CABELOS, CHAPEUS, SAPATOS, ROSTOS_X, COSTAS, TRAJES, RASTROS, SOMBRINHAS, ESPADAS, AJUDAS, GENTE, visualDe, vestirSkin } from './visual.js';
import { NARA, PELES, CORES_CABELO, CORES, OLHOS, ESTAMPAS, icone } from './pecas.js';
import { som } from './som.js';
import { CAP } from './capitulo.js';
const $ = s => document.querySelector(s), limpo = t => t.replace(/[<>&"']/g, '').slice(0, 12), sorte = L => L[Math.random() * L.length | 0];
const ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`, fig = id => { const p = icone(id); return `<i style="background-position:${p[0]}% ${p[1]}%"></i>`; };
export function criarLoja(J, guarda) {
  const h = J.heroi, H = J.H, hud = J.hud; document.documentElement.style.setProperty('--icones', `url(${window.__DADOS ? 'data:image/webp;base64,' + window.__DADOS['icones.webp'] : new URL('../dados/icones.webp', import.meta.url).href})`);
  // --- turma: quem já foi criado ou mudado; vale para as três vagas ---
  const T = J.turma = { livre: false, quem: null, L: [], ed: {}, ...guarda.ler('fiapo2-turma') }; const grava = () => guarda.por('fiapo2-turma', { livre: T.livre, quem: T.quem, L: T.L, ed: T.ed });
  T.atual = () => T.L.find(p => p.id === T.quem) || null; T.nome = () => T.atual()?.nome || 'Nara'; T.abrir = () => { if (T.livre) return false; T.livre = true; grava(); rotulos(); return true; };
  J.vestir = (roupa = H.roupa, prova = {}) => { const v = { ...H.visual, ...prova }, L = visualDe(T.atual()?.look || T.ed.nara, roupa, v); J.nara.montar(L); h.armas(v.espada, v.sombrinha); h.rastro = v.rastro || 'nada'; };
  J.aplicarGente = () => { for (const id in GENTE) { const P = J.gente[id]; if (!P) continue; if (T.ed[id]) P.montar(T.ed[id]); else if (P.visual) { P.visual = null; P.restaurar(); } } J.povo?.refazer(); };
  // --- loja ---
  const CAT = {
    roupa: { n: 'Roupas', L: () => [...(T.atual() || T.ed.nara ? [['propria', { nome: 'A própria roupa', d: 'A que você escolheu no criador.', preco: 0 }]] : []), ...Object.entries(ROUPAS)], ic: k => k === 'propria' ? 'skin/lilas' : 'skin/' + k },
    cabelo: { n: 'Cabelo', L: () => [['', { nome: 'De sempre', d: 'O cabelo de todo dia.', preco: 0 }], ...Object.entries(CABELOS).map(([k, [nome, preco]]) => [k, { nome, preco, d: 'Combina com qualquer roupa.' }])], ic: k => 'cabelo/' + (k || (T.atual()?.look || T.ed.nara || NARA).cabelo || 'ondas') },
    chapeu: { n: 'Chapéus', L: () => [['', { nome: 'Da roupa', d: 'Usa o que vem com a roupa.', preco: 0 }], ['nenhum', { nome: 'Sem chapéu', d: 'Cabelo no vento.', preco: 0 }], ...Object.entries(CHAPEUS).map(([k, [nome, preco]]) => [k, { nome, preco, d: 'Vai por cima de qualquer cabelo.' }])], ic: k => k === 'nenhum' ? 'rastro/nada' : k ? 'chapeu/' + k : 'skin/' + (ROUPAS[H.roupa] ? H.roupa : 'lilas') },
    rastro: { n: 'Rastros', L: () => Object.entries(RASTROS).map(([k, r]) => [k, { ...r, d: k === 'nada' ? 'Só poeira.' : 'Aparece quando ela corre e pula.' }]), ic: k => 'rastro/' + k },
    sombrinha: { n: 'Sombrinhas', L: () => Object.entries(SOMBRINHAS).map(([k, [nome, preco]]) => [k, { nome, preco, d: 'Para descer planando.' }]), ic: k => 'sombrinha/' + k },
    espada: { n: 'Espadas', L: () => Object.entries(ESPADAS).map(([k, [nome, preco]]) => [k, { nome, preco, d: 'Muda a cor da lâmina e do golpe.' }]), ic: k => 'espada/' + k },
    ajuda: { n: 'Ajudas', L: () => Object.entries(AJUDAS).map(([k, [nome, d, preco]]) => [k, { nome, preco, d }]), ic: k => ({ coracao: 'cor', espada: 'esp', folego: 'gota', ima: 'con' })[k], simples: true },
  };
  const PADRAO = { roupa: 'lilas', cabelo: '', chapeu: '', rastro: 'nada', sombrinha: 'frevo', espada: 'estrela' };
  let aba = 'roupa', prova = null, fora = null, desconto = 1;
  const usa = k => k === 'roupa' ? H.roupa : k === 'ajuda' ? null : H.visual[k] || PADRAO[k], tem = (k, id, q) => k === 'ajuda' ? !!H.compras[id] : k === 'roupa' ? id === 'propria' || H.roupas.includes(id) : !q.preco || (H.tem[k] || []).includes(id), custo = q => q.preco > 0 ? Math.max(1, Math.round(q.preco * desconto)) : q.preco;
  const item = () => CAT[aba].L().find(([k]) => k === prova) || CAT[aba].L()[0];
  const veste = () => { h.mostra = aba === 'sombrinha' ? 'somb' : aba === 'espada' ? 'esp' : aba === 'rastro' ? 'rastro' : null; if (aba === 'ajuda') J.vestir(); else if (aba === 'roupa') J.vestir(prova, prova !== H.roupa ? { chapeu: H.visual.chapeu } : {}); else J.vestir(H.roupa, { [aba]: prova }); };
  const etiqueta = (k, id, q) => usa(k) === id ? 'em uso' : tem(k, id, q) ? '' : q.preco === -3 ? `${H.fosseis || 0}/5` : q.preco === -2 ? `${H.perolas || 0}/5` : q.preco < 0 ? `${ic('lua')}${H.luas}/5` : ic('con') + custo(q);
  function pinta(rola) {
    const e = $('#loja'), g = e.querySelector('.grade'), y = g.scrollTop, C = CAT[aba]; e.querySelector('.saldo').innerHTML = ic('con') + ' ' + H.conchas;
    e.querySelector('.abas2').innerHTML = Object.entries(CAT).map(([k, c]) => `<button data-aba="${k}" aria-selected="${k === aba}">${c.n}</button>`).join('');
    g.innerHTML = C.L().map(([id, q]) => `<button class="peca ${tem(aba, id, q) ? 'tem' : ''}" data-id="${id}" aria-pressed="${id === prova}">${C.simples ? `<i class="sim">${ic(C.ic(id))}</i>` : fig(C.ic(id))}<b>${q.nome}</b><em>${etiqueta(aba, id, q)}</em></button>`).join('') + (aba === 'cabelo' ? `<div class="cores"><button data-cor="" aria-pressed="${!H.visual.corCabelo}" aria-label="Cor natural" class="nat"></button>${CORES_CABELO.map(c => `<button data-cor="${c}" aria-pressed="${H.visual.corCabelo === c}" style="--c:${c}" aria-label="Cor"></button>`).join('')}</div>` : '');
    if (rola) { g.scrollTop = 0; e.querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); } else g.scrollTop = y;
    const [id, q] = item(), t = tem(aba, id, q), u = usa(aba) === id, falta = custo(q) - H.conchas; e.querySelector('.rod').innerHTML = `<div><b>${q.nome}</b><small>${!t && q.preco < 0 ? q.preco === -3 ? 'Ache os cinco fósseis do Sertão.' : q.preco === -2 ? 'Ache as cinco pérolas do Recife.' : 'Ache as cinco luas de ouro.' : !t && falta > 0 ? `Faltam ${falta} conchas.` : q.d}</small></div>${aba === 'ajuda' && t ? '<em>Comprado</em>' : u ? '<em>Em uso</em>' : t ? '<button class="p" data-ok>Usar</button>' : q.preco > 0 ? `<button class="p" data-ok ${falta > 0 ? 'disabled' : ''}>Comprar ${custo(q)}</button>` : ''}`;
  }
  const AJ = { coracao() { h.max++; h.vida = h.max; hud.vida(); }, espada() { h.dano++; }, folego() { }, ima() { } };
  function confirma() {
    const [id, q] = item(), k = aba; if (!tem(k, id, q)) { const c = custo(q); if (q.preco < 0 || H.conchas < c) return; H.conchas -= c; hud.conchas(H.conchas); if (k === 'ajuda') { H.compras[id] = 1; AJ[id](); } else if (k === 'roupa') H.roupas.push(id); else (H.tem[k] ??= []).push(id); som('item'); h.festejar(1.4); J.contar?.('compra', k); } else som('botao');
    if (k === 'roupa') { H.roupa = id; } else if (k !== 'ajuda') { H.visual[k] = id === PADRAO[k] ? undefined : id; } J.vestir(); J.salvar(); pinta(); }
  hud.loja = (onde = 'pausa') => { fora = onde === 'pausa' ? '#pausa' : null; desconto = onde === 'atelie' ? .8 : 1; J.estado = 'pausa'; J.C.zera(); aba = onde === 'barraca' ? 'ajuda' : 'roupa'; prova = usa(aba) ?? Object.keys(AJUDAS)[0]; $('#loja h2').textContent = onde === 'atelie' ? 'Ateliê Ponto Cruz' : onde === 'barraca' ? CAP === 3 ? J.H.npcs['Quitéria'] ? 'Casa da Quitéria' : 'Casa de Potes' : 'Barraca d' + (J.H.npcs.Socorro ? 'a Socorro' : 'a Celeste') : 'Guarda-roupa'; hud.tela('#loja'); veste(); pinta(true); if (desconto < 1) hud.dica?.('No Ateliê tudo sai 20% mais barato.'); };
  hud.fecharLoja = () => { h.mostra = null; J.vestir(); if (fora) hud.tela(fora); else { hud.tela(null); J.estado = 'jogo'; } };
  $('#loja').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.aba) { som('botao'); aba = b.dataset.aba; prova = usa(aba) ?? Object.keys(AJUDAS)[0]; veste(); pinta(true); } else if (b.dataset.id !== undefined) { som('botao'); prova = b.dataset.id; veste(); pinta(); if (aba !== 'ajuda') h.festejar?.(.7); } else if (b.dataset.cor !== undefined) { som('botao'); H.visual.corCabelo = b.dataset.cor || undefined; veste(); pinta(); J.salvar(); } else if (b.dataset.ok !== undefined) confirma(); });
  // --- criador ---
  const FIXOS = [['nara', 'Nara'], ...Object.entries(GENTE).map(([k, g]) => [k, g.nome])], MAX = 6; let ed = null, sec = 'corpo', volta = '#menu';
  const base = id => id === 'nara' ? { ...vestirSkin(NARA, 'lilas') } : { ...NARA, lenco: null, ...GENTE[id] };
  const op = (o, vazio) => [...(vazio ? [['', vazio]] : []), ...Object.entries(o)].map(([k, n]) => [k, Array.isArray(n) ? n[0] : n]);
  const SEC = {
    corpo: ['Corpo', [['cor', 'pele', 'Pele', PELES], ['reg', 'alt', 'Altura', .75, 1.15], ['reg', 'corpo', 'Peso', -.012, .055], ['reg', 'cab', 'Cabeça', .88, 1.14]]],
    rosto: ['Rosto', [['cor', 'olho', 'Olhos', OLHOS], ['reg', 'tamOlho', 'Tamanho dos olhos', .74, 1.12], ['seg', 'cilio', 'Cílios', [[0, 'Não'], [1, 'Sim']]], ['seg', 'sob', 'Sobrancelha', [[0, 'Fina'], [1, 'Média'], [2, 'Grossa']]], ['pec', 'rosto', op(ROSTOS_X, 'Nada')], ['cor', 'corRosto', 'Cor', CORES, 1]]],
    cabelo: ['Cabelo', [['pec', 'cabelo', op(CABELOS, 'Sem cabelo')], ['cor', 'corCabelo', 'Cor', CORES_CABELO]]],
    chapeu: ['Chapéu', [['pec', 'chapeu', op(CHAPEUS, 'Sem chapéu')], ['cor', 'corChapeu', 'Cor', CORES, 1], ['cor', 'corFita', 'Fita', CORES, 1]]],
    roupa: ['Roupa', [['pec', 'roupa', op(TRAJES)], ['cor', 'corRoupa', 'Cor', CORES, 1], ['cor', 'corDetalhe', 'Detalhe', CORES, 1], ['est', 'est', 'Estampa']]],
    sapato: ['Sapato', [['pec', 'sapato', op(SAPATOS)], ['cor', 'corSapato', 'Cor', CORES, 1]]],
    extra: ['Extras', [['pec', 'costas', op(COSTAS, 'Nada')], ['cor', 'corCostas', 'Cor', CORES, 1], ['cor', 'lenco', 'Lenço', CORES, 1]]],
  };
  const prov = () => { J.nara.montar({ ...ed.look }); h.mostra = 'nada'; };
  const passaro = '<svg class="ic"><use href="#i-dado"/></svg>';
  function lista() {
    ed = null; const e = $('#criador'); e.classList.remove('edita'); e.querySelector('h2').textContent = 'Personagens'; J.vestir(); h.mostra = null;
    const lin = (id, nome, fixo) => { const q = fixo ? id === 'nara' && !T.quem : T.quem === id; return `<div class="quem ${q ? 'usa' : ''}"><b>${nome}</b>${q ? '<em>jogando</em>' : fixo && id !== 'nara' ? '' : `<button data-jogar="${id}">Jogar</button>`}<button data-editar="${id}">Editar</button>${fixo ? T.ed[id] ? `<button data-volta="${id}">Desfazer</button>` : '' : `<button data-apaga="${id}">Apagar</button>`}</div>`; };
    e.querySelector('.miolo').innerHTML = FIXOS.map(([i, n]) => lin(i, n, true)).join('') + T.L.map(p => lin(p.id, p.nome)).join('') + (T.L.length < MAX ? '<button class="p novo" data-novo>Criar do zero</button>' : `<p class="nota">Já são ${MAX}. Apague um para criar outro.</p>`); e.querySelector('.rod').innerHTML = '<small>Quem você criar também passa a morar em Maré Alta.</small>'; }
  function editor(rola) {
    const e = $('#criador'), m = e.querySelector('.miolo'), y = m.scrollTop, L = ed.look; e.classList.add('edita');
    if (!e.querySelector('.abas2')) return; e.querySelector('.abas2').innerHTML = Object.entries(SEC).map(([k, [n]]) => `<button data-sec="${k}" aria-selected="${k === sec}">${n}</button>`).join('');
    m.innerHTML = SEC[sec][1].map(([t, k, n, a, b]) => {
      if (t === 'cor') return `<div class="campo"><span>${n}</span><div class="cores">${b ? `<button class="nat" data-c="${k}" data-v="" aria-pressed="${!L[k]}" aria-label="Original"></button>` : ''}${a.map(c => `<button data-c="${k}" data-v="${c}" style="--c:${c}" aria-pressed="${L[k] === c}" aria-label="${n}"></button>`).join('')}</div></div>`;
      if (t === 'reg') { const v = ((L[k] ?? (k === 'corpo' ? 0 : 1)) - a) / (b - a) * 100; return `<label class="campo"><span>${n}</span><span class="risco" style="--v:${v}%">${hud.TRACO + hud.TRACO}<input type="range" min="0" max="100" value="${v}" data-r="${k}" data-a="${a}" data-b="${b}"></span></label>`; }
      if (t === 'seg') return `<div class="campo"><span>${n}</span><span class="seg">${a.map(([v, r]) => `<button data-s="${k}" data-v="${v}" aria-pressed="${(L[k] ?? 1) === v}">${r}</button>`).join('')}</span></div>`;
      if (t === 'est') return `<div class="campo"><span>${n}</span><span class="seg ql"><button data-e="" aria-pressed="${L.est == null}">Original</button>${ESTAMPAS.map(([v, r]) => `<button data-e="${v}" aria-pressed="${L.est === v}">${r}</button>`).join('')}</span></div>`;
      return `<div class="grade">${n.map(([v, r]) => `<button class="peca tem" data-p="${k}" data-v="${v}" aria-pressed="${(L[k] || '') === v}">${v ? fig(k + '/' + v) : fig('rastro/nada')}<b>${r}</b></button>`).join('')}</div>`;
    }).join(''); m.scrollTop = rola ? 0 : y; if (rola) e.querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  function abreEditor(id, look, nome, fixo) { ed = { id, look: { ...look }, fixo, nome }; sec = 'corpo'; const e = $('#criador'); e.querySelector('h2').innerHTML = fixo ? nome : `<input maxlength="12" value="${nome}" placeholder="Nome" aria-label="Nome" autocomplete="off" enterkeyhint="done">`; e.querySelector('.rod').innerHTML = `<button data-sorteia>${passaro} Sortear</button><button data-lista>Cancelar</button><button class="p" data-pronto>Pronto</button>`; prov(); editor(true); }
  const NOMES = ['Téo', 'Iara', 'Dito', 'Lua', 'Caê', 'Mel', 'Zeca', 'Nina', 'Tom', 'Flor', 'Ravena', 'Biu']; const acaso = () => { const p = sorte(PELES.slice(0, 8)), c = () => sorte([null, sorte(CORES), sorte(CORES)]); const est = sorte([null, null, 1, 2, 3, 10, 15, 16, 17, 18]); return { ...NARA, pele: p, olho: sorte(OLHOS), tamOlho: .84 + Math.random() * .24, cilio: Math.random() < .5 ? 1 : 0, sob: sorte([0, 1, 2]), cabelo: sorte(Object.keys(CABELOS)), corCabelo: sorte(CORES_CABELO), chapeu: Math.random() < .55 ? sorte(Object.keys(CHAPEUS)) : '', corChapeu: c(), roupa: sorte(Object.keys(TRAJES)), corRoupa: c(), corDetalhe: c(), est, esc: ESTAMPAS.find(q => q[0] === est)?.[2] ?? 5, sapato: sorte(Object.keys(SAPATOS)), corSapato: c(), rosto: Math.random() < .3 ? sorte(Object.keys(ROSTOS_X)) : '', costas: Math.random() < .3 ? sorte(Object.keys(COSTAS)) : '', alt: .82 + Math.random() * .3, corpo: Math.random() * .04 - .006, cab: .94 + Math.random() * .14, lenco: Math.random() < .3 ? sorte(CORES) : null }; };
  hud.criador = de => { volta = de; if (de !== '#menu') J.estado = 'pausa'; hud.tela('#criador'); lista(); };
  hud.fecharCriador = () => { if (ed) { lista(); return; } h.mostra = null; J.vestir(); hud.tela(volta); };
  { const e = $('#criador'); e.addEventListener('input', q => { const i = q.target; if (i.dataset.r && ed) { const a = +i.dataset.a, b = +i.dataset.b; ed.look[i.dataset.r] = a + (b - a) * i.value / 100; i.parentNode.style.setProperty('--v', i.value + '%'); prov(); } });
    e.addEventListener('click', q => { const b = q.target.closest('button'); if (!b || b.dataset.x) return; const d = b.dataset; som('botao');
      if (d.novo !== undefined) return abreEditor('c' + Date.now().toString(36), acaso(), sorte(NOMES.filter(n => !T.L.some(p => p.nome === n))), false);
      if (d.editar) { const p = T.L.find(p => p.id === d.editar), f = FIXOS.find(f => f[0] === d.editar); return abreEditor(d.editar, p ? p.look : T.ed[d.editar] || base(d.editar), p ? p.nome : f[1], !p); }
      if (d.jogar) { T.quem = d.jogar === 'nara' ? null : d.jogar; H.roupa = T.quem || T.ed.nara ? 'propria' : H.roupa === 'propria' ? 'lilas' : H.roupa; H.visual.cabelo = H.visual.corCabelo = H.visual.chapeu = undefined; grava(); J.vestir(); J.povo?.refazer(); h.festejar?.(1.2); return lista(); }
      if (d.volta) { delete T.ed[d.volta]; if (d.volta === 'nara' && H.roupa === 'propria') H.roupa = 'lilas'; grava(); J.aplicarGente(); return lista(); }
      if (d.apaga) { if (b.dataset.certeza === undefined) { b.dataset.certeza = ''; b.textContent = 'Apagar mesmo?'; return; } T.L = T.L.filter(p => p.id !== d.apaga); if (T.quem === d.apaga) { T.quem = null; H.roupa = T.ed.nara ? 'propria' : 'lilas'; } grava(); J.povo?.refazer(); return lista(); }
      if (!ed) return; const L = ed.look; if (d.sec) { sec = d.sec; h.vira = sec === 'extra' ? 1 : 0; return editor(true); } if (d.lista !== undefined) return lista();
      if (d.sorteia !== undefined) { const alt = L.alt; ed.look = acaso(); if (ed.fixo && ed.id !== 'nara') ed.look.alt = alt; prov(); h.festejar?.(.7); return editor(); }
      if (d.pronto !== undefined) { const nome = limpo(e.querySelector('h2 input')?.value.trim() || ''); if (ed.fixo) { T.ed[ed.id] = ed.look; if (ed.id === 'nara' && !T.quem) H.roupa = 'propria'; } else { const p = T.L.find(p => p.id === ed.id); if (p) Object.assign(p, { look: ed.look, nome: nome || p.nome }); else { T.L.push({ id: ed.id, nome: nome || 'Sem nome', look: ed.look }); J.contar?.('criar', ed.id); } } grava(); J.aplicarGente(); som('salvo'); h.festejar?.(1.4); return lista(); }
      if (d.p) { L[d.p] = d.v; if (d.p === 'roupa') { L.est = null; } h.festejar?.(.6); } else if (d.c) L[d.c] = d.v || null; else if (d.s) L[d.s] = +d.v; else if (d.e !== undefined) { L.est = d.e === '' ? null : +d.e; L.esc = ESTAMPAS.find(q => q[0] === L.est)?.[2] ?? 5; } prov(); editor(); }); }
  const rotulos = () => document.querySelectorAll('[data-x=criador],[data-x=criador0]').forEach(b => { b.hidden = !T.livre; }) || document.querySelector('#menu .lista').classList.toggle('cinco', !!T.livre); rotulos();
}
