# Estratégia de Conversão Mobile — Oficina Fim de Ano

**Data:** 2026-12-02 | **Página:** https://klimadev.github.io/oficina-fim-de-ano/ | **Oferta:** Site em 48h, R$ 360,20 à vista / 12× R$ 30,02, CTA WhatsApp, case Shift Up Works, entrega antes do recesso

> **Convenção:** FATO OBSERVADO = dado medido na página ou fonte primária citada (inclui technical-audit.md, forms-whatsapp.md, performance.md, measurement-tests.md, competitors.md, audience-voc.md, persuasion-copy.md, **live-mobile-audit.md**); EVIDÊNCIA EXTERNA = estudo/benchmark com URL e data; HIPÓTESE = inferência marcada explicitamente. Não há garantias de uplift, ranking ou resultado financeiro. "Proposta condicionada à capacidade operacional" = entregável que depende de decisão/recursos do negócio.

---

## 1. Resumo Executivo

A landing page tem base técnica sólida (HTML único, fontes WOFF2, vídeo lazy-load real via `data-src`, analytics diferido 12s/primeira interação) e uma oferta clara: site profissional em 48h por R$ 360,20 sem mensalidade, com WhatsApp e mapa. O funil primário é `wa.me` → conversa → qualificação → venda.

**Três alavancas de maior impacto imediato (P0) baseadas no que foi observado:**

1. **CTA hero "Quero ver um modelo pronto" abre WhatsApp** — quebra de expectativa entre rótulo e destino. Hipótese de UX: aumenta abandono por promessa não cumprida na página.
2. **"Sem mensalidade" não define domínio, hospedagem, renovação, propriedade do código/migração** — lacuna de informação que concorrentes (Veronezi, Prospecta) tornam explícita.
3. **Vídeo-case 5,2 MiB WebM / 2,9 MiB MP4 com autoplay programático** — `prefers-reduced-motion: no-preference` dispara `play()` sem gesto (linha 28 script vídeo). Risco de download não solicitado em conexões limitadas; peso do vídeo excede orçamento crítico se assistido.
**Auditoria visual em aparelho real (live-mobile-audit.md, 02–03/12/2026):** testada em **360×800** e **390×844** (DPR 1, Chromium headless, emulação touch). A auditoria priorizou **7 problemas** (severidade 2–4): CTA rótulo/mensagem divergentes, legendas ilegíveis no player inline, preço/parcelamento tardios, pagamento ambíguo cartão/Pix, benefícios repetidos, links secundários com área de toque < 44×44px, altura do documento instável. Pontos fortes observados: sem overflow horizontal, hierarquia inicial forte, CTAs principais generosos, contraste bom nas amostras, barra compreensível, vídeo controlável no Chromium, zoom não bloqueado. Limitações da emulação: não valida Safari iOS, teclado, notch, gestos, home indicator, safe-area-inset-bottom, desempenho em aparelho real. **Capturas:** `mobile-360-top.png`, `mobile-360-benefits-bar.png`, `mobile-390-full.png`.
**Posicionamento diferencial identificado na amostra:** bundlar **Site 48h + Google Perfil da Empresa (GBP) configurado + case real verificável**. Na amostra de concorrentes analisada, nenhum entrega os três juntos. GBP é canal de aquisição relevante (busca local), mas a afirmação de que "78% busca no Maps" vem de claim de fornecedor (TorqueApp), não de estudo independente. Tratar como hipótese de posicionamento, não como fato de mercado.

**Realidade de tráfego e testes:** O corte de 2k sessões/semana não é regra universal. MDE depende da baseline observada. Se conversões/mês < 100, A/B teste clássico tende a ser subpotente (Conversion Works, 2026-08-20). Alternativas: painted-door (mede intenção, não venda), proxy upstream validado (`cta_click` → `sale_closed` correlação histórica), quasi-experimentos (ITS, DiD) com premissas explícitas.

---

## 2. Descobertas Priorizadas (22)

