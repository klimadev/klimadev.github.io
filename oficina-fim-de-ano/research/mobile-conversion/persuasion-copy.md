# Persuasão Ética, Clareza de Oferta e Estrutura de Landing Page Mobile

**Data:** 2026-12-02 | **Foco:** Oficina de fim de ano (donos de oficinas mecânicas) | **Promessa:** "Encha os elevadores da sua oficina antes das viagens" | **Oferta:** Site em 48h com WhatsApp/mapa/serviços + vídeo case Shift Up Works | **Preço:** R$360,20 (antes R$850) | **Vagas:** 5 antes do recesso | **Sem mensalidade** | **CTA:** "Quero ver um modelo pronto"

---

## 1. Mecanismos Psicológicos — Evidência de Laboratório vs. Transferibilidade para LP Mobile

> **Convenção:** *Mecanismo* = efeito demonstrado em experimento controlado; *Transferibilidade* = inferência para landing page mobile de oficina (não garantida, requer teste). Não há estudo de campo publicado medindo esses princípios **neste** contexto exato.

### 1.1 Escassez
- **Mecanismo (primário):** Knishinsky (1982, diss. Arizona State) — vendedores de carne: escassez simples 2× pedidos; **dupla escassez** (baixa oferta + "informação exclusiva") **6×** (3× mais que simples). Kahneman & Tversky (1991, *QJE* 106:1039) — aversão à perda ~2:1 ganho/perda.
- **Transferibilidade:** "5 vagas antes do recesso" = escassez de quantidade; "48h" = escassez de tempo. **Risco real:** se usuário detecta falsidade → perda de confiança (Cardello, NN/g 2014). **Teste necessário:** A/B com/sem escassez genuína; medir *lag-time to conversion* + taxa.
- **URL primária:** https://www.nngroup.com/articles/scarcity-principle-ux/ (Cardello, 2014, rev. 2024) — cita Knishinsky 1982 e Kahneman/Tversky 1991.

### 1.2 Prova Social
- **Mecanismo (primário):** Cialdini (1984) — risadas enlatadas em sitcoms aumentam duração/frequência de risada e fazem piadas ruins parecerem mais engraçadas. NN/g (Cardello, 2014) replica: usuários *dizem* ignorar reviews, mas *comportamento* mostra uso.
- **Transferibilidade:** Depoimentos com nome/cidade/foto + comprovabilidade (CONAR §9) funcionam melhor que contadores genéricos. Contadores baixos sinalizam "não popular" → reduzem credibilidade.
- **URL primária:** https://www.nngroup.com/articles/social-proof-ux/ (Cardello, 2014) — cita estudo risadas enlatadas e Cialdini 1984.

### 1.3 Autoridade
- **Mecanismo (primário):** Bickman (1974, *JASP* 4:47) — uniforme de segurança: 92% compliance vs 42% roupa civil. Milgram (1963) — 65% choque máximo sob autoridade científica. NN/g (Fessenden, 2018) sintetiza para UX.
- **Transferibilidade:** Sinais de autoridade **relevantes ao nicho** (case real de oficina, vídeo demonstrando fluxo check-in/orçamento/retirada) > celebridade genérica. Autoridade irrelevante = engano (Fessenden, 2018).
- **URL primária:** https://www.nngroup.com/articles/authority-principle/ (Fessenden, 2018) — cita Bickman 1974 e Milgram 1963.

### 1.4 Compromisso e Consistência
- **Mecanismo (primário):** Cialdini (1984) — pressão interna + social para alinhar comportamento a decisões passadas. NN/g (Fessenden, 2018) documenta Yelp (review sem conta → microcopy → pede conta para salvar), Fitbit (metas visíveis), 23andMe (progress bar + marcos).
- **Transferibilidade:** Compromisso inicial **baixo risco + fácil** (ex.: "ver modelo pronto" sem cadastro) aumenta probabilidade de próximo passo. Evitar login walls antes de entregar valor.
- **URL primária:** https://www.nngroup.com/articles/commitment-consistency-ux/ (Fessenden, 2018) — casos Yelp/Fitbit/23andMe.

