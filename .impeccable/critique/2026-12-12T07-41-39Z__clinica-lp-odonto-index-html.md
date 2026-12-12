---
target: clinica/lp-odonto/index.html pos-refino self-critique
total_score: 20
p0_count: 0
p1_count: 3
timestamp: 2026-12-12T07-41-39Z
slug: clinica-lp-odonto-index-html
---
# Self-critique pos-refino — lp-odonto mobile (2026-12-12)
Method: DEGRADED single-context. O revisor cego m1 (Muse Ember 1.1) foi despachado 2x e falhou no stream (exit 1, zero output); circuit-breaker aplicado (AGENTS.md). Critique feita pelo Lead com evidencia deterministica; NAO e revisao independente.

## Medido (Puppeteer 320/360/390)
header CTA 192x48 (era 184x38) · hero CTA 52px 1 linha nos 3 widths (era 74-98px) · wa-bar 52px visivel <=820px, wa-float display:none em todos · journey .jcard position:static no mobile e reduced-motion · proof H2 integro "Quem entra com medo, volta sorrindo" · ordem DOM: top > sintomas > servicos · urgency presente · pill gelado -> titulo condicional · hero serve hero-480.webp · overflow horizontal 0 · docH 15.7k->14.5k @390.
## Detector impeccable: 4 achados, todos falso-positivo conhecido (single-font sistemica e requisito da casa; em-dash 22x e cadencia da copy pt-BR; numbered = sequencia real de tratamento; dark-glow = sombra de header claro). layout-transition (padding/height) RESOLVIDO.
## Contraste calculado: CTA coral novo 5.04/5.88/6.84:1; coral-txt/cream 5.65:1; legal 5.69:1; final hl 5.13:1.
## Restos honestos
1. Hero do desktop mantem o float 62px oculto por CSS (display:none) — limpo na proxima faxina desktop.
2. Slices H2 continua ativo >820px (desktop verificavel so visualmente).
3. Journey desktop (sticky/clip) intocado — risco de corte em tablet 821-1100px nao medido.
4. safe-area/hover-grudado/URL-bar: so aparelho real. Emulacao nao reproduz.
5. Urgencia e condicoes de sintoma: revisao do RT pendente (copy condicional, nao substituicao clinica).
6. coverflow desktop sem posicao/total (Critique A) — fora do escopo mobile aprovado, fica como backlog.
## Prints: clinica/lp-odonto/_audit/v2/after-*.png, after2-*.png
