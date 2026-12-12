# MAPA MOBILE — SorriaVida `clinica/lp-odonto/`
### Atual × Proposto × Porquê (cérebro/UX) · Documento de revisão do designer — NADA foi editado no `index.html`

> **Como revisar:** responda por ID — `M01 OK` / `M01 REVISA: ...` / `M01 CORTA`. Só implemento após sua aprovação item a item.
> **Base:** auditoria linha-a-linha (1.093 linhas) + prints reais em 320/360/390px (`_audit/*.png`) + medições em viewport 360px via Puppeteer.
> **Skills aplicadas:** `mobile-native` · `impeccable` (adapt/audit/brand) · `emil-design-eng` · `accessibility` (WCAG 2.2).

---

## 0. Veredito em 1 frase

A LP **não quebra** no mobile (sem overflow, grids empilham, `prefers-reduced-motion` exemplar) — mas foi **escalada de desktop**, não **repensada para o polegar**: o CTA principal falha contraste e alvo no header, não há barra inferior nem safe-area, o hero desperdiça o 1º fold, a seção-teatro (Jornada) corta texto, e o botão flutuante sobrepõe o conteúdo no fim da página. Altura total medida em 360px: **15.729px de scroll**.

### Scores (impeccable audit, 0–4)

| Dimensão | Score | Frase |
|---|---|---|
| Acessibilidade | 2.5/4 | Semântica boa, mas contraste do CTA/kicker e foco invisível reprovam AA |
| Performance | 3.5/4 | Arquivo único, zero webfont/tracker; faltam `fetchpriority`/`srcset`, CLS no coverflow |
| Responsivo | 3.0/4 | Breakpoints completos; sem safe-area, sem bottom bar, sticky em `vh` |
| Theming | 3.5/4 | Tokens consistentes; `theme-color` único |
| Anti-patterns | 3.0/4 | Cards idênticos, eyebrow repetida, CSS morto |
| **Total** | **15.5/20** | Bom esqueleto, refino mobile é o trabalho |

### O que JÁ está refinado (manter — não mexer)

| Evidência | Onde |
|---|---|
| Sem overflow horizontal: `scrollWidth=360=innerWidth` (medido) | print 360 |
| `:active scale(.97)` nos botões, transição por propriedade (nunca `all`) | `index.html:55-56` |
| Todas as animações só `transform/opacity/clip-path` — zero layout | keyframes `:143-159` |
| `prefers-reduced-motion` completo: zera animações, mantém leitura | `:31` |
| Reveal por IntersectionObserver com stagger capado 70ms×3 | `:159` |
| FAQ nativo `<details>/<summary>`, alvo ≈56px+ | `:254,:297` |
| Imagens abaixo da dobra `loading=lazy` + dimensões (anti-CLS) | `:484+` |
| Z-index sóbrio (header 50, float 60, sem 9999); `backdrop-filter` moderado | `:41,:394` |
| `touch-action:pan-y` + `user-select:none` corretos no slider antes/depois | `:317` |

---

## 1. Prints (evidência)

| Arquivo | O que prova |
|---|---|
| `mobile-360-top.png` | Hero: h1 40px com "em" órfão em linha própria; CTA header 38px; hero ocupa 1.031px |
| `mobile-390-top.png` / `sec-00-top.png` | Mesmo, em 390px |
| `sec-01-servicos.png` | 4 cards idênticos empilhados ≈600px de scroll antes de qualquer payoff |
| `sec-03-jornada.png` | **Card circular corta o texto** ("…conversa e diagnóstico…" ilegível) |
| `sec-12-perguntas.png` | **Float WhatsApp sobrepõe pergunta e botão + do FAQ** |
| `mobile-390-full.png` | Página inteira 390px (15.7k px) |

Medições 360px (Puppeteer): header `360×60` · botão header `184×38` · botão hero `252×50` · `.wa-float` `57×57@bottom:18px` · h1 `40px/320px` · `summary` `274×87`.

---

## 2. O mapa — item a item

Legenda severidade: **P1** = fere WCAG/conversão no mobile · **P2** = atrito cognitivo/motor visível · **P3** = polish/limpeza.
"Proposto" é **hipótese de design para sua aprovação** — não foi aplicado.

---

### TIPOGRAFIA & LEITURA

