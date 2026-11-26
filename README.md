# NEXUS-1 · cifra afim posicional

Projeto da disciplina **Segurança de Sistemas de Informação**: uma cifra criptográfica própria, com modelagem matemática, implementação e testes.

**Acesse:** https://g-greick.github.io/nexus1/

## A cifra

Cada símbolo vira um número, é multiplicado, deslocado e ganha um ajuste que depende da sua posição na mensagem:

```
Cifragem:    C = (7·P + 11 + 3·i) mod 37
Decifragem:  P = 16·(C − 11 − 3·i) mod 37
```

| Símbolo | Valor |
|---|---|
| espaço | 0 |
| A – Z | 1 – 26 |
| 0 – 9 | 27 – 36 |

- `P`: valor do símbolo original
- `i`: posição do símbolo na mensagem, começando em 0
- `16` é o inverso de 7 módulo 37, porque 7 × 16 = 112 = 3 · 37 + 1
- 37 é primo, então todo multiplicador de 1 a 36 tem inverso e a decifragem sempre funciona

Exemplo: `CASA` → `32 - 21 - 02 - 27`. As duas letras A viraram 21 e 27: a mesma letra gera números diferentes conforme a posição, o que dificulta a análise de frequência.

Acentos e cedilha são convertidos (`ação` → `ACAO`). Os números 7, 11 e 3 formam a chave padrão e podem ser trocados no Laboratório de chaves.

## O que o site faz

| Aba | Para quê |
|---|---|
| **Simulador** | Cifra e decifra mensagens, com o passo a passo de todas as contas |
| **Modo aula** | Anima a conta de cada símbolo, etapa por etapa, com uma roda que mostra o `mod 37` |
| **Mensagem secreta** | Gera um link e um QR code com a mensagem cifrada; quem abre decifra no celular |
| **Laboratório de chaves** | Troca a chave, calcula o inverso pelo Algoritmo de Euclides estendido e mostra por que o módulo precisa ser primo |
| **Ataque** | Análise de frequência comparada com a cifra de César, e força bruta que testa as 49.284 chaves possíveis |
| **Tabela e testes** | Tabela de valores e os 5 exemplos completos |

Tudo roda no navegador. Nenhum texto é enviado para servidor: no link compartilhado, a cifra vai depois do `#`, parte que o navegador não envia.

## Como rodar

Abra o `index.html` no navegador (dois cliques). Não precisa instalar nada; só o QR code depende de internet.

Testes (requer [Node.js](https://nodejs.org) 18 ou superior):

```bash
node testes.js     # os 5 exemplos completos de execução
node --test        # bateria automatizada (82 testes)
```

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `nexus1.js` | O algoritmo: cifragem, decifragem, Euclides estendido e ataque de força bruta |
| `app.js` | A interface interativa |
| `index.html`, `styles.css` | A página |
| `testes.js` | Os 5 exemplos pedidos no projeto |
| `nexus1.test.js` | Testes de acentos, números, espaços, símbolos inválidos, todas as chaves, ataque e 2.000 mensagens aleatórias |

## Limitações

A NEXUS-1 é uma cifra didática e não deve proteger informações reais. Há só 36 × 37 × 37 = 49.284 chaves possíveis, e a aba Ataque mostra um computador testando todas em milissegundos. Cifras usadas de verdade, como o AES, têm 2¹²⁸ chaves ou mais.
