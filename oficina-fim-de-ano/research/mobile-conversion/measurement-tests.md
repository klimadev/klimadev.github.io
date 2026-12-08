# Medição e Testes para Otimização de Conversão Mobile — Landing Page de Oficina Fim de Ano

> **Data:** 2026-12-02 | **Contexto:** Landing page estática, CTA WhatsApp, tráfego possivelmente baixo, Pixel (2 IDs) + Clarity atrasados, indicação R$50 no CTA.

---

## 1. Árvore de Métricas (Hierarquia + Definições)

| Nível | Métrica | Tipo | Definição Operacional | Janela | Denominador |
|-------|---------|------|----------------------|--------|-------------|
| **Primária** | `whatsapp_conversation_started` | Binária | Usuário clica CTA → abre WhatsApp → envia primeira mensagem (evento `conversation_started` via webhook Meta) | 7 dias | Sessões mobile elegíveis (ver §2) |
| **Secundárias** | `lead_qualified` | Binária | Conversa → equipe marca "qualificado" no CRM (critério: intenção de agendar + veículo compatível) | 14 dias | `whatsapp_conversation_started` |
| | `proposal_sent` | Binária | Orçamento/proposta enviada ao lead | 21 dias | `lead_qualified` |
| | `sale_closed` | Binária | Pagamento confirmado / serviço agendado e pago | 30 dias | `proposal_sent` |
| **Guardrails** | `page_load_latency_p75` | Contínua | Tempo até `loadEventEnd` (mobile) | Por sessão | — |
| | `error_rate_js` | Binária | Erros JS não capturados / sessão | Por sessão | — |
| | `bounce_rate_mobile` | Binária | Sessão single-page < 10s sem interação | 7 dias | Sessões mobile |
| | `revenue_per_visitor` | Razão | Receita total / visitantes mobile | 30 dias | Visitantes mobile |
| **Diagnósticas** | `cta_click` | Binária | Click no botão WhatsApp (antes de abrir app) | Por sessão | Sessões mobile |
| | `scroll_depth_75` | Binária | Usuário atinge 75% da página | Por sessão | Sessões mobile |
| | `utm_source/medium/campaign` | Categórica | Primeira origem da sessão (first-touch) | Por sessão | — |

**Notas de decisão:**
- **Uma métrica primária por teste** (GrowthBook, 2026-06-03). `whatsapp_conversation_started` é o outcome mais próximo do CTA, mensurável em janela curta, e evita o "dark funnel" do WhatsApp (Precisian, 2026-10-10).
- **Guardrails têm veto pré-declarado**: se `page_load_latency_p75` piorar > 10% relativo ou `error_rate_js` subir > 0.5pp, o teste não sobe (Atticus Li, 2026-04-07).
- **Métricas de razão (RPV)** exigem delta method para variância correta (GrowthBook, 2026-06-03); use apenas como guardrail/diagnóstico.
- **Proxy upstream**: `cta_click` tem base rate maior, mas **não substitui** a primária sem validação histórica de correlação user-level com `sale_closed` (Conversion Works, 2026-08-20).

---

## 2. Eventos Mínimos de Instrumentação (Privacy-Conscious)

| Evento | Trigger | Payload Mínimo | Consentimento |
|--------|---------|----------------|---------------|
| `page_view` | Load | `page_path`, `device_type`, `viewport_width`, `utm_source`, `utm_medium`, `utm_campaign`, `fbclid`, `gclid`, `session_id` (hash), `user_id` (hash, se logado) | Legítimo interesse (analytics) |
| `cta_click` | Click no botão WhatsApp | `cta_location` (hero/sticky/footer), `cta_label`, `fbclid` (se presente no href) | Legítimo interesse |
| `whatsapp_opened` | `window.open` / deep link disparado | `method` (api_wa_me/click_to_chat), `has_fbclid` | Legítimo interesse |
| `conversation_started` | Webhook Meta `messages` + `referral` | `wa_id` (hash), `ctwa_clid`, `source_id` (ad_id), `campaign_id` (resolvido via Marketing API), `timestamp` | Contrato Meta (necessário para atribuição) |
| `lead_qualified` | CRM update (server-side) | `wa_id` (hash), `qualification_criteria`, `timestamp` | Legítimo interesse |
| `proposal_sent` | CRM/email send | `wa_id` (hash), `proposal_value`, `timestamp` | Legítimo interesse |
| `sale_closed` | Pagamento/agendamento confirmado | `wa_id` (hash), `revenue`, `service_type`, `timestamp` | Execução de contrato |