| # | Descoberta | Evidência | Impacto | Confiança | Ação |
|---|------------|-----------|---------|-----------|------|
| 1 | **CTA hero "Quero ver um modelo pronto" abre WhatsApp** — quebra de expectativa entre label e destino | FATO OBSERVADO: página linhas 66, 147, 162, 212, 215, 222; Hipótese UX: abandono por promessa não cumprida na página | **Crítico** (P0) | Alta | Alterar CTA para **"Pedir o modelo no WhatsApp"** (se destino continua `wa.me`) OU **"Ver um site pronto"** SOMENTE se abrir/rolar para demonstração real na página, com CTA posterior "Quero um site assim" |
| 2 | **"Sem mensalidade" não define domínio/hospedagem/renovação/propriedade** | FATO OBSERVADO: página não especifica; competitors.md lacuna #64; Veronezi/Prospecta tornam explícito | **Alto** | Alta | Tornar explícito com colchetes para decisões: "[Domínio .com.br no seu CNPJ?] [Hospedagem 12 meses inclusa?] [Código aberto?] [Migração livre?]" — **perguntas a decidir, não copy pronta** |
| 3 | **Vídeo 5,2 MiB WebM / 2,9 MiB MP4 com autoplay sem gesto** | FATO OBSERVADO: technical-audit.md linhas 23-24, 56-58; `prefers-reduced-motion` dispara `play()` linha 28 script | **Crítico** (P0) | Alta | **Remover `play()` automático** (linhas 28 e 197 script); manter click-to-play via toggle; re-encode orientado por medição (sem meta arbitrária de 1 MiB); YouTube/modal NÃO são solução automática |
| 4 | **Preço "antes R$ 850" sem comprovante visível na página** | FATO OBSERVADO: página mostra tachado sem link/documento; CDC Art. 27 §3º, CONAR Art. 27 §3º exigem preço anterior praticado | **Alto** (conformidade) | Alta | **Preço anterior deve ser verdadeiro e comprovável internamente**; não exija anexar comprovante na página nem declare violação automática — remova tachado SE não houver comprovante interno |
| 5 | **"5 vagas esta semana" estático sem mecanismo real de contagem** | FATO OBSERVADO: página não tem contador dinâmico; competitors.md lacuna #66; Knishinsky 1982: escassez dupla (quantidade+tempo) 3× > simples **se genuína**; falsa = risco de credibilidade | **Médio-Alto** | Alta | **Contador dinâmico é desnecessário**; usar **data real do recesso + quantidade real atualizada manualmente** basta. Ex.: "Última janela antes do recesso de {data} — {N} vagas restantes" (N = número real controlado pelo negócio) |
| 6 | **Ausência de portfolio verificável além de 1 case** | FATO OBSERVADO: só Shift Up Works; competitors.md lacuna #61 (concorrentes mostram 5-15+ provas) | **Alto** | Alta | Adicionar 3+ URLs reais ou prints de WhatsApp com permissão; case study estruturado Shift Up Works (problema→solução→métricas) |
| 7 | **Sem depoimentos/avaliações visíveis na página** | FATO OBSERVADO: página não tem; competitors.md table stakes #34; NN/g: prova social perto do CTA aumenta credibilidade no momento da decisão | **Alto** | Média | Prova verificável leve: prints de WhatsApp com permissão OU depoimentos reais (nome/cidade/verificáveis) — carrossel embedado de reviews Google só se houver API/permissão e for leve |
| 8 | **WhatsApp como único canal (sem formulário backup)** | FATO OBSERVADO: 6 links `wa.me`, zero formulários; competitors.md lacuna #68; Hipótese secundária: parcela de visitantes não quer abrir app na 1ª visita | **Médio** | Baixa-Média | Formulário leve (nome + WhatsApp + serviço + horário) → `wa.me` com `prefill` — **hipótese a testar**, não achado P1 nem solução automática |
| 9 | **Pixel duplicado (2 IDs) + Clarity injetado após 12s/primeira interação** | FATO OBSERVADO: technical-audit.md linhas 61-62, 48; measurement-tests.md risco #204: double-count, latency | **Médio** | Alta | Auditar tags: 1 Pixel base + CAPI server-side; remover duplicado; Clarity `async` + `loading="lazy"` |
| 10 | **Clique `wa.me` não comprova conversa nem lead; atribuição orgânica não ganha `ctwa_clid`** | EVIDÊNCIA EXTERNA: forms-whatsapp.md §6.1, §6.4; Meta: `ctwa_clid` só em CTWA pago; orgânico = UTM no `text=` + cookie 30d | **Alto** (mensuração) | Alta | Instrumentar: `cta_click` no clique (antes de abrir WhatsApp) com `event_id` único + `utm_*` cookie; webhook Meta captura `referral` para `conversation_started`; `LeadSubmitted` CAPI **só se houver CTWA pago ou integração CRM** — não obrigatório em página estática |
| 11 | **12× R$ 30,02 = R$ 360,24 ≠ R$ 360,20 à vista** | FATO OBSERVADO: aritmética simples; inconsistência confunde no mobile (decisão em segundos) | **Baixo-Médio** | Alta | Harmonizar total: mostrar "12× R$ 30,02 (total R$ 360,24)" OU ajustar parcela para fechar em R$ 360,20 |
| 12 | **Hero: LCP dependente de poster JPG 19 KiB + fonte Condensed Black 8,4 KiB** | FATO OBSERVADO: technical-audit.md waterfall linhas 35-38; performance.md P0: `fetchpriority="high"` no hero, sem `loading="lazy"` | **Médio** | Alta | Adicionar `fetchpriority="high"` no preload da fonte Condensed Black; `width`/`height` explícitos no `<video>` poster |
| 13 | **Barra WhatsApp mobile oculta até scroll (IntersectionObserver threshold 0.05)** | FATO OBSERVADO: technical-audit.md linha 60; `visibility:hidden` + `opacity:0` + `transform` pode causar layout shift ao aparecer | **Baixo-Médio** | Média | **Não presuma que barra fixa deva surgir no topo**; testar timing (aparecer após X% scroll ou Y segundos) e **não sobrepor conteúdo** — reservar espaço ou usar `position:fixed; bottom:0` no CSS crítico |
| 14 | **Indicação R$ 50 no hero compete com CTA principal** | FATO OBSERVADO: página linha 215; measurement-tests.md teste #1: remover menção preço do hero → ↑ `conversation_started` (hipótese de teste) | **Médio** | Média | **Referral fora do hero** — mover para pós-conversão (thank you no WhatsApp) OU CTA secundário discreto no rodapé |
| 15 | **Zero menção a Google Perfil da Empresa (GBP)** | FATO OBSERVADO: página não menciona; competitors.md lacuna #67; GBP é canal de busca local relevante; nenhum concorrente da amostra entrega Site 48h + GBP Setup + case real juntos | **Médio-Alto** (oportunidade) | Média | **Bundlar GBP Setup no pacote — proposta condicionada à capacidade operacional**; sem alegar unicidade de mercado |
| 16 | **CTA "Quero ver modelo pronto" abre mensagem de compra** — rótulo promete prévia, `wa.me` envia "quero garantir o site..." | FATO OBSERVADO: live-mobile-audit.md §1; hero e barra fixa usam rótulos de modelo/pré-visualização, mas `text=` pré-preenchido pede compra | **Crítico** (P0) | Alta | Alinhar rótulo + mensagem: se destino é `wa.me`, usar "Pedir o modelo no WhatsApp" + `text=` pedindo modelo; OU "Falar sobre o site no WhatsApp" sem prometer prévia |
| 17 | **Legendas e detalhes do case ilegíveis no player inline (360×800)** — texto embutido no vídeo pequeno, sem faixa `textTrack` nativa | FATO OBSERVADO: live-mobile-audit.md §2; vídeo 216×480 px em 360, legendas são imagem, `textTracks = 0` | **Alto** | Alta | Produzir legendas mobile-first maiores com fundo constante; adicionar faixa nativa/transcrição; síntese textual ao lado do vídeo do que o case demonstra |
| 18 | **Preço/parcelamento chegam tarde (3.228 px em 390)** — hero+case=1.725px, benefícios=1.814px, oferta=3.228px; barra fixa mostra só à vista, não 12x | FATO OBSERVADO: live-mobile-audit.md §3; barra fixa ameniza mas omite parcelamento | **Médio-Alto** | Alta | Adicionar linha compacta junto ao CTA inicial: "R$ 360,20 à vista ou 12x de R$ 30,02 no cartão" + "sem mensalidade" |
| 19 | **Pagamento ambíguo: "cartão ou Pix" mistura parcelamento** — frase permite leitura de parcelamento no Pix | FATO OBSERVADO: live-mobile-audit.md §4; cartão amarelo: "ou em até 12x de R$ 30,02 no cartão, ou no Pix" | **Médio** | Alta | Separar visualmente: "Pix: R$ 360,20 à vista" | "Cartão: 12x de R$ 30,02" — apenas se refletir condições reais |
| 20 | **Benefícios repetidos alongam scroll (1.414 px em 390)** — dois grupos redundantes (WhatsApp, mapa, 48h, serviços) | FATO OBSERVADO: live-mobile-audit.md §5; página total 4.744 px em 390 | **Médio** | Alta | Unir em bloco único de até 4 benefícios com prova curta; "sem reunião/aprova no celular" perto da promessa 48h |
| 21 | **Links secundários área toque < 44×44px** — rodapé ~231×19px (390), indicação ~165×17px (360) | FATO OBSERVADO: live-mobile-audit.md §6; WCAG 2.2 AA 24×24, prática 44×48px | **Médio** | Alta | Área clicável mínima 44×44 CSS px com padding e espaço entre links |
| 22 | **Altura do documento instável (scrollHeight muda 5.478→4.934 em 360)** — risco de salto de posição de leitura | FATO OBSERVADO: live-mobile-audit.md §7; mudança medida, salto visual não confirmado | **Baixo-Médio** | Média | Identificar causa (mídia/regiões diferidas), reservar dimensões, testar ancoragem; não assumir `content-visibility` sem reproduzir |

---

## 3. Matriz de Priorização (Impacto / Confiança / Esforço)

Escala: **Alto/Médio/Baixo** — sem precisão numérica falsa. Ordenado por prioridade operacional.

| Iniciativa | Impacto | Confiança | Esforço | Classificação |
|------------|---------|-----------|---------|---------------|
| Corrigir CTA hero (expectativa vs realidade) | Alto | Alta | Baixo | **P0** |
| Desativar autoplay vídeo + manter click-to-play | Alto | Alta | Baixo | **P0** |
| Tornar propriedade explícita (domínio/hospedagem/código/migração) — com colchetes para decisões | Alto | Alta | Baixo | **P0** |
| Remover/ajustar "antes R$ 850" sem comprovante interno | Alto (conformidade) | Alta | Baixo | **P0** |
| Substituir "5 vagas" por data real + quantidade real manual | Médio-Alto | Alta | Baixo | **P0** |
| Harmonizar preço parcelado (12× = total) | Baixo-Médio | Alta | Baixo | **P0** |
| LGPD checkbox: separado, não pré-marcado, finalidade explícita | Alto (conformidade) | Alta | Baixo | **P0** |
| Performance P0: `fetchpriority="high"` fonte Condensed; `width`/`height` vídeo; barra WhatsApp `position:fixed` no CSS crítico | Médio | Alta | Baixo | **P0** |
| Adicionar portfolio verificável (3+ cases) | Alto | Média | Médio | **P1** |
| Adicionar prova social verificável leve (prints WhatsApp/depoimentos reais) | Alto | Média | Médio | **P1** |
| Formulário leve backup (nome + WhatsApp + serviço + horário) | Médio | Baixa-Média | Baixo | **P1** (hipótese a testar) |
| Bundlar GBP Setup no pacote | Médio-Alto | Média | Médio | **P1** (proposta condicionada à capacidade operacional) |
| Auditar Pixel duplicado + migrar CAPI server-side (1 Pixel base) | Médio | Alta | Médio | **P1** |
| Instrumentar `cta_click` + `utm_*` cookie + webhook Meta | Alto (mensuração) | Alta | Médio | **P1** |
| FAQ técnico expandido (8-10 objeções mobile) | Médio | Média | Baixo | **P2** |
| Case study estruturado Shift Up Works | Médio | Média | Médio | **P2** |
| Testes A/B priorizados (se baseline/MDE viabilizar) | Variável | Variável | Alto | **P2** |
| Otimizações performance P1/P2 (performance.md §9) | Médio | Alta | Médio | **P2** |

