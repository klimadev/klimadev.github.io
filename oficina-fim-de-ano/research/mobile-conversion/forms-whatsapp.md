# Formulários, Autenticação, Checkout e WhatsApp: Conversão Mobile no Brasil

> **Data de acesso:** 2026-12-02 | **Fontes primárias:** Baymard (metodologia + artigos), NN/g (artigos originais), Meta/WhatsApp Dev Docs, MDN, W3C/WCAG 2.1/2.2, Lei 13.709/2018 (LGPD), Gov.br Design System, AZPay (PIX mobile).

> **⚠ Escopo:** Evidências transferíveis — **não benchmarks desta página**. Landing page de serviço (site p/ oficinas, R$ 360,20 à vista / 12× R$ 30,02), conversão primária `wa.me` + Meta Lead, indicação R$ 50 via WhatsApp. Benchmarks e-commerce (Baymard) = princípios de usabilidade de formulário, **não se aplicam direto** a funil lead/serviço. "24% menor CPL" = caso CTWA otimizado leads vs. conversations, não promessa genérica.

---

## 1. Fluxo por Intenção

| Intenção | Primário | Alternativa |
|----------|----------|-------------|
| **Compra direta (≤ R$ 500)** | Checkout linear 1 pág, PIX Copia e Cola + autofill | Guest → pay → confirm server-side |
| **Lead qualificado (serviço/B2B)** | Form curto (EAS) → `wa.me/?text=` | CTWA "Maximize leads" |
| **Agendamento/orçamento (oficinas)** | Botão `wa.me/<num>?text=` + `LeadSubmitted` CAPI | Form nativo `autocomplete` + `automatic_events` |
| **Recorrência** | Checkout tokenizado + `autocomplete="cc-number"` | WhatsApp auth inicial + link recorrente |

**Regra:** Clique WhatsApp ≠ lead qualificado. Meça: *clique → chat aberto → msg enviada → qualif. humana → venda*. `ctwa_clid` **só em CTWA pago**; orgânico: UTM no `text=` + cookie/localStorage.

---

## 2. Redução de Campos (EAS — NN/g)

**Eliminate:** "Cada pergunta saqueia confiança" (Wang, 2025). Baymard: 19,9 → 12 campos. Remova não-essenciais *agora* (Address Line 2 atrás de link, nome único). Adie não-urgentes (senha pós-compra, marketing pós-lead). Lógica condicional: pergunte papel primeiro.