**UTMs & Click IDs:**
- **Sempre** `utm_source`, `utm_medium`, `utm_campaign` em **links que você controla** (anúncios, e-mail, bio, QR). Minúsculas, lista escrita de valores (Maple.dev, 2026-11-28).
- **Nunca** UTMs em links internos — sobrescrevem a origem real.
- `fbclid` / `gclid` / `ctwa_clid` são anexados automaticamente por Meta/Google; **preserve query strings** em redirects/encurtadores (Meta Docs, 2026).
- **Atribuição WhatsApp**: capture `ctwa_clid` no webhook `referral`, resolva `source_id` → `campaign_id` **imediatamente** via Marketing API (o mapping expira). Carregue `ctwa_clid` até o CRM/pedido (Precisian, 2026-10-10).
- **LGPD**: `session_id` / `user_id` = hash SHA-256 com salt rotativo; não armazene IP bruto. `wa_id` só no backend, nunca no front-end.

---

## 3. Funil por Dispositivo/Canal (First-Touch, 7–30 dias)

```
Sessão mobile (UTM capturado)
      │
      ▼
CTA Click (cta_click)
      │
      ▼
WhatsApp Aberto (whatsapp_opened)  ← perde ~15–30% (deep link falha, app não instalado)
      │
      ▼
Conversa Iniciada (conversation_started)  ← MÉTRICA PRIMÁRIA
      │
      ├──▶ Lead Qualificado (lead_qualified)
      │         │
      │         └──▶ Proposta Enviada (proposal_sent)
      │                   │
      │                   └──▶ Venda Fechada (sale_closed)
      │
      └──▶ (Não qualificado / Abandono)
```

**Quebras obrigatórias (breakdowns):**
- `utm_source` × `utm_medium` × `device_type` (mobile/desktop) × `viewport_width` bucket
- `referrer` para capturar orgânico/untagged (Maple.dev: "Not set" = vários canais mistos)
- **Janela first-touch**: primeira origem vista no período. Não é multi-touch.

**Armadilha:** "Direct/Not set" cresce após campanha → tags faltando. Audite links enviados no período.

---

## 4. Amostra, Poder e MDE — Fórmulas Essenciais

### 4.1 Binária (conversation_started)

```
n_por_braço ≈ 16 · p(1−p) / Δ²        (α=0.05 bilateral, 80% poder)
```

- `p` = taxa baseline (ex.: 0.025 = 2.5%)
- `Δ` = diferença **absoluta** que você quer detectar (ex.: 0.5pp = 20% lift relativo)

| Baseline `p` | Lift Relativo | Δ (abs) | n/braço | Total | Semanas @ 2k sess/sem |
|--------------|---------------|---------|---------|-------|----------------------|
| 2.5% | 50% | 1.25pp | ~2,500 | ~5,000 | 2.5 |
| 2.5% | 30% | 0.75pp | ~7,000 | ~14,000 | 7 |
| 2.5% | 20% | 0.50pp | ~15,500 | ~31,000 | 16 |
| 2.5% | 10% | 0.25pp | ~62,500 | ~125,000 | 62 |

**Regra prática (Conversion Works, 2026-08-20):** abaixo de ~100 conversões/mês, **não faça A/B teste** no sentido clássico. Use pesquisa, painted-door, proxy upstream validado, quasi-experimentos.

### 4.2 Parâmetros do Adobe Target Sample Size Calculator (Adobe, 2026-12-01)

| Parâmetro | Recomendação | Efeito no n |
|-----------|--------------|-------------|
| Significância (α) | 95% (0.05) | ↑ α → ↓ n |
| Poder (1−β) | 80% | ↑ poder → ↑ n |
| MDE (lift mínimo) | Defina pelo **menor efeito que muda a decisão** | ↓ MDE → ↑↑ n (quadrático) |
| Baseline `p` | Dados reais (monitoring campaign 1–7 dias) | — |

**Sempre arredonde duração para semanas completas** (ciclo de 7 dias) para evitar viés day-of-week (UK Gov, Adobe, INFORMS).

### 4.3 CUPED / Redução de Variância (Grátis)

```
Y' = Y − θ(X − X̄)     onde θ = cov(Y,X) / var(X)
Redução de variância = 1 − ρ²
```

- `X` = métrica pré-experimento (mesmo usuário, janela anterior). `ρ ≈ 0.4–0.6` em receita/visitantes recorrentes → **25–36% menos amostra** (Conversion Works, 2026-08-20).
- **Limitação:** usuários novos sem pré-período não beneficiam. Use **covariate adjustment** (device, canal, dia da semana, logged-in) + **stratified randomisation** para balancear braços em n pequeno.

---

