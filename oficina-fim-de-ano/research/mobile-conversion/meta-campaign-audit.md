# Auditoria (somente leitura) — campanha Meta 'Site Mecânicas'

**Fonte:** Meta Graph API direta (requisições GET apenas), versão `v21.0`.  
Não houve MCP Meta configurado neste ambiente (`o2ctl mcp list`: codegraph, context7, deepwiki apenas), então a consulta foi feita por `Authorization: Bearer <token>` com o token de `/etc/omp-meta.env`.  
**Data/hora da auditoria:** 2026-12-03 (manhã).  
**Nenhuma alteração** foi feita em conta, campanha, ad set, anúncio, criativo, orçamento ou segmentação — somente leitura.

---

## 1. Contas acessíveis

| Campo | Valor |
|---|---|
| Ad account | `act_432492766252093` |
| Nome | Kauã Lima |
| Status | Ativo (1) |
| Moeda | BRL |
| Fuso | America/Sao_Paulo |

Somente esta conta está acessível ao token.

---

## 2. Campanhas encontradas (filtro por nome)

Todas as campanhas da conta foram listadas; o nome foi normalizado (lowercase, sem acento, espaços colapsados) contra `site mecanicas`.

| ID | Nome da campanha | Normalizado | Correspondente? | Status | Objetivo | Início | Fim | Orçamento |
|---|---|---|---|---|---|---|---|---|
| `120252743423610542` | KLIMADEV · [CONVERSÃO] · SITES MECÂNICAS · DEZ/2026 | sites mecanicas dez 2026 | **Sim** (plural do termo buscado) | ACTIVE | OUTCOME_TRAFFIC | 2026-12-01 | não definido | não definido (orçamento no ad set) |
| `120252609706730542` | Klimadev - Leads Sites | klimadev - leads sites | Não | PAUSED | OUTCOME_LEADS | 2026-11-23 | — | R$ 10,00/dia |
| `120214333681090542` | PARA  SITE Campanha | para site campanha | Não | PAUSED | OUTCOME_SALES | 2024-12-04 | — | — |

**Conclusão:** exatamente uma campanha corresponde ao termo; não houve escolha silenciosa entre múltiplas.

---

## 3. Estrutura da campanha correspondente

**Campanha `120252743423610542`**
- Nome: KLIMADEV · [CONVERSÃO] · SITES MECÂNICAS · DEZ/2026
- Status: ACTIVE
- Objetivo: OUTCOME_TRAFFIC
- Início: 2026-12-01 01:28 (America/Sao_Paulo); fim: não definido (em voo)
- Orçamento: não definido a nível de campanha (controle está no ad set)

**Ad set `120252743437210542` — "BR · 25-60 · Oficinas"**
- Status: ACTIVE
- Evento de cobrança: IMPRESSIONS
- Otimização: LANDING_PAGE_VIEWS
- Orçamento diário: 1500 (unidade menor do BRL da conta → aproximadamente R$ 15,00/dia); orçamento vitalício: 0 (não definido)
- Início: 2026-12-01
- Segmentação: Brasil; 25–65 anos; ambos os gêneros; location_types frequently_in/home/recent; Advantage+ audience ligado (`targeting_automation`); sem restrição de plataforma/dispositivo (entrega em todas as默认 placements)

**Anúncio `120252743520570542` — "AD 01 · Imagem Elevador Vazio · 9:16"**
- Status: ACTIVE
- Criativo: `1149551310766370` — "Site Profissional para sua Oficina Mecânica em 48h …"
- URL de destino/corpo do criativo: **não retornado** pela API para este token (erro de autorização nos campos do criativo) — não é possível confirmar o destino do clique por esta via.

---

## 4. Insights (períodos exatos)

A campanha só tem atividade desde 2026-12-01 (dois dias). Presets `last_7d` e `last_30d` cobrem janelas que começam antes do início da campanha; os dias anteriores estão zerados/ausentes. Não comparar períodos incompletos como se fossem completos.

### Nível campanha

| Métrica | Últimos 7 dias (preset; janela real 2026-11-26 → 2026-12-02) | Últimos 30 dias (preset; janela real 2026-11-03 → 2026-12-02) | Lifetime da campanha (2026-12-01 → 2026-12-03) |
|---|---|---|---|
| Spend | R$ 8,63 | R$ 8,63 | R$ 8,78 |
| Impressões | 1.455 | 1.455 | 1.486 |
| Alcance | 1.305 | 1.305 | 1.341 |
| Frequência | 1,11 | 1,11 | 1,11 |
| CPM | R$ 5,93 | R$ 5,93 | R$ 5,91 |
| Cliques (todos) | 67 | 67 | 70 |
| CTR | 4,60% | 4,60% | 4,71% |
| CPC | R$ 0,13 | R$ 0,13 | R$ 0,13 |
| Cliques de saída (outbound_clicks) | 62 | 62 | 64 |
| Custo por clique de saída | R$ 0,14 | R$ 0,14 | R$ 0,14 |
| Link clicks (action) | 62 | 62 | 64 |
| Landing Page Views (action `landing_page_view`) | 55 | 55 | 57 |
| Leads (action `lead`) | 1 | 1 | 1 |
| CPL aproximado (spend ÷ leads) | R$ 8,63 | R$ 8,63 | R$ 8,78 |
| whatsapp_click | não retornado | não retornado | não retornado |
| sample_view | não retornado | não retornado | não retornado |
| video_play | não retornado | não retornado | não retornado |
| video_complete | não retornado | não retornado | não retornado |
| purchase | não retornado | não retornado | não retornado |
| Conversas de mensageria | não retornado | não retornado | não retornado |