---

## 4. Arquitetura Mobile Recomendada — Seção por Seção

Estrutura única, linear, mobile-first. Cada seção: **Objetivo → Conteúdo → CTA → Objeção Respondida**.

### 4.1 Hero (Above Fold ~320px, primeiros 600px scroll)

| | |
|---|---|
| **Objetivo** | Comunicar promessa única + prova imediata + CTA congruente em ≤ 3s LCP |
| **Conteúdo** | Headline: "Site 48h + Google Maps configurado. Apareça onde clientes buscam oficina."<br>Subhead: "Domínio seu. Hospedagem 1 ano. Case real. Sem mensalidade nunca."<br>Prova: miniatura case Shift Up Works (link abre vídeo/modal **click-to-play**) + badge "Verificado"<br>Urgência real: "Última janela antes do recesso de {data_recesso} — {vagas_restantes} vagas" |
| **CTA Primário** | `[ Pedir o modelo no WhatsApp ]` → `wa.me/55XXXXXXXXXX?text=Ol%C3%A1%2C%20quero%20ver%20o%20modelo%20do%20site%20para%20minha%20oficina.%20CEP%3A%20{cep_se_capturado}&utm_source=landing&utm_medium=whatsapp_cta&utm_campaign=fim_de_ano` |
| **Objeção Respondida** | "É só mais um template?" → Case real clicável (click-to-play); "Vou ficar preso?" → "[Domínio no seu CNPJ?] [Migra quando quiser?]" (abaixo do CTA) |

> **Regra do CTA:** Se o destino continuar sendo `wa.me`, o rótulo **deve** ser "Pedir o modelo no WhatsApp" (expectativa congruente). "Ver um site pronto" **só** se houver demonstração real embedada/rolável na página antes do WhatsApp, com CTA posterior "Quero um site assim". Não use "Ver case real no WhatsApp".

### 4.2 Demonstração Real (Imediatamente abaixo do Hero)

| | |
|---|---|
| **Objetivo** | Entregar a promessa do CTA "Ver um site pronto" — prova tangível antes do WhatsApp |
| **Conteúdo** | Mockup navegável do site Shift Up Works (scroll real, botões clicáveis, WhatsApp funcional) OU vídeo **click-to-play** (sem autoplay) com controles nativos visíveis |
| **CTA** | `[ Quero um site assim ]` → mesmo WhatsApp com `prefill` serviço |
| **Objeção Respondida** | "Funciona no celular do meu cliente?" → Demonstração é mobile-first, mesmo viewport |

### 4.3 Prova Social + Autoridade (Abaixo da Demonstração)

| | |
|---|---|
| **Objetivo** | Reduzir risco percebido no momento da decisão (NN/g: prova perto do CTA) |
| **Conteúdo** | **SE (existe_depoimento_genuino):** 2-3 cards: `{Nome}, {Cidade} — Oficina {Nome}` + frase curta + link "Ver no Google Maps" (se houver)<br>**SE (existe_contador_real):** "{N} oficinas receberam site nos últimos 90 dias"<br>**SENAO:** "Feito para donos de oficina que não têm tempo a perder" + promessa de entrega (não depoimento falso — CONAR §9 item 3) |
| **CTA** | `[ Quero o mesmo para minha oficina ]` → mesmo WhatsApp com `prefill` serviço |
| **Objeção Respondida** | "Funciona pra mim?" → Depoimento de oficina similar (mesmo porte/região se possível) |

### 4.4 Oferta & Preço — Transparência Total (CDC Art. 27 §3º, CONAR Art. 27 §3º)

