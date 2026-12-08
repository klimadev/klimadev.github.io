# Performance, Core Web Vitals e Conversão Mobile — Evidências de Fontes Primárias

> **Escopo**: landing estática para donos de oficinas (≤48 h, R$ 360,20 à vista / 12× R$ 30,02), CTA WhatsApp, vídeo-case em phone mockup, barra mobile após hero, Pixel/Clarity tardios. Público BR, aparelhos/conexões heterogêneos.  
> **Data**: 2026-12-02 | **Fontes**: web.dev, Google Search Central, HTTP Archive 2024-25, Deloitte/Google/fifty-five, Alex Russell.  
> **Convenção**: cada dado externo tem URL + data; separa-se **evidência**, **interpretação**, **hipótese**.

---

## 1. Core Web Vitals — Thresholds oficiais (p75 CrUX)

| Métrica | Bom | Ruim | O que mede | Fonte |
|---------|-----|------|------------|-------|
| **LCP** | ≤ 2,5 s | > 4 s | Maior conteúdo visível renderizado | [web.dev/lcp](https://web.dev/articles/lcp) (2025-09-04) |
| **INP** | ≤ 200 ms | > 500 ms | Pior latência de interação da sessão | [web.dev/inp](https://web.dev/articles/inp) (INP substituiu FID mar/2024) |
| **CLS** | ≤ 0,1 | > 0,25 | Maior rajada de layout shift inesperado | [web.dev/cls](https://web.dev/articles/cls) |

**Evidência**: 43 % mobile vs 54 % desktop atingem CWV “good” com INP [HTTP Archive 2024 Performance](https://almanac.httparchive.org/en/2024/performance) (2024-11-11).  
**Interpretação**: gap mobile-desktop **dobrou** após FID→INP (era 5 % em 2022).  
**Hipótese**: landing estática + CTA único tende a INP bom **se** sem JS bloqueante no hero; CLS depende de reservar espaço para vídeo-case e barra WhatsApp.

---

## 2. LCP — Onde o tempo se perde (dados CrUX p75)

### 2.1 Decomposição (Brendan Kenny)

| Sub-parte | LCP **ruim** | LCP **bom** |
|-----------|--------------|-------------|
| TTFB | **2,27 s** | ~0,8 s |
| Resource Load Delay | ~1,3 s | ~0,3 s |
| Resource Load Duration | 350 ms | ~200 ms |
| Element Render Delay | ~200 ms | ~100 ms |

**Fonte**: [HTTP Archive 2024 Performance § LCP sub-parts](https://almanac.httparchive.org/en/2024/performance#lcp-sub-parts) + [web.dev/blog/common-misconceptions-lcp](https://web.dev/blog/common-misconceptions-lcp).

> **Evidência**: TTFB consome ~90 % do orçamento nos sites ruins. Load *duration* (tamanho da imagem) é **menor contribuinte**.  
> **Ação**: hero no HTML inicial (`<img src="…" fetchpriority="high" width="…" height="…">`), **sem** `loading="lazy"`, TTFB < 800 ms.

### 2.2 Descoberta estática

- **35 %** mobile têm LCP não descobertável no HTML (CSS `background-image`, JS `data-src`, CSR).  
- **16 %** usam lazy-load no LCP.  
- **15 %** usam `fetchpriority="high"` (era 0,03 % em 2022).  

**Fonte**: [HTTP Archive 2024 Performance § LCP static discoverability](https://almanac.httparchive.org/en/2024/performance#lcp-static-discoverability).

> **Recomendação**:  
> 1. Hero: `<img src="hero.webp" fetchpriority="high" width="…" height="…">`  
> 2. **Remover** `loading="lazy"` do hero.  
> 3. Vídeo-case: `<video poster="poster.webp" preload="metadata">` + preload se necessário.

### 2.3 Tamanho/formato

- 48 % mobile ≤ 100 KB; 8 % > 1 MB. JPG+PNG = 87 %; WebP 7 %; AVIF 0,3 %. Mediana *wasted KB* = 0.  
**Fonte**: [HTTP Archive 2024 Performance § LCP size](https://almanac.httparchive.org/en/2024/performance#lcp-size).  
> Poster do vídeo-case **≤ 100 KB WebP/AVIF**, dimensions explícitas.

---

## 3. INP — Interatividade no mobile real

### 3.1 Estado 2024 (CrUX)

| Dispositivo | % INP **bom** (≤ 200 ms) |
|-------------|--------------------------|
| Mobile | 74 % |
| Desktop | 97 % |

Gap > 20 pp. [HTTP Archive 2024 Performance § INP](https://almanac.httparchive.org/en/2024/performance#interaction-to-next-paint-inp).

### 3.2 Por que mobile sofre mais

1. **CPU low-end** (2–4 GB RAM, SoC antigo) executa JS 3–10× mais devagar.  
2. **Tap delay 300 ms** só ocorre **sem** `viewport width=device-width` — com viewport mobile correto (padrão), Chrome removeu o delay desde 2013; outros browsers seguiram. [Chrome Developers Blog](https://developer.chrome.com/blog/300ms-tap-delay-gone-away). Com viewport correto, o delay **não** conta no INP.  
3. **Long tasks** no carregamento: se usuário toca WhatsApp antes do main thread liberar, INP explode.  
4. **Cache/bfcache**: visitas de retorno têm INP melhor. Lab testa *cold cache*.

> TBT (lab) **não** captura tap delay nem timing real. INP de campo pode ser ruim com TBT ótimo.

### 3.3 Top 1 000 sites têm INP **pior** (53 % vs 74 % geral)

**Fonte**: [HTTP Archive Fig 9.22](https://almanac.httparchive.org/en/2024/performance#fig-22).  
**Hipótese**: landing estática + CTA único tem vantagem **se** não carregar terceiros **antes** do botão ficar clicável.

### 3.4 Técnicas de alto impacto (web.dev)

1. **Yield frequente** — `scheduler.yield()` ou `await new Promise(r => setTimeout(r, 0))` para tasks > 50 ms.  
2. **Evitar JS desnecessário** — coverage tool; code-splitting; tag manager enxuto.  
3. **DOM pequeno + CSS containment** — `content-visibility: auto` off-screen.  
4. **Terceiros não-bloqueantes, inicializados ANTES do clique** — Pixel/Clarity com `async`/`defer` + `requestIdleCallback` **ou** script inline mínimo que inicializa *antes* do botão ficar interativo; **não** adiar para depois do 1º clique (perde o evento de conversão). Ordem segura: HTML → CSS crítico → JS crítico (CTA) → `requestIdleCallback` inicializa Pixel/Clarity → botão pronto.

---

## 4. CLS — Estabilidade visual

- **Bom**: ≤ 0,1 (p75). Session window: shifts intervalo < 1 s, janela máx. 5 s. Shifts usuário (≤ 500 ms após input) não contam.  
**Fonte**: [web.dev/articles/cls](https://web.dev/articles/cls).

| Causa típica | Prevenção |
|--------------|-----------|
| Imagem/vídeo sem `width`/`height` | Reservar espaço (atributos ou `aspect-ratio`) |
| Fontes sem `font-display: swap` | `swap` + fallback ajustado (`size-adjust`) |
| Barra/cookie banner injetada no **fluxo normal** (não fixed) | `position:fixed` + altura fixa no CSS crítico **ou** HTML estático com espaço reservado |
| Animações `height`/`width`/`top`/`left` | `transform: translate/scale` |

**Lab vs Campo**: Lighthouse mede **só load**; campo inclui shifts **pós-load** (chat, ads, barras injetadas no fluxo). [web.dev/articles/cls#how-to-measure-cls](https://web.dev/articles/cls#how-to-measure-cls).  
**Sua barra WhatsApp**: `position:fixed; bottom:0; height:60px` no CSS crítico **não gera CLS** (não desloca elementos existentes). CLS só ocorre se a barra for injetada no fluxo normal (ex.: `appendChild` no `body` sem `fixed`) ou empurrar conteúdo. Solução: usar `fixed` desde o HTML/CSS inicial — sem shift, sem CLS.

---

## 5. Peso da página — HTTP Archive 2024-25 (mobile)

| Métrica | Median Mobile (out/2024) | Δ 10 anos |
|---------|--------------------------|-----------|
| **Page weight** | **2 311 KB** | **+357 % (1,8 MB)** |
| JS bytes | 558 KB | +21 % (2022→24) |
| Imagens bytes | 900 KB | estável |
| Terceiros | 92 % páginas ≥ 1 | Scripts = 30,5 % requests |

**Fonte**: [HTTP Archive 2024 Page Weight](https://almanac.httparchive.org/en/2024/page-weight) (2024-12-30/2025-01-02). Web Almanac 2025: median mobile 2,56 MB [surfil.com](https://surfil.com/blog/web-almanac-2025-median-home-page-weight-by-type) (2025-10).

> Mobile cresce **mais rápido que desktop**. “Performance inequality gap” (Alex Russell [2024](https://infrequently.org/2024/01/performance-inequality-gap-2024), [2026](https://infrequently.org/2025/11/performance-inequality-gap-2026)) — low-end não acompanha bloat.  
> **Hipótese BR**: parcela significativa em Androids de entrada (2 GB RAM, 3G/4G instável). Peso alvo **< 500 KB** críticos para LCP < 2,5 s p75 mobile.  
> **Seu cenário**: hero ~80 KB WebP + vídeo lazy + JS mínimo (CTA + lazy Pixel/Clarity) → **meta < 300 KB críticos**.

---

## 6. Lab vs Campo — Diferenças sistemáticas

| Dimensão | Lab (Lighthouse) | Campo (CrUX/RUM) |
|----------|------------------|------------------|
| Dispositivo | Moto G4 emulado | Distribuição real |
| Rede | Throttling fixo | Variada (Wi-Fi/3G/4G/5G) |
| Cache | Cold | Quente + bfcache |
| Interação | Scriptada/nenhuma | Momento real |
| CLS | Só load | Load + pós-load |
| INP | TBT (proxy) | Interações reais + tap delay |

**Fonte**: [web.dev/articles/lab-and-field-data-differences](https://web.dev/articles/lab-and-field-data-differences).

| Métrica | Lab **melhor** | Lab **pior** |
|---------|----------------|--------------|
| LCP | bfcache, cache quente | LCP element diferente (viewport, A/B) |
| INP | Usuário interage **depois** do JS | Tap delay 300 ms, long tasks no clique |
| CLS | Não mede shifts pós-load | Chat, ads, barras injetadas tarde |

**Como operar**:  
1. **Lab** → debug regressão, validar fix (CI).  
2. **Campo (CrUX + RUM próprio)** → KPI real, segmentar por `deviceMemory`/`connection` (`web-vitals` lib).  
3. **Regra**: se lab “passa” mas campo “falha”, **confie no campo**.  
4. **RUM próprio** > CrUX: CrUX = 28 dias, só Chrome, sem sub-partes nem LoAF.

---

## 7. Evidência de conversão — Deloitte / Google / fifty-five

**Estudo**: 30M sessões, varejo/viagens/luxo/lead-gen, EU/EUA, 4 semanas. [Milliseconds Make Millions PDF](https://www.thinkwithgoogle.com/_qs/documents/9757/Milliseconds_Make_Millions_report_hQYAbZJ.pdf) (2020). Análise: [Matsio 2026](https://matsio.com/how-page-speed-affects-conversion-according-to-google-and-deloitte) (2026-05-18).

| Setor | Δ Conversão / 0,1 s | Δ Ticket médio / 0,1 s |
|-------|---------------------|------------------------|
| Varejo | **+8,4 %** | +9,2 % |
| Viagens | **+10,1 %** | +1,9 % |

**O que NÃO se conclui**: ❌ “100 ms no **meu** site = +8,4 %”. ❌ Multiplicador transfere para B2B/lead-gen ciclo longo. ❌ Efeito linear indefinido.

**O que TRANSFERE (mecanismo)**: relação **contínua e íngreme** abaixo da percepção consciente (100 ms). Delay degrada qualidade da interação → incerteza → hesitação no próximo clique. **Primeiros 50 ms** formam impressão de qualidade. **75º percentil** importa: quartil lento = público de expansão.

> **Hipótese**: cada 100 ms economizados no p75 mobile **aumenta probabilidade de clique no WhatsApp**, mas multiplicador exato desconhecido. Use como **argumento de orçamento**, não projeção.

---

## 8. Orçamentos práticos (mobile low-end BR) — **heurísticos** (não thresholds oficiais)

**Performance Inequality Gap** (Alex Russell): web otimizada para high-end; low-end fica **exponencialmente mais lento** com JS bloat. Budget heurístico: *JS-first* ≤ 50 KB gz no critical path.

**Realidade BR** (proxy): ~70 % smartphones < US$ 200 (GSMA 2023); latência 4G p10 > 150 ms; 3G relevante (OpenSignal).  
**Seu p75 mobile não é “médio”** — é usuário na borda da rede, Android de entrada.

| Recurso | Budget heurístico (crítico) |
|---------|-----------------------------|
| HTML + CSS crítico (gz) | ≤ 30 KB |
| JS crítico (gz) | ≤ 50 KB |
| Hero image (WebP/AVIF) | ≤ 80 KB |
| **Total critical path** | **≤ 200 KB** |
| TTFB (server + CDN) | ≤ 600 ms (p75) |

> **Thresholds oficiais (CWV, p75 CrUX)**: LCP ≤ 2,5 s | INP ≤ 200 ms | CLS ≤ 0,1 — [web.dev/vitals](https://web.dev/articles/vitals).  
> Os budgets acima são **heurísticas de engenharia** para *atingir* os thresholds em low-end BR; não são definidos pelo Chrome/Google.
---

## 9. Recomendações priorizadas

| Pri | Ação | Impacto | Esforço | Validação |
|-----|------|---------|---------|-----------|
| **P0** | Hero no HTML: `fetchpriority="high"`, `width`/`height`, **sem** `loading="lazy"` | LCP -300–1300 ms | Baixo | Lab LCP + CrUX sub-parts (RUM) |
| **P0** | TTFB ≤ 600 ms: CDN edge BR, cache `max-age=31536000, immutable` assets versionados | LCP -500–2000 ms | Médio | `curl -w %{time_starttransfer}` + CrUX TTFB |
| **P0** | Barra WhatsApp **no HTML inicial** (altura reservada) ou `position:fixed; height:60px` CSS crítico | CLS ~0 | Baixo | Lab CLS + RUM CLS field |
| **P1** | JS crítico ≤ 50 KB gz: CTA WhatsApp + Pixel/Clarity com `async`/`defer` + `requestIdleCallback` **antes** do botão ficar interativo (não após 1º clique) | INP < 200 ms low-end | Médio | Lab TBT + RUM INP por deviceMemory |
| **P1** | Hero WebP/AVIF ≤ 80 KB, `srcset`/`sizes` DPR 1×/2×/3× | Load duration -100–300 ms | Baixo | Lighthouse “Properly size images” |
| **P2** | `font-display: swap` + fallback `size-adjust` (ou system font stack) | FCP/CLS texto estável | Baixo | Lighthouse “Avoid invisible text” |
| **P2** | `content-visibility: auto` seções below-fold | Render delay -50–200 ms | Baixo | Lab render timeline |
| **P3** | `preconnect` CDN fontes/vídeo | TTFB/load delay -50–150 ms | Baixo | Network timing |
| **P3** | bfcache-friendly: sem `unload`, sem `no-store` no HTML | LCP/INP near-zero back/forward | Baixo | `pageshow persisted=true` + CrUX |

---

## 10. Como medir — Lab e Campo

### 10.1 Laboratório (CI / PR gate)

```bash
lhci autorun --config=lighthouserc.json
```
```json
// lighthouserc.json
{
  "ci": { "collect": { "numberOfRuns": 5, "settings": { "preset": "mobile", "throttling": { "rttMs": 150, "throughputKbps": 1638.4 } } } },
  "assert": { "assertions": { "categories:performance": ["error", { "minScore": 0.9 }], "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }], "interactive": ["error", { "maxNumericValue": 200 }], "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }] } }
}
```

### 10.2 Campo (RUM próprio — `web-vitals` v4+)

```html
<script type="module">
import {onCLS, onINP, onLCP, onTTFB} from 'https://cdn.jsdelivr.net/npm/web-vitals@4/+esm';
function send(metric) {
  const body = JSON.stringify({
    name: metric.name, value: metric.value, rating: metric.rating,
    deviceMemory: navigator.deviceMemory, connection: navigator.connection?.effectiveType,
    url: location.href, id: metric.id
  });
  navigator.sendBeacon('/rum', body);
}
onCLS(send); onINP(send); onLCP(send); onTTFB(send);
</script>
```
- **Segmentar**: `deviceMemory ≤ 4` + `effectiveType ∈ {3g, 4g}` = seu p75 real.  
- **Dashboard**: BigQuery / ClickHouse / Grafana — p75 por segmento, trend 28 dias.

### 10.3 CrUX (grátis)

- PageSpeed Insights API (`strategy=mobile`)  
- Search Console → Core Web Vitals (28 dias, p75 por URL group).  
- **Limitação**: sem sub-partes LCP/INP, sem LoAF, apenas Chrome.

---

## 11. Armadilhas comuns

| Armadilha | Sintoma | Correção |
|-----------|---------|----------|
| Lazy-load no hero | LCP field > lab; load delay 1,3 s p75 | `fetchpriority="high"`, remover `loading="lazy"` |
| Pixel/Clarity no `<head>` síncrono | INP field ruim no 1º clique; TBT lab ok | `async`/`defer` + `requestIdleCallback` **antes** do botão ficar interativo (não após 1º clique) |
| Barra WhatsApp injetada no **fluxo normal** (sem `position:fixed`) | CLS field > 0,1; lab CLS = 0 | `position:fixed; bottom:0; height:60px` no CSS crítico **ou** HTML estático com espaço reservado |
| Vídeo `background-video` autoplay | LCP = vídeo pesado, CLS, bateria | `<video poster="…" preload="metadata" playsinline>` + play on click |
| Fontes sem `swap` | Texto invisível 500–2000 ms | `font-display: swap` + fallback ajustado |
| Confiar só no Lighthouse 90+ | Campo falha no p75 low-end | Sempre cruzar com CrUX/RUM segmentado |
| Não testar em 3G/low-end real | Surpresa no campo | Device farm ou telefone real + `chrome://inspect` |
| `Cache-Control: no-store` no HTML | Perde bfcache + cache retorno | `public, max-age=0, must-revalidate` |

---

## 12. O que **não se pode concluir**

1. **Nenhum estudo causal controlado** liga CWV → conversão no seu nicho. Deloitte/Google = observacional, B2C transacional.  
2. **Thresholds CWV** (2,5 s / 200 ms / 0,1) são **heurísticas p75**, não “limites mágicos”.  
3. **HTTP Archive / CrUX** = apenas Chrome, opt-in (CrUX), lab sintético (HA). Não cobrem Safari iOS (~20–30 % BR).  
4. **Page weight mediano** ≠ seu orçamento; sites populares puxam a mediana.  
5. **Milliseconds Make Millions** (2020) — ecossistema mudou (5G, device memory, bfcache, INP). **Mecanismo** persiste; **multiplicador** não.  
6. **Lab ≠ campo** — diferenças sistemáticas (cache, bfcache, tap delay, viewport, interação real). Não use lab para *garantir* campo.  
7. **RUM próprio** tem viés de sobrevivência. `web-vitals` mitiga, não elimina.  
8. **Conexão/aparelho** no momento do clique é variável incontrolável; otimiza-se a **distribuição**, não o caso único.

---

## 13. Checklist contínuo (Definition of Done)

- [ ] LCP p75 field (CrUX + RUM low-end) ≤ 2,5 s  
- [ ] INP p75 field ≤ 200 ms (`deviceMemory ≤ 4`)  
- [ ] CLS p75 field ≤ 0,1 (inclui pós-load)  
- [ ] TTFB p75 ≤ 600 ms (edge BR)  
- [ ] Critical path (HTML+CSS+JS+hero) ≤ 200 KB gz  
- [ ] Zero `loading="lazy"` no hero; `fetchpriority="high"` presente  
- [ ] Terceiros (Pixel, Clarity) **inicializados com `async`/`defer` + `requestIdleCallback` antes do botão ficar interativo** (não após 1º clique)  
- [ ] Barra WhatsApp sem CLS: `position:fixed; bottom:0; height:60px` no CSS crítico (não injetada no fluxo normal)
- [ ] bfcache elegível (`pageshow persisted=true`)  
- [ ] CI gate: Lighthouse mobile performance ≥ 0,9 + asserts CWV  

---

## 14. Referências (URL + data pub/atualização + acesso 2026-12-02)

1. web.dev CWV overview — https://web.dev/articles/vitals (2025-09-04)  
2. web.dev LCP — https://web.dev/articles/lcp (2025-09-04)  
3. web.dev INP — https://web.dev/articles/inp (2024-03-12)  
4. web.dev CLS — https://web.dev/articles/cls (2024)  
5. web.dev Top CWV — https://web.dev/articles/top-cwv (2024)  
6. web.dev Lab vs Field — https://web.dev/articles/lab-and-field-data-differences (2024)  
7. web.dev Optimize LCP — https://web.dev/articles/optimize-lcp (2024)  
8. web.dev Common misconceptions LCP — https://web.dev/blog/common-misconceptions-lcp (2024)  
9. web.dev fetchpriority — https://web.dev/articles/fetch-priority (2023)  
10. Google Search Central CWV — https://developers.google.com/search/docs/appearance/core-web-vitals (2024)  
11. HTTP Archive 2024 Page Weight — https://almanac.httparchive.org/en/2024/page-weight (2024-12-30/2025-01-02)  
12. HTTP Archive 2024 Performance — https://almanac.httparchive.org/en/2024/performance (2024-11-11/2025-02-04)  
13. Web Almanac 2025 mobile weight — https://surfil.com/blog/web-almanac-2025-median-home-page-weight-by-type (2025-10)  
14. Deloitte/Google/fifty-five Milliseconds Make Millions — https://www.thinkwithgoogle.com/_qs/documents/9757/Milliseconds_Make_Millions_report_hQYAbZJ.pdf (2020)  
15. Matsio análise — https://matsio.com/how-page-speed-affects-conversion-according-to-google-and-deloitte (2026-05-18)  
16. Alex Russell Performance Inequality Gap 2024 — https://infrequently.org/2024/01/performance-inequality-gap-2024 (2024-01-31)  
17. Alex Russell Performance Inequality Gap 2026 — https://infrequently.org/2025/11/performance-inequality-gap-2026 (2025-11-24)  
18. web.dev Performance budgets — https://web.dev/articles/performance-budgets (2024)  
19. web.dev content-visibility — https://web.dev/articles/content-visibility (2024)  
20. web.dev bfcache — https://web.dev/articles/bfcache (2024)  
21. web-vitals library — https://github.com/GoogleChrome/web-vitals (v4 2024)

---

*Fim. Próximo: implementar P0/P1, instrumentar RUM segmentado, PR com gate Lighthouse CI.*