Notas de leitura da API:
- O campo `landing_page_views` não é aceito como campo direto em `v21.0` (erro #100); o valor é lido via `actions` (`action_type: landing_page_view`, igual ao `omni_landing_page_view`).
- `link_clicks` também não é campo direto; usado `clicks` + `actions.link_click`.
- Ações de engajamento do post presentes (post_reaction 8, post_engagement 72, curtidas 8, salvamentos 2) indicam que o criativo veicula como publicação da página.
- `whatsapp_click`, `sample_view`, `video_play`, `video_complete`, `purchase` e conversas de mensageria não aparecem em `actions` — a API omite tipos com valor zero, então não se pode afirmar zero absoluto; reportam-se como ausentes.

### Breakdowns (últimos 30 dias, mesma janela parcial)

**Por dispositivo (`device_platform`):**
- `mobile_app`: 100% das impressões (1.455), R$ 8,63, 67 cliques, 55 LPV, 1 lead.

**Por plataforma publicadora (`publisher_platform`):**

| Plataforma | Spend | Impressões | Cliques | Outbound clicks | LPV | Leads | LPV / impressão |
|---|---|---|---|---|---|---|---|
| Facebook | R$ 4,01 | 835 | 32 | 27 | 24 | — | 2,9% |
| Instagram | R$ 4,61 | 611 | 35 | 35 | 31 | 1 | 5,1% |
| WhatsApp | R$ 0,01 | 9 | 0 | — | — | — | — |

### Nível anúncio (últimos 7 dias)

Mesmos valores da campanha (único anúncio): spend R$ 8,63, 1.455 impressões, 67 cliques, CTR 4,60%, CPC R$ 0,13, 62 outbound clicks, 55 LPV, 1 lead.

---

## 5. Funil calculável (lifetime da campanha: 2026-12-01 → 2026-12-03, 2 dias)

Impressões 1.486 → Cliques de saída 64 (4,3% das impressões) → Landing Page Views 57 (3,8% das impressões; 89% dos cliques de saída chegaram à página) → Leads 1 (1,8% dos LPV).

- Custo por Lead aproximado: R$ 8,78 / 1 = **R$ 8,78**
- Custo por LPV aproximado: R$ 8,78 / 57 ≈ **R$ 0,15**

Não há eventos de compra (`purchase`), então não há funil de vendas apurável nesta campanha (objetivo é tráfego, não vendas).

---

## 6. Limitações e erros sanitizados

1. **Versão da API `v21.0`:** campos `landing_page_views` e `link_clicks` não são válidos como campos diretos de insights (erro #100); lidos via `actions`. Métricas derivadas (CPL, custo/LPV) são cálculos locais, não campos da API.
2. **Destino do anúncio:** leitura dos campos do criativo (`link_url`, `body`, etc.) retornou erro de autorização (OAuthException #3); não foi possível confirmar a URL de destino pelo token disponível.
3. **Janelas de presets:** `last_7d`/`last_30d` incluem dias anteriores ao início da campanha (2026-12-01); os números de 7 e 30 dias são, de fato, números de 2 dias de atividade. Não comparar com períodos anteriores.
4. **Ações ausentes:** whatsapp_click, sample_view, video_play, video_complete, purchase e conversas de mensageria não retornados (API omite zeros); ausência não prova zero absoluto.
5. **Não é possível atribuir variação de desempenho a mudanças locais na landing:** não há evidência de deploy, e a campanha iniciou em 2026-12-01 com apenas dois dias de dados — ainda insuficiente para conclusão de tendência.
6. **Uma única conta, uma única campanha compatível, um único ad set e um único anúncio:** amostra muito pequena; nenhuma escolha silenciosa foi feita.

---

## 7. Recomendações (condicionais)

1. **Se o objetivo comercial for leads/vendas:** a campanha está otimizada para LANDING_PAGE_VIEWS (OUTCOME_TRAFFIC) e entregou 1 lead em 2 dias (≈ R$ 8,78/lead). Avaliar teste com objetivo OUTCOME_LEADS ou otimização por conversão antes de aumentar orçamento.
2. **Se o objetivo for tráfego para a página:** CPM de R$ 5,91 e CPC de R$ 0,13 com 57 LPV em 2 dias; o orçamento diário do ad set (≈ R$ 15,00) esgotaria rápido se mantido — definir orçamento vitalício ou teto de escala antes de aumentar.
3. **Plataformas:** Instagram entrega melhor LPV por impressão (5,1%) que Facebook (2,9%); WhatsApp gastou R$ 0,01 em 9 impressões sem cliques. Se conversa no WhatsApp for um canal desejado, adicionar CTA de click-to-WhatsApp e acompanhar `whatsapp_click` / conversas de mensageria.
4. **Dispositivo:** 100% da entrega em `mobile_app`; garantir que a landing esteja otimizada para mobile (velocidade, formulário, WhatsApp direto) antes de qualquer escala de orçamento.
5. **Medição:** confirmar o deploy da versão local alterada da landing e vincular datas de deploy aos relatórios da Meta antes de atribuir qualquer variação de desempenho às mudanças; com apenas dois dias de dados, aguardar um ciclo completo (7–30 dias úteis) para conclusões.

---

**Assinatura:** auditoria somente leitura; nenhum POST/PATCH/DELETE executado; nenhum orçamento, status, segmentação ou criativo alterado.