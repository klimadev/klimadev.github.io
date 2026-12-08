# Auditoria Técnica — Conversão Mobile
**URL pública:** https://klimadev.github.io/oficina-fim-de-ano/
**Data:** 2026-12-02
**Escopo:** pesos reais, carregamento, tracking, riscos e validações para conversão WhatsApp.

---

## 1. Tabela de Pesos por Recurso (bytes / MiB)

| Recurso | Caminho | Bytes | MiB | Notas |
|---------|---------|-------|-----|-------|
| HTML (inline CSS/JS) | `index.html` | 47.862 | 0,046 | Inline tudo; sem CSS/JS externos |
| Fonte (preload) | `assets/fonts/barlow-condensed-black.woff2` | 8.368 | 0,008 | `<link rel="preload" as="font">` |
| Fonte | `assets/fonts/barlow-condensed-extrabold.woff2` | 8.920 | 0,009 | `font-display: swap` |
| Fonte | `assets/fonts/barlow-condensed-bold.woff2` | 9.012 | 0,009 | `font-display: swap` |
| Fonte | `assets/fonts/barlow-bold.woff2` | 9.632 | 0,009 | `font-display: swap` |
| Fonte | `assets/fonts/barlow-extrabold.woff2` | 9.588 | 0,009 | `font-display: swap` |
| Fonte | `assets/fonts/barlow-semibold.woff2` | 9.588 | 0,009 | `font-display: swap` |
| Fonte | `assets/fonts/barlow-medium.woff2` | 9.424 | 0,009 | `font-display: swap` |
| Fonte | `assets/fonts/barlow-regular.woff2` | 9.460 | 0,009 | `font-display: swap` |
| **Subtotal fontes** | | **73.992** | **0,071** | 8 arquivos WOFF2 |
| Poster (JPG) | `assets/case-shiftupworks-poster.jpg` | 19.021 | 0,018 | Carregado sempre (atributo `poster`) |
| Vídeo WebM | `assets/case-shiftupworks-demo.webm` | 5.485.509 | 5,23 | `data-src` → carrega só no play |
| Vídeo MP4 | `assets/case-shiftupworks-demo.mp4` | 3.047.961 | 2,91 | `data-src` → carrega só no play |
| **Total se tudo baixado** | | **8.674.345** | **8,27** | Inclui ambos vídeos |
| **Total crítico (HTML + fontes + poster)** | | **140.875** | **0,134** | ~134 KiB antes de interação |

> **Observação:** GitHub Pages serve com **gzip/ Brotli** (header `vary: Accept-Encoding` presente). HTML comprimido ≈ 12–15 KiB na rede. Fontes WOFF2 já comprimidas. Vídeos não comprimem mais.

---

## 2. Ordem de Carregamento (Waterfall Crítico)

```
1. HTML (47,9 KiB) — inline <style> + 4 <script> + preload 1 fonte
   ├─ 2. barlow-condensed-black.woff2 (8,4 KiB) — preload, as=font, crossorigin
   ├─ 3. Poster JPG (19 KiB) — <video poster="..."> carrega imediato
   ├─ 4. Demais fontes (65,6 KiB) — sob demanda via font-display: swap
   ├─ 5. Scripts inline executam (IntersectionObserver, vídeo, analytics lazy)
   └─ 6. Vídeo (WebM/MP4) — SÓ após clique no toggle (data-src → src)
```

**Pontos-chave:**
- **Zero CSS/JS externos** — elimina round-trips.
- **Preload de 1 fonte** (Condensed Black, usada no hero) — correto.
- **font-display: swap** em todas — texto visível enquanto fontes baixam.
- **Vídeo lazy-load real** — `data-src` + `preload="none"` + script carrega fontes só no `click` no toggle (linha 12–13 do script vídeo). Não há download automático.
- **Analytics diferido** — `fbq` + Clarity injetados **após 12 s** ou na **primeira interação** (pointerdown/keydown/touchstart) — linha 31 do HTML. Boa prática.

---

## 3. Riscos Técnicos Priorizados (caminho:linha)