**Automate:** `autocomplete="shipping street-address"`/`billing postal-code` (MDN tokens separam grupos). SSO preenche nome/email. CEP → cidade/estado (ViaCEP). Cartão: Luhn + auto-espaço (Baymard #594).

**Simplify:** `inputmode="tel"` (tel/PIX), `numeric` (CPF/CEP), `email`, `decimal` (valor). Máscara dinâmica *digitando* e *colando* (Gov.br: não divida inputs). Labels **acima**, persistentes (NN/g #2; WCAG 1.3.1). Placeholder ≠ label.

---

## 3. Teclado, Autofill, Inputmode

| Campo | `type` | `inputmode` | `autocomplete` | Obs |
|-------|--------|-------------|----------------|-----|
| Nome | `text` | `text` | `name` | Label acima |
| Email | `email` | `email` | `email` | Desative autocorrect (Baymard #948) |
| WhatsApp | `tel` | `tel` | `tel` | Máscara `(99) 99999-9999` |
| CPF | `text` | `numeric` | `tax-id`* | Máscara `999.999.999-99` + dígitos verificadores |
| CEP | `text` | `numeric` | `postal-code` | Auto-endereço via API |
| Rua | `text` | `text` | `street-address` | `shipping street-address` |
| Número | `text` | `numeric` | `address-line1` | Curto |
| Complemento | `text` | `text` | `address-line2` | "(Opcional)" no label |
| Cartão | `text` | `numeric` | `cc-number` | Auto-espaço 4 dígitos + Luhn |
| Validade | `text` | `numeric` | `cc-exp` | `MM/AA` igual cartão |
| CVV | `text` | `numeric` | `cc-csc` | `maxlength="3/4"` |
| PIX Copia e Cola | `textarea` | `text` | `off` | Botão "Copiar" + "Abra app → Pix Copia e Cola" |

*não padronizado. **Requisitos autofill (MDN):** `name`/`id` + `<form>` + botão `submit`. `autocomplete="off"` não bloqueia password managers.

---

## 4. Erros (WCAG + Baymard)

| Critério | Nível | Implementação |
|----------|-------|---------------|
| **3.3.1 Error Identification** (A) | Item identificado + descrito em texto | Inline + resumo topo + autoscroll 1º erro (Baymard #719) |
| **3.3.3 Error Suggestion** (AA) | Sugestão conhecida → forneça | "WhatsApp: use (99) 99999-9999" (não "Inválido") |
| **3.3.4 Error Prevention** (AA) | Reversível, verificado, confirmado | Revisão antes de pagar; edição direta (Baymard #2387) |

- **Nunca limpe dados** no erro (Baymard #720/#723).  
- Validação inline **após blur** (Baymard #718).  
- PIX "Já paguei" → consulta server-side, **não** marca pago (AZPay).

---

## 5. Alvos de Toque (WCAG 2.1/2.2)

- **WCAG 2.1 SC 2.5.5 (AAA):** 44×44 px mínimos.  
- **WCAG 2.2 SC 2.5.8 (AA):** 24×24 px mínimos (base).  
- **Prática (Apple HIG, Material, Gov.br):** 44–48 px CTA/botões principais.  
- Exceções: inline, user-agent nativo, essencial.  
- Gov.br: primária à direita (horizontal) / mais abaixo (vertical); hierarquia 1>2>3. Espaçamento ≥ 8 px.

---

## 6. WhatsApp: Deep Links, Handoff, Atribuição

### 6.1 `wa.me` Orgânico (sem `ctwa_clid`)
`https://wa.me/55XXXXXXXXXXX?text=Ol%C3%A1%2C%20quero%20o%20site%20R%24360` + UTM no `text=`. Número: internacional sem `+()-.` zeros. **Sem atribuição automática** — guarde UTM em cookie/localStorage 30d p/ merge server-side.

### 6.2 QR/Short Links (Meta API)
`https://wa.me/message/<CODE>`. **Limite 140 chars** no `prefilled_message`. **Analytics indisponíveis** (privacidade). Mensagem editável/deletável via API.

### 6.3 CTWA (com `ctwa_clid` automático)
Otimização **"Maximize number of leads"** → Meta: **24% menor CPL WhatsApp vs. "conversations"** *em CTWA elegíveis* (Meta Business Help, 2026). **Não transferível** — exige 1+ lead/purchase compartilhado 7d via WhatsApp Business App ou CAPI Business Messaging, originado de CTWA.
Métodos: listas fixas ("Lead", "New customer"...), Flows, parceiro CAPI (`action_source="business_messaging"`).
**Automatic Events API:** regex/NLP no chat → webhook `automatic_events` c/ `ctwa_clid` → reporte via CAPI (`messaging_outcome_data.outcome_type="automatic_events"`). Disponível 2026 Meta; antes, dashboard próprio. Não UE/UK/JP/KR.

### 6.4 Riscos de Atribuição
| Risco | Mitigação |
|-------|-----------|
| `wa.me` orgânico sem `ctwa_clid` | UTM no `text=` + cookie `clid` 30d + merge server-side |
| Paga PIX, não volta | Webhook PIX server-side = verdade (AZPay: "Returning ≠ receipt") |
| Lead qualificado sem evento | CRM/partner envia `LeadSubmitted` CAPI c/ `ctwa_clid` (CTWA) ou UTM (orgânico) |

---

## 7. PIX Mobile (AZPay, Nov 2026)

1. QR + botão **"Copiar código Pix"** (nem todo app lê QR na própria tela).  
2. Feedback: "Código copiado. Abra app do banco → Pix Copia e Cola."  
3. Preserve pedido ao trocar app: ref server-side, recupere status — **não** crie novo PIX.  
4. Confirme **server-side** (match `txid`/`e2eid`). UI só exibe.  
5. Expiração = validade real; não reinicie no reload. Expirado? Consulte antes de gerar novo.  
6. Métricas separadas: exibição, cópia, retorno, recebimento, conclusão. "Mais cópias ≠ vendas."

---

## 8. LGPD (Lei 13.709/2018 — trechos operacionais)

| Artigo | Prática no formulário/chat |
|--------|---------------------------|
| **5º XII** | Consentimento = livre, informado, inequívoco, finalidade **determinada**. Genérico = nulo. |
| **7º I** | Base: consentimento p/ marketing/lead. |
| **8º §1º/§4º** | Checkbox **separado, não pré-marcado**, label com finalidade explícita. Link política. |
| **8º §5º** | Revogação **gratuita, facilitada, a qualquer momento** (botão "Não quero mais"). |
| **9º** | Acesso facilitado: finalidade, controlador, contato, compartilhamento, direitos (Art. 18). |
| **11** | Sensíveis → consentimento **específico e em destaque**. Oficinas: não coleta. |
| **12** | Anonimizados (meios razoáveis) → fora LGPD. Use p/ analytics agregado. |
| **18** | Direitos: confirmação, acesso, correção, anonimização/bloqueio/eliminação, portabilidade, revogação. |
| **46** | Segurança: criptografia trânsito/repouso, controle acesso, logs. |

**Não invente "compliance" genérico.** Cite artigo + implementação (ex.: checkbox `name="lgpd_consent"` + timestamp+IP+UA server).

---

## 9. Funil Unificado (Form + WhatsApp + PIX)

| Etapa | Meta CAPI | GA4/Server | Guardrail |
|-------|-----------|------------|-----------|
| 1. View | `PageView` | `page_view` | — |
| 2. Clique CTA | `Contact` (`messaging_channel="whatsapp"`) | `click_whatsapp_cta` | CTR ≥ 3% mobile |
| 3. Chat aberto | — | `whatsapp_chat_opened` (deep link param) | Drop-off ≤ 30% |
| 4. Msg enviada (lead) | `LeadSubmitted` (`ctwa_clid` CTWA; UTM orgânico) | `lead_submitted` | CPL meta |
| 5. Qualif. humana | — | `lead_qualified` | Taxa ≥ 40% |
| 6. PIX gerado | — | `pix_generated` | — |
| 7. Código copiado | — | `pix_copied` | Cópia/geração ≥ 60% |
| 8. Pagamento confirmado | `Purchase` (`value`/`currency`) | `purchase_confirmed` | Lead→venda |
| 9. Indicação R$ 50 | `LeadSubmitted` (referral) | `referral_generated` | Viral coeff. |

**Deduplicação:** `event_id` único + `event_time`. `ctwa_clid` vincula campanha **só CTWA**.

---

## 10. 8 Recomendações para ESTA Página (Oficina Fim de Ano — R$ 360,20, Lead WhatsApp)

> **Máx. 8 ações, URL primária cada. Adaptações da evidência — não benchmarks.**

| # | Ação | Evidência | URL Primária |
|---|------|-----------|--------------|
| 1 | **CTA WhatsApp único, 48×48 px** `wa.me/55XXXXXXXXXXX?text=Ol%C3%A1%2C%20quero%20o%20site%20para%20minha%20oficina%20R%24360&utm_source=landing&utm_medium=whatsapp_cta&utm_campaign=fim_de_ano` | WCAG 2.2 AA 24×24 / prática 44–48px; deep link spec; atribuição orgânica UTM no `text=` | https://faq.whatsapp.com/425247423114725/ + https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html |
| 2 | **Form ≤ 3 campos**: Nome (`autocomplete="name"`), WhatsApp (`type="tel" inputmode="tel" autocomplete="tel"`), CEP (`type="text" inputmode="numeric" autocomplete="postal-code"` + auto-endereço). Labels acima. | NN/g EAS; Baymard 19.9→12; Gov.br labels; MDN autocomplete | https://www.nngroup.com/articles/eas-framework-simplify-forms/ + https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete |
| 3 | **Checkbox LGPD separado, não pré-marcado**: "Autorizo contato por WhatsApp p/ orçamento site (R$ 360,20)". Link política. Grave timestamp+IP+UA server. | LGPD Art. 5º XII, 7º I, 8º §1º/§4º/§5º | https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.pdf |
| 4 | **Erro inline + autoscroll 1º erro + msg adaptativa** ("WhatsApp: use (99) 99999-9999"). **Nunca limpe campos**. | WCAG 3.3.1/3.3.3; Baymard #719/#722/#720 | https://www.w3.org/WAI/WCAG21/Understanding/error-identification.html + https://baymard.com/blog/checkout-flow-ux-optimization |
| 5 | **`LeadSubmitted` CAPI no clique CTA** (antes de abrir WhatsApp): `event_id` único + `event_time` + `action_source="website"` + `messaging_channel="whatsapp"` + `user_data` c/ `utm_*` cookie. Deduplicar `event_id`. | Meta CAPI spec; `ctwa_clid` só CTWA | https://developers.facebook.com/documentation/ads-commerce/conversions-api |
| 6 | **Msg pré-preenchida `wa.me` ≤ 140 chars**: "Olá, quero site oficina fim de ano R$ 360,20. CEP: 01234-567". Inclua CEP se capturado. | Meta QR Codes: 140 chars max `prefilled_message` | https://developers.facebook.com/documentation/business-messaging/whatsapp/qr-codes/ |
| 7 | **PIX Copia e Cola** (se houver pagamento): botão "Copiar" + "Abra app → Pix Copia e Cola". Confirmação **só webhook server-side** (`txid`/`e2eid`). Não confie no retorno browser. | AZPay Nov 2026: "Returning ≠ receipt" | https://azpay.com.br/en/blog/brazil-pix-mobile-checkout-ux |
| 8 | **Indicação R$ 50**: 2º CTA WhatsApp `text=` pré-preenchido ("Indico [nome] — site oficina R$ 360"). Rastreamento UTM `referral` + `LeadSubmitted` referral. | Handoff WhatsApp + atribuição; viral coefficient no funil | https://faq.whatsapp.com/425247423114725/ + https://developers.facebook.com/documentation/ads-commerce/conversions-api |

---

## Fontes (URL + Publicação/Atualização + Acesso 2026-12-02)

1. Baymard Methodology (2026) — https://baymard.com/research/methodology  
2. Baymard Checkout UX Guide (MacDonald, 2026-04-23, att. 2026-11-02) — https://baymard.com/blog/checkout-flow-ux-optimization  
3. NN/g Mobile Input Checklist (Budiu, 2015-06-14) — https://www.nngroup.com/articles/mobile-input-checklist/  
4. NN/g EAS Framework (Wang, 2025-03-07) — https://www.nngroup.com/articles/eas-framework-simplify-forms/  
5. WhatsApp Help: Link to WhatsApp (2026) — https://faq.whatsapp.com/425247423114725/  
6. Meta: QR Codes/Short Links (2026) — https://developers.facebook.com/documentation/business-messaging/whatsapp/qr-codes/  
7. Meta: Automatic Events API (2026, Embedded Signup v4) — https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/automatic-events-api  
8. Meta Business Help: Optimize CTWA for leads (2026) — https://www.facebook.com/business/help/575610661605746  
9. Meta: Conversions API (2026) — https://developers.facebook.com/documentation/ads-commerce/conversions-api  
10. MDN: autocomplete (2026) — https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete  
11. MDN: inputmode (2026) — https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode  
12. MDN: input types (2026) — https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input  
13. WCAG 2.1: 2.5.5 Target Size (AAA) — https://www.w3.org/WAI/WCAG21/Understanding/target-size.html  
14. WCAG 2.2: 2.5.8 Target Size Minimum (AA) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html  
15. WCAG 2.1: 3.3.1 Error Identification (A) — https://www.w3.org/WAI/WCAG21/Understanding/error-identification.html  
16. WCAG 2.1: 3.3.3 Error Suggestion (AA) — https://www.w3.org/WAI/WCAG21/Understanding/error-suggestion.html  
17. Lei 13.709/2018 LGPD (Câmara) — https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.pdf  
18. Gov.br Design System: Formulário (2026) — https://www.gov.br/ds/padroes/design/formulario  
19. AZPay: Pix checkout same phone (Palencia, 2026-11-02) — https://azpay.com.br/en/blog/brazil-pix-mobile-checkout-ux