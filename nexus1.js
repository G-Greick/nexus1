/*
 * NEXUS-1 — cifra afim posicional
 *
 *   Cifragem:     C = (a·P + b + k·i) mod 37
 *   Decifragem:   P = a⁻¹·(C − b − k·i) mod 37
 *
 *   Chave padrão: a = 7, b = 11, k = 3   →   a⁻¹ = 16  (7 × 16 = 112 = 3·37 + 1)
 *
 *   P = valor do símbolo: espaço = 0, A–Z = 1–26, 0–9 = 27–36
 *   i = posição do símbolo na mensagem (começa em 0)
 *   37 é primo, então qualquer a entre 1 e 36 tem inverso e a decifragem sempre funciona.
 */
(function (global) {
  'use strict';

  const MODULO = 37;
  const CHAVE_PADRAO = Object.freeze({ a: 7, b: 11, k: 3 });

  // ---------------------------------------------------------------- aritmética

  // Resto sempre positivo (em JavaScript, -8 % 37 dá -8; aqui dá 29)
  function mod(x, m = MODULO) {
    return ((x % m) + m) % m;
  }

  /*
   * Algoritmo de Euclides estendido: encontra mdc(a, m) e o inverso de a módulo m.
   * Devolve também as divisões feitas, para a página mostrar a conta.
   */
  function euclidesEstendido(a, m = MODULO) {
    const passos = [];
    let [r0, r1] = [m, mod(a, m)];
    let [t0, t1] = [0, 1];
    while (r1 !== 0) {
      const q = Math.floor(r0 / r1);
      passos.push({ dividendo: r0, divisor: r1, quociente: q, resto: r0 - q * r1 });
      [r0, r1] = [r1, r0 - q * r1];
      [t0, t1] = [t1, t0 - q * t1];
    }
    return { mdc: r0, inverso: r0 === 1 ? mod(t0, m) : null, passos };
  }

  function inverso(a, m = MODULO) {
    return euclidesEstendido(a, m).inverso;
  }

  // Confere a chave e devolve { a, b, k, inv }
  function validarChave(chave = CHAVE_PADRAO) {
    const { a, b, k } = chave;
    [['a', a], ['b', b], ['k', k]].forEach(([nome, v]) => {
      if (!Number.isInteger(v)) throw new Error(`A chave "${nome}" precisa ser um número inteiro`);
    });
    const inv = inverso(a);
    if (inv === null) {
      throw new Error(`a = ${a} não tem inverso módulo ${MODULO}: a decifragem seria impossível`);
    }
    return { a: mod(a), b: mod(b), k: mod(k), inv };
  }

  // --------------------------------------------------------------- alfabeto

  const semAcentos = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '');

  /*
   * Prepara a mensagem para a cifra:
   *   "Ação"  -> "ACAO"   (remove acentos e cedilha, passa para maiúsculas)
   *   "ﬁm"    -> "FIM"    (ligaduras e letras de largura total viram letras comuns)
   *   Enter, Tab, espaço não separável -> espaço comum
   *   caracteres invisíveis de largura zero -> removidos
   */
  function normalizar(texto) {
    const limpo = semAcentos(texto.replace(/\r\n/g, '\n').replace(/\p{Cf}/gu, ''));
    // Segunda passagem: algumas letras ganham acento ao virar maiúsculas (ǰ -> J̌)
    return semAcentos(limpo.toUpperCase()).replace(/\s/g, ' ');
  }

  function simboloParaValor(ch) {
    if (ch === ' ') return 0;
    const c = ch.charCodeAt(0);
    if (ch.length === 1 && c >= 65 && c <= 90) return c - 64; // A=1 … Z=26
    if (ch.length === 1 && c >= 48 && c <= 57) return c - 21; // 0=27 … 9=36
    return null;
  }

  function valorParaSimbolo(v) {
    if (v === 0) return ' ';
    if (v >= 1 && v <= 26) return String.fromCharCode(64 + v);
    if (v >= 27 && v <= 36) return String.fromCharCode(21 + v);
    return null;
  }

  // Mostra caracteres invisíveis como código (U+0007) para o erro ser legível
  function descrever(ch) {
    return /[\p{Cc}\p{Cn}\p{Co}\p{Cs}]/u.test(ch)
      ? 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')
      : `"${ch}"`;
  }

  // --------------------------------------------------------------- cifra

  /** Cifra uma mensagem. Devolve os números cifrados e o passo a passo. */
  function cifrar(mensagem, chave = CHAVE_PADRAO) {
    const { a, b, k } = validarChave(chave);
    const texto = normalizar(mensagem);
    const invalidos = [...new Set([...texto].filter((ch) => simboloParaValor(ch) === null))];
    if (invalidos.length) {
      throw new Error(
        'Caracteres não permitidos: ' + invalidos.map(descrever).join(' ') +
        '. Use letras (com ou sem acento), números e espaços.'
      );
    }

    const passos = [...texto].map((ch, i) => {
      const P = simboloParaValor(ch);
      const bruto = a * P + b + k * i;
      return { ch, P, i, bruto, C: mod(bruto) };
    });

    return { texto, numeros: passos.map((p) => p.C), passos };
  }

  /** Decifra uma lista de números. Devolve a mensagem recuperada e o passo a passo. */
  function decifrar(numeros, chave = CHAVE_PADRAO) {
    const { b, k, inv } = validarChave(chave);
    const passos = numeros.map((C, i) => {
      if (!Number.isInteger(C) || C < 0 || C >= MODULO) {
        throw new Error(`Valor ${C} na posição ${i} está fora do intervalo 0–${MODULO - 1}`);
      }
      const diferenca = C - b - k * i;
      const produto = inv * diferenca;
      const P = mod(produto);
      return { C, i, diferenca, produto, P, ch: valorParaSimbolo(P) };
    });

    return { texto: passos.map((p) => p.ch).join(''), passos };
  }

  // Separadores aceitos entre os números: espaço, Enter, Tab, vírgula, ponto e vírgula,
  // hífen e os travessões que o Word/PowerPoint colocam automaticamente (– — −)
  const SEPARADORES = /[\s,;\-–—−]+/;

  // "32 - 21 - 02 - 27" -> [32, 21, 2, 27]
  // Qualquer outro caractere gera erro, para nada ser descartado em silêncio
  function lerNumeros(entrada) {
    const invalidos = [...new Set([...entrada].filter((ch) => !/[0-9]/.test(ch) && !SEPARADORES.test(ch)))];
    if (invalidos.length) {
      throw new Error(
        'Caracteres inválidos na cifra: ' + invalidos.map(descrever).join(' ') +
        `. Use apenas números de 00 a ${MODULO - 1}.`
      );
    }
    return entrada.split(SEPARADORES).filter(Boolean).map(Number);
  }

  // [32, 21, 2, 27] -> "32 - 21 - 02 - 27"
  function formatarNumeros(numeros) {
    return numeros.map((n) => String(n).padStart(2, '0')).join(' - ');
  }

  // --------------------------------------------------------------- ataque

  // Frequência aproximada das letras em textos em português (%)
  const FREQ_PT = {
    A: 14.63, B: 1.04, C: 3.88, D: 4.99, E: 12.57, F: 1.02, G: 1.30, H: 1.28, I: 6.18,
    J: 0.40, K: 0.02, L: 2.78, M: 4.74, N: 5.05, O: 10.73, P: 2.52, Q: 1.20, R: 6.53,
    S: 7.81, T: 4.34, U: 4.63, V: 1.67, W: 0.01, X: 0.21, Y: 0.01, Z: 0.47,
  };

  const PALAVRAS_COMUNS = new Set((
    'A O E DE DA DO DAS DOS EM NA NO NAS NOS UM UMA QUE SE COM POR PARA NAO MAIS ' +
    'AS OS AO AOS ME TE SEU SUA ELE ELA MAS COMO ESTA ESSE ISSO FOI SER TEM VOCE ' +
    'EU NOS JA MUITO BEM ONDE QUANDO HOJE DIA SIM'
  ).split(' '));

  // Probabilidade de cada valor (0–36) aparecer num texto em português, em log
  const LOG_PROB = (() => {
    const p = new Array(MODULO).fill(0);
    p[0] = 0.17; // espaço
    for (let v = 1; v <= 26; v++) p[v] = 0.82 * FREQ_PT[valorParaSimbolo(v)] / 100;
    for (let v = 27; v <= 36; v++) p[v] = 0.001; // dígitos
    return p.map((x) => Math.log(Math.max(x, 1e-6)));
  })();

  function pontuarTexto(texto) {
    let nota = 0;
    for (const ch of texto) nota += LOG_PROB[simboloParaValor(ch)];
    for (const palavra of texto.split(' ')) if (PALAVRAS_COMUNS.has(palavra)) nota += 3;
    if (/^ | $| {2}/.test(texto)) nota -= 4; // espaços sobrando são pouco naturais
    return nota;
  }

  /*
   * Ataque de força bruta: testa TODAS as chaves possíveis
   * (36 valores de a × 37 de b × 37 de k = 49.284 chaves)
   * e ordena os resultados pelo quanto parecem português.
   * Se a palavra conhecida for informada, só mantém textos que a contêm.
   */
  function atacar(numeros, { palavraConhecida = '', quantos = 5 } = {}) {
    const inicio = Date.now();
    const pista = normalizar(palavraConhecida).trim();
    const n = numeros.length;
    const pre = new Array(n);
    const candidatos = [];
    let testadas = 0;

    for (let a = 1; a < MODULO; a++) {
      const inv = inverso(a);
      for (let k = 0; k < MODULO; k++) {
        for (let i = 0; i < n; i++) pre[i] = mod(inv * (numeros[i] - k * i));
        for (let b = 0; b < MODULO; b++) {
          testadas++;
          const desloc = inv * b;
          let nota = 0;
          for (let i = 0; i < n; i++) nota += LOG_PROB[mod(pre[i] - desloc)];
          candidatos.push({ a, b, k, nota });
        }
      }
    }

    // Segunda etapa: as 300 melhores viram texto e ganham bônus por palavras comuns
    candidatos.sort((x, y) => y.nota - x.nota);
    let finais = candidatos.slice(0, pista ? candidatos.length : 300).map((c) => {
      const texto = decifrar(numeros, c).texto;
      return { chave: { a: c.a, b: c.b, k: c.k }, texto };
    });
    if (pista) finais = finais.filter((c) => c.texto.includes(pista)).slice(0, 300);
    finais.forEach((c) => (c.nota = pontuarTexto(c.texto)));
    finais.sort((x, y) => y.nota - x.nota);

    return { testadas, ms: Date.now() - inicio, candidatos: finais.slice(0, quantos) };
  }

  // Frequência de cada valor (0–36) numa lista de números
  function contarFrequencias(valores) {
    const contagem = new Array(MODULO).fill(0);
    valores.forEach((v) => contagem[v]++);
    return contagem;
  }

  const NEXUS1 = {
    MODULO, CHAVE_PADRAO,
    mod, euclidesEstendido, inverso, validarChave,
    normalizar, simboloParaValor, valorParaSimbolo, descrever,
    cifrar, decifrar, lerNumeros, formatarNumeros,
    atacar, pontuarTexto, contarFrequencias, FREQ_PT,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = NEXUS1;
  else global.NEXUS1 = NEXUS1;
})(this);
