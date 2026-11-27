---
name: NEXUS-1
description: Simulador didático de uma cifra afim posicional, vestido como pôster escuro de lançamento de produto tech.
colors:
  bg: "#03060f"
  bg-deep: "#02040a"
  surface-2: "#101b38"
  field: "#050a19"
  panel-top: "#13214a"
  panel-base: "#0a1430"
  pedestal-top: "#102660"
  pedestal-base: "#0a1840"
  text: "#eef3ff"
  text-soft: "#dbe6ff"
  title-ice: "#cfe0ff"
  muted: "#9aa8c7"
  border: "#1c2b55"
  border-strong: "#2c4791"
  border-card: "#2a4285"
  border-pedestal: "#2d55c4"
  accent: "#2f6bff"
  accent-strong: "#5cc8ff"
  accent-beam: "#8fdcff"
  accent-soft: "#0d2257"
  accent-text: "#ffffff"
  highlight: "#ff8a3d"
  highlight-soft: "#3a1c09"
  error: "#ff7a7a"
  error-soft: "#3a0f17"
  ok: "#3ddc97"
  ok-soft: "#0b3326"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "clamp(56px, 11vw, 96px)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "\"wdth\" 125"
  headline:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 900
    lineHeight: 1.05
    letterSpacing: "-0.005em"
    fontVariation: "\"wdth\" 125"
  title:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.03em"
    fontVariation: "\"wdth\" 115"
  tab:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.03em"
    fontVariation: "\"wdth\" 104"
  label:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.07em"
    fontVariation: "\"wdth\" 112"
  metric:
    fontFamily: "Archivo, Arial Narrow, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 900
    lineHeight: 1.1
    fontFeature: "\"tnum\""
    fontVariation: "\"wdth\" 125"
  body:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    fontVariation: "\"wdth\" 100"
  lead:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  data:
    fontFamily: "JetBrains Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.5
  data-hero:
    fontFamily: "JetBrains Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "0.04em"
  input:
    fontFamily: "JetBrains Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  bar: "3px"
  key: "5px"
  xs: "7px"
  control: "10px"
  list: "12px"
  qr: "14px"
  card: "16px"
  feature: "18px"
  pill: "99px"
spacing:
  hair: "2px"
  xs: "6px"
  sm: "8px"
  md: "12px"
  grid-tight: "14px"
  grid: "18px"
  card: "22px"
  gutter: "16px"
  tabs-gap: "32px"
  section: "40px"
  footer: "64px"
components:
  button:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "10px 15px"
  button-hover:
    backgroundColor: "#17264d"
  button-primary:
    backgroundColor: "#2f66f0"
    textColor: "{colors.accent-text}"
    rounded: "{rounded.control}"
    padding: "10px 15px"
  button-icon:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "10px 11px"
    width: "42px"
  segment-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-text}"
    padding: "10px 15px"
  tab:
    textColor: "{colors.muted}"
    typography: "{typography.tab}"
    rounded: "0"
    padding: "17px 11px 14px"
  tab-active:
    textColor: "#ffffff"
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.text}"
    typography: "{typography.input}"
    rounded: "{rounded.control}"
    padding: "11px 13px"
  card:
    backgroundColor: "{colors.panel-top}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  result-pedestal:
    backgroundColor: "{colors.pedestal-top}"
    textColor: "#ffffff"
    typography: "{typography.data}"
    rounded: "{rounded.control}"
    padding: "13px 15px"
  chip:
    backgroundColor: "{colors.panel-base}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "9px 14px"
  badge-ok:
    backgroundColor: "{colors.ok-soft}"
    textColor: "{colors.ok}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  badge-fail:
    backgroundColor: "{colors.error-soft}"
    textColor: "{colors.error}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  token-current:
    backgroundColor: "#4a2410"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    width: "46px"
    height: "54px"
---

# Design System: NEXUS-1

## Overview

**Creative North Star: "A Cifra na Vitrine"**