### 1.5 Reciprocidade
- **Mecanismo (primário):** Cialdini (1984) — dar primeiro cria obrigação psicológica de retribuir. NN/g (Reciprocity Principle) aplica a conteúdo/ferramenta grátis.
- **Transferibilidade:** Diagnóstico grátis ("auditoria rápida do seu site atual") ou checklist PDF pode disparar reciprocidade. **Não medido em LP de oficina.**
- **URL primária:** https://www.nngroup.com/articles/reciprocity-principle/ (NN/g, síntese Cialdini).

---

## 2. Sobrecarga de Escolha (Choice Overload) — Evidência e Moderadores

### 2.1 Evidência Original
- **Iyengar & Lepper (2000, *JPSP* 79:995):** Geleias 24 opções → 60% pararam, **3% compraram**; 6 opções → 40% pararam, **30% compraram**. Ensaios: 6 tópicos 74% entregaram vs 30 tópicos 60%. 401(k): <10 fundos maior adesão vs 59 fundos menor.
- **Mecanismo:** Working memory ~7±2 itens (Miller, 1956); comparar >7 = ingerenciável → adiamento, insatisfação.
- **URL primária:** https://psycnet.apa.org/doiLanding?doi=10.1037%2F0022-3514.79.6.995 (Iyengar & Lepper, 2000).

### 2.2 Moderadores que Mitigam (Revisão Sistemática)
- **Misuraca et al. (2024, *Front. Psychol.* 15:1290359)** — 49 estudos peer-reviewed. Moderadores replicados:
  - **Marcas conhecidas:** sobrecarga desaparece com marcas (ex.: iPhone/Samsung/Nokia).
  - **Chunking/categorias:** agrupar (mesmo categorias genéricas A/B/C) reduz sobrecarga igual a categorias semânticas (Mogilner et al., 2008).
  - **Opção dominante/ideal:** item "claramente melhor" compensa tamanho do conjunto (Reutskaja et al., 2018).
  - **Objetivo "navegar" vs "escolher":** navegar = menos sobrecarga.
  - **Expertise alta:** experts preferem mais opções; novatos travam.
  - **Apresentação simultânea > sequencial** (Mogilner et al., 2013).
- **URL primária:** https://pmc.ncbi.nlm.nih.gov/articles/PMC11111947/ (Misuraca et al., 2024, open access).
- **Aplicação direta:** LP de **uma oferta única** evita choice overload por design. Se houver planos, **máx. 3** com **um default/recomendado** destacado (opção dominante).

---

## 3. Leitura e Hierarquia Visual no Mobile (NN/g — Eyetracking Primário)

### 3.1 Padrão F (F-Shaped Scanning)
- **Pernice (2017, NN/g, rev. ago 2026)** — eyetracking desktop + mobile + árabe (F invertido). Achados replicados:
  1. Linhas iniciais > subsequentes em fixações.
  2. Primeiras palavras de cada linha > restantes.
  3. Padrão F = **negativo** (usuários perdem conteúdo à direita/abaixo).
  4. Bom design **previne** F-shape: layer-cake (scan headings), spotted (busca números/palavras-chave).
- **Antídotos validados:** pontos-chave nos 2 primeiros parágrafos; headings visualmente distintos; **primeiras 2 palavras** do heading carregam gist; bold em palavras-chave; links com palavras informativas; bullets/números; cortar desnecessário.
- **URL primária:** https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ (Pernice, 2017, rev. 2026).

### 3.2 Conteúdo Mobile: "If in Doubt, Leave It Out"
- **Nielsen (2011, NN/g):** Paradoxo — usuários matam tempo no mobile, mas **irritam-se com verbosidade**. Custos de interação **inherentemente maiores no mobile** → conteúdo ainda mais focado que desktop.
- **Regra operacional:** *If in doubt, leave it out.* Deferir material secundário para telas sob demanda.
- **URL primária:** https://www.nngroup.com/articles/condense-mobile-content/ (Nielsen, 2011).

### 3.3 Confiabilidade — 4 Fatores Estáveis (Nielsen 1999 → Harley 2016)
1. **Qualidade do design** — organização, cores, sem typos/links quebrados.
2. **Divulgação antecipada (upfront disclosure)** — preço total, taxas, garantia, contato visível (sem login walls).
3. **Conteúdo abrangente, correto, atual** — fotos do **processo** (não só resultado), gama completa de serviços.
4. **Conexão com o resto da web** — reviews em sites terceiros > depoimentos no próprio site; linkar fontes externas mostra transparência.
- **Validação cross-cultural:** Singapura + Ocidente = mesmos 4 fatores (Harley, 2016).
- **URL primária:** https://www.nngroup.com/articles/trustworthy-design/ (Harley, 2016, base Nielsen 1999).