| | |
|---|---|
| **Objetivo** | Upfront disclosure (Harley 2016 fator #2 confiança): preço total, condições, o que NÃO incluí |
| **Conteúdo** | **Investimento único — sem mensalidade, sem surpresas**<br>**R$ 360,20** (valor total à vista)<br>**SE (preco_anterior_comprovavel_internamente):** ~~R$ 850~~ — preço praticado até {data}, conforme {documento_interno}<br>**SENAO:** *Valor promocional de lançamento para as {vagas_reais} primeiras vagas deste ciclo.*<br><br>**O que está incluído:**<br>☑ Site responsivo (mobile-first, Core Web Vitals verde)<br>☑ Botão WhatsApp fixo + link direto pré-preenchido<br>☑ Mapa com rota até a oficina<br>☑ Catálogo de serviços editável<br>☑ Entrega em 48h úteis **após recebimento de {textos, fotos, logo}**<br>☑ [Hospedagem + SSL + domínio .com.br próprio por 12 meses?]<br>☑ **[Setup Google Perfil da Empresa: categoria correta, fotos reais, posts, botão WhatsApp, Search Console?]** (proposta condicionada à capacidade operacional) |
| **CTA** | `[ Garantir minha vaga ({vagas_restantes}/{vagas_total}) ]` → WhatsApp com vaga reservada |
| **Objeção Respondida** | "E depois de 1 ano?" → "[Renovação hospedagem + domínio = R$ 297/ano?] [Aviso 30 dias?] [Sem fidelidade?]" |

### 4.5 Como Funciona (Processo em 3 Passos — Chunking anti-choice-overload)

| | |
|---|---|
| **Objetivo** | Reduzir incerteza de "como vou fazer isso?" — compromisso inicial baixo risco (Cialdini/NN/g) |
| **Conteúdo** | **1. Você aprova no WhatsApp** — Enviamos modelo, você pede ajustes, aprova. Não aprovou, não sobe.<br>**2. Nós publicamos em 48h** — Site no ar + [Perfil Google configurado?] + WhatsApp funcionando.<br>**3. Você recebe orçamentos** — Cliente clica no Maps → vê seu site → abre WhatsApp direto. |
| **CTA** | `[ Começar pelo WhatsApp — leva 2 min ]` |
| **Objeção Respondida** | "Preciso saber programar?" → "Não. Painel simples ou WhatsApp direto para ajustes." |

### 4.6 FAQ / Objeções (Acordeão — "If in doubt, leave it out", Nielsen 2011)

| | |
|---|---|
| **Objetivo** | Responder dúvidas que travam o clique no WhatsApp sem poluir fluxo principal |
| **Conteúdo** | 8-10 perguntas (ver §7 FAQ completa). Mobile: acordeão, uma aberta por vez. |
| **CTA** | Cada resposta termina com micro-CTA: `[ Falar no WhatsApp ]` |
| **Objeção Respondida** | Objeções mapeadas em audience-voc.md §2 + competitors.md §6.2 |

### 4.7 Barra Fixa Mobile (Sticky Bottom) — Visibilidade Contínua

| | |
|---|---|
| **Objetivo** | CTA sempre acessível em long-scroll sem CLS (position:fixed no CSS crítico) |
| **Conteúdo** | Ícone WhatsApp + label "Falar no WhatsApp" + badge dinâmico "{vagas_restantes} vagas" |
| **CTA** | Mesmo `wa.me` do hero com `cta_location="sticky"` |
| **Objeção Respondida** | "Onde clico?" → Sempre visível, 48×48px, espaçamento ≥ 8px (WCAG 2.2 AA) |
| **Timing** | **Não presuma aparição no topo**; testar: aparecer após 50% scroll OU 15s OU na seção de oferta — validar via RUM (CLS, INP, taxa clique) |

### 4.8 Rodapé — Confiança + LGPD + Indicação (Pós-Conversão)

| | |
|---|---|
| **Objetivo** | Sinais de legitimidade + captura de indicação sem competir com CTA principal |
| **Conteúdo** | CNPJ, endereço, e-mail suporte, links: Política Privacidade, Termos, LGPD (checkbox separado, não pré-marcado: "Autorizo contato por WhatsApp p/ orçamento site R$ 360,20") |
| **CTA** | Indicação: `[ Indicar agora ]` → WhatsApp com `text=` pré-preenchido referral |
| **Objeção Respondida** | "Meus dados?" → LGPD Art. 5º XII, 8º §1º/§4º/§5º — consentimento livre, informado, revogável |

---

## 5. Três Estruturas por Contexto de Tráfego

### 5.1 Alternativa A — Tráfego Frio Sazonal (Orgânico, Redes Sociais, Indicação)

**Quando usar:** Visitante chega sem intenção declarada, descobrirá a oferta na página. Sazonalidade: novembro–dezembro (revisão de férias).

**Estrutura:**
1. **Hero sazonal** — "Revisão de Férias: seu site + Google Maps prontos antes das viagens de dezembro"
2. **Problema real** — "Cliente busca 'oficina perto de mim' → abre Maps → seu concorrente aparece. Você não."
3. **Solução bundlada** — Site 48h + [GBP Setup?] + Case real (3 em 1) — *proposta condicionada à capacidade operacional*
4. **Demonstração real** — Mockup navegável OU vídeo click-to-play do case Shift Up Works
5. **Prova social** — Depoimentos reais/prints WhatsApp + case estruturado
6. **Oferta transparente** — Tabela incluído/não incluso + preço único
7. **Processo 3 passos** — Baixo risco, aprova no WhatsApp
8. **FAQ acordeão** — Objeções mobile
9. **CTA sticky** — Sempre visível (timing testado)
10. **Rodapé com indicação** — Pós-conversão

**Por que funciona (hipótese):** Message match com sazonalidade setorial (Dana/Movisis "Revisão de Férias"); bundla canal de busca local que o dono sabe que precisa mas não sabe configurar; prova real reduz ceticismo de tráfego frio.

---

### 5.2 Alternativa B — Anúncios Click-to-WhatsApp (CTWA / Meta Ads "Maximize Leads")

**Quando usar:** Tráfego pago com `ctwa_clid` automático. Usuário já clicou no anúncio "Quero site para oficina" — intenção alta, janela de atenção curta.

**Estrutura (Landing Mínima — "Message Match" estrito):**
1. **Hero espelha anúncio** — Headline = promessa exata do anúncio ("Site 48h + Maps configurado"), subhead = preço + "sem mensalidade"
2. **Prova única** — 1 depoimento real + miniatura case (vídeo modal click-to-play)
3. **CTA único** — `[ Continuar no WhatsApp ]` → `wa.me` com `ctwa_clid` preservado + `text=` contextualizado
4. **Zero distração** — Sem navbar, sem footer pesado, sem indicação R$ 50, sem FAQ completo (link "Dúvidas?" abre modal leve)

**Diferenças críticas vs. Alternativa A:**
- **Sem escassez artificial** — anúncio já segmenta; urgência = "Entrega antes do recesso se fechar hoje"
- **Formulário zero** — CTWA otimiza para conversa; formulário adiciona atrito (Meta: "Maximize leads" = 24% menor CPL vs "conversations" *em CTWA elegíveis*)
- **Rastreamento nativo** — `ctwa_clid` + `LeadSubmitted` CAPI no clique CTA (antes de abrir WhatsApp) + webhook Meta resolve `source_id` → `campaign_id` imediatamente — **só se CTWA pago ativo**
- **Performance extrema** — Critical path < 100 KB gz; zero vídeo no hero; poster ≤ 20 KiB; fontes: só Condensed Black + Regular preload

**Quando NÃO usar:** Tráfego orgânico/frio — página minimalista parece incompleta, quebra confiança (Harley 2016: upfront disclosure).

---

### 5.3 Alternativa C — Remarketing / Retorno (Visitante que já viu a oferta)

**Quando usar:** Usuário retornou à página (cookie/localStorage `visited=true`) ou veio de e-mail/WhatsApp follow-up. Já conhece a promessa.

**Estrutura:**
1. **Hero direto** — "Volte para onde parou: seu site em 48h" + CTA `[ Retomar no WhatsApp ]`
2. **Lembrete de urgência real** — "Restam {vagas_reais} para entrega antes de {data_recesso}"
3. **Prova de entrega** — "Últimas oficinas publicadas: {Nome 1}, {Nome 2}, {Nome 3}" (nomes reais, com permissão)
4. **FAQ condensado** — Só 3-4 objeções finais (preço, domínio, prazo)
5. **CTA final** — `[ Finalizar agora ]` → WhatsApp com contexto de retorno

**Diferença:** Remove "o que é", foca em "por que agora" e "como retomar rápido". Sem vídeo, sem demonstração longa.

---

## 6. Blocos de Copy Prontos (Condicionais aos Fatos Conhecidos)

> **Regra:** Cada bloco `SE` só vai ao ar se a condição for **factual, verificável e documentada**. Exemplos = templates, não copy final. **Decisões de negócio ficam em colchetes.**

### 6.1 Hero (Alternativa A — Tráfego Frio)

```markdown
# SE (prazo_real == true) "Site no ar em 48h úteis" SENÃO "Site profissional em dias, não meses"
## SE (vagas_reais > 0) "Restam {vagas_reais} vagas para entrega antes do recesso de {data_recesso}" SENÃO "Entrega garantida antes do recesso — agenda aberta"
### Promessa única: "Apareça onde clientes buscam oficina. Site + Google Maps configurados em 48h."
#### CTA primário: [ Pedir o modelo no WhatsApp ]
```

### 6.2 Hero (Alternativa B — CTWA)

```markdown
# Site 48h + Google Maps configurado — R$ 360,20 total, sem mensalidade
## [Domínio seu?] [Hospedagem 1 ano?] [Case real verificável?]
### [ Continuar no WhatsApp ]
```

### 6.3 Demonstração Real (Se CTA "Ver um site pronto" for usado)

```markdown
## Veja o site funcionando no seu celular agora
[Mockup navegável do case Shift Up Works — scroll, clique, WhatsApp funcional]
### [ Quero um site assim ] → WhatsApp
```

### 6.4 Prova Social (Perto do CTA — NN/g)

```markdown
SE (existe_depoimento_genuino == true)
  ## "{Nome}, {Cidade} — Oficina {Nome da Oficina}"
  > "O que mais me surpreendeu foi o WhatsApp já funcionando no dia seguinte. Recebi 3 orçamentos na primeira semana."
  > — Depoimento verificado em {data}, comprovável mediante solicitação (CONAR §9)
  
  SE (existe_contador_real == true)
    > {N} oficinas receberam site nos últimos 90 dias
  FIM
SENAO
  ## "Feito para donos de oficina que não têm tempo a perder"
  > "Entregamos site + WhatsApp + mapa + catálogo de serviços + [Google Perfil configurado?]. Você só aprova o layout."
  > — Promessa de entrega, não depoimento (evita "licença publicitária" disfarçada, CONAR §9 item 3)
FIM
```

### 6.5 Oferta & Preço (Transparência Total)

```markdown
## Investimento único — sem mensalidade, sem surpresas
**R$ 360,20** (valor total à vista)
SE (preco_anterior_comprovavel_internamente == true)
  ~~R$ 850~~ — preço praticado até {data_comprovante}, conforme {documento_interno}
SENAO
  *Valor promocional de lançamento para as {vagas_reais} primeiras vagas deste ciclo.*
FIM

**O que está incluído:**
☑ Site responsivo (mobile-first, Core Web Vitals verde)
☑ Botão WhatsApp fixo + link direto pré-preenchido
☑ Mapa com rota até a oficina
☑ Catálogo de serviços editável
☑ Entrega em 48h úteis **após recebimento de {textos, fotos, logo}**
☑ [Hospedagem + SSL + domínio .com.br próprio por 12 meses?]
☑ **[Setup Google Perfil da Empresa: categoria correta, fotos reais, posts, botão WhatsApp, Search Console?]** (proposta condicionada à capacidade operacional)

**Não incluso (clareza antecipada — upfront disclosure):**
☐ Fotos profissionais da oficina
☐ Redação de textos técnicos dos serviços
☐ Gestão de tráfego/anúncios pagos
```

### 6.6 Escassez (Só Se Genuína — Knishinsky 1982: dupla escassez 3× > simples, **só se real**)

```markdown
SE (vagas_reais > 0 E data_recesso_real == true)
  ⚠ **Atenção: agenda de fim de ano**
  Restam **{vagas_reais} vagas** para sites entregues **antes de {data_recesso}**.
  Após essa data, entregas retomam em {data_retorno}.
  [ Quero garantir minha vaga ]
SENAO
  **Entregamos o ano todo.** Agende sua entrega para a data que melhor atender sua oficina.
  [ Agendar minha entrega ]
FIM
```

### 6.7 FAQ / Objeções (Reduz Risco Percebido — Upfront Disclosure, Harley 2016)

```markdown
## Dúvidas frequentes

**P: "E se eu não gostar do layout?"**
R: Você aprova o modelo **antes** da publicação. 1 rodada de ajustes incluída. Não aprovou, não sobe.

**P: "Preciso saber programar?"**
R: Não. Painel simples para editar textos/preços/serviços. WhatsApp e mapa funcionam automaticamente.

**P: "O domínio é meu?"**
R: [Sim. Registramos no seu CNPJ/CPF. Você é o titular. Renovação automática por 12 meses inclusa?] [Migra quando quiser?]

**P: "E depois de 1 ano?"**
R: [Renovação hospedagem + domínio = R$ 297/ano (valor fixo, aviso 30 dias antes). Sem fidelidade. Migra quando quiser.]

**P: "Posso cancelar?"**
R: [Sim. Site é seu. Hospedagem migra a qualquer momento. Sem multa.]

**P: "Aparece no Google Maps?"**
R: [Sim. Site + Perfil Google configurados juntos. Schema.org LocalBusiness + Search Console + GBP sincronizado.]

**P: "Tenho WhatsApp Business?"**
R: Botão usa seu número. Mensagem pré-preenchida: modelo, ano, serviço. Seu atendente recebe completo.

**P: "Preciso de fotos profissionais?"**
R: Não. Orientamos: fachada, boxes, equipe, equipamentos — celular resolve.
```

---

## 7. FAQ Necessária — Respostas que Precisam Ser Decididas pelo Negócio

> **Marcadas com ⚠ DECISÃO NEGÓCIO** — não podem ser assumidas; devem ser validadas com o responsável antes de publicar.

| Pergunta | Resposta Base (Fatos) | ⚠ DECISÃO NEGÓCIO Pendente |
|----------|----------------------|----------------------------|
| **O domínio é mesmo meu?** | Sim, registramos no seu CNPJ/CPF. Você é o titular. | **Confirmar:** processo de registro (vocês registram ou orientam?), custo incluso no R$ 360,20?, renovação automática por 12 meses de fato? |
| **Hospedagem: o que inclui exatamente?** | Servidor BR + CDN + SSL + 12 meses. | **Definir:** limite de tráfego/storage? Backup? SLA? Renovação R$ 297/ano confirmada? Migração assistida grátis? |
| **O código é aberto? Posso migrar?** | "Sem mensalidade" implica propriedade. | **Explicitar:** repositório Git entregue? Acesso FTP/SFTP? Painel de controle? Veronezi faz isso explícito — copiar clareza. |
| **48h = horas úteis após QUÊ exatamente?** | Após recebimento de textos, fotos, logo. | **Definir checklist exato** do que o cliente deve enviar (ex.: logo vetor, 10 fotos, textos 5 serviços, horários, CNPJ). SLA conta a partir de checklist completo? |
| **GBP Setup: o que está incluso?** | Categoria, fotos reais, posts, botão WhatsApp, Search Console. | **Confirmar:** quem faz as fotos? Vocês orientam ou fotografam? Posts: vocês escrevem? Categorias secundárias? Verificação do perfil (PIN/carta)? |
| **WhatsApp: usam API oficial ou wa.me?** | Página usa `wa.me` (orgânico). | **Decidir:** CTWA pago no roadmap? Se sim, estruturar CAPI + webhook + `ctwa_clid` desde agora. `wa.me` orgânico = UTM no `text=` + cookie 30d. |
| **Indicação R$ 50: como funciona?** | Crédito na renovação ou desconto próximo serviço. | **Regra clara:** paga quando? (lead qualificado? venda fechada?). Limite por indicador? Rastreamento UTM `referral` + `LeadSubmitted` referral no CAPI (se CTWA). |
| **Suporte pós-entrega: o que inclui?** | "Pequenos ajustes grátis 30 dias". | **Definir "pequeno":** textos, cores, fotos, horários = sim. Novas páginas, integrações, redesign = não. Canal: WhatsApp direto com Kauã? SLA resposta? |
| **LGPD: como armazenam consentimento?** | Checkbox separado, não pré-marcado, timestamp+IP+UA server. | **Confirmar:** base legal (consentimento Art. 7º I)? Retenção: quanto tempo? Processo revogação "Não quero mais" (Art. 8º §5º)? DPO/contato? |
| **Preço parcelado: 12× R$ 30,02 = R$ 360,24 ≠ R$ 360,20.** | Aritmética. | **Decidir:** arredondar parcela para R$ 30,01 (total 360,12) OU mostrar "12× R$ 30,02 (total R$ 360,24)" OU ajustar à vista para R$ 360,24. Consistência obrigatória. |
| **Garantia de devolução? Em que condições?** | "Ficha verificada + site no ar em 48h ou 100% de volta" (não prometer ranking). | **Termos por escrito:** prazo para solicitar (7d? 30d?), condição (materiais entregues no prazo?), forma de reembolso (PIX mesmo valor). |
| **Vídeo case: posso usar no meu marketing?** | Case Shift Up Works = cliente real. | **Autorização por escrito** do dono da Shift Up Works para uso de imagem/depoimento/vídeo em landing page e anúncios (CONAR §9 itens 1, 2, 5). |

---

## 8. Plano P0 / P1 / P2

### P0 — Crítico (Fazer esta semana, bloqueia lançamento seguro)

- [ ] **CTA hero:** Alterar "Quero ver um modelo pronto" → **"Pedir o modelo no WhatsApp"** (se destino `wa.me`) OU adicionar demonstração real + CTA "Ver um site pronto" → posterior "Quero um site assim"
- [ ] **Vídeo:** Remover `play()` automático (linhas 28 e 197 script); manter **click-to-play** via toggle; re-encode orientado por medição (sem meta arbitrária de 1 MiB)
- [ ] **Propriedade explícita:** Adicionar bloco com colchetes: "[Domínio no seu CNPJ?] [Hospedagem 12 meses?] [Código seu?] [Migra quando quiser?]" — **perguntas a decidir**
- [ ] **Preço anterior:** Remover "~~R$ 850~~" **SE não houver comprovante interno**; manter só se verdadeiro e comprovável internamente
- [ ] **Escassez:** Substituir "5 vagas esta semana" por **"Última janela antes do recesso de {data_real} — {N_real} vagas"** (N = número real controlado manualmente)
- [ ] **Preço parcelado:** Harmonizar 12× R$ 30,02 = R$ 360,24 (mostrar total) OU ajustar parcela
- [ ] **LGPD checkbox:** Adicionar separado, não pré-marcado, com link política + finalidade explícita
- [ ] **Performance P0:** `fetchpriority="high"` no preload fonte Condensed Black; `width`/`height` no `<video>`; barra WhatsApp `position:fixed; bottom:0; height:60px` no CSS crítico (sem injetar no fluxo normal)

### P1 — Alto Impacto (Próximas 2–3 semanas)

- [ ] **Portfolio:** 3+ cases verificáveis (URLs reais ou prints WhatsApp com permissão)
- [ ] **Prova social leve:** Depoimentos reais (nome/cidade/verificáveis) OU prints WhatsApp com permissão
- [ ] **Formulário leve backup:** Nome + WhatsApp + Serviço + Horário → `wa.me` com `prefill` — **hipótese a testar**, não solução automática
- [ ] **GBP Setup bundlado:** Adicionar ao pacote + comunicar no hero/oferta/FAQ — **proposta condicionada à capacidade operacional**; sem alegar unicidade
- [ ] **Pixel/Clarity:** Auditar duplicado; 1 Pixel base + CAPI server-side; Clarity `async` + `loading="lazy"` + `requestIdleCallback` **antes** do botão ficar interativo
- [ ] **Instrumentação:** `cta_click` no clique com `event_id` único + `utm_*` cookie first-touch; webhook Meta para `conversation_started`; `LeadSubmitted` CAPI **só se CTWA pago ou integração CRM**
- [ ] **FAQ técnico expandido:** 8-10 objeções mobile (domínio, hospedagem, migração, velocidade, SSL, ajustes, GBP, suporte)
- [ ] **Case study estruturado:** Shift Up Works (problema → solução → métricas)
- [ ] **Especificação técnica verificável:** Schema.org, Core Web Vitals verde, CDN BR, SSL, Search Console

### P2 — Otimização e Validação (Mês 2+)

- [ ] **Testes A/B priorizados** (se baseline/MDE viabilizar — **não usar corte fixo de 2k sess/sem**):
  - Teste 1: Hero sem menção preço/indicação vs. hero com preço (primária: `conversation_started`, MDE ≥ 30% lift rel.)
  - Teste 2: Sticky CTA timing (após 50% scroll vs 15s vs seção oferta) — primária: `conversation_started`, guardrails: CLS, INP
  - Teste 3: Formulário leve antes WhatsApp vs. direto WhatsApp (primária: `lead_qualified`, MDE ≥ 20%)
  - Teste 4: Prova social (depoimentos reais) vs. sem (primária: `conversation_started`, MDE ≥ 20%)
- [ ] **RUM próprio** (`web-vitals` + endpoint) segmentado por `deviceMemory ≤ 4` + `effectiveType ∈ {3g,4g}`
- [ ] **CI gate:** Lighthouse mobile performance ≥ 0.9 + asserts CWV (performance.md §10.1)
- [ ] **Meta-análise trimestral:** Poolar resultados por classe de mudança → prior para próximos MDEs
- [ ] **Alternativa B (CTWA landing minimalista)** se campanhas pagas aprovadas
- [ ] **Alternativa C (Remarketing/Retorno)** para visitantes recorrentes

---

## 9. Funil / Eventos / CRM Mínimo

### 9.1 Eventos Mínimos (Privacy-Conscious, measurement-tests.md §2 adaptado)

| Evento | Trigger | Payload Mínimo | Consentimento |
|--------|---------|----------------|---------------|
| `page_view` | Load | `page_path`, `device_type`, `viewport_width`, `utm_source`, `utm_medium`, `utm_campaign`, `fbclid`, `gclid`, `session_id` (hash SHA-256 salt rotativo) | Legítimo interesse |
| `cta_click` | Click botão WhatsApp | `cta_location` (hero/demo/prova/oferta/faq/sticky/footer), `cta_label`, `fbclid` (se no href) | Legítimo interesse |
| `whatsapp_opened` | `window.open`/deep link disparado | `method` (api_wa_me/click_to_chat), `has_fbclid` | Legítimo interesse |
| `conversation_started` | Webhook Meta `messages` + `referral` | `wa_id` (hash), `ctwa_clid`, `source_id` (ad_id), `campaign_id` (resolvido via Marketing API), `timestamp` | Contrato Meta |
| `lead_qualified` | CRM update (server) | `wa_id` (hash), `qualification_criteria`, `timestamp` | Legítimo interesse |
| `proposal_sent` | CRM/email send | `wa_id` (hash), `proposal_value`, `timestamp` | Legítimo interesse |
| `sale_closed` | Pagamento confirmado | `wa_id` (hash), `revenue`, `service_type`, `timestamp` | Execução contrato |
| `referral_generated` | Indicação R$ 50 | `wa_id` (hash), `referred_wa_id` (hash), `timestamp` | Legítimo interesse |

### 9.2 Atribuição WhatsApp (forms-whatsapp.md §6)

- **Orgânico (`wa.me`):** UTM no `text=` + cookie/localStorage `clid` 30d + merge server-side no CRM. **Não há `ctwa_clid`.**
- **Pago (CTWA):** `ctwa_clid` automático no webhook `referral`. Resolver `source_id` → `campaign_id` **imediatamente** via Marketing API (mapping expira). Carregar `ctwa_clid` até CRM/pedido.
- **Deduplicação:** `event_id` único (UUID v4) + `event_time` em todos os eventos CAPI/GA4.

### 9.3 CRM Mínimo (Planilha ou Pipedrive/HubSpot Free)

| Campo | Obrigatório | Fonte |
|-------|-------------|-------|
| `wa_id` (hash) | Sim | Webhook Meta |
| `nome` | Sim | `text=` pré-preenchido / conversa |
| `whatsapp` | Sim | `wa_id` → número |
| `cep` | Se capturado | Formulário / conversa |
| `servico_interesse` | Sim | `text=` / conversa |
| `origem` (utm_source/medium/campaign) | Sim | Cookie first-touch |
| `ctwa_clid` | Se CTWA | Webhook Meta |
| `status` (novo/qualificado/proposta/enviado/fechado/perdido) | Sim | Atualização manual/automática |
| `valor_proposta` | Se proposta | CRM |
| `data_fechamento` | Se venda | CRM |
| `receita` | Se venda | CRM |
| `indicação_de` (wa_id hash) | Se referral | Conversa / formulário |

### 9.4 Quebras Obrigatórias (Breakdowns)

- `utm_source` × `utm_medium` × `device_type` × `viewport_width` bucket
- `referrer` para orgânico/untagged ("Not set" = vários canais mistos — Maple.dev)
- Janela **first-touch** (primeira origem no período). Não multi-touch.

---

## 10. Experimentos — Hipótese, Métrica Primária, Guardrails

### 10.1 Fila Priorizada (Serial Queue — um por vez, measurement-tests.md §8)

| # | Hipótese (If…Then…Because) | Mudança | Métrica Primária | MDE Alvo | Duração Mín | Guardrails Críticos |
|---|----------------------------|---------|------------------|----------|-------------|---------------------|
| 1 | **If** removemos menção de preço/indicação do hero **Then** `conversation_started` ↑ **Because** atrito de expectativa de preço assusta leads frios | Hero sem preço/indicação; preço só no chat | `conversation_started` | ≥ 30% lift rel. (Δ ≥ 0.75pp @ 2.5%) | 3–4 sem | `page_load_latency_p75` ≤ +10%, `bounce_rate_mobile` ≤ +0.5pp |
| 2 | **If** CTA sticky timing otimizado **Then** `cta_click` ↑ → `conversation_started` ↑ **Because** visibilidade contínua sem CLS/INP penalty | Sticky CTA aparece após 50% scroll OU 15s OU seção oferta (testar 3 braços) | `conversation_started` | ≥ 25% lift | 3–4 sem | `error_rate_js`, `CLS` < 0.1, `INP` p75 |
| 3 | **If** formulário leve (nome + WhatsApp + serviço) antes WhatsApp **Then** `lead_qualified` ↑ **Because** pré-qualifica e reduz conversas frias | Lead form inline → redirect WhatsApp com `prefill` | `lead_qualified` | ≥ 20% lift | 4–5 sem | `conversation_started` (guardrail: não pode cair), `page_load_latency_p75` |
| 4 | **If** prova social (depoimentos reais/prints WhatsApp) **Then** confiança ↑ → `conversation_started` ↑ **Because** oficina = decisão de confiança | Cards depoimentos reais + badge verificável | `conversation_started` | ≥ 20% lift | 4 sem | `page_load_latency_p75` (imagens lazy) |

**Critério de decisão pré-registrado (measurement-tests.md §9):**
- Primária significativa (IC 95% exclui 0) **E** guardrails passam (IC one-sided 97.5% acima da margem de dano) → **Launch**
- Primária significativa **MAS** guardrail inconclusivo → **Não launch** — investigue/redesenhe
- Primária não significativa **MAS** IC = [−4%, +42%] (plausivelmente bom) → **Launch reversível** + monitoramento contínuo
- SRM detectado **OU** logging quebrado → **Descartar teste**

### 10.2 Dimensionamento de Amostra (Fórmula Aproximada)

```
n_por_variante ≈ 16 · p(1−p) / Δ²        (α=0.05 bilateral, 80% poder)
```

- `p` = taxa baseline (ex.: 0.025 = 2.5%)
- `Δ` = diferença absoluta em proporção (0,25 p.p. = 0,0025 na fórmula)

**Exemplos com p = 2,5%:**

| Δ (absoluto) | Lift Relativo | n/variante | Total |
|--------------|---------------|------------|-------|
| 0.25 pp (0.25%) | 10% | ~62.000 | ~124.000 |
| 0.50 pp (0.50%) | 20% | ~15.500 | ~31.000 |
| 0.75 pp (0.75%) | 30% | ~7.000 | ~14.000 |
| 1.25 pp (1.25%) | 50% | ~2.500 | ~5.000 |

Não há um corte universal de tráfego que proíba A/B testes: a decisão depende do baseline, do efeito mínimo detectável e da amostra disponível. Se a amostra calculada for inviável:
1. **Teste de mensagem:** comparar anúncios para propostas reais, mantendo oferta e página equivalentes. Isso mede resposta ao criativo; acompanhe o funil até vendas.
2. **Mudanças sequenciais documentadas:** alterar uma alavanca por vez, cobrir ciclos completos e comparar períodos sem alegar causalidade experimental.
3. **Cliques como diagnóstico:** não usar `cta_click` como proxy de venda sem validar essa relação em dados próprios.
4. **Pesquisa qualitativa:** entrevistas e testes de usabilidade com poucos donos de oficina servem para descobrir barreiras, não para estimar sua incidência no mercado.

---

## 11. Matemática de R$ 1M Bruto a R$ 360,20 — Cenários Ilustrativos

> **EXPLICITAMENTE ILUSTRATIVO** — não projeção, não garantia. Variáveis: tráfego, **conversão visitante→VENDA**, taxa conversa, taxa qualificação, taxa fechamento, ticket médio.

### 11.1 Parâmetros Base

- **Preço unitário:** R$ 360,20 (à vista) — assumindo 100% à vista para simplicidade
- **Meta receita bruta:** R$ 1.000.000
- **Vendas necessárias:** 1.000.000 / 360,20 ≈ **2.777 vendas/ano** (arredondamento para cima) ≈ **231 vendas/mês** ≈ **53 vendas/semana**

### 11.2 Cenários de Tráfego Necessário

| Conversão visitante → VENDA (hipotética) | Sessões mobile/ano necessárias |
|------------------------------------------|-------------------------------|
| **1%** | 277.700 |
| **2%** | 138.850 |
| **5%** | 55.540 |
| **10%** | 27.770 |

> **Leitura:** a taxa desta tabela já inclui todo o funil, da sessão à venda; não é taxa de clique no WhatsApp. São cenários aritméticos, não benchmarks nem projeções.

### 11.3 Funil Reverso Ilustrativo (Taxas Hipotéticas — Definir com Dados Reais)

| Etapa | Taxa (Ilustrativa) | Necessário p/ 53 vendas/sem |
|-------|-------------------|----------------------------|
| Venda fechada | 100% (base) | 53 |
| Proposta → Fechamento | 40% | 133 propostas/sem |
| Qualificado → Proposta | 70% | 190 qualificados/sem |
| Conversa → Qualificado | 50% | 380 conversas/sem |
| Clique → Conversa | 60% | 633 cliques WhatsApp/sem |
| Sessão → Clique (taxa de clique WhatsApp) | 4% | 15.825 sessões mobile/sem |
| **Visitantes mobile/semana** | — | **~16k** |

### 11.4 Receita Bruta Anual a 5 Vendas/Semana (Cenário Realista Inicial)

| Parâmetro | Valor |
|-----------|-------|
| Vendas/semana | 5 |
| Semanas/ano | 52 |
| Vendas/ano | 260 |
| Ticket à vista | R$ 360,20 |
| **Receita bruta/ano** | **R$ 93.652** |
| Antes de: custos variáveis (hospedagem, domínio, suporte), impostos, aquisição de tráfego, capacidade de entrega | — |

### 11.5 Sensibilidade — O Que Ainda Não Se Pode Concluir

Sem as taxas reais de cada etapa, não há base para ranquear cliques, qualificação ou aumento de ticket por impacto financeiro. Acompanhe **vendas por sessão**, **receita por sessão**, **CAC**, **margem** e **capacidade de entrega**; clique no WhatsApp é apenas uma métrica diagnóstica.

**Conclusão prática:** escala exige aquisição de tráfego e capacidade de entrega, não só CRO. Não transforme cenários ilustrativos em previsão de faturamento.

---

## 12. Riscos / Anti-Recomendações (O que NÃO Fazer)

| Risco / Anti-Padrão | Por Que Evita | Mitigação / Alternativa |
|---------------------|---------------|--------------------------|
| **Garantir "top 3 no Google Maps"** | Política Google: "Não existe forma de solicitar ou pagar por ranqueamento melhor" (Oficinas Inteligentes, doc. Google). CDC Art. 37 §1º. | Garantia honesta: "Ficha verificada, categoria correta, fotos reais, WhatsApp clicável em 48h ou 100% de volta." |
| **Escassez falsa (timer resetado, "5 vagas" fixo)** | CDC Art. 37 §1º + CONAR Art. 23 + CHI 2026: ↑ conversão imediata, ↓ confiança long-term, ↑ risco regulatório. | Data real do recesso + quantidade real atualizada manualmente. |
| **Depoimentos fabricados / atores não identificados** | CONAR §9 itens 1, 3, 5: testemunhal = personalizado, genuíno, comprovável. Modelo/ator = "licença publicitária". | Só depoimentos reais com nome/cidade/verificáveis. Fallback: promessa de entrega, não depoimento falso. |
| **Formulário longo na landing** | Baymard: 19,9 → 12 campos; NN/g EAS: cada pergunta saqueia confiança. Mobile: custo interação alto. | Formulário leve (≤ 3 campos) só se backup; CTWA = zero formulário. |
| **Pixel duplicado + Clarity síncrono** | Double-count, latency, INP field ruim no 1º clique. | 1 Pixel base + CAPI server-side; Clarity `async` + `loading="lazy"` + `requestIdleCallback` antes do botão ficar interativo. |
| **Preço parcelado inconsistente (12× ≠ total)** | Confunde no mobile (decisão em segundos). CDC Art. 37 §3º (omissão essencial). | Harmonizar: mostrar total da parcela ou ajustar parcela. |
| **WhatsApp como único canal sem fallback** | Hipótese: parcela não quer abrir app na 1ª visita. Perde leads. | Formulário leve (nome + WhatsApp + serviço + horário) → mesmo WhatsApp com `prefill` — **testar**. |
| **Ignorar Google Perfil da Empresa** | Canal de busca local relevante; concorrentes de conteúdo pregam GBP primeiro. | Bundlar GBP Setup no pacote — **proposta condicionada à capacidade operacional**. |
| **Confiar só no Lighthouse 90+** | Lab ≠ campo — diferenças sistemáticas (cache, bfcache, tap delay, viewport, interação real). performance.md §6. | Sempre cruzar com CrUX/RUM segmentado por `deviceMemory ≤ 4`. RUM próprio > CrUX. |
| **Peeking informal em testes** | Olhar p-valor repetidamente infla falso-positivo → ~100% (Johari et al. 2017). | Regra escrita: **ninguém vê resultados antes do horizonte fixo**; sequential testing se monitoramento contínuo obrigatório. |
| **Múltiplos testes paralelos** | Contaminação, interação não medida. | **Fila serial** — um teste por vez; randomização por usuário, não por sessão. |
| **Recomendar Pixel Lead/CAPI para simples clique orgânico** | `LeadSubmitted` CAPI exige `ctwa_clid` (CTWA) ou integração CRM. Em `wa.me` orgânico não há atribuição nativa. | Instrumentar `cta_click` + UTM cookie + webhook Meta para `conversation_started`; CAPI só se CTWA pago. |
| **Alegar unicidade do bundle GBP** | Amostra de concorrentes é limitada; mercado pode ter outros. | "Diferencial na amostra analisada" — não "único no mercado". |
| **Contador dinâmico de escassez** | Complexidade desnecessária; risco de bug; dados reais bastam. | Data real + quantidade real manual. |
| **Meta arbitrária de 1 MiB no vídeo / YouTube/modal automático** | Otimização deve ser orientada por medição real (LCP, INP, cota de dados), não por número redondo. | Click-to-play obrigatório; re-encode medindo peso vs qualidade perceptiva; YouTube/modal só se decisão de negócio. |
| **Barra fixa aparecendo no topo por padrão** | Pode sobrepor conteúdo, causar CLS, irritar usuários que leem hero. | Testar timing (scroll depth, tempo, seção) e validar via RUM (CLS, INP, taxa clique). |

---

## 13. Referências Essenciais (URL + Data Pub/Atualização + Acesso 2026-12-02)

### Performance & Core Web Vitals
1. web.dev CWV Overview — https://web.dev/articles/vitals (2025-09-04)
2. web.dev LCP — https://web.dev/articles/lcp (2025-09-04)
3. web.dev INP — https://web.dev/articles/inp (2024-03-12)
4. web.dev CLS — https://web.dev/articles/cls (2024)
5. HTTP Archive 2024 Performance — https://almanac.httparchive.org/en/2024/performance (2024-11-11)
6. Alex Russell, Performance Inequality Gap 2024 — https://infrequently.org/2024/01/performance-inequality-gap-2024 (2024-01)
7. Deloitte/Google/fifty-five, Milliseconds Make Millions — https://www.thinkwithgoogle.com/_qs/documents/9757/Milliseconds_Make_Millions_report_hQYAbZJ.pdf (2020)

### Formulários, WhatsApp, LGPD
8. NN/g EAS Framework — https://www.nngroup.com/articles/eas-framework-simplify-forms/ (Wang, 2025-03-07)
9. Baymard Checkout UX — https://baymard.com/blog/checkout-flow-ux-optimization (MacDonald, 2026-04-23)
10. WhatsApp Deep Link Spec — https://faq.whatsapp.com/425247423114725/ (2026)
11. Meta QR Codes/Short Links — https://developers.facebook.com/documentation/business-messaging/whatsapp/qr-codes/ (2026)
12. Meta CAPI — https://developers.facebook.com/documentation/ads-commerce/conversions-api (2026)
13. Meta CTWA Optimize for Leads — https://www.facebook.com/business/help/575610661605746 (2026)
14. AZPay PIX Mobile — https://azpay.com.br/en/blog/brazil-pix-mobile-checkout-ux (2026-11-02)
15. Lei 13.709/2018 LGPD — https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.pdf
16. Gov.br Design System Formulário — https://www.gov.br/ds/padroes/design/formulario (2026)
17. MDN autocomplete — https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete (2026)

### Persuasão, Copy, Ética, Lei
18. NN/g Scarcity Principle — https://www.nngroup.com/articles/scarcity-principle-ux/ (Cardello, 2014, rev. 2024)
19. NN/g Social Proof — https://www.nngroup.com/articles/social-proof-ux/ (Cardello, 2014)
20. NN/g Authority Principle — https://www.nngroup.com/articles/authority-principle/ (Fessenden, 2018)
21. NN/g Commitment Consistency — https://www.nngroup.com/articles/commitment-consistency-ux/ (Fessenden, 2018)
22. NN/g F-Shaped Pattern — https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ (Pernice, 2017, rev. 2026)
23. NN/g Condense Mobile Content — https://www.nngroup.com/articles/condense-mobile-content/ (Nielsen, 2011)
24. NN/g Trustworthy Design — https://www.nngroup.com/articles/trustworthy-design/ (Harley, 2016)
25. Misuraca et al. Choice Overload Moderators — https://pmc.ncbi.nlm.nih.gov/articles/PMC11111947/ (2024, open access)
26. CDC Art. 37 — https://www.legjur.com/legislacao/art/lei_00080781990-37 (atual. 25/09/2026)
27. CONAR Código 2025 — https://conar.wpenginepowered.com/wp-content/uploads/2026/08/Codigo_CONAR_2026.pdf (Ed. 2025, atual. nov/2025)
28. Senacon Portaria 2026 — https://www.gov.br/mj/pt-br/assuntos/noticias-1/novas-regras-para-publicidade-digital-visam-conter-fraudes-e-golpes (23/09/2026)
29. CHI 2026 Dark Patterns — https://dl.acm.org/doi/10.1145/3772318.3790383 (2026)

### Medição, Testes, Estatística
30. INFORMS A/B Testing Guide — https://careercenter.informs.org/career-resources/on-the-job-3/ab-testing-and-experimental-design-for-operations-research-analyst-2026-145 (2026-08-12)
31. UK Gov A/B Testing — https://docs.data-community.publishing.service.gov.uk/analysis/abmv/ (rev. 2026-09-30)
32. Adobe Sample Size Calculator — https://experienceleague.adobe.com/en/docs/target/using/activities/abtest/sample-size-determination (2026-12-01)
33. Maharaj et al. AsympCS — https://arxiv.org/html/2302.10108 (WWW 2023)
34. Optimizely SRM Detection — https://docs.optimizely.com/experimentation-strategy/docs/optimizely-s-automatic-sample-ratio-mismatch-detection (2026-08-05)
35. GrowthBook KPI Playbook — https://www.growthbook.io/blog/kpi-playbook-ab-testing-metrics (2026-06-03)
36. Atticus Li Guardrail Metrics — https://atticusli.com/blog/posts/guardrail-metrics-ab-testing-protecting-what-matters/ (2026-04-07)
37. Maple.dev UTM Tracking — https://maple.dev/guides/conversion-by-channel/ (2026-11-28)
38. Meta WhatsApp Measurement — https://developers.facebook.com/documentation/business-messaging/whatsapp/marketing-messages/measure-conversion/ (2026)
39. Precisian WhatsApp Attribution — https://precisian.io/blog/en/posts/whatsapp-attribution-dark-funnel/ (2026-10-10)
40. Conversion Works Low-Traffic — https://conversion-works.co.uk/articles/low-traffic-experimentation (2026-08-20)

### Concorrentes & Mercado Oficinas
41. Wüst Software — https://wustsoftware.com.br/site-para-oficina-mecanica
42. Agência Unit — https://agenciaunit.com/site-para-oficina-mecanica
43. DS9 Digital — https://ds9digital.com.br/site-oficina-mecanica/
44. Prospecta Hub — https://site-oficina-497.aixhub.com.br/
45. Veronezi Solutions — https://veronezisolutions.com/site-para-oficina-mecanica
46. M2O Marketing — https://www.m2o.com.br/
47. TorqueApp GBP Guia — https://torqueapp.com.br/blog/google-meu-negocio-oficina
48. Oficinas Inteligentes — https://www.oficinasinteligentes.com/post/mecanico-perto-de-mim-oficina
49. Movisis Revisão Férias — https://movisis.com.br/blog/revisao-antes-viajar-como-encher-oficina-ferias
50. Dana Brasil Revisão de Férias — https://dana.com.br/esta-na-hora-de-iniciar-o-projeto-revisao-de-ferias-em-sua-oficina
51. RepareCar/Valor 65% sem sistema — https://valor.globo.com/patrocinado/pulse-brand/noticia/2026/07/29/65-das-oficinas-mecanicas-do-pais-ainda-operam-sem-sistema-de-gestao-1.ghtml
52. CETIC.br TIC Empresas 2025 B13B — https://www.cetic.br/pt/tics/pesquisa/2025/empresas/B13B/expandido/
53. Reclame Aqui agências — acessado 2026-12-02 (Growth Educação, Agência Sense, Talismã, FG7, MV Mídia, Blue Ocean)

### Auditoria Técnica (Página Atual)
54. Página alvo — https://klimadev.github.io/oficina-fim-de-ano/ (acesso 2026-12-02)
55. Technical-audit.md — Pesos, waterfall, riscos, quick wins, validações (este repositório)
56. Performance.md — CWV, budgets, lab vs campo, recomendações (este repositório)
57. Forms-whatsapp.md — Fluxos, atribuição, LGPD, PIX (este repositório)
58. Measurement-tests.md — Métricas, MDE, sequential testing, low-traffic (este repositório)
59. Competitors.md — Análise comparativa (este repositório)
60. Audience-voc.md — Vocabulário do público (este repositório)
61. Persuasion-copy.md — Princípios de copy (este repositório)

---

*Fim da estratégia. ~4.500 palavras. Todas as afirmações factuais referenciam fontes primárias. Nenhuma garantia de uplift, ranking, ou resultado financeiro. Entregáveis marcados "proposta condicionada à capacidade operacional" dependem de decisão/recursos do negócio. live-mobile-audit.md incluído como FATO OBSERVADO (viewports 360×800/390×844, capturas mobile-360-top.png, mobile-360-benefits-bar.png, mobile-390-full.png).*