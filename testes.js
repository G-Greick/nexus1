// Os 5 exemplos completos de execução da NEXUS-1 — execute com:  node testes.js
const N = require('./nexus1.js');

const EXEMPLOS = [
  'CASA',
  'Segurança da Informação',
  'ATAQUE AO AMANHECER',
  'Sala 204 às 19h30',
  'Criptografia é ciência',
];

let falhas = 0;
console.log(`Chave: a = ${N.CHAVE_PADRAO.a}, b = ${N.CHAVE_PADRAO.b}, k = ${N.CHAVE_PADRAO.k}`);
console.log('C = (7·P + 11 + 3·i) mod 37   |   P = 16·(C − 11 − 3·i) mod 37\n');

EXEMPLOS.forEach((msg, n) => {
  const { texto, numeros } = N.cifrar(msg);
  const recuperado = N.decifrar(numeros).texto;
  const ok = recuperado === texto;
  if (!ok) falhas++;

  console.log(`Exemplo ${n + 1}`);
  console.log(`  Original:    ${msg}`);
  if (texto !== msg) console.log(`  Normalizado: ${texto}`);
  console.log(`  Cifrado:     ${N.formatarNumeros(numeros)}`);
  console.log(`  Decifrado:   ${recuperado}`);
  console.log(`  Resultado:   ${ok ? 'OK' : 'FALHOU'}\n`);
});

console.log(falhas === 0 ? 'Os 5 exemplos passaram.' : `${falhas} falha(s).`);
process.exit(falhas === 0 ? 0 : 1);
