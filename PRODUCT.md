# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Professor e turma da disciplina Segurança de Sistemas de Informação, assistindo à apresentação final (2026-12-04, 15 min, programa rodando ao vivo) com o site projetado na sala.
- Colegas que escaneiam o QR code da aba Mensagem secreta e decifram a mensagem no próprio celular.
- O autor, que conduz a apresentação e usa o Modo aula para mostrar as contas etapa por etapa.

## Product Purpose

Simulador didático da NEXUS-1, uma cifra afim posicional própria: C = (aP + b + ki) mod 37, chave padrão a=7, b=11, k=3. Cifra e decifra mensagens, mostra a matemática passo a passo, compartilha mensagens cifradas por link/QR e demonstra como a cifra é quebrada. Sucesso: a turma entende o mecanismo e o projeto é avaliado bem.

## Positioning

A mesma letra vira números diferentes conforme a posição (CASA → 32 - 21 - 02 - 27). O site demonstra isso ao vivo e também prova a fraqueza da própria cifra (força bruta em 49.284 chaves).

## Operating Context

Projetor em sala de aula; celulares dos colegas via QR code. Seis abas: Simulador, Modo aula, Mensagem secreta, Laboratório de chaves, Ataque, Tabela e testes. Publicado em g-greick.github.io/nexus1 a partir do branch main (todo push republica).

## Capabilities and Constraints

- HTML/CSS/JS estático, sem build. `index.html`, `styles.css`, `app.js`, `nexus1.js`; testes em `nexus1.test.js` (node --test) e `testes.js`.
- Tudo roda no navegador; nada é enviado ao servidor (cifra no fragmento `#` do link).
- Os números da cifra aparecem também nos slides e no documento: mudanças na fórmula ou nos exemplos precisam atualizar os quatro.
- O app.js depende dos IDs e classes do HTML; mudanças visuais não podem quebrá-los.

## Brand Commitments

- Nome NEXUS-1. Textos em português do Brasil.
- Visual escuro apenas, na estética de pôsteres de produtos de tecnologia que o usuário enviou como referência (decidido em 2026-11-27). Estrutura das abas e do conteúdo mantida.

## Evidence on Hand

Exemplos reais da cifra (CASA, os 5 testes, 82 testes automatizados). Nenhum depoimento, métrica ou imagem de produto: não inventar.

## Product Principles

1. A matemática fica sempre visível e conferível.
2. Funciona ao vivo, sem internet exceto o QR code.
3. Honestidade: a cifra é didática e o site mostra como quebrá-la.