O simulador é vestido como um pôster de lançamento de produto tech, e o produto é a própria cifra. Um chão navy quase preto, halos de azul elétrico ao fundo e um arco fino de luz atrás do título fazem o palco. Fórmulas, números e resultados ficam sobre esse palco como peças de vitrine: painéis navy com borda azul fria, uma linha de luz no topo de cada painel, e o resultado da cifra sobre um "pedestal" iluminado por baixo.

A densidade é de ferramenta, não de página de marketing: seis abas fixas, cartões em grade e controles compactos de raio médio, pensados para serem lidos no projetor da sala e usados no celular. O tom é só escuro (`color-scheme: dark`); não existe tema claro. A tipografia faz o barulho: Archivo larga em peso 900 e caixa alta para títulos, Archivo normal para o texto e JetBrains Mono para todo número da cifra.

A referência recusada é o painel cinza com acento teal e cartões brancos que este mundo substituiu.

**Key Characteristics:**
- Fundo navy quase preto com halos radiais azuis fixos e um arco de luz de 1px atrás do cabeçalho (só acima de 520px).
- Dois azuis com funções separadas: elétrico para ação e preenchimento, ciano para luz e sinal.
- Laranja reservado ao "agora": a etapa atual, o ponteiro da roda e a chave personalizada.
- Painéis com luz de contorno interna no topo e sombra longa e escura embaixo.
- Títulos em Archivo larga (wdth 125) caixa alta; números sempre em mono.
- O resultado da cifra fica num pedestal com brilho ciano por baixo.

## Colors

Uma paleta de noite azul: neutros navy em camadas, dois azuis com papéis distintos, um laranja raro e um par de semáforo para conferências.

