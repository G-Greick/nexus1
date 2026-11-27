/* NEXUS-1 — interface interativa (o algoritmo fica em nexus1.js) */
(function () {
  'use strict';

  const N = window.NEXUS1;
  const M = N.MODULO;
  const $ = (id) => document.getElementById(id);
  const dois = (n) => String(n).padStart(2, '0');
  const mostra = (ch) => (ch === ' ' ? '␣' : ch);
  const milhar = (n) => n.toLocaleString('pt-BR');
  const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sorteio = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  // ------------------------------------------------------------ utilidades DOM

  function el(tag, attrs, ...filhos) {
    const e = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === 'class') e.className = v;
      else e.setAttribute(k, v);
    });
    filhos.forEach((f) => e.append(f));
    return e;
  }

  function svgEl(tag, attrs) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
    return e;
  }

  function erro(id, msg) {
    const caixa = $(id);
    caixa.hidden = !msg;
    caixa.textContent = msg || '';
  }

  function vazio(id, texto) {
    $(id).replaceChildren(el('div', { class: 'vazio' }, texto));
  }

  // classes: uma por coluna; colunas com "num" ficam alinhadas à direita
  function tabela(cabecalho, linhas, classes) {
    const trh = el('tr');
    cabecalho.forEach((h, k) => trh.append(el('th', { class: /\bnum\b/.test(classes[k]) ? 'num' : null }, h)));
    const tb = el('tbody');
    linhas.forEach((linha) => {
      const tr = el('tr');
      linha.forEach((v, k) => tr.append(el('td', { class: classes[k] || null }, String(v))));
      tb.append(tr);
    });
    return el('table', {}, el('thead', {}, trh), tb);
  }

  async function copiar(texto, botao, rotulo) {
    try {
      await navigator.clipboard.writeText(texto);
      botao.textContent = 'Copiado';
    } catch (_) {
      botao.textContent = 'Não foi possível copiar';
    }
    setTimeout(() => (botao.textContent = rotulo), 1800);
  }

  // Letras repetidas viram números diferentes?
  function textoDiferencial(passos) {
    const mapa = {};
    passos.forEach((p) => { if (p.ch !== ' ') (mapa[p.ch] = mapa[p.ch] || []).push(p.C); });
    const repetidas = Object.entries(mapa).filter(([, v]) => v.length > 1);
    if (!repetidas.length) return null;
    const frag = document.createDocumentFragment();
    const todasIguais = repetidas.every(([, v]) => new Set(v).size === 1);
    frag.append(todasIguais
      ? 'Sem o ajuste por posição, letras repetidas geram sempre o mesmo número: '
      : 'Diferencial: letras repetidas geram números diferentes: ');
    repetidas.slice(0, 4).forEach(([letra, v], k) => {
      if (k) frag.append('; ');
      frag.append(el('strong', {}, letra), ' → ' + v.map(dois).join(', '));
    });
    frag.append('.');
    return frag;
  }

  // ------------------------------------------------------------ chave ativa

  const estado = { chave: { ...N.CHAVE_PADRAO } };
  const ehPadrao = (c) => c.a === N.CHAVE_PADRAO.a && c.b === N.CHAVE_PADRAO.b && c.k === N.CHAVE_PADRAO.k;
  const ouvintesChave = [];

  function definirChave(chave) {
    const { a, b, k } = N.validarChave(chave);
    estado.chave = { a, b, k };
    ouvintesChave.forEach((f) => f());
  }

  function atualizarCabecalho() {
    const { a, b, k } = estado.chave;
    const inv = N.inverso(a);
    const padrao = ehPadrao(estado.chave);
    $('chip-texto').textContent = `a=${a} · b=${b} · k=${k}${padrao ? ' (padrão)' : ' (personalizada)'}`;
    $('chip-chave').classList.toggle('custom', !padrao);
    $('f-cifrar').textContent = `C = (${a}P + ${b} + ${k}i) mod ${M}`;
    $('f-decifrar').textContent = `P = ${inv}(C − ${b} − ${k}i) mod ${M}`;
    $('f-inverso').textContent = `${a} × ${inv} ≡ 1 (mod ${M})`;
    const produto = a * inv;
    $('f-inverso-nota').textContent =
      `${produto} = ${Math.floor(produto / M)} × ${M} + 1 · ${M} é primo, então todo a de 1 a 36 tem inverso`;
  }
  ouvintesChave.push(atualizarCabecalho);

  // ------------------------------------------------------------ abas

  const ABAS = ['simulador', 'aula', 'compartilhar', 'laboratorio', 'ataque', 'referencia'];
  let abaAtual = 'simulador';

  // esmaece a borda direita da barra de abas quando há abas escondidas
  const barraAbas = document.querySelector('.abas');
  function marcarTransbordo() {
    const sobra = barraAbas.scrollWidth - barraAbas.clientWidth;
    barraAbas.classList.toggle('transborda', sobra > 1);
    barraAbas.classList.toggle('no-fim', barraAbas.scrollLeft >= sobra - 1);
  }
  barraAbas.addEventListener('scroll', marcarTransbordo, { passive: true });
  window.addEventListener('resize', marcarTransbordo);
  marcarTransbordo();

  function abrirAba(nome) {
    abaAtual = nome;
    ABAS.forEach((n) => {
      $('aba-' + n).setAttribute('aria-selected', String(n === nome));
      $('aba-' + n).tabIndex = n === nome ? 0 : -1;
      $('painel-' + n).hidden = n !== nome;
    });
    if (nome !== 'aula') pausarAula();
    if (nome === 'aula') montarAula();
    if (nome === 'compartilhar') atualizarCompartilhar();
    if (nome === 'laboratorio') carregarLaboratorio();
    if (nome === 'ataque') prepararAtaque();
  }

  ABAS.forEach((n, idx) => {
    const aba = $('aba-' + n);
    aba.addEventListener('click', () => abrirAba(n));
    aba.addEventListener('keydown', (ev) => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!passo) return;
      ev.preventDefault();
      const prox = ABAS[(idx + passo + ABAS.length) % ABAS.length];
      abrirAba(prox);
      $('aba-' + prox).focus();
    });
  });

  // ------------------------------------------------------------ simulador

  function mensagemAtual() {
    const entrada = $('msg').value;
    if (!entrada) return null;
    try { return N.cifrar(entrada, estado.chave).texto; } catch (_) { return null; }
  }

  function cifrarSimulador() {
    const entrada = $('msg').value;
    const { a, b, k } = estado.chave;
    $('aviso').hidden = true;
    $('diferencial').replaceChildren();
    if (!entrada) {
      erro('erro-cifrar', '');
      $('out-cifrado').textContent = '';
      vazio('tab-cifrar', 'Digite uma mensagem.');
      return null;
    }
    try {
      const r = N.cifrar(entrada, estado.chave);
      erro('erro-cifrar', '');
      $('out-cifrado').textContent = N.formatarNumeros(r.numeros);
      if (r.texto !== entrada.toUpperCase()) {
        $('aviso').replaceChildren('Mensagem cifrada como: ', el('strong', {}, r.texto));
        $('aviso').hidden = false;
      }
      const linhas = r.passos.map((p) => [
        mostra(p.ch), p.P, p.i,
        `(${p.P} × ${a} + ${b} + ${k * p.i}) mod ${M} = ${p.bruto} mod ${M}`,
        dois(p.C),
      ]);
      $('tab-cifrar').replaceChildren(
        tabela(['Símbolo', 'P', 'i', 'Cálculo', 'C'], linhas, ['forte', 'num', 'num', 'mono', 'forte num'])
      );
      const dif = textoDiferencial(r.passos);
      if (dif) $('diferencial').append(dif);
      return r;
    } catch (e) {
      erro('erro-cifrar', e.message);
      $('out-cifrado').textContent = '';
      vazio('tab-cifrar', 'Corrija a mensagem para ver o passo a passo.');
      return null;
    }
  }

  function decifrarSimulador() {
    const { b, k } = estado.chave;
    const inv = N.inverso(estado.chave.a);
    $('confere').textContent = '';
    $('confere').className = 'confere';
    try {
      const numeros = N.lerNumeros($('cifra').value);
      if (!numeros.length) {
        erro('erro-decifrar', '');
        $('out-decifrado').textContent = '';
        vazio('tab-decifrar', 'Informe os números cifrados.');
        return;
      }
      const r = N.decifrar(numeros, estado.chave);
      erro('erro-decifrar', '');
      $('out-decifrado').textContent = r.texto;
      const linhas = r.passos.map((p) => [
        dois(p.C), p.i,
        `${inv} × (${p.C} − ${b} − ${k * p.i}) = ${inv} × (${p.diferenca}) = ${p.produto}`,
        `${p.produto} mod ${M} = ${p.P}`,
        mostra(p.ch),
      ]);
      $('tab-decifrar').replaceChildren(
        tabela(['C', 'i', 'Cálculo', 'mod 37', 'Símbolo'], linhas, ['forte num', 'num', 'mono', 'mono', 'forte'])
      );
      const original = mensagemAtual();
      if (original !== null) {
        const igual = r.texto === original;
        $('confere').textContent = igual
          ? '✓ Igual à mensagem original'
          : 'Diferente da mensagem do campo 1 (cifra de outra mensagem ou de outra chave?)';
        $('confere').className = 'confere ' + (igual ? 'ok' : 'diferente');
      }
    } catch (e) {
      erro('erro-decifrar', e.message);
      $('out-decifrado').textContent = '';
      vazio('tab-decifrar', 'Corrija os números para ver o passo a passo.');
    }
  }

  $('msg').addEventListener('input', cifrarSimulador);
  $('btn-cifrar').addEventListener('click', cifrarSimulador);
  $('btn-decifrar').addEventListener('click', decifrarSimulador);
  $('btn-enviar').addEventListener('click', () => {
    const r = cifrarSimulador();
    if (!r) return;
    $('cifra').value = N.formatarNumeros(r.numeros);
    decifrarSimulador();
    $('cifra').focus();
  });
  $('btn-copiar').addEventListener('click', (ev) => {
    const texto = $('out-cifrado').textContent;
    if (texto) copiar(texto, ev.currentTarget, 'Copiar');
  });
  $('btn-limpar').addEventListener('click', () => {
    $('cifra').value = '';
    decifrarSimulador();
    $('cifra').focus();
  });
  $('btn-para-aula').addEventListener('click', () => {
    const t = mensagemAtual();
    if (t) $('aula-msg').value = t.slice(0, 40);
    abrirAba('aula');
  });
  $('btn-para-qr').addEventListener('click', () => {
    if ($('msg').value) $('qr-msg').value = $('msg').value.slice(0, 300);
    abrirAba('compartilhar');
  });

  ouvintesChave.push(() => {
    const r = cifrarSimulador();
    if (r) $('cifra').value = N.formatarNumeros(r.numeros);
    decifrarSimulador();
  });

  // ------------------------------------------------------------ modo aula

  const aula = { modo: 'cifrar', etapas: [], idx: 0, tocando: false, timer: null, vel: 1, roda: 0, anim: null };
  const ETAPAS_POR_SIMBOLO = 6;

  function etapasDoSimbolo(modo, p) {
    const { a, b, k } = estado.chave;
    const inv = N.inverso(a);
    if (modo === 'cifrar') {
      return [
        { tag: 'Tabela de valores', texto: `${mostra(p.ch)} → P = ${p.P}`, valor: p.P, salto: true },
        { tag: 'Multiplicar por a', texto: `${a} × ${p.P} = ${a * p.P}`, valor: a * p.P },
        { tag: 'Somar b', texto: `${a * p.P} + ${b} = ${a * p.P + b}`, valor: a * p.P + b },
        { tag: 'Somar k × i (posição)', texto: `${a * p.P + b} + ${k} × ${p.i} = ${p.bruto}`, valor: p.bruto },
        { tag: `Resto da divisão por ${M}`, texto: `${p.bruto} mod ${M} = ${p.C}`, valor: p.bruto, resto: true },
        { tag: 'Número cifrado', texto: `C = ${dois(p.C)}`, valor: p.C, resto: true, salto: true },
      ];
    }
    return [
      { tag: 'Número cifrado', texto: `C = ${dois(p.C)}`, valor: p.C, salto: true },
      { tag: 'Subtrair b', texto: `${p.C} − ${b} = ${p.C - b}`, valor: p.C - b },
      { tag: 'Subtrair k × i (posição)', texto: `${p.C - b} − ${k} × ${p.i} = ${p.diferenca}`, valor: p.diferenca },
      { tag: 'Multiplicar pelo inverso a⁻¹', texto: `${inv} × (${p.diferenca}) = ${p.produto}`, valor: p.produto },
      { tag: `Resto da divisão por ${M}`, texto: `${p.produto} mod ${M} = ${p.P}`, valor: p.produto, resto: true },
      { tag: 'Tabela de valores', texto: `P = ${p.P} → ${mostra(p.ch)}`, valor: p.P, resto: true, salto: true },
    ];
  }

  function montarAula() {
    pausarAula();
    const entrada = $('aula-msg').value;
    aula.passos = [];
    aula.etapas = [];
    aula.idx = 0;
    if (!entrada.trim()) {
      erro('erro-aula', 'Digite uma mensagem para começar.');
      desenharAula(false);
      return;
    }
    try {
      const c = N.cifrar(entrada, estado.chave);
      const d = N.decifrar(c.numeros, estado.chave);
      erro('erro-aula', '');
      aula.cifra = c.passos;
      aula.passos = aula.modo === 'cifrar' ? c.passos : d.passos;
      aula.passos.forEach((p) => aula.etapas.push(...etapasDoSimbolo(aula.modo, p)));
    } catch (e) {
      erro('erro-aula', e.message);
    }
    aula.roda = aula.etapas.length ? aula.etapas[0].valor : 0;
    desenharAula(false);
  }

  function desenharFitas() {
    const atual = Math.floor(aula.idx / ETAPAS_POR_SIMBOLO);
    const etapa = aula.idx % ETAPAS_POR_SIMBOLO;
    const cifrando = aula.modo === 'cifrar';
    const entrada = el('div', { class: 'fita' }, el('span', { class: 'nome' }, cifrando ? 'Mensagem' : 'Cifra'));
    const saida = el('div', { class: 'fita' }, el('span', { class: 'nome' }, cifrando ? 'Cifra' : 'Mensagem'));

    aula.passos.forEach((p, i) => {
      const classe = i < atual ? 'feita' : i === atual ? 'atual' : '';
      entrada.append(cifrando
        ? el('div', { class: 'ficha ' + classe }, mostra(p.ch), el('small', {}, 'P=' + p.P))
        : el('div', { class: 'ficha ' + classe }, dois(p.C), el('small', {}, 'i=' + i)));
      const pronta = i < atual || (i === atual && etapa === ETAPAS_POR_SIMBOLO - 1);
      saida.append(el('div', { class: 'ficha ' + (pronta ? 'feita' : 'pendente') },
        pronta ? (cifrando ? dois(p.C) : mostra(p.ch)) : '·'));
    });
    $('fitas').replaceChildren(entrada, saida);
  }

  function desenharEtapas() {
    const atual = Math.floor(aula.idx / ETAPAS_POR_SIMBOLO);
    const etapa = aula.idx % ETAPAS_POR_SIMBOLO;
    const lista = $('etapas');
    lista.replaceChildren();
    if (!aula.etapas.length) return;
    const p = aula.passos[atual];
    const titulo = aula.modo === 'cifrar'
      ? `Símbolo ${atual + 1} de ${aula.passos.length}: "${mostra(p.ch)}" na posição i = ${p.i}`
      : `Número ${atual + 1} de ${aula.passos.length}: ${dois(p.C)} na posição i = ${p.i}`;
    lista.append(el('li', { class: 'feita' }, el('span', { class: 'tag' }, 'Agora'), titulo));
    aula.etapas.slice(atual * ETAPAS_POR_SIMBOLO, (atual + 1) * ETAPAS_POR_SIMBOLO).forEach((e, k) => {
      const classe = k < etapa ? 'feita' : k === etapa ? 'atual' : 'futura';
      lista.append(el('li', { class: classe }, el('span', { class: 'tag' }, e.tag), k <= etapa ? e.texto : '…'));
    });
  }

  function desenharAula(animar) {
    desenharFitas();
    desenharEtapas();
    const e = aula.etapas[aula.idx];
    if (e) moverRoda(e.valor, { animar: animar && !e.salto, resto: !!e.resto });
    else desenharRoda(0, false);
    const fim = aula.idx >= aula.etapas.length - 1;
    $('aula-avancar').disabled = !aula.etapas.length || fim;
    $('aula-voltar').disabled = aula.idx === 0;
    $('aula-inicio').disabled = aula.idx === 0;
    $('aula-play').disabled = !aula.etapas.length;
    rotuloPlay(aula.tocando ? 'pausar' : fim && aula.etapas.length ? 'recomecar' : 'reproduzir');
  }

  const ICONES_PLAY = {
    reproduzir: ['Reproduzir', '<path d="M7 5v14l11-7z"/>'],
    pausar: ['Pausar', '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>'],
    recomecar: ['Recomeçar', '<path d="M12 5a7 7 0 1 1-6.6 4.7l1.9.6A5 5 0 1 0 12 7v3L7.5 6 12 2z"/>'],
  };
  function rotuloPlay(estadoPlay) {
    const [texto, desenho] = ICONES_PLAY[estadoPlay];
    $('aula-play').innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${desenho}</svg><span>${texto}</span>`;
  }

  function irPara(idx, animar) {
    if (!aula.etapas.length) return;
    aula.idx = Math.max(0, Math.min(idx, aula.etapas.length - 1));
    desenharAula(animar);
  }

  function pausarAula() {
    aula.tocando = false;
    clearTimeout(aula.timer);
    if (aula.etapas.length) rotuloPlay('reproduzir');
  }

  function tocarAula() {
    if (!aula.etapas.length) return;
    if (aula.idx >= aula.etapas.length - 1) irPara(0, false);
    aula.tocando = true;
    desenharAula(false);
    const proximo = () => {
      if (!aula.tocando) return;
      if (aula.idx >= aula.etapas.length - 1) { pausarAula(); desenharAula(false); return; }
      irPara(aula.idx + 1, true);
      aula.timer = setTimeout(proximo, 1700 / aula.vel);
    };
    aula.timer = setTimeout(proximo, 900 / aula.vel);
  }

  $('aula-play').addEventListener('click', () => (aula.tocando ? pausarAula() : tocarAula()));
  $('aula-avancar').addEventListener('click', () => { pausarAula(); irPara(aula.idx + 1, true); });
  $('aula-voltar').addEventListener('click', () => { pausarAula(); irPara(aula.idx - 1, false); });
  $('aula-inicio').addEventListener('click', () => { pausarAula(); irPara(0, false); });
  $('aula-msg').addEventListener('input', montarAula);
  ['cifrar', 'decifrar'].forEach((modo) => {
    $('aula-modo-' + modo).addEventListener('click', () => {
      aula.modo = modo;
      $('aula-modo-cifrar').setAttribute('aria-pressed', String(modo === 'cifrar'));
      $('aula-modo-decifrar').setAttribute('aria-pressed', String(modo === 'decifrar'));
      montarAula();
    });
  });
  $('aula-vel').querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      aula.vel = Number(b.dataset.vel);
      $('aula-vel').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });

  document.addEventListener('keydown', (ev) => {
    if (abaAtual !== 'aula' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); pausarAula(); irPara(aula.idx + 1, true); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); pausarAula(); irPara(aula.idx - 1, false); }
    else if (ev.key === 'Home') { ev.preventDefault(); pausarAula(); irPara(0, false); }
    else if (ev.key === ' ' && !ev.target.closest('button')) { ev.preventDefault(); aula.tocando ? pausarAula() : tocarAula(); }
  });

  // --- roda do módulo 37 ---
  const RODA = { cx: 160, cy: 160, rotulo: 138, trilho: 112, ponteiro: 98, miolo: 54 };
  const roda = { rotulos: [] };

  function pontoNaRoda(valor, raio) {
    const ang = (valor / M) * 2 * Math.PI;
    return [RODA.cx + raio * Math.sin(ang), RODA.cy - raio * Math.cos(ang)];
  }

  function construirRoda() {
    const svg = $('roda');
    svg.append(svgEl('circle', { class: 'trilho', cx: RODA.cx, cy: RODA.cy, r: RODA.trilho }));
    for (let v = 0; v < M; v++) {
      const [x, y] = pontoNaRoda(v, RODA.rotulo);
      const t = svgEl('text', { class: 'marca', x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
      t.textContent = v;
      svg.append(t);
      roda.rotulos.push(t);
    }
    roda.linha = svgEl('line', { class: 'ponteiro' });
    roda.ponta = svgEl('circle', { r: 7, fill: 'var(--highlight)' });
    roda.num = svgEl('text', { class: 'centro-num', x: RODA.cx, y: RODA.cy - 4, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
    roda.sub = svgEl('text', { class: 'centro-sub', x: RODA.cx, y: RODA.cy + 30, 'text-anchor': 'middle' });
    svg.append(roda.linha, roda.ponta, roda.num, roda.sub);
  }

  function desenharRoda(valor, resto) {
    const [x0, y0] = pontoNaRoda(valor, RODA.miolo + 4);
    const [x, y] = pontoNaRoda(valor, RODA.ponteiro);
    const [px, py] = pontoNaRoda(valor, RODA.trilho);
    roda.linha.setAttribute('x1', x0);
    roda.linha.setAttribute('y1', y0);
    roda.linha.setAttribute('x2', x);
    roda.linha.setAttribute('y2', y);
    roda.ponta.setAttribute('cx', px);
    roda.ponta.setAttribute('cy', py);
    const inteiro = Math.round(valor);
    const r = N.mod(inteiro);
    const q = Math.floor(inteiro / M);
    roda.rotulos.forEach((t, v) => t.classList.toggle('destaque', v === r));
    roda.num.textContent = resto ? r : inteiro;
    roda.sub.textContent = resto ? 'resto' : q === 0 ? '' : `${Math.abs(q)} volta${Math.abs(q) > 1 ? 's' : ''}${q < 0 ? ' para trás' : ''}`;
    $('legenda-roda').textContent = q === 0 && inteiro >= 0
      ? `${inteiro} é menor que ${M}: já é o próprio resto`
      : `${inteiro} = ${q < 0 ? `(${q})` : q} × ${M} + ${r}`;
  }

  function moverRoda(alvo, { animar, resto }) {
    cancelAnimationFrame(aula.anim);
    const de = aula.roda;
    aula.roda = alvo;
    if (!animar || semMovimento() || de === alvo) { desenharRoda(alvo, resto); return; }
    const duracao = Math.min(1300, Math.max(400, (Math.abs(alvo - de) / M) * 350)) / aula.vel;
    const inicio = performance.now();
    const quadro = (agora) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      const suave = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      if (t < 1) {
        desenharRoda(de + (alvo - de) * suave, false);
        aula.anim = requestAnimationFrame(quadro);
      } else {
        desenharRoda(alvo, resto);
      }
    };
    aula.anim = requestAnimationFrame(quadro);
  }

  ouvintesChave.push(() => { if (abaAtual === 'aula') montarAula(); });

  // ------------------------------------------------------------ mensagem secreta

  function linkDaCifra(numeros) {
    const base = location.href.split('#')[0];
    return `${base}#m=${numeros.map(dois).join('-')}${ehPadrao(estado.chave) ? '' : '&chave=personalizada'}`;
  }

  function desenharQR(alvo, texto) {
    alvo.replaceChildren();
    if (!texto) return;
    if (typeof window.qrcode !== 'function') {
      alvo.append(el('div', { class: 'sem-qr' }, 'QR code indisponível sem internet. Use o link ao lado.'));
      return;
    }
    const qr = window.qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    alvo.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  let linkAtual = '';
  function atualizarCompartilhar() {
    $('qr-chave-aviso').hidden = ehPadrao(estado.chave);
    try {
      const { numeros } = N.cifrar($('qr-msg').value, estado.chave);
      erro('erro-qr', numeros.length ? '' : 'Digite uma mensagem.');
      $('qr-cifra').textContent = N.formatarNumeros(numeros);
      linkAtual = numeros.length ? linkDaCifra(numeros) : '';
    } catch (e) {
      erro('erro-qr', e.message);
      $('qr-cifra').textContent = '';
      linkAtual = '';
    }
    $('qr-link').value = linkAtual;
    $('btn-copiar-link').disabled = $('btn-abrir-link').disabled = $('btn-projetor').disabled = !linkAtual;
    desenharQR($('qr'), linkAtual);
  }

  $('qr-msg').addEventListener('input', atualizarCompartilhar);
  $('btn-copiar-link').addEventListener('click', (ev) => copiar(linkAtual, ev.currentTarget, 'Copiar link'));
  $('btn-abrir-link').addEventListener('click', () => window.open(linkAtual, '_blank', 'noopener'));
  $('btn-projetor').addEventListener('click', () => {
    desenharQR($('qr-grande'), linkAtual);
    $('projetor').hidden = false;
  });
  $('projetor').addEventListener('click', () => ($('projetor').hidden = true));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') $('projetor').hidden = true; });
  ouvintesChave.push(() => { if (abaAtual === 'compartilhar') atualizarCompartilhar(); });

  // --- recebendo uma mensagem pelo link ---
  const recebida = { numeros: [], personalizada: false };

  function lerLink() {
    const params = new URLSearchParams(location.hash.slice(1));
    const m = params.get('m');
    if (!m) { $('recebida').hidden = true; return; }
    try {
      recebida.numeros = N.lerNumeros(m);
      recebida.personalizada = params.get('chave') === 'personalizada';
      $('recebida-cifra').textContent = N.formatarNumeros(recebida.numeros);
      $('recebida-chave').hidden = !recebida.personalizada;
      $('revelado').textContent = '';
      erro('erro-recebida', '');
      $('recebida').hidden = false;
    } catch (e) {
      $('recebida').hidden = false;
      $('recebida-cifra').textContent = '';
      erro('erro-recebida', 'O link está incompleto ou foi alterado. ' + e.message);
    }
  }

  function chaveRecebida() {
    if (!recebida.personalizada) return { ...N.CHAVE_PADRAO };
    return { a: Number($('rk-a').value), b: Number($('rk-b').value), k: Number($('rk-k').value) };
  }

  function revelar(texto) {
    const alvo = $('revelado');
    if (semMovimento()) { alvo.textContent = texto; return; }
    const sorteaveis = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const inicio = performance.now();
    const duracao = 500 + texto.length * 45;
    const quadro = (agora) => {
      const fixos = Math.floor(((agora - inicio) / duracao) * texto.length);
      alvo.textContent = [...texto].map((ch, i) =>
        i < fixos || ch === ' ' ? ch : sorteaveis[Math.floor(Math.random() * sorteaveis.length)]).join('');
      if (fixos < texto.length) requestAnimationFrame(quadro);
      else alvo.textContent = texto;
    };
    requestAnimationFrame(quadro);
  }

  $('btn-revelar').addEventListener('click', () => {
    try {
      const texto = N.decifrar(recebida.numeros, chaveRecebida()).texto;
      erro('erro-recebida', '');
      revelar(texto);
    } catch (e) {
      erro('erro-recebida', e.message);
    }
  });
  $('btn-ver-contas').addEventListener('click', () => {
    try {
      if (recebida.personalizada) definirChave(chaveRecebida());
      $('cifra').value = N.formatarNumeros(recebida.numeros);
      $('msg').value = N.decifrar(recebida.numeros, estado.chave).texto;
      cifrarSimulador();
      decifrarSimulador();
      abrirAba('simulador');
      $('tab-decifrar').scrollIntoView({ behavior: semMovimento() ? 'auto' : 'smooth', block: 'start' });
    } catch (e) {
      erro('erro-recebida', e.message);
    }
  });
  $('btn-fechar-recebida').addEventListener('click', () => {
    $('recebida').hidden = true;
    history.replaceState(null, '', location.pathname + location.search);
  });
  window.addEventListener('hashchange', lerLink);

  // ------------------------------------------------------------ laboratório

  const lab = { chave: { ...N.CHAVE_PADRAO }, modulo: 37 };
  const CAMPOS = ['a', 'b', 'k'];

  function carregarLaboratorio() {
    lab.chave = { ...estado.chave };
    CAMPOS.forEach((c) => { $('lab-' + c).value = lab.chave[c]; $('lab-' + c + '-r').value = lab.chave[c]; });
    desenharLaboratorio();
  }

  function desenharLaboratorio() {
    const { a, b, k } = lab.chave;
    const ext = N.euclidesEstendido(a);
    const valida = ext.inverso !== null;

    $('lab-formula').textContent = `C = (${a}P + ${b} + ${k}i) mod ${M}`;
    const status = $('lab-status');
    status.className = 'status-chave ' + (valida ? 'ok' : 'falha');
    status.textContent = valida
      ? `✓ Chave válida: a⁻¹ = ${ext.inverso}, porque ${a} × ${ext.inverso} = ${a * ext.inverso} = ${Math.floor((a * ext.inverso) / M)} × ${M} + 1`
      : `✗ a = ${a} não tem inverso: todos os símbolos viram o mesmo número e a decifragem é impossível`;
    $('lab-usar').disabled = !valida || (a === estado.chave.a && b === estado.chave.b && k === estado.chave.k);
    $('lab-k0').hidden = k !== 0;

    // Prévia (a conta é feita mesmo com chave inválida, para mostrar o problema)
    try {
      const texto = N.normalizar($('lab-msg').value);
      const passos = [...texto].map((ch, i) => {
        const P = N.simboloParaValor(ch);
        if (P === null) throw new Error(`Caractere não permitido: ${N.descrever(ch)}`);
        return { ch, C: N.mod(a * P + b + k * i) };
      });
      $('lab-cifra').textContent = passos.length ? N.formatarNumeros(passos.map((p) => p.C)) : '—';
      const dif = textoDiferencial(passos);
      $('lab-diferencial').replaceChildren(...(dif ? [dif] : []));
    } catch (e) {
      $('lab-cifra').textContent = e.message;
      $('lab-diferencial').replaceChildren();
    }

    // Euclides estendido
    if (ext.passos.length) {
      const linhas = ext.passos.map((p) => [`${p.dividendo} = ${p.quociente} × ${p.divisor} + ${p.resto}`, p.quociente, p.resto]);
      $('lab-euclides').replaceChildren(tabela(['Divisão', 'Quociente', 'Resto'], linhas, ['mono', 'num', 'num']));
    } else {
      vazio('lab-euclides', `Com a = ${a} não há divisão a fazer: mdc(${a}, ${M}) = ${M}.`);
    }
    $('lab-inverso').textContent = valida
      ? `O último resto diferente de zero é 1, então mdc(${a}, ${M}) = 1 e o inverso existe. Voltando pelas divisões: a⁻¹ = ${ext.inverso}.`
      : `mdc(${a}, ${M}) = ${ext.mdc}, que é diferente de 1: não existe inverso.`;

    desenharPrimos();
  }

  function desenharPrimos() {
    const m = lab.modulo;
    const grade = $('lab-primos');
    grade.replaceChildren();
    const com = [];
    for (let a = 1; a < m; a++) {
      const inv = N.inverso(a, m);
      if (inv !== null) com.push(a);
      grade.append(el('span', {
        class: inv === null ? 'sem' : null,
        title: inv === null ? `a = ${a}: sem inverso módulo ${m}` : `a = ${a}: inverso ${inv}`,
      }, String(a)));
    }
    $('lab-primos-resumo').textContent = m === 37
      ? `Módulo 37: todos os 36 valores têm inverso. Qualquer a funciona como chave.`
      : `Módulo 36: só ${com.length} dos 35 valores têm inverso (${com.join(', ')}). Os riscados repetem números para símbolos diferentes e a mensagem não pode ser recuperada.`;
  }

  CAMPOS.forEach((c) => {
    const ajustar = (valor) => {
      const v = Math.max(0, Math.min(36, Math.round(Number(valor) || 0)));
      lab.chave[c] = v;
      $('lab-' + c).value = v;
      $('lab-' + c + '-r').value = v;
      desenharLaboratorio();
    };
    $('lab-' + c + '-r').addEventListener('input', (ev) => ajustar(ev.target.value));
    $('lab-' + c).addEventListener('change', (ev) => ajustar(ev.target.value));
  });
  $('lab-msg').addEventListener('input', desenharLaboratorio);
  $('lab-usar').addEventListener('click', () => { definirChave(lab.chave); desenharLaboratorio(); });
  $('lab-aleatoria').addEventListener('click', () => {
    lab.chave = { a: sorteio(1, 36), b: sorteio(0, 36), k: sorteio(1, 36) };
    CAMPOS.forEach((c) => { $('lab-' + c).value = lab.chave[c]; $('lab-' + c + '-r').value = lab.chave[c]; });
    desenharLaboratorio();
  });
  $('lab-padrao').addEventListener('click', () => { definirChave(N.CHAVE_PADRAO); carregarLaboratorio(); });
  [[37, 'lab-m37'], [36, 'lab-m36']].forEach(([m, id]) => {
    $(id).addEventListener('click', () => {
      lab.modulo = m;
      $('lab-m37').setAttribute('aria-pressed', String(m === 37));
      $('lab-m36').setAttribute('aria-pressed', String(m === 36));
      desenharPrimos();
    });
  });

  // ------------------------------------------------------------ ataque

  function grafico(titulo, sub, contagem, maximo, rotuloBarra, rotulosEixo) {
    const barras = el('div', { class: 'barras' });
    contagem.forEach((n, v) => {
      const barra = el('div', { class: 'barra' + (n === 0 ? ' zero' : ''), 'data-dica': rotuloBarra(v, n) });
      const altura = maximo ? (n / maximo) * 100 : 0;
      const marca = el('i');
      marca.style.height = altura + '%';
      barra.append(marca);
      barras.append(barra);
    });
    const usados = contagem.filter((n) => n > 0).length;
    const pico = Math.max(...contagem);
    return el('div', { class: 'grafico', role: 'img', 'aria-label': `${titulo}: maior barra com ${pico} ocorrências, ${usados} valores diferentes usados` },
      el('h3', {}, titulo),
      el('div', { class: 'sub' }, sub),
      barras,
      el('div', { class: 'eixo' }, ...rotulosEixo.map((r) => el('span', {}, r))),
      el('div', { class: 'estatistica' }, 'Maior barra: ', el('strong', {}, String(pico)), ` · valores usados: `, el('strong', {}, `${usados} de ${M}`)));
  }

  function desenharFrequencias() {
    let texto;
    try {
      texto = N.cifrar($('freq-msg').value, estado.chave).texto;
      erro('erro-freq', '');
    } catch (e) {
      erro('erro-freq', e.message);
      $('graficos').replaceChildren();
      $('freq-conclusao').textContent = '';
      return;
    }
    const valores = [...texto].map(N.simboloParaValor);
    const original = N.contarFrequencias(valores);
    const cesar = N.contarFrequencias(valores.map((P) => N.mod(P + 3)));
    const nexus = N.contarFrequencias(N.cifrar(texto, estado.chave).numeros);
    const maximo = Math.max(...original, ...cesar, ...nexus);
    const nomeSimbolo = (v) => (v === 0 ? 'espaço' : `"${N.valorParaSimbolo(v)}"`);

    $('graficos').replaceChildren(
      grafico('Texto original', 'Quantas vezes cada símbolo aparece', original, maximo,
        (v, n) => `${nomeSimbolo(v)} (P = ${v}): ${n}×`, ['␣ 0', 'M 13', '9 36']),
      grafico('Cifra de César (+3)', 'Mesmo formato, só deslocado 3 casas', cesar, maximo,
        (v, n) => `Número ${dois(v)}: ${n}×`, ['00', '18', '36']),
      grafico('Cifra NEXUS-1', 'Cada letra se espalha por vários números', nexus, maximo,
        (v, n) => `Número ${dois(v)}: ${n}×`, ['00', '18', '36']),
    );

    if (valores.length < 20) {
      $('freq-conclusao').textContent = 'Use um texto maior (20 símbolos ou mais) para a comparação ficar clara.';
      return;
    }
    const picoOriginal = Math.max(...original);
    const picoNexus = Math.max(...nexus);
    const maisComum = original.indexOf(picoOriginal);
    $('freq-conclusao').replaceChildren(
      'O símbolo mais comum do texto (', el('strong', {}, nomeSimbolo(maisComum)), `) aparece ${picoOriginal} vezes. `,
      'Na cifra de César o mesmo pico continua lá, só que deslocado: basta comparar com as letras mais comuns do português para achar a chave. ',
      'Na NEXUS-1 o maior pico cai para ', el('strong', {}, String(picoNexus)), ' e as barras ficam mais parecidas entre si.'
    );
  }

  $('freq-msg').addEventListener('input', desenharFrequencias);

  // Dica ao passar o mouse sobre as barras
  const dica = $('dica');
  $('graficos').addEventListener('pointermove', (ev) => {
    const barra = ev.target.closest('.barra');
    if (!barra) { dica.hidden = true; return; }
    const caixa = barra.getBoundingClientRect();
    dica.textContent = barra.dataset.dica;
    dica.style.left = caixa.left + caixa.width / 2 + 'px';
    dica.style.top = caixa.top + caixa.height - (barra.firstChild.offsetHeight || 0) + 'px';
    dica.hidden = false;
  });
  $('graficos').addEventListener('pointerleave', () => (dica.hidden = true));

  const FRASES_EXEMPLO = [
    'A PROVA DE CRIPTOGRAFIA SERA NA SEXTA FEIRA',
    'O SERVIDOR PRINCIPAL SERA DESLIGADO AS 22H',
    'A SENHA DO WIFI DA SALA 204 MUDOU HOJE',
    'NAO CONTE PARA NINGUEM O LOCAL DA REUNIAO',
    'O PROJETO FINAL DEVE SER ENTREGUE ATE DIA 11',
    'ENCONTRE O GRUPO NA BIBLIOTECA DEPOIS DA AULA',
  ];
  let segredo = null;

  function prepararAtaque() {
    desenharFrequencias();
    if (!$('ataque-cifra').value.trim()) {
      const atual = $('out-cifrado').textContent;
      if (atual) $('ataque-cifra').value = atual;
    }
  }

  $('ataque-cifra').addEventListener('input', () => (segredo = null));
  $('btn-ataque-exemplo').addEventListener('click', () => {
    const texto = FRASES_EXEMPLO[sorteio(0, FRASES_EXEMPLO.length - 1)];
    const chave = { a: sorteio(1, 36), b: sorteio(0, 36), k: sorteio(1, 36) };
    segredo = { texto, chave };
    $('ataque-cifra').value = N.formatarNumeros(N.cifrar(texto, chave).numeros);
    $('ataque-pista').value = '';
    $('ataque-resultado').hidden = true;
    erro('erro-ataque', '');
  });

  $('btn-atacar').addEventListener('click', () => {
    let numeros;
    try {
      numeros = N.lerNumeros($('ataque-cifra').value);
      numeros.forEach((C, i) => { if (C >= M) throw new Error(`Valor ${C} na posição ${i} está fora do intervalo 0–36`); });
    } catch (e) {
      erro('erro-ataque', e.message);
      return;
    }
    if (!numeros.length) { erro('erro-ataque', 'Informe os números interceptados.'); return; }
    erro('erro-ataque', '');
    const botao = $('btn-atacar');
    botao.disabled = true;
    botao.textContent = 'Testando chaves…';

    setTimeout(() => {
      const pista = $('ataque-pista').value;
      const r = N.atacar(numeros, { palavraConhecida: pista, quantos: 5 });
      botao.disabled = false;
      botao.textContent = 'Atacar';
      $('ataque-resultado').hidden = false;
      $('ataque-testadas').textContent = milhar(r.testadas);
      $('ataque-tempo').textContent = `${milhar(r.ms)} ms`;

      const lista = $('candidatos');
      lista.replaceChildren();
      if (!r.candidatos.length) {
        $('ataque-chave').textContent = '—';
        lista.append(el('li', {}, el('span', { class: 'pos' }, '—'), el('span', { class: 'txt' }, 'Nenhuma chave gera um texto com essa palavra.'), el('span')));
      } else {
        const c0 = r.candidatos[0].chave;
        $('ataque-chave').textContent = `${c0.a} · ${c0.b} · ${c0.k}`;
        r.candidatos.forEach((c, i) => {
          lista.append(el('li', {},
            el('span', { class: 'pos' }, `${i + 1}º`),
            el('span', { class: 'txt' }, c.texto),
            el('span', { class: 'ch' }, `a=${c.chave.a} b=${c.chave.b} k=${c.chave.k}`)));
        });
      }

      const revelacao = $('ataque-revelacao');
      revelacao.replaceChildren();
      if (segredo) {
        const acertou = r.candidatos[0] && r.candidatos[0].texto === segredo.texto;
        revelacao.append(
          `A chave secreta sorteada era a=${segredo.chave.a}, b=${segredo.chave.b}, k=${segredo.chave.k}. `,
          el('strong', {}, acertou ? '✓ O ataque descobriu a mensagem sem saber a chave.' : 'O ataque não acertou desta vez: tente informar uma palavra conhecida.'));
      } else if (numeros.length < 15 && !pista.trim()) {
        revelacao.textContent = 'Mensagens curtas têm muitas leituras possíveis. Informe uma palavra que você sabe que está na mensagem.';
      }
    }, 30);
  });

  ouvintesChave.push(() => { if (abaAtual === 'ataque') desenharFrequencias(); });

  // ------------------------------------------------------------ tabela e testes

  function desenharReferencia() {
    const alfabeto = $('alfabeto');
    alfabeto.replaceChildren();
    for (let v = 0; v < M; v++) {
      alfabeto.append(el('div', { class: 'celula' }, el('b', {}, mostra(N.valorParaSimbolo(v))), el('span', {}, String(v))));
    }
    const EXEMPLOS = ['CASA', 'Segurança da Informação', 'ATAQUE AO AMANHECER', 'Sala 204 às 19h30', 'Criptografia é ciência'];
    const corpo = $('testes');
    corpo.replaceChildren();
    EXEMPLOS.forEach((msg, n) => {
      const c = N.cifrar(msg, estado.chave);
      const d = N.decifrar(c.numeros, estado.chave).texto;
      const ok = d === c.texto;
      corpo.append(el('tr', {},
        el('td', { class: 'num' }, String(n + 1)),
        el('td', { class: 'mono' }, msg),
        el('td', { class: 'mono' }, N.formatarNumeros(c.numeros)),
        el('td', { class: 'mono' }, d),
        el('td', {}, el('span', { class: 'selo ' + (ok ? 'ok' : 'falha') }, ok ? 'OK' : 'FALHOU'))));
    });
  }
  ouvintesChave.push(desenharReferencia);

  // ------------------------------------------------------------ início

  construirRoda();
  atualizarCabecalho();
  cifrarSimulador();
  decifrarSimulador();
  desenharReferencia();
  lerLink();
})();