| ID | Sev | Atual (evidência) | Proposto | Porquê — cérebro/UX |
|---|---|---|---|---|
| M01 | P1 | Branco sobre gradiente coral `#ff8a5f→#e84e30` = **2.3–3.8:1** (texto 15.5px bold, exige 4.5:1) `:55` | Gradiente escurecido ou coral sólido ≥4.5:1 com branco (ex.: base `#c73e24`→`#e84e30` só no miolo) | **Fluência de processamento:** texto de baixo contraste exige mais esforço visual por fixação; no print 360 o lado claro do botão "lava" o rótulo. Saliência sem legibilidade = clique evitado, não atraído |
| M02 | P1 | Kicker coral 13px uppercase = **~3.0:1** `:156` (repetido em toda seção) | Coral escuro p/ texto pequeno (ou teal-ink); coral vivo só em ≥24px/display | Texto pequeno a 3:1 cai abaixo do limiar de leitura confortável (WCAG AA 1.4.3). E ver M19: a repetição vira ruído |
| M03 | P2 | h1 `clamp(40px,4.6vw,58px)` + `<br>` força quebra → **"em" órfão** sozinho na linha 2 (print 360) `:79,:421` | `text-wrap:balance`, remover `<br>` no mobile, piso 34–36px @360 | **Sacadas previsíveis:** quebra arbitrária no meio da frase quebra o ritmo de leitura e cria uma "ilha" de 1 palavra — o olho volta errado na linha seguinte. Balance distribui linhas equilibradas |
| M04 | P2 | Sem `text-wrap:pretty/balance` em nenhum título/subtítulo (`.sub` 18px `:163`) | `pretty` em parágrafos longos, `balance` em h1–h3 | Evita órfãs/viúvas no fim de linha — princípio tipográfico clássico, custo zero |
| M05 | P2 | Escala inconsistente: h2 geral 30px@360, mas Serviços sobrescreve inline p/ 26px `:158,:483`; tamanhos hardcoded sem tokens | Escala fluida mobile única (ex.: h1 36→40, h2 27→30, lead 17.5) via tokens `--fs-*` | **Agrupamento por similaridade (Gestalt):** títulos "quase iguais" viram ruído de hierarquia; o cérebro não sabe se Serviços é menos importante ou erro |
| M06 | P2 | Texto legal 12.5px `#7fa79c`/teal = **3.2:1** (rodape) | Clarear p/ ≥4.5:1 (≥`#9fc6bc` já usado no footer) | Mesmo fundamento de M01, em texto miúdo informativo |
| M07 | P3 | Check branco sobre pill lime = ~1.6:1 (decorativo) | Ícone em ink escuro sobre lime | Contraste de ícone (WCAG 1.4.11 p/ gráficos informativos) |

**Manter:** corpo 16px/1.55, lead 17.5px/1.42 máx 40ch, h1 tracking −.028em — leitura já é confortável no print.

---

### COMPONENTES, TOQUE & LAYOUT MOBILE