### Primary
- **Azul Elétrico** (accent): o azul de ação. Preenche o segmento selecionado, as barras dos gráficos, o controle deslizante, a borda de foco dos campos e a borda da mensagem recebida. O botão primário usa uma variação em degradê do mesmo azul (#2f66f0 para #1d47cf) com borda #4a7dff.
- **Ciano de Sinal** (accent-strong): o azul de luz. Sublinhado da aba ativa, contorno de foco, links, código inline, ponto do chip, valores fortes nas tabelas, a letra da chave no laboratório e a linha de luz no topo dos cartões de fórmula.
- **Feixe Ciano** (accent-beam): a luz mais clara, usada só nos traços de 2px que sublinham o pedestal e o texto revelado.
- **Azul Profundo** (accent-soft): fundo das fichas de primos válidos; o azul em repouso.

### Secondary
- **Laranja de Destaque** (highlight): marca o que está acontecendo agora: a ficha atual na fita do Modo aula, a etapa atual da lista, o ponteiro da roda e o ponto do chip quando a chave é personalizada. Sempre com o fundo **Brasa Escura** (highlight-soft) ou o degradê #4a2410 para #2a1306.

### Tertiary
- **Verde Confere** (ok) sobre **Verde Noite** (ok-soft): selos e textos de "confere" / chave válida.
- **Coral de Erro** (error) sobre **Vinho Noite** (error-soft): mensagens de erro, selos de falha, primos sem inverso (riscados).

### Neutral
- **Chão Noturno** (bg) e **Chão Profundo** (bg-deep): o fundo da página, descendo em degradê vertical de #050a1c até bg-deep, com os halos azuis por cima.
- **Painel Navy** (panel-top para panel-base): degradê das células do alfabeto e das fichas; os cartões usam a mesma família em rgba (rgb(20 34 74 / 92%) para rgb(9 16 36 / 94%)).
- **Pedestal** (pedestal-top para pedestal-base): o degradê mais azul, reservado ao resultado e ao primeiro candidato do ataque.
- **Superfície de Controle** (surface-2): fundo dos botões comuns, dos avisos e das teclas `kbd`.
- **Poço** (field): fundo afundado de campos de texto e do controle segmentado.
- **Gelo** (text), **Gelo Suave** (text-soft) e **Título Gelo** (title-ice): texto principal, rótulos de formulário e títulos h3 / rótulos de fórmula.
- **Névoa** (muted): texto secundário, abas inativas, cabeçalhos de tabela, legendas.
- **Fio** (border), **Fio Forte** (border-strong), **Borda de Cartão** (border-card) e **Borda de Pedestal** (border-pedestal): a escada de bordas, do divisor ao destaque.

### Named Rules
**The Two Blues Rule.** O azul elétrico faz e preenche; o ciano ilumina e sinaliza. Um botão, uma barra ou um segmento selecionado é elétrico; um sublinhado, um contorno de foco, um traço de luz ou um número em destaque é ciano. Não troque os papéis.

**The Orange Is Now Rule.** O laranja aparece só no elemento que é o estado atual (ou na chave fora do padrão). Nunca como acento decorativo, nunca em mais de um ponto por vez dentro de uma mesma fita ou lista.

**The Night Only Rule.** O sistema é só escuro. As únicas superfícies claras são inversões funcionais: o quadro branco do QR code (para ser lido pela câmera) e a dica flutuante dos gráficos (#eef3ff com texto #03060f).

## Typography

**Display Font:** Archivo variável (wdth 62–125, peso 100–900), auto-hospedada, com Arial Narrow e system-ui de reserva
**Body Font:** Archivo em largura normal (wdth 100)
**Label/Mono Font:** JetBrains Mono (peso 400–800), auto-hospedada, com ui-monospace, Cascadia Mono e Consolas de reserva

**Character:** Uma única família faz os dois papéis pela largura: esticada e em peso 900 ela grita como manchete de pôster; em largura normal ela lê como texto. A mono traz a precisão de máquina para cada número da cifra.

### Hierarchy
- **Display** (900, clamp(56px, 11vw, 96px), 0.9, wdth 125, caixa alta): só o "NEXUS-1" do cabeçalho, preenchido com degradê vertical branco → #9cc8ff → #3b78ff recortado no texto.
- **Headline** (900, 30px, 1.05, wdth 125, caixa alta; 24px abaixo de 520px): títulos de seção (h2). Na mensagem recebida, 24px (20px no celular).
- **Title** (800, 15px, 1.25, wdth 115, 0.03em, caixa alta, Título Gelo): títulos de cartão (h3) e o rótulo dos cartões de fórmula (este em wdth 100).
- **Tab** (700, 13px, wdth 104, 0.03em, caixa alta): as abas.
- **Label** (700, 11px, 1.2, wdth 112, 0.07em, caixa alta, Névoa): cabeçalhos de tabela, nomes das fitas, rótulos de métrica; a tag das etapas usa 10px com 0.08em e wdth 115; os selos usam 800 11px wdth 115.
- **Metric** (900, 28px, 1.1, wdth 125, números tabulares): números grandes do laboratório e do ataque.
- **Body** (400, 16px, 1.5): texto corrido; o parágrafo de abertura fica em 17px Névoa com no máximo 620–680px.
- **Data** (JetBrains Mono 700, 18px, 1.5): resultado da cifra; a equação dos cartões de fórmula em 19px; campos de texto em 500 17px; texto revelado em 800 30px com 0.04em.

### Named Rules
**The Wide Shout Rule.** Caixa alta e largura acima de 100 pertencem só à Archivo nos papéis de título, aba, rótulo e métrica. Texto corrido nunca é largo nem em caixa alta.

**The Numbers Are Mono Rule.** Todo número que a cifra produz ou consome (equações, resultados, fichas, células do alfabeto, campos, candidatos, eixos) vai em JetBrains Mono, com números tabulares nas tabelas.

## Layout

Coluna única centralizada de até 1120px com calha lateral de 16px e 72px de respiro no fim. O cabeçalho tem a barra de marca (logo SVG de 28px + nome da disciplina à esquerda, chip da chave à direita) e o bloco do título com no máximo 760px.

As abas ficam fixas no topo (sticky) numa barra navy translúcida (rgb(3 6 15 / 78%) com desfoque de 14px), estendida até as bordas com margem negativa de 16px; rolam na horizontal sem barra e, quando há abas escondidas, a borda direita esmaece por máscara (48px) até o usuário chegar ao fim.

Grades responsivas por auto-fit: cartões em `minmax(min(320px, 100%), 1fr)` com 18px de intervalo e fórmulas em `minmax(min(260px, 100%), 1fr)` com 14px. Seções separadas por 40px; rodapé a 64px com fio no topo. O palco do Modo aula divide 1.2fr / 1fr (mínimo 260px) e empilha abaixo de 760px. Abaixo de 520px: cartões passam a 18px de padding, h2 a 24px, as fichas encolhem para 38×46px e o arco de luz do fundo some.

## Elevation & Depth

Profundidade por luz, não por camadas cinza: um palco escuro com halos azuis fixos, painéis que recebem uma linha de luz interna no topo e projetam uma sombra longa e escura, e destaques que emitem brilho azul para baixo. Nenhuma sombra deslocada dura; toda sombra é difusa e negativa no espalhamento.

### Shadow Vocabulary
- **Rim** (`box-shadow: inset 0 1px 0 rgb(150 200 255 / 14%)`): luz de contorno no topo de cartões, botões, chip, tabelas, células e fichas.
- **Queda** (`box-shadow: 0 24px 48px -24px rgb(0 0 0 / 90%)`): sombra dos cartões, somada ao Rim.
- **Brilho** (`box-shadow: 0 18px 32px -14px rgb(47 107 255 / 60%)`): só em peças de vitrine: botão primário, pedestal do resultado, mensagem recebida, primeiro candidato, QR code.
- **Brilho Laranja** (`box-shadow: 0 14px 22px -10px rgb(255 138 61 / 55%)`): a ficha atual, que também sobe 4px.
- **Poço** (`box-shadow: inset 0 2px 6px rgb(0 0 0 / 45%)`): campos de texto afundados.

### Named Rules
**The Rim Light Rule.** Toda superfície elevada leva o Rim no topo; é isso que a separa do chão, não uma borda clara nem um fundo cinza.

**The Pedestal Rule.** O Brilho azul é reservado ao que a turma deve olhar: o resultado e a ação principal. O pedestal combina degradê #102660 → #0a1840, borda #2d55c4, Brilho, um halo radial ciano 26px abaixo e um traço de feixe de 2px na base.

## Shapes

Cantos medianamente arredondados, crescendo com o tamanho da peça: 3px no topo das barras do gráfico, 5px nas teclas, 7px nas fichas de primos e na dica, 10px em todo controle (botões, campos, segmentado, resultado, fichas, avisos), 12px em tabelas e candidatos, 14px no QR, 16px nos cartões, 18px na mensagem recebida e pílula (99px) para chip e selos. Bordas sempre de 1px em azul frio (exceto o sublinhado de 3px da aba ativa e a base de 2px das teclas). Traços de luz são linhas de 1–2px com degradê que some nas pontas.

## Components

### Buttons
Táteis e frios: superfícies navy com luz no topo, e um único azul que brilha.
- **Shape:** cantos de controle (10px), 14px peso 700, ícone SVG de 18px com 8px de intervalo.
- **Padrão:** fundo surface-2, borda border-strong, Rim; hover escurece para #17264d com borda #3c5cb0.
- **Primary:** degradê #2f66f0 → #1d47cf, borda #4a7dff, texto branco, Rim branco a 28% + Brilho; hover clareia com brightness(1.12) e borda #7aa6ff.
- **Ícone:** 10px 11px de padding, mínimo 42px de largura, só SVG inline (nunca glifos de texto).
- **Disabled:** opacidade .45, sem hover.
- **Segmentado:** grupo em poço (field) com borda border-strong; botões sem borda nem sombra em Névoa; o selecionado vira Azul Elétrico com texto branco.

### Chips
- **Style:** pílula, fundo rgb(10 18 38 / 80%), borda border-strong, Rim, JetBrains Mono 600 13px, ponto de 8px em Ciano com anel de 3px.
- **State:** chave personalizada troca o ponto para laranja. Selos: pílula Archivo 800 11px, verde ou coral sobre o fundo noite correspondente.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** degradê navy rgb(20 34 74 / 92%) → rgb(9 16 36 / 94%).
- **Shadow Strategy:** Rim + Queda.
- **Border:** 1px #2a4285.
- **Internal Padding:** 22px (18px no celular). Cartões de fórmula somam uma linha de luz ciano de 1px no topo, recuada 12% de cada lado.

### Inputs / Fields
- **Style:** poço (field), borda 1px border, 10px de raio, JetBrains Mono 500 17px, sombra interna de Poço; placeholder #7484a8.
- **Focus:** borda vira Azul Elétrico; foco por teclado em qualquer elemento ganha contorno Ciano de 2px com 2px de afastamento.
- **Hover:** borda border-strong.
- **Error:** caixa coral sobre Vinho Noite, borda coral a 30%.

### Navigation
- **Abas:** Archivo 700 13px larga e caixa alta em Névoa, sem fundo, sublinhado transparente de 3px; hover clareia o texto; a ativa fica branca com sublinhado Ciano. Barra sticky translúcida com desfoque e esmaecimento à direita quando transborda. Ao trocar de aba, o painel entra em 0.45s subindo 6px (`cubic-bezier(.16, 1, .3, 1)`), desligado em movimento reduzido.

### Pedestal do Resultado (signature)
O resultado da cifra é a peça de vitrine: mono 700 18px branca sobre o degradê de pedestal, borda #2d55c4, Brilho azul, um halo ciano radial projetado embaixo e um traço de feixe na base. O texto revelado da mensagem recebida segue a mesma ideia em escala de manchete (mono 800 30px) com um feixe sublinhado de até 380px que brilha para baixo.

### Fita e Fichas (Modo aula)
Fichas de 46×54px, mono 800 18px, degradê navy e Rim. Feita: degradê azul #16357f → #0d2257 com borda de pedestal. Atual: laranja (borda highlight, degradê brasa, sobe 4px, Brilho Laranja). Pendente: texto transparente. A lista de etapas espelha a fita: a etapa atual em Brasa Escura com borda laranja, as futuras a 72% de opacidade.

## Do's and Don'ts

### Do:
- **Do** apoiar toda superfície elevada no Rim (`inset 0 1px 0 rgb(150 200 255 / 14%)`) e, nos cartões, na Queda.
- **Do** usar Azul Elétrico (#2f6bff) para ação e preenchimento e Ciano (#5cc8ff) para luz, foco e números em destaque.
- **Do** reservar o laranja (#ff8a3d) ao estado atual: ficha, etapa, ponteiro, chave personalizada.
- **Do** escrever títulos, abas e rótulos em Archivo larga caixa alta, e todo número da cifra em JetBrains Mono.
- **Do** dar ao resultado principal o tratamento de pedestal (degradê #102660 → #0a1840, Brilho, halo e feixe na base).
- **Do** desenhar ícones como SVG inline com `currentColor`.
- **Do** manter as fontes auto-hospedadas em `fonts/`; o site precisa funcionar offline.

### Don't:
- **Don't** criar tema claro nem superfícies brancas, exceto o quadro do QR e a dica dos gráficos.
- **Don't** voltar ao painel cinza com acento teal e cartões brancos.
- **Don't** usar o Brilho azul em elementos secundários; ele marca só a ação principal e as peças de vitrine.
- **Don't** usar sombras deslocadas duras; toda sombra aqui é difusa com espalhamento negativo.
- **Don't** pôr texto corrido em caixa alta ou em largura acima de 100.
- **Don't** usar glifos de texto (▶ ⏸ ↺) como ícones.
- **Don't** trocar a Archivo por uma fonte de sistema nos títulos.