| Prioridade | Risco | Local | Impacto Mobile |
|------------|-------|-------|----------------|
| **P0** | **Vídeo 5,2 MiB (WebM) / 2,9 MiB (MP4)** | `index.html:135-137` (`<source data-src="...webm">`, `...mp4`) | Consome cota de dados do usuário se autoplay ativar; 5 MiB > orçamento 3G/4G típico. `preload="none"` + `data-src` mitiga, mas **autoplay silencioso** (linha 28 script vídeo: `if(!reduced.matches)play()`) tenta tocar sem interação se `prefers-reduced-motion: no-preference`. |
| **P0** | **Cache-Control: max-age=600 (10 min)** | Headers HTTP (todos recursos) | Revalidação frequente em navegações repetidas; GitHub Pages não permite customizar. |
| **P1** | **Autoplay de vídeo sem gesto** | `index.html:194` (script vídeo, linha 28: `if(!reduced.matches)play().catch(syncPlayback)`) | Chrome/Android bloqueia autoplay com som; mudo + playsinline permite, mas ainda gasta dados. `IntersectionObserver` (threshold 0.1) também dispara play ao entrar no viewport (linha 197). |
| **P1** | **Poster JPG sem `width`/`height` explícitos no `<video>`** | `index.html:134` (`width="480" height="854"` no `<video>`, mas poster não tem atributos próprios) | CLS potencial se poster carrega depois do layout. Atributos no `<video>` ajudam, mas `<img>` poster não reservado. |
| **P1** | **Barra fixa mobile (`.mobile-bar`) oculta até scroll** | `index.html:191-193` (IntersectionObserver threshold 0.05 em `#inicio`) | Funciona, mas `visibility:hidden` + `opacity:0` + `transform` pode causar *layout shift* ao aparecer. `transition` em `transform/opacity` OK. |
| **P2** | **Múltiplos IDs de Pixel Meta inlined** | `index.html:2` (`fbq("init","530914956585862"), fbq("init","2343654493149726")`) | **Não é risco de segurança** — IDs de Pixel são públicos por design (qualquer um vê no source). Apenas ruído no HTML. |
| **P2** | **Clarity project ID exposto** | `index.html:31` (`zm9lhbc1rc`) | Público por design; não é segredo. |
| **P2** | **Vídeo sem `playsinline` no `<source>`** | `index.html:134` — `<video ... playsinline>` presente no elemento, OK. | — |
| **P3** | **Sem `loading="lazy"` no poster** | `index.html:134` — `<video poster="...">` não suporta `loading` | Poster sempre baixa; 19 KiB é irrelevante. |
| **P3** | **SVG sprite inline (1,2 KiB) no HTML** | `index.html:6-18` | Aceitável; evita request extra. |

---

## 4. Quick Wins (ordem de esforço × ganho)

| Ação | Esforço | Ganho Estimado | Como |
|------|---------|----------------|------|
| **Desativar autoplay de vídeo** (remover `if(!reduced.matches)play()` linha 28 e `IntersectionObserver` play linha 197) | Baixo | Elimina download não solicitado de até 5 MiB; respeita cota de dados | Editar script vídeo: remover `play()` automático; manter só no `click` do toggle |
| **Adicionar `width`/`height` ao poster via CSS `aspect-ratio`** | Baixo | Previne CLS do poster | `.phone-video { aspect-ratio: 480/854; }` (já tem no vídeo) |
| **Converter vídeo para H.264/HEVC mais curto (≤15s) ou usar GIF/ WebP animado** | Médio | Reduz 5 MiB → <1 MiB | Re-encoding; manter `data-src` lazy |
| **Substituir vídeo por sequência de frames WebP (lazy) + botão "ver demo" abre modal/YouTube** | Médio | Elimina peso de vídeo da página inicial | Requer redesign do case |
| **Pré-carregar apenas fontes Condensed (hero) + Regular (body)** | Baixo | Reduz 74 KiB → ~18 KiB fontes críticas | Remover preload das outras 6; manter `font-display: swap` |
| **Adicionar `fetchpriority="high"` no preload da fonte Condensed Black** | Baixo | Sinaliza prioridade ao browser | `<link rel="preload" href="..." fetchpriority="high">` |

---

## 5. Validações Necessárias em Aparelho Real / RUM