---

## 4. Limites Éticos e Legais no Brasil — Escopo Exato

### 4.1 CDC Art. 37 (Lei 8.078/1990, vigente 11/03/1991, texto conferido 02/10/2026)
- **§1º:** Enganosa = informação falsa **ou por omissão** capaz de induzir erro sobre natureza, características, qualidade, quantidade, origem, preço, etc.
- **§2º:** Abusiva = discriminatória, incita violência, explora medo/superstição, **aproveita deficiência de julgamento**, induz comportamento prejudicial à saúde/segurança.
- **§3º:** Enganosa por omissão = deixar de informar dado essencial do produto/serviço.
- **Escopo:** Aplica-se a **qualquer publicidade** (inclui landing page). Ônus da prova da veracidade é do anunciante.
- **URL primária:** https://www.legjur.com/legislacao/art/lei_00080781990-37 (atual. 25/09/2026, conferido 02/10/2026).

### 4.2 CONAR — Código Brasileiro de Autorregulamentação Publicitária (Ed. 2025, atual. nov/2025)
- **§9 Testemunhais:** (1) Apenas depoimentos **personalizados e genuínos**, experiência real do depoente. (2) **Sempre comprovável**. (3) Modelos sem personalização = **"licença publicitária"** — **não se confundir com testemunhal**. (4) Uniformes/fardas → não induzir erro; limitado por ética profissional. (5) Sósias → **autorização** por escrito; não induzir confusão.
- **Art. 27 §3º:** Preço total claro; redução → comprovável com anúncio/documento anterior.
- **Art. 27 §4º:** "Grátis" só se **nenhum custo**; se houver frete/imposto → **esclarecer obrigatoriamente**.
- **Art. 28:** Anúncio deve ser **claramente distinguido** como tal.
- **Escopo:** Autorregulamentação vinculante para anunciantes/agências/veículos signatários; usado como referência por tribunais (Art. 16).
- **URL primária:** https://conar.wpenginepowered.com/wp-content/uploads/2026/08/Codigo_CONAR_2026.pdf (Ed. 2025, atual. nov/2025) — §9, Art. 27, Art. 28.

