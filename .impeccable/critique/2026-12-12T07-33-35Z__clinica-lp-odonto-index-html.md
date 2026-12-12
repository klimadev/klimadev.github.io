---
target: clinica/lp-odonto/index.html mobile
total_score: 20
p0_count: 0
p1_count: 3
timestamp: 2026-12-12T07-33-35Z
slug: clinica-lp-odonto-index-html
---
# Critique — clinica/lp-odonto/index.html (mobile) + whiteboard v1
Method: dual-agent (A: CritiqueA · B: CritiqueB)

## Nielsen 20/40
Status 2 · Mundo real 3 · Controle 2 · Consistência 2 · Prevenção de erros 1 · Reconhecer 2 · Flexibilidade 2 · Minimalismo 1 · Recuperação 2 · Ajuda 3

## Anti-patterns
Pagina: parcialmente AI slop (identidade existe; excesso de efeitos/padroes/slop de composicao). Whiteboard v1: AI slop generico (dark shell, emoji-icon, mock generico, depois != antes). Detector B: 8 achados, 4 falsos positivos (single-font x2, numbered-markers, dark-glow); reais: layout-transition x2 (padding/height header); em-dash 21x cada (contagem literal, sem defeito comprovado). Verificacao manual B: CTA 2.32-3.77:1 falha; H1 coral 2.32:1 falha large; kicker 3.05-3.38:1 falha; legal 3.28:1 falha; mock v1 gradiente 3.77:1 ainda falha; 7 hovers sem gate; vh sem svh/dvh; sem env()/viewport-fit; 0 srcset/fetchpriority em 15 imgs; emoji-icon so no whiteboard.

## Prioridades
[P1] Saida legivel/tocavel: CTA teal-d #0d535c branco 8.72:1 ou coral solido #b9341c 5.88:1; alvo >=48px; bottom bar unica c/ safe-area no lugar do float.
[P1] Efeitos apagam conteudo: Jornada corta texto; H2 proof truncado (nowrap script). Mobile: cartoes no fluxo, sem titulo fatiado, text-wrap:balance.
[P1] Sintoma != diagnostico: linguagem condicional + urgencia antes + saida presencial; revisao RT.
[P2] Arquitetura duplicada: fundir servicos/coverflow e passos/Jornada; ordem hero->sintomas->como funciona->tratamentos(1x)->prova->FAQ->CTA final.
[P2] Promessa unica Meta: rotulo unico Pedir avaliacao gratuita no WhatsApp; microcopy foto no hero; numero unico de avaliacoes linkado.

## Personas
Ansioso c/ dor: hero generico + diagnostico categorico + urgencia escondida. Idoso baixa visao: contraste x4 falhas + texto 12.5-12.8px + alvo 38px + float sobre texto. Lead Meta: sem message-match, gratuita so no fim, prova sem link.

## Fortes
Copy com cenas reais; identidade (tokens/ilustracoes/mascote); FAQ nativo, aria-pressed, range acessivel, reduced-motion completo.