| ID | Sev | Atual (evidência) | Proposto | Porquê — cérebro/UX |
|---|---|---|---|---|
| M08 | P1 | Botão "Agendar Consulta" do header = **184×38px medido** @≤560px `:122` (mínimo confortável 44px; WCAG 2.5.8 AA = 24px) | `min-height:48px` no header mobile (recalcular padding/ícone); hero já está 50px ✓ | **Lei de Fitts:** tempo/erro de toque sobem quando o alvo encolhe — e o header é o CTA mais repetido da página. 38px com o dedo = toque no vazio ao lado |
| M09 | P1 | `<meta viewport>` **sem `viewport-fit=cover`** `:5`; `.wa-float` bottom:18px **sem `env(safe-area-inset-bottom)`** `:394` | `viewport-fit=cover` + `bottom:max(18px, env(safe-area-inset-bottom))` no float e na futura bottom bar | No iPhone o home-indicator mora exatamente onde o float está. Sem safe-area, o cérebro lê o botão como "afundado"/parcialmente coberto — perde confiança no alvo |
| M10 | P1 | **Sem barra inferior de CTA.** 5 CTAs p/ mesmo objetivo empilhados (header, hero×2, sintomas, final, float) | Bottom bar mobile fixa = **o** CTA (48–56px, safe-area, sombra), substituindo o float (um só alvo persistente) | **Zona do polegar + Lei de Hick:** decisão repetida em 5 lugares = 5 micro-decisões. O polegar descansa embaixo; um alvo persistente ali converte sem competir com o conteúdo |
| M11 | P2 | Hero: botão primário 252px (não full-width) + secundário ghost `:55` (print 360) | Primário full-width 52px; "Conhecer Tratamentos" vira link-texto c/ seta | Alvo largo na zona do polegar reduz erro (Fitts) e hierarquia fica binária: 1 ação óbvia > 2 botões-irmãos |
| M12 | P2 | Nav some @820px sem substituto `:67` — header mobile = logo + CTA; impossível pular p/ seção | **Decisão sua:** (a) chips de seção sob o header (Tratamentos · Como funciona · FAQ) ou (b) nada (LP curta de clique único) — recomendo (a) se mantiver 15 seções | **Wayfinding:** sem mapa, o usuário rola no escuro. Custo de rolar 15.7k px sem atalho = abandono no meio (fadiga de scroll) |
| M13 | P2 | Serviços: 4 cards idênticos 1-coluna `:183` (print: ≈600px p/ ver os 4) | Carrossel horizontal snap no mobile (`scroll-snap`, `touch-action:pan-y`) ou 2×2 compacto | **Chunking:** 4 blocos iguais empilhados = memória de trabalho lendo "mais do mesmo". Snap lateral dá sensação de exploração ativa e encurta o caminho |
| M14 | P2 | FAQ: float WhatsApp **sobrepõe** pergunta/botão + no print `:394` vs `:254` | Bottom bar no lugar do float (M10) + `scroll-margin-bottom`/padding final p/ conteúdo nunca ficar sob a barra | **Oclusão quebra fechamento (Gestalt):** elemento cortado por outro é lido como "quebrado", não como "camada". WCAG 2.4.11 (foco não obscurecido) tem o mesmo espírito |
| M15 | P3 | `.pill` ≈45px (limítrofe) `:197`; `summary` ✓ 56px+ | Pills `min-height:48px` no coarse pointer | Margem de segurança motora (Fitts) sem mudar o visual |

---

### ANIMAÇÕES & MOVIMENTO

| ID | Sev | Atual (evidência) | Proposto | Porquê — cérebro/UX |
|---|---|---|---|---|
| M16 | P1 | Jornada `.scrollstory` = **230vh**, sticky `70vh` no mobile `:264,:278` — **texto do card cortado pelo círculo** no print | Altura mobile menor (sticky `100svh`/`85svh`, total ~170–190vh), card com texto sempre inteiro visível; testar em 320px | **Carga cognitiva:** scroll sequestrado por 2.192px com texto ilegível = sensação de "travou". O teatro é o ponto alto da página — merece rodar sem cortar a fala |
| M17 | P2 | Sticky em `vh` puro: URL-bar mobile colapsa e a altura do sticky **pula** no meio do scroll | `height:70svh` (fallback vh) — estável, sem reflow | Mudança de layout durante o scroll quebra a sensação de espaço constante (o sistema visual prediz posição; salto = desconforto) |
| M18 | P2 | Hero: 3 floats com `bob` infinito + sparkles + halo competindo com o CTA `:143` | Mobile/coarse: manter entrada, desligar bob infinito dos floats decorativos (só o principal respira) | **Captura exógena de atenção:** movimento periférico infinito rouba sacadas do CTA toda vez. Entrada = explicação; loop infinito = distração permanente |
| M19 | P2 | Kicker eyebrow repetido em **todas** as seções ("A JORNADA", "PERGUNTAS DE QUEM CHEGA"… prints) | Manter no máximo 2–3 nomeações estratégicas; remover o resto | **Cegueira de banner:** estímulo repetido idêntico é filtrado pelo cérebro como ruído — depois de 3, nenhum é lido. É também ban do impeccable ("eyebrow em toda seção = gramática de IA") |
| M20 | P3 | Hovers sem gate: `.svc:hover :178`, `.pill:hover :201`, `.covernav:hover :330` | Mover p/ `@media (hover:hover) and (pointer:fine)` (padrão já usado em `:62,:348`) | Touch não tem hover: o 1º toque "gruda" o estado e o 2º comportamento confunde o modelo mental |
| M21 | P3 | Sem `-webkit-tap-highlight-color:transparent` e sem `touch-action:manipulation` (só no slider `:317`) | Ambas no `html`/botões — 2 linhas | Flash cinza no toque é o sinal mais "site-não-app"; delay de duplo-toque faz o clique parecer lerdo mesmo rápido |