| Validação | Método | Critério de Sucesso |
|-----------|--------|---------------------|
| **Vídeo NÃO baixa sem clique** | DevTools Network (mobile throttling 3G) + abrir página sem interagir | Zero requests para `.webm`/`.mp4` até clicar no toggle |
| **Autoplay bloqueado / não gasta dados** | Chrome Android real + `chrome://media-engagement` | Vídeo pausado ao carregar; play só via gesto |
| **CLS do hero/poster/barra mobile** | Web Vitals extension / `web-vitals` lib / CrUX (se elegível) | CLS < 0,1; sem shift ao aparecer `.mobile-bar` |
| **LCP (Largest Contentful Paint)** | Lighthouse local / PageSpeed (quota permitting) | LCP < 2,5 s em 3G throttling (HTML + fonte Condensed + poster) |
| **INP (Interaction to Next Paint) no CTA WhatsApp** | RUM real (`web-vitals` + `sendBeacon`) | INP < 200 ms no clique do botão fixo / hero / barra mobile |
| **Tracking `fbq('track','Lead')` dispara** | DevTools Console + Network (filter: `facebook.com/tr`) | Evento `Lead` com `content_name` ao clicar qualquer `wa.me/5551999309404` |
| **Clarity carrega após 12s ou interação** | Network timeline | `clarity.ms/tag/zm9lhbc1rc` request **após** 12s ou `pointerdown` |
| **Fontes: `font-display: swap` funcional** | Throttle 3G + desabilitar cache | Texto renderiza em fallback (Arial Narrow/Impact) imediatamente; swap suave |
| **Barra mobile aparece/oculta sem jank** | Scroll real no dispositivo | 60 fps na transição `transform/opacity`; `IntersectionObserver` threshold 0.05 responsivo |
| **Botões WhatsApp têm `target="_blank" rel="noopener noreferrer"`** | Inspeção DOM | Todos os 6 links `wa.me` presentes com atributos corretos (linhas 66, 147, 162, 212, 215, 222) |

---

## 6. Correção de Falsas Ideias de Segurança

> **IDs de Pixel Meta (`530914956585862`, `2343654493149726`) e Clarity (`zm9lhbc1rc`) SÃO PÚBLICOS.**
> - Qualquer usuário vê no "View Source" / DevTools.
> - Não permitem acesso a dados, apenas *recebem* eventos.
> - Não são segredo, não precisam ser ofuscados ou movidos para server-side.
> - O mesmo vale para `wa.me/5551999309404` — número de WhatsApp Business público.

> **O que *seria* risco:** tokens de API server-side, chaves privadas, secrets de CI/CD — **não presentes** nesta página estática.

---

## 7. Resumo de Métricas-Alvo (Mobile 3G/4G)

| Métrica | Orçamento | Atual (estimado local) | Ação se exceder |
|---------|-----------|------------------------|-----------------|
| **HTML gzipped** | ≤ 15 KiB | ~12 KiB | OK |
| **Fontes críticas (preload + swap)** | ≤ 20 KiB | 8,4 KiB (1 fonte) | OK |
| **Poster** | ≤ 20 KiB | 19 KiB | OK |
| **Total crítico (sem vídeo)** | ≤ 100 KiB | ~40 KiB rede | OK |
| **Vídeo (se assistido)** | ≤ 1 MiB | 5,2 MiB (WebM) | **Reduzir/remover autoplay** |
| **LCP** | < 2,5 s | Provavelmente OK (hero texto + poster) | Validar |
| **CLS** | < 0,1 | Risco na barra mobile | Validar |
| **INP (CTA WhatsApp)** | < 200 ms | JS mínimo, link direto | Validar |

---

## 8. Próximos Passos Recomendados

1. **Imediato:** Remover `play()` automático do vídeo (linhas 28 e 197 do script) — evita gasto de dados não consentido.
2. **Curto prazo:** Re-encode vídeo para ≤ 1 MiB (HEVC/VP9, 15s, 480×854) ou mover para YouTube/modal.
3. **Médio prazo:** Implementar RUM (`web-vitals` + endpoint próprio) para LCP/CLS/INP reais.
4. **Monitoramento:** Verificar CrUX quando página for elegível (origem `https://klimadev.github.io` precisa tráfego suficiente).

---

*Fim da auditoria. Todas as medições são locais (arquivos em disco) ou headers HTTP públicos. Nenhum teste destrutivo executado.*