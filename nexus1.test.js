// Bateria de testes automatizados da NEXUS-1 — execute com:  node --test
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const N = require('./nexus1.js');

const idaEVolta = (msg, chave) => N.decifrar(N.cifrar(msg, chave).numeros, chave).texto;
const textoNormalizado = (msg) => N.cifrar(msg).texto;

// Gerador pseudoaleatório com semente fixa: os testes "aleatórios" são reproduzíveis
function gerador(semente) {
  return () => {
    semente |= 0; semente = (semente + 0x6d2b79f5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const inteiro = (aleatorio, min, max) => min + Math.floor(aleatorio() * (max - min + 1));

describe('Modelo matemático', () => {
  test('exemplo do enunciado: CASA → 32 - 21 - 02 - 27', () => {
    assert.equal(N.formatarNumeros(N.cifrar('CASA').numeros), '32 - 21 - 02 - 27');
    assert.equal(N.decifrar([32, 21, 2, 27]).texto, 'CASA');
  });

  test('16 é o inverso de 7 módulo 37', () => {
    assert.equal((7 * 16) % 37, 1);
    assert.equal(N.inverso(7), 16);
  });

  test('todo valor (0 a 36) em toda posição (0 a 199) volta ao original', () => {
    for (let i = 0; i < 200; i++) {
      for (let P = 0; P < 37; P++) {
        const C = N.mod(7 * P + 11 + 3 * i);
        assert.equal(N.mod(16 * (C - 11 - 3 * i)), P, `P=${P}, i=${i}`);
      }
    }
  });

  test('em cada posição, símbolos diferentes nunca geram o mesmo número (bijeção)', () => {
    for (let i = 0; i < 37; i++) {
      const saidas = new Set();
      for (let P = 0; P < 37; P++) saidas.add(N.mod(7 * P + 11 + 3 * i));
      assert.equal(saidas.size, 37, `colisão na posição ${i}`);
    }
  });

  test('todo número de 0 a 36 decifra para algum símbolo (não existe cifra inválida)', () => {
    for (let C = 0; C < 37; C++) assert.notEqual(N.decifrar([C]).texto, null);
  });

  test('diferencial: a mesma letra repetida 37 vezes gera 37 números distintos', () => {
    assert.equal(new Set(N.cifrar('A'.repeat(37)).numeros).size, 37);
  });

  test('o deslocamento por posição se repete a cada 37 caracteres', () => {
    const numeros = N.cifrar('E'.repeat(80)).numeros;
    for (let i = 0; i + 37 < 80; i++) assert.equal(numeros[i], numeros[i + 37]);
  });

  test('todo número cifrado fica entre 0 e 36', () => {
    N.cifrar('ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789'.repeat(5)).numeros
      .forEach((C) => assert.ok(C >= 0 && C <= 36, `C=${C}`));
  });

  test('mod devolve resto positivo para números negativos', () => {
    assert.equal(N.mod(-8), 29);
    assert.equal(N.mod(-37), 0);
    assert.equal(N.mod(-38), 36);
  });
});

describe('Euclides estendido e chaves', () => {
  test('todo a de 1 a 36 tem inverso módulo 37 (porque 37 é primo)', () => {
    for (let a = 1; a < 37; a++) {
      const inv = N.inverso(a);
      assert.equal((a * inv) % 37, 1, `a=${a}`);
    }
  });

  test('a = 0 e a = 37 não têm inverso', () => {
    assert.equal(N.inverso(0), null);
    assert.equal(N.inverso(37), null);
  });

  test('com módulo não primo (36), a = 2, 3, 4, 6 não têm inverso', () => {
    for (const a of [2, 3, 4, 6, 9, 12, 18]) assert.equal(N.inverso(a, 36), null, `a=${a}`);
    assert.equal(N.inverso(5, 36), 29); // 5 × 29 = 145 = 4·36 + 1
  });

  test('passos de Euclides para 7 módulo 37', () => {
    const r = N.euclidesEstendido(7);
    assert.equal(r.mdc, 1);
    assert.equal(r.inverso, 16);
    assert.deepEqual(r.passos.map((p) => [p.dividendo, p.divisor, p.quociente, p.resto]), [
      [37, 7, 5, 2], [7, 2, 3, 1], [2, 1, 2, 0],
    ]);
  });

  test('chave inválida é recusada', () => {
    assert.throws(() => N.cifrar('A', { a: 0, b: 1, k: 1 }), /não tem inverso/);
    assert.throws(() => N.cifrar('A', { a: 1.5, b: 1, k: 1 }), /inteiro/);
    assert.throws(() => N.decifrar([1], { a: 37, b: 1, k: 1 }), /não tem inverso/);
  });

  test('b e k negativos ou maiores que 36 são reduzidos módulo 37', () => {
    assert.deepEqual(N.cifrar('CASA', { a: 7, b: -26, k: 40 }).numeros, N.cifrar('CASA').numeros);
  });

  test('toda chave válida faz ida e volta', () => {
    const msg = 'SALA 204 AS 19H30';
    for (let a = 1; a < 37; a++) {
      for (const [b, k] of [[0, 0], [11, 3], [36, 36], [5, 20]]) {
        assert.equal(idaEVolta(msg, { a, b, k }), msg, `a=${a} b=${b} k=${k}`);
      }
    }
  });

  test('chave errada não recupera a mensagem', () => {
    const numeros = N.cifrar('SEGURANCA', { a: 7, b: 11, k: 3 }).numeros;
    assert.notEqual(N.decifrar(numeros, { a: 7, b: 11, k: 4 }).texto, 'SEGURANCA');
  });
});

describe('Números (dígitos)', () => {
  test('dígitos 0–9 valem 27–36', () => {
    [...'0123456789'].forEach((d, k) => assert.equal(N.simboloParaValor(d), 27 + k));
    for (let v = 27; v <= 36; v++) assert.equal(N.valorParaSimbolo(v), String(v - 27));
  });

  test('mensagens com números fazem ida e volta', () => {
    for (const msg of ['0123456789', 'SALA 204', 'ADS 2026', '1 2 3', '000', 'A1B2C3']) {
      assert.equal(idaEVolta(msg), msg);
    }
  });

  test('número sobrescrito (²) vira dígito comum', () => {
    assert.equal(textoNormalizado('m²'), 'M2');
  });

  test('espaço vale 0', () => {
    assert.equal(N.simboloParaValor(' '), 0);
    assert.equal(N.valorParaSimbolo(0), ' ');
  });
});

describe('Acentos, cedilha e letras especiais', () => {
  const casos = {
    'áàâãä': 'AAAAA', 'ÁÀÂÃÄ': 'AAAAA',
    'éèêë': 'EEEE', 'ÉÈÊË': 'EEEE',
    'íìîï': 'IIII', 'ÍÌÎÏ': 'IIII',
    'óòôõö': 'OOOOO', 'ÓÒÔÕÖ': 'OOOOO',
    'úùûü': 'UUUU', 'ÚÙÛÜ': 'UUUU',
    'çÇ': 'CC', 'ñÑ': 'NN', 'ýÿ': 'YY',
  };
  for (const [entrada, esperado] of Object.entries(casos)) {
    test(`${entrada} → ${esperado}`, () => {
      assert.equal(textoNormalizado(entrada), esperado);
      assert.equal(idaEVolta(entrada), esperado);
    });
  }

  test('frase em português com acentos faz ida e volta', () => {
    assert.equal(idaEVolta('Não há ação sem paixão'), 'NAO HA ACAO SEM PAIXAO');
    assert.equal(idaEVolta('Informação é poder'), 'INFORMACAO E PODER');
  });

  test('acento digitado como caractere separado (a + ´ combinante) → A', () => {
    assert.equal(textoNormalizado('água'), 'AGUA');
  });

  test('letra cuja maiúscula gera acento separado (ǰ → J)', () => {
    assert.equal(textoNormalizado('ǰ'), 'J');
  });

  test('ligaduras e letras de largura total (ﬁ, ＡＢＣ)', () => {
    assert.equal(textoNormalizado('ﬁm'), 'FIM');
    assert.equal(textoNormalizado('ＡＢＣ'), 'ABC');
  });

  test('ß vira SS', () => {
    assert.equal(textoNormalizado('straße'), 'STRASSE');
  });

  test('minúsculas e maiúsculas geram a mesma cifra', () => {
    assert.deepEqual(N.cifrar('seguranca').numeros, N.cifrar('SEGURANCA').numeros);
  });

  for (const ch of ['æ', 'ø', 'ł', 'đ']) {
    test(`letra sem equivalente A–Z (${ch}) é recusada`, () => {
      assert.throws(() => N.cifrar(ch), new RegExp(ch.toUpperCase()));
    });
  }
});

describe('Espaços e caracteres invisíveis', () => {
  test('espaços repetidos, no início e no fim são preservados', () => {
    assert.equal(idaEVolta('  A  B  '), '  A  B  ');
  });

  test('mensagem só com espaços', () => {
    assert.equal(idaEVolta('   '), '   ');
  });

  test('tab vira espaço', () => {
    assert.equal(idaEVolta('A\tB'), 'A B');
  });

  test('quebra de linha (Enter) vira espaço', () => {
    assert.equal(idaEVolta('A\nB'), 'A B');
    assert.equal(idaEVolta('A\r\nB'), 'A B');
  });

  test('espaço não separável (copiado do Word/navegador) vira espaço', () => {
    assert.equal(idaEVolta('A B'), 'A B');
  });

  test('caracteres de largura zero são removidos', () => {
    assert.equal(idaEVolta('CA​SA'), 'CASA');
    assert.equal(idaEVolta('﻿CASA'), 'CASA');
    assert.equal(idaEVolta('CA­SA'), 'CASA');
  });

  test('mensagem vazia gera cifra vazia', () => {
    assert.deepEqual(N.cifrar('').numeros, []);
    assert.equal(N.decifrar([]).texto, '');
  });
});

describe('Símbolos recusados', () => {
  for (const ch of ['.', ',', ';', ':', '!', '?', '-', '@', '#', '"', "'", '(', '<', '/']) {
    test(`símbolo ${ch} é recusado`, () => {
      assert.throws(() => N.cifrar(`OLA${ch}`), /não permitido/i);
    });
  }

  test('cada caractere inválido aparece uma única vez no erro', () => {
    assert.throws(() => N.cifrar('A!B!C!'), (e) => e.message.split('"!"').length === 2);
  });

  test('emoji é recusado sem quebrar o caractere', () => {
    assert.throws(() => N.cifrar('OI 🔒'), /🔒/);
  });

  test('caractere de controle aparece de forma legível (U+0007)', () => {
    assert.throws(() => N.cifrar('A\u0007'), /U\+0007/);
  });
});

describe('Decifragem: leitura e validação dos números', () => {
  test('aceita hífen, vírgula, ponto e vírgula, espaços e quebras de linha', () => {
    const esperado = [32, 21, 2, 27];
    assert.deepEqual(N.lerNumeros('32 - 21 - 02 - 27'), esperado);
    assert.deepEqual(N.lerNumeros('32,21,2,27'), esperado);
    assert.deepEqual(N.lerNumeros('32; 21; 2; 27'), esperado);
    assert.deepEqual(N.lerNumeros('  32   21\n02\t27  '), esperado);
  });

  test('aceita travessões que o Word/PowerPoint colocam no lugar do hífen', () => {
    assert.deepEqual(N.lerNumeros('32 – 21 — 02 − 27'), [32, 21, 2, 27]);
  });

  test('entrada vazia gera lista vazia', () => {
    assert.deepEqual(N.lerNumeros(''), []);
    assert.deepEqual(N.lerNumeros('  -  '), []);
  });

  test('letras no meio dos números são recusadas (não somem em silêncio)', () => {
    assert.throws(() => N.lerNumeros('03 - X - 21'), /X/);
  });

  test('números decimais são recusados', () => {
    assert.throws(() => N.lerNumeros('3.5'), /\./);
  });

  test('números fora de 0–36 são recusados', () => {
    assert.throws(() => N.decifrar([37]), /fora do intervalo/);
    assert.throws(() => N.decifrar([3, 99]), /posição 1/);
  });

  test('valor não inteiro é recusado', () => {
    assert.throws(() => N.decifrar([1.5]));
  });

  test('formatarNumeros usa dois dígitos', () => {
    assert.equal(N.formatarNumeros([0, 5, 36]), '00 - 05 - 36');
  });
});

describe('Ataque de força bruta', () => {
  test('testa todas as 49.284 chaves (36 × 37 × 37)', () => {
    assert.equal(N.atacar(N.cifrar('TESTE').numeros).testadas, 36 * 37 * 37);
  });

  test('quebra mensagens de tamanho médio com chaves aleatórias', () => {
    const aleatorio = gerador(37);
    const frases = [
      'SEGURANCA DA INFORMACAO',
      'ATAQUE AO AMANHECER',
      'A REUNIAO SERA NA SALA 204 AS 19H30',
      'ESTA E UMA MENSAGEM SECRETA QUE NINGUEM DEVE DESCOBRIR',
    ];
    for (const msg of frases) {
      const chave = { a: inteiro(aleatorio, 1, 36), b: inteiro(aleatorio, 0, 36), k: inteiro(aleatorio, 0, 36) };
      const r = N.atacar(N.cifrar(msg, chave).numeros);
      assert.equal(r.candidatos[0].texto, msg, `chave ${JSON.stringify(chave)}`);
    }
  });

  test('com uma palavra conhecida, até mensagem curta é quebrada', () => {
    const numeros = N.cifrar('CASA', { a: 19, b: 4, k: 30 }).numeros;
    const r = N.atacar(numeros, { palavraConhecida: 'casa' });
    assert.equal(r.candidatos[0].texto, 'CASA');
    assert.deepEqual(r.candidatos[0].chave, { a: 19, b: 4, k: 30 });
  });

  test('cifra vazia não quebra o ataque', () => {
    assert.ok(Array.isArray(N.atacar([]).candidatos));
  });
});

describe('Testes aleatórios (2000 mensagens, chaves aleatórias)', () => {
  test('toda mensagem válida faz ida e volta', () => {
    const aleatorio = gerador(2026);
    const alfabeto = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz 0123456789áéíóúãõâêôçÁÉÍÓÚÃÕÇ'];
    for (let n = 0; n < 2000; n++) {
      const tamanho = inteiro(aleatorio, 0, 80);
      let msg = '';
      for (let j = 0; j < tamanho; j++) msg += alfabeto[Math.floor(aleatorio() * alfabeto.length)];
      const chave = { a: inteiro(aleatorio, 1, 36), b: inteiro(aleatorio, 0, 36), k: inteiro(aleatorio, 0, 36) };
      const { texto, numeros } = N.cifrar(msg, chave);
      assert.equal(N.decifrar(numeros, chave).texto, texto, `falhou com "${msg}"`);
      assert.equal(texto.length, numeros.length);
    }
  });

  test('normalizar duas vezes dá o mesmo resultado', () => {
    for (const s of ['Ação', 'straße', 'ﬁm', 'ǰ', 'A B', 'CA​SA', 'm²']) {
      assert.equal(N.normalizar(N.normalizar(s)), N.normalizar(s));
    }
  });
});