**Manter (Emil):** transições nomeadas 160ms ease-out, `:active scale(.97)`, stagger IO 70ms capado, `reduced-motion` que zera movimento mas mantém leitura. Animações atuais são só transform/opacity — raras e corretas.

---

### CAMADAS

| ID | Sev | Atual | Proposto | Porquê |
|---|---|---|---|---|
| M22 | P2 | 3 floats c/ `backdrop-filter:blur(8px)` no hero + header blur(10px) `:41,:90` | Em `(pointer:coarse)`: blur → 4px ou fundo sólido 92% | Blur multiplica custo de GPU em celular fraco mid-scroll → jank percebido como "site pesado". `[INFERENCE]` ganho visual em 360px é mínimo |
| M23 | P3 | Z-index numérico solto (1–60), sem tokens — hoje consistente | Tokens `--z-header/--z-float/--z-bar` ao introduzir a bottom bar | Evita colisão header×barra×float quando M10 entrar |
| M24 | P3 | CSS morto: `.trust` sem DOM `:169`, `.waves :130`, `body{}` duplicado `:32,:34` | Limpar na faxina final (junto, sem pressa) | Peso morto confunde manutenção; zero impacto visual |

---

### PERFORMANCE PERCEBIDA

| ID | Sev | Atual | Proposto | Porquê |
|---|---|---|---|---|
| M25 | P2 | Hero img sem `fetchpriority=high`; logo 900×252 (48KB) exibido a 34px; sem `srcset` `:409,:445` | `fetchpriority=high` no hero; logo em 2 tamanhos ou SVG; `srcset` básico | LCP mobile é o hero; logo 15× maior que o exibido = bytes pagos por nada numa conexão 4G instável |
| M26 | P2 | Coverflow JS injeta `<img>` **sem width/height** `:815` → salto dentro do card | Atributos + `aspect-ratio` já existente no pai | Salto de layout (CLS) no meio da seção quebra a predição espacial — cérebro lê como "instável" |
| M27 | P3 | Sem og:/canonical (outras LPs do repo têm) `:9-16` | Adicionar conjunto padrão | Compartilhar no WhatsApp (canal nº1 da clínica) sem preview rico = clique perdido |

---

## 3. Resumo por prioridade (ordem sugerida de implementação, pós-aprovação)

1. **P1 — confiança e toque:** M01 contraste CTA · M02 kicker · M06 legal · M08 alvo header 48px · M09 safe-area · M10 bottom bar (resolve M14 junto) · M16 Jornada sem corte
2. **P2 — fluidez:** M03/M04 balance · M05 escala · M11 hero full-width · M13 serviços snap · M17 svh · M18 bob mobile · M21 tap-highlight/manipulation · M25/M26 perf
3. **P3 — acabamento:** M19 eyebrows · M20 hover gate · M22 blur mobile · M24 CSS morto · M27 og tags

**Estimativa `[INFERENCE]`:** bloco P1 ≈ 1 sessão focada, risco baixo (só CSS/meta + 1 componente novo). P2/P3 conforme suas decisões em M12/M13.

## 4. Pendências de verificação honesta

- Prints via Puppeteer/Chromium headless — **não** reproduz: sticky-hover real, safe-area físico, URL-bar iOS Safari, teclado. M09/M17/M20 pedem confirmação em aparelho real (iPhone + Android) antes de declarar fechado.
- Contrastes calculados por matemática sRGB sobre os hex do CSS (não medidos em tela calibrada).
- Sugestões M12/M13/M18 são decisões de design — evidência mostra o problema; a forma é sua.

## 5. Protocolo de aprovação

Responda com os IDs, ex.: `M01 OK, M02 OK, M08 OK, M10 OK mas sem esconder o float, M13 REVISA (prefiro 2x2), resto OK`.
Itens marcados OK entram numa única passada de CSS/meta; `index.html` não será tocado antes disso.