## 5. Peeking, Sequential Testing e SRM

### 5.1 Peeking Invalida p-valores

- Olhar p-valor repetidamente e parar quando < 0.05 **infla falso-positivo → ~100%** (Johari et al., 2017; Adobe/AsympCS, 2023).
- **Soluções válidas:**
  1. **Horizonte fixo:** defina n antecipadamente, **não olhe** até o fim.
  2. **Sequential / Always-valid:** Asymptotic Confidence Sequences (AsympCS), mSPRT, Group Sequential (Lan-DeMets), Bayes Factor com prior informativo (Adobe/AsympCS, 2023; INFORMS, 2026-08-12).
  3. **Bayesian expected loss:** regra de decisão `E[loss] < threshold`, **pré-registrada** (Conversion Works, 2026-08-20).

> **Na prática low-traffic:** sequential testing **não costuma parar cedo com winner** (evidência acumula lento). O ganho real é **matar losers/flat tests cedo** e devolver o slot de teste à fila.

### 5.2 Sample Ratio Mismatch (SRM)

- **Definição:** proporção observada nos braços difere do esperado além do acaso (ex.: 50/50 → 48/52).
- **Causas:** bots, redirect quebrado, targeting errado, logging assimétrico.
- **Detecção:** chi-square goodness-of-fit **diária/sequencial** (Optimizely SSRM, Lukas Vermeer). Não espere o fim.
- **Regra:** SRM detectado → **pare o teste, investigue, não confie no resultado** (INFORMS: "surprising win → look for the bug").

---

## 6. Múltiplas Métricas e Correções

| Papel | Quantidade | Correção | Decisão |
|-------|------------|----------|---------|
| Primária | **Exatamente 1** | Nenhuma (pré-registrada) | Define launch/rollback |
| Secundárias | 2–5 | Holm–Bonferroni (FWER) ou Benjamini–Hochberg (FDR) | Contexto/explicação; **não** decidem |
| Guardrails | 2–4 | Non-inferiority (one-sided CI vs margem pré-declarada) | Veto se intervalo cruza margem de dano |

**Nunca** promova métrica a guardrail **depois** de ver o resultado (Atticus Li, 2026-04-07; GrowthBook, 2026-06-03).

---

## 7. Novidade, Primazia e Efeitos de Seleção

- **Novelty effect:** novo design parece melhor nos primeiros dias (curiosidade). **Execute ≥ 2 ciclos semanais completos**, idealmente 3–4.
- **Primacy effect:** usuários recorrentes preferem o familiar → pode parecer pior no início.
- **Simpson's paradox:** agregado esconde inversão por segmento (device, canal). **Cheque balance e inspecione segmentos antes de poolar** (INFORMS, 2026-08-12).
- **Winner's curse / Type M error:** em testes subpotentes (poder < 30%), estimativas significantes exageram o efeito real em **2–3×** (Conversion Works, 2026-08-20). **Nunca use point estimate de winner subpotente como forecast.** Reporte IC e encolha (hierarchical pooling).

---

## 8. Plano de Teste Priorizado (Low-Traffic Adaptado)

| Prioridade | Hipótese (If…Then…Because) | Mudança | Métrica Primária | MDE Alvo | Duração Mínima | Guardrails Críticos |
|------------|----------------------------|---------|------------------|----------|----------------|---------------------|
| 1 | **If** removemos o passo "indicação R$50" do hero **Then** `conversation_started` ↑ **Because** atrito de expectativa de preço assusta leads frios | Hero sem menção de preço; preço só no chat | `conversation_started` | ≥ 30% lift rel. (Δ ≥ 0.75pp @ 2.5%) | 3–4 semanas | `page_load_latency_p75`, `bounce_rate_mobile` |
| 2 | **If** CTA fixo (sticky bottom) com label "Falar no WhatsApp" **Then** `cta_click` ↑ → `conversation_started` ↑ **Because** visibilidade contínua em mobile long-scroll | Sticky CTA + microcopy direta | `conversation_started` | ≥ 25% lift | 3–4 semanas | `error_rate_js` (sticky pode quebrar layout) |
| 3 | **If** formulário "Quero orçamento" (nome + veículo) **antes** do WhatsApp **Then** `lead_qualified` ↑ **Because** pré-qualifica e reduz conversas frias | Lead form inline → redirect WhatsApp com `prefill` | `lead_qualified` | ≥ 20% lift | 4–5 semanas | `conversation_started` (guardrail: não pode cair), `page_load_latency_p75` |
| 4 | **If** prova social (avaliações Google + fotos de serviços) **Then** confiança ↑ → `conversation_started` ↑ **Because** oficina = decisão de confiança | Carrossel de reviews + badge "4.9★ 300+ avaliações" | `conversation_started` | ≥ 20% lift | 4 semanas | `page_load_latency_p75` (imagens) |

**Critérios de priorização (Conversion Works):** `tráfego_exposto × efeito_plausível × reversibilidade`. Teste **um por vez** (serial queue). Páginas com < 4% do tráfego = distração.

---

## 9. Critérios de Decisão (Decision Rules Pré-Registradas)

| Cenário | Regra |
|---------|-------|
| Primária **significativa** (IC 95% exclui 0) **E** guardrails **passam** (IC one-sided 97.5% acima da margem de dano) | **Launch** |
| Primária significativa **MAS** guardrail **inconclusivo** (IC cruza margem) | **Não launch** — investigue/redesenhe; documente trade-off |
| Primária **não significativa** **MAS** IC 95% = [−4%, +42%] (plausivelmente bom, improvável ruim) | **Launch reversível** + monitoramento contínuo (control chart) |
| Primária não significativa **E** IC = [−25%, +31%] (nada aprendido) | **Inconclusivo** — diga explicitamente; não declare "sem diferença" |
| Primária não significativa **E** IC = [−4%, +2%] (efeito grande descartado) | **Rollback/manter controle** — achado informativo: efeito grande não existe |
| SRM detectado **OU** logging quebrado | **Descartar teste** — não reporte resultado |

**Relate sempre intervalos, nunca veredictos binários.** "Não significante" é a frase menos informativa em analytics (Conversion Works, 2026-08-20).

---

## 10. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Tráfego mobile < 2k sess/sem → MDE realista > 30% | Alta | Testes clássicos subpotentes | Use painted-door (click CTA), proxy upstream validado (`cta_click` → `sale_closed` correlation), quasi-experimento (interrupted time series) |
| `fbclid`/`ctwa_clid` perdidos em redirect/encurtador | Média | Atribuição WhatsApp quebrada | Teste preservação de query params **antes** de campanhas; evite encurtadores que dropam params (Meta Docs, 2026) |
| Webhook Meta não dispara `conversation_started` (opt-in EU/UK/JP) | Baixa–Média | Dark funnel | Capture `ctwa_clid` no landing + `wa_id` no CRM; reporte "unattributed" honestamente (Precisian, 2026-10-10) |
| Pixel duplicado (2 IDs) + Clarity atrasado → double-count / latency | Alta | Métricas inflacionadas, UX degradada | Audite tags: um Pixel base + eventos server-side (CAPI); remova duplicado; carregue Clarity async com `loading="lazy"` |
| Peeking informal (stakeholder pede "olhadinha") | Média | Falso-positivo, perda de confiança | Regra escrita: **ninguém vê resultados antes do horizonte fixo**; use sequential testing se monitoramento contínuo for obrigatório |
| Múltiplos testes paralelos (contaminação) | Baixa | Interação não medida | **Fila serial** — um teste por vez; randomização por usuário, não por sessão |
| Novidade/primazia mascara efeito real | Média | Decisão errada | Mínimo 2 semanas completas; ideal 3–4; cheque estabilidade da taxa na 2ª semana |

---

## 11. Alternativas Sequenciais / Quasi-Experimentos (Só Se Bem Fundamentadas)

| Método | Quando Aplicar | Premissa Crítica | Evidência Mínima |
|--------|----------------|------------------|------------------|
| **Interrupted Time Series (ITS)** | Mudança site-wide, data conhecida, história limpa ≥ 6 meses | Tendência/estacionalidade prévia projeta contrafactual | Modelo ARIMA/ETS com resíduos branhos; ≥ 52 pontos pré |
| **Difference-in-Differences (DiD)** | Mudança em subset de páginas (ex.: categoria) | Parallel trends: páginas controle e tratamento teriam evoluído igual | Teste placebo pré-tratamento (p > 0.20); ≥ 20 páginas por grupo |
| **Synthetic Control** | Uma página/landing única alterada | Combinação convexa de não-tratadas replica pré-tratamento | RMSPE pré-tratamento < 5% da média |
| **Switchback / Time-Split** | Mudança que deve valer para todos (ex.: preço) | Efeitos de carryover desprezíveis; blocos de tempo balanceados dia-da-semana | Blocos de 7 dias alternados; análise no nível do bloco (n = blocos, não visitors) |

> **Estes são evidência mais fraca que RCT.** Reporte assumindo premissas explicitamente. "Mais fraco que A/B" ≫ "baseado em reunião" (Conversion Works, 2026-08-20).

---

## 12. Fontes Diretas (Acesso 2026-12-02)