### 4.3 Senacon — Portaria Conjunta MJSP/SENACON/SEDIGI/SPDIGI (23/09/2026)
- **A quem se aplica:** Provedores de aplicações **>1M usuários ativos/mês no Brasil** que intermediem conteúdo de terceiros e ofertem anúncios/impulsionamento pago (inclui plataformas sediadas no exterior).
- **Obrigações das plataformas:** Repositório público, gratuito, pesquisável de anúncios pagos (1 ano pós-veiculação); ferramentas para identificação clara de relação material (#publi, #parceriapaga, #publicidade) — **visível durante todo o conteúdo**, vedado ocultamento.
- **Anunciante (você):** Se veicular tráfego pago nessas plataformas → deve informar relação material via ferramentas da plataforma; dados (CNPJ, segmentação, alcance, pagamento) ficam no repositório da plataforma por 1 ano.
- **Serviços financeiros:** Verificação prévia de identidade, registro regulatório, legitimidade — revalidação anual.
- **Escopo:** **Não se aplica diretamente** a landing page própria sem mídia paga; aplica-se se você comprar tráfego em plataformas cobertas.
- **URL primária:** https://www.gov.br/mj/pt-br/assuntos/noticias-1/novas-regras-para-publicidade-digital-visam-conter-fraudes-e-golpes (23/09/2026, atual. 26/10/2026).

---

## 5. Message Match — Princípio (Sem Benchmark Não Auditável)

- **Princípio lógico:** Correspondência entre promessa do anúncio/link e conteúdo da landing page reduz custo cognitivo e quebra de confiança. Não há estudo acadêmico primário medindo uplift em LP de oficina.
- **Referência comercial (não auditável):** Scaletrics (2026, blog próprio) alega 1.200 pares, 43% mismatch, gap 2,8× — **metodologia não transparente, não peer-reviewed, fonte com interesse comercial**. **Não usar como evidência.**
- **Aplicação prática:** Hero deve repetir **palavras-chave exatas** do anúncio ("48h", "elevadores", "viagens", "fim de ano"). Qualquer desvio = custo cognitivo + risco de bounce.

---

## 6. Dark Patterns — Consequências Documentadas (Literatura Acadêmica)

- **Revisão sistemática CHI 2026** (3772318.3790383) — 49 experimentos usuários: padrões enganosos/manipuladores geram ↑ conversão imediata, mas ↓ confiança/reputação long-term, ↑ risco regulatório, ↑ churn pós-venda, distorção métricas.
- **Exemplos relevantes para LP mobile:**
  - Escassez falsa (timer resetado, "5 vagas" fixo) → CDC Art. 37 §1º + CONAR Art. 23.
  - Confirmshaming ("Não, não quero mais clientes") → manipulação emocional.
  - Roach motel (fácil entrar, difícil sair) → CDC Art. 37 §2º.
  - Preço ocultado até checkout → CDC Art. 37 §3º (omissão essencial).
  - Depoimentos fabricados/atores não identificados → CONAR §9 itens 1, 3, 5.
- **Regra de ouro NN/g (Fessenden, 2018):** *"Pergunte se sua tecnologia persuade usuários a fazer algo que você não gostaria de ser persuadido a fazer."*
- **URL primária:** https://dl.acm.org/doi/10.1145/3772318.3790383 (CHI 2026, revisão sistemática).

---

## 7. Blocos Condicionais de Copy — Apenas Se Comprováveis

> **Regra:** Cada bloco `SE` só vai ao ar se a condição for **factual, verificável e documentada**. Exemplos abaixo são **templates**, não copy final.

### 7.1 Hero (Above Fold Mobile ~320px, primeiros 600px scroll)
```markdown
# SE (prazo_real == true) "Site no ar em 48h úteis" SENÃO "Site profissional em dias, não meses"
## SE (vagas_reais > 0) "Restam {vagas_reais} vagas para entrega antes do recesso de fim de ano" SENÃO "Entrega garantida antes do recesso — agenda aberta"
### Promessa única: "Encha os elevadores da sua oficina antes das viagens de fim de ano"
#### CTA primário: [ Quero ver um modelo pronto ]
```
**Por que segue evidência:** Message match (princípio lógico); escassez só se real (Knishinsky risco confiança); headline 2 linhas (F-pattern: primeiras palavras); CTA verbo + benefício implícito.

### 7.2 Prova Social — Próxima ao CTA (Regra NN/g: prova no momento da decisão)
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
  > "Entregamos site + WhatsApp + mapa + catálogo de serviços. Você só aprova o layout."
  > — Promessa de entrega, não depoimento (evita "licença publicitária" disfarçada, CONAR §9 item 3)
FIM
```

### 7.3 Autoridade — Específica ao Nicho (Evita Autoridade Irrelevante, Fessenden 2018)
```markdown
SE (existe_case_real == true)
  ## "Case: {Nome da Oficina Real} — {Cidade/Estado}"
  > **Resultado observado:** {métrica_verificável, ex.: "40% mais orçamentos via WhatsApp em 30 dias"}
  > **Vídeo:** [Assistir case de 2 min] → link para vídeo hospedado (Shift Up Works)
  > *Resultado individual. Não garantia de performance futura.*
SENAO
  ## "Desenvolvido por quem entende oficina"
  > "Especialistas em sites para reparação automotiva. {N} projetos entregues. Conhecemos seu fluxo: check-in, orçamento, aprovação, retirada."
FIM
```

### 7.4 Oferta & Preço — Transparência Total (CDC Art. 27 §3º, CONAR Art. 27 §3º)
```markdown
## Investimento único — sem mensalidade, sem surpresas
**R$ 360,20** (valor total à vista)
SE (preco_anterior_comprovavel == true)
  ~~R$ 850~~ — preço praticado até {data_comprovante}, conforme {documento/anúncio}
SENAO
  *Valor promocional de lançamento para as 5 primeiras vagas deste ciclo.*
FIM

**O que está incluído:**
☑ Site responsivo (mobile-first)
☑ Botão WhatsApp fixo + link direto
☑ Mapa com rota até a oficina
☑ Catálogo de serviços editável
☑ Entrega em 48h úteis **após recebimento de {textos, fotos, logo}**
☑ Hospedagem + SSL + domínio próprio por 12 meses

**Não incluso (clareza antecipada — upfront disclosure, Harley 2016):**
☐ Fotos profissionais da oficina
☐ Redação de textos técnicos dos serviços
☐ Gestão de tráfego/anúncios
```

### 7.5 Escassez — Só Se Genuína e Verificável (Dupla Escassez = Risco 3× Confiança)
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
**Nota:** Knishinsky (1982) mostra dupla escassez 3× mais efetiva que simples — **mas só se real**. Falso = violação CDC/CONAR + perda confiança (Cardello 2014).

### 7.6 FAQ / Objeções — Reduz Risco Percebido (Upfront Disclosure, Harley 2016)
```markdown
## Dúvidas frequentes

**P: "E se eu não gostar do layout?"**
R: Você aprova o modelo antes da publicação. 1 rodada de ajustes incluída.

**P: "Preciso saber programar?"**
R: Não. Painel simples para editar textos/preços/serviços. WhatsApp e mapa funcionam automaticamente.

**P: "O domínio é meu?"**
R: Sim. Registramos no seu CNPJ/CPF. Renovação automática por 12 meses inclusa.

**P: "E depois de 1 ano?"**
R: Renovação hospedagem + domínio = R$ 297/ano (valor fixo, aviso 30 dias antes). Sem fidelidade.

**P: "Posso cancelar?"**
R: Sim. Site é seu. Hospedagem migra a qualquer momento. Sem multa.
```

---

## 8. Checklist de Conformidade (Pré-Publicação — Obrigatório)

| Item | Verificação | Base Legal |
|------|-------------|------------|
| "Antes R$ 850" tem comprovante (anúncio/documento anterior)? | ☐ Sim / ☐ Não (remover tachado) | CDC Art. 27 §3º, CONAR Art. 27 §3º |
| "5 vagas" = vagas reais no sistema de agendamento? | ☐ Sim / ☐ Não (ajustar/remover) | CDC Art. 37 §1º, CONAR Art. 23 |
| "Sem mensalidade" = zero cobranças recorrentes obrigatórias? | ☐ Sim / ☐ Não (esclarecer) | CDC Art. 37 §1º, §3º |
| "48h" = horas úteis **após recebimento de todos materiais** do cliente? | ☐ Sim (especificar na oferta) / ☐ Não | CDC Art. 37 §3º (omissão essencial) |
| Depoimentos: nome real, cidade, experiência real, comprováveis? | ☐ Sim / ☐ Não (remover) | CONAR §9 itens 1, 2 |
| Atores/modelos em fotos/vídeo: identificados como "licença publicitária"? | ☐ Sim / ☐ Não (adicionar aviso) | CONAR §9 item 3 |
| Sósias: autorização por escrito? | ☐ Sim / ☐ Não (remover) | CONAR §9 item 5 |
| Se comprar tráfego pago: #publi/#parceriapaga visível na plataforma? | ☐ Sim / ☐ N/A / ☐ Não (corrigir) | Senacon Portaria 2026 |
| CTA "Quero ver um modelo" leva a modelo real (não parede de captura)? | ☐ Sim / ☐ Não (corrigir) | CDC Art. 37 §1º |
| Timer/contador de vagas: tempo real ou estático/falso? | ☐ Tempo real / ☐ Estático (remover) | CDC Art. 37, CHI 2026 |
| Contrastes WCAG AA (4.5:1 texto, 3:1 UI) no mobile? | ☐ Sim / ☐ Não (corrigir) | Acessibilidade básica |
| Tap targets ≥ 48×48px, espaçamento ≥ 8px? | ☐ Sim / ☐ Não (corrigir) | Mobile usability NN/g |

---

## 9. Dez Achados Realmente Aplicáveis (Cada Um com URL Primária)

| # | Achado | Aplicação Direta na LP | URL Primária |
|---|--------|------------------------|--------------|
| 1 | **Dupla escassez (quantidade + tempo) 3× > simples** — *só se genuína*; falsa destrói confiança | "5 vagas antes de {data}" + "48h úteis após materiais" — ambas verificáveis | https://www.nngroup.com/articles/scarcity-principle-ux/ (Cardello 2014, cita Knishinsky 1982) |
| 2 | **Prova social perto do CTA** aumenta credibilidade no momento da decisão; contadores baixos reduzem | Depoimento real (nome/cidade/verificável) **abaixo do hero, ao lado do CTA secundário** | https://www.nngroup.com/articles/social-proof-ux/ (Cardello 2014) |
| 3 | **Autoridade relevante ao nicho** > celebridade genérica; autoridade irrelevante = engano | Case real de oficina + vídeo demonstrando fluxo (check-in/orçamento/retirada) | https://www.nngroup.com/articles/authority-principle/ (Fessenden 2018, cita Bickman 1974) |
| 4 | **Compromisso inicial baixo risco + fácil** (ex.: ver modelo sem cadastro) → ↑ probabilidade próximo passo | CTA "Quero ver um modelo pronto" **sem login wall**; cadastro só depois se quiser salvar | https://www.nngroup.com/articles/commitment-consistency-ux/ (Fessenden 2018, casos Yelp/Fitbit) |
| 5 | **Choice overload evitado por design**: LP de uma oferta única; se planos, máx. 3 com default destacado | Uma oferta (site+WhatsApp+mapa+serviços); sem menus de planos confusos | https://pmc.ncbi.nlm.nih.gov/articles/PMC11111947/ (Misuraca et al. 2024, moderadores) |
| 6 | **F-pattern é negativo**; layer-cake (headings) + primeiras 2 palavras do heading = gist previne perda | Hero: promessa nas 2 primeiras linhas; headings com palavras-chave iniciais; bold em termos-chave | https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ (Pernice 2017, rev. 2026) |
| 7 | **Mobile: custos de interação maiores** → "If in doubt, leave it out"; deferir secundário para telas sob demanda | Cortar tudo que não apoia decisão imediata; FAQ em acordeão, não no fluxo principal | https://www.nngroup.com/articles/condense-mobile-content/ (Nielsen 2011) |
| 8 | **Upfront disclosure (preço total, condições, o que NÃO incluí)** = fator #2 de confiança cross-cultural | Tabela "Incluído/Não incluso" visível antes do CTA; "48h após materiais" explícito | https://www.nngroup.com/articles/trustworthy-design/ (Harley 2016, 4 fatores Nielsen 1999) |
| 9 | **CDC Art. 37 §1º/§3º + CONAR Art. 27 §3º**: preço anterior tachado **exige comprovante**; omissão de condição essencial = enganosa | "Antes R$850" só se houver documento; "48h" só se condição "após materiais" estiver clara no hero | https://www.legjur.com/legislacao/art/lei_00080781990-37 (CDC Art. 37, conferido 02/10/2026) |
| 10 | **CONAR §9**: depoimento = personalizado, genuíno, comprovável; modelo/ator = "licença publicitária" (não testemunhal) | Bloco 7.2 usa `SE (existe_depoimento_genuino)`; fallback = promessa de entrega, não depoimento falso | https://conar.wpenginepowered.com/wp-content/uploads/2026/08/Codigo_CONAR_2026.pdf (Ed. 2025, §9) |

---

## 10. Próximos Passos (Sem Growth Hacks)

1. **Validar cada `SE`** contra dados reais (planilha vagas, contratos preço anterior, depoimentos assinados com autorização).
2. **Rodar checklist §8** com responsável legal/compliance **antes** de publicar.
3. **Teste A/B controlado:** hero com escassez real vs. sem escassez (medir *lag-time to conversion* + taxa; Cardello 2014).
4. **Usabilidade mobile (5 donos de oficina):** verificar se hierarchy guia olhar para promessa → prova → preço → CTA (layer-cake).
5. **Se veicular mídia paga:** implementar identificação #publi nas plataformas (Senacon Portaria 2026).

---

*Relatório red-teamado: mecanismo vs. transferibilidade explicitado; Scaletrics removido do núcleo (fonte comercial não auditável); normas brasileiras com escopo exato; 10 achados aplicáveis com URLs primárias. Exemplos de copy permanecem condicionais — não inventam dados.*