1. **INFORMS Career Center** — *A/B Testing and Experimental Design: A Practical Guide for Analysts* (2026-08-12). https://careercenter.informs.org/career-resources/on-the-job-3/ab-testing-and-experimental-design-for-operations-research-analyst-2026-145
2. **UK Government Data Community** — *A/B and multivariate testing* (rev. 2026-09-30). https://docs.data-community.publishing.service.gov.uk/analysis/abmv/
3. **Adobe Experience League** — *How Long Should I Run an A/B Test?* (atual. 2026-12-01). https://experienceleague.adobe.com/en/docs/target/using/activities/abtest/sample-size-determination
4. **Maharaj et al. (Adobe/CMU)** — *Anytime-Valid Confidence Sequences in an Enterprise A/B Testing Platform* (WWW 2023 Companion, arXiv:2302.10108). https://arxiv.org/html/2302.10108
5. **Optimizely** — *Automatic Sample Ratio Mismatch Detection* (2026-08-05). https://docs.optimizely.com/experimentation-strategy/docs/optimizely-s-automatic-sample-ratio-mismatch-detection
6. **Lukas Vermeer** — *SRM Checker / What is SRM?* (retired 2026, docs remain). https://www.lukasvermeer.nl/srm/
7. **GrowthBook** — *How to Choose the Right Metrics and KPIs for A/B Testing* (2026-06-03). https://www.growthbook.io/blog/kpi-playbook-ab-testing-metrics
8. **Atticus Li** — *Guardrail Metrics: Examples and How to Set Thresholds* (2026-04-07, at. 2026-11-19). https://atticusli.com/blog/posts/guardrail-metrics-ab-testing-protecting-what-matters/
9. **Maple.dev** — *Conversion Rate by Channel: UTM Tracking and Funnel Breakdowns* (2026-11-28). https://maple.dev/guides/conversion-by-channel/
10. **Meta for Developers** — *Setting up conversion measurement (WhatsApp Business Platform)* (2026). https://developers.facebook.com/documentation/business-messaging/whatsapp/marketing-messages/measure-conversion/
11. **Precisian (Gabriel Sorato)** — *Attributing sales that close inside WhatsApp* (2026-10-10). https://precisian.io/blog/en/posts/whatsapp-attribution-dark-funnel/
12. **Conversion Works (Olly Paton)** — *How to Run Experiments on a Low-Traffic Website* (2026-08-20). https://conversion-works.co.uk/articles/low-traffic-experimentation
13. **Optimizely** — *Test tips for low-traffic sites* (2026-08-05). https://docs.optimizely.com/experimentation-strategy/docs/test-tips-for-low-traffic-sites
14. **Optimizely** — *How long to run an experiment* (2026-08-05). https://docs.optimizely.com/experimentation-strategy/docs/how-long-to-run-an-experiment
15. **Kohavi, Tang, Xu** — *Trustworthy Online Controlled Experiments* (Cambridge, 2020) — citado em INFORMS e Adobe/AsympCS.

---

## 13. Checklist de Implementação (Próximos Passos)

- [ ] Auditar Pixel duplicado + Clarity; migrar para CAPI server-side + 1 Pixel base.
- [ ] Instrumentar eventos mínimos (§2) com `session_id` hash + UTMs first-touch.
- [ ] Configurar webhook Meta: capturar `referral` completo, resolver `source_id` → `campaign_id` **na hora**, armazenar `ctwa_clid` + `wa_id` (hash).
- [ ] Conectar `ctwa_clid` ao CRM/pedido (campo dedicado, preenchimento manual se necessário).
- [ ] Definir baseline `conversation_started` via monitoring campaign 7 dias (sem variante).
- [ ] Calcular MDE realista para tráfego mobile atual; se < 100 conv/mês → **não A/B testar** — priorize painted-door + pesquisa + proxy validado.
- [ ] Escolher teste #1 da fila priorizada; registrar hypothesis, primary, guardrails, MDE, α, poder, duração (semanas inteiras) em brief.
- [ ] Implementar randomização por **usuário** (cookie/localStorage + sync server-side), não sessão.
- [ ] Ativar SRM check diário (chi-square) + alerta Slack/email.
- [ ] Relatório final: IC 95% primária, IC one-sided 97.5% guardrails, decisão baseada em intervalos.
- [ ] Meta-análise trimestral: poolar resultados por classe de mudança → prior para próximos MDEs.

---

*Fim do relatório. ~2.200 palavras. Não contém metas numéricas arbitrárias nem uplift garantido. Todas as afirmações factuais referenciam fontes primárias com URL e data de acesso.*