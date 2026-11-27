# Wireframe anotado — Homepage Lima WebVision

**Fidelidade:** estrutura e comportamento implementados; tokens e composição visual em `src/styles.css`  
**Copy de referência:** `docs/copy-homepage.md`  
**Visual geral:** `docs/wireframe-homepage.svg`

## 1. Estrutura global

- Um H1 na hero; H2 nas seções; H3 nos blocos internos.
- Conteúdo estático no HTML inicial; JavaScript apenas aprimora diagrama, diagnóstico e contato.
- Navegação desktop compacta e persistente após a hero; sem menu experimental.
- Mobile sem hero de altura obrigatória e sem cena panorâmica de desktop.
- Sem scrolljacking, smooth-scroll artificial, autoplay ou animações contínuas.
- Um CTA principal por contexto; contato direto sempre disponível.
- Ilustração da hero preferencialmente SVG/CSS; H1 permanece candidato a LCP.

### Layout responsivo

| Faixa inicial | Composição |
|---|---|
| `< 768 px` | 4 colunas, fluxo linear, controles por toque |
| `768–1023 px` | 8 colunas; split somente quando houver largura útil |
| `≥ 1024 px` | 12 colunas; texto e diagramas relacionados no mesmo campo visual |

Breakpoints finais seguem o conteúdo, não modelos específicos de aparelho.

## 2. Seções

| ID | Prioridade e conteúdo | Desktop | Mobile | Interação e acessibilidade |
|---|---|---|---|---|
| 00 | Navegação | Logo/endosso à esquerda; três links e CTA à direita | Marca, menu e contato acessíveis | Menu usa botão real, foco gerenciado e Escape; não bloqueia leitura |
| 01 | Hero: promessa, dois CTAs e seis camadas | Texto em 5 colunas; diagrama em 7; prova de método no mesmo campo visual | Texto primeiro; diagrama simplificado depois; sem 100vh | Botões das camadas funcionam por toque/teclado; significado não depende da animação |
| 02 | Três perguntas de reconhecimento + acolhimento | Três colunas curtas; fecho em bloco de texto | Sequência vertical | Nenhuma interação necessária |
| 03 | Sistema comercial em cinco etapas | Fluxo conectado horizontal com resumos | Fluxo vertical com mesma ordem | Conexões são redundantes aos números/títulos, nunca única pista |
| 04 | Seis camadas do serviço | Grade 2 × 3 com explicações completas | Cards lineares; detalhes essenciais visíveis | Não esconder SEO/AEO/GEO ou mensalidade em tooltip |
| 05 | Analytics, heatmaps e contexto | Três definições + exemplo de pergunta | Definições empilhadas | Nenhum dashboard fictício; exemplo identificado como ilustrativo |
| 06 | Projeto inicial, acompanhamento e manutenção | Duas colunas comparáveis + definição separada de manutenção e condições | Projeto, acompanhamento e manutenção em sequência; condições sempre visíveis | Escopo, recorrência e cobertura operacional sem tooltip nem letra miúda |
| 07 | Exemplo ilustrativo de aprendizado | Quatro etapas em sequência compacta | Linha vertical | Selo “não é resultado de cliente” persistente |
| 08 | Processo em cinco etapas | Linha do tempo horizontal | Linha do tempo vertical | Nenhuma etapa depende de progresso animado |
| 09 | Diagnóstico guiado | Perguntas em painel central; resumo ao lado quando útil | Uma pergunta por bloco; CTA inferior sem cobrir campos | Fluxo linear, revisão, edição e recuperação de erro |
| 10 | FAQ | Respostas principais abertas em duas colunas | Acordeões nativos quando reduzirem custo | Todos os títulos acessíveis; conteúdo no HTML |
| 11 | CTA final | Texto e CTA no mesmo bloco | Texto e CTA à esquerda | Sem contador ou urgência |
| 12 | Rodapé | Entidade, links legais e contato | Links empilhados | Publicar apenas destinos existentes |

## 3. Hero

### Desktop

- Eyebrow, H1 e parágrafo ocupam no máximo 70 caracteres por linha no corpo.
- CTA principal antecede o secundário na ordem DOM.
- Diagrama usa seis botões nomeados; selecionar uma camada destaca sua explicação.
- A primeira camada já vem selecionada, sem esperar timer.
- Entrada opcional termina em até 1,2 s e nunca adia CTA ou leitura.
- Sem carrossel de prova social, métricas ou logos sem dados reais.

### Mobile

- H1, parágrafo e CTA principal aparecem antes do diagrama.
- CTA secundário permanece como link discreto.
- Camadas viram lista/diagrama vertical com texto, não objeto tridimensional pequeno.
- CTA fixo inferior usa o rótulo “Conversar sobre meu projeto”, leva à escolha de contato e entra apenas depois que a hero sai da viewport, respeitando `env(safe-area-inset-bottom)`.
- O CTA global é retirado quando diagnóstico, formulário, confirmação ou CTA final estiverem visíveis/ativos, e enquanto o teclado virtual estiver aberto. Nesses contextos, somente a ação do próprio fluxo permanece.
- Espaço final equivalente ao CTA fixo evita cobrir rodapé; a supressão contextual evita concorrência e obstrução de campos/mensagens.

### Reduced motion e sem animação

- Diagrama estático na mesma ordem e com todos os rótulos.
- Seleção atualiza conteúdo instantaneamente ou com dissolução discreta.
- Nenhum parallax, pan, scale, canvas, autoplay ou loop `requestAnimationFrame`.
- Preferência avaliada antes da inicialização; mudança do sistema interrompe recursos ativos.
- Sem conteúdo invisível aguardando `IntersectionObserver`.

## 4. Diagnóstico guiado

### Estado inicial

- Explicação de finalidade e CTA “Montar meu próximo passo”.
- Alternativa “Conversar sobre meu projeto” permanece disponível.
- Nenhum score, promessa de auditoria ou resultado técnico automático.

### Perguntas

- Uma decisão principal por bloco; opções são radio buttons reais.
- Navegação “Voltar” e “Continuar” com rótulos específicos.
- Indicador corresponde exatamente às etapas reais.
- Respostas persistem ao voltar e após erros recuperáveis.
- Não pedir faturamento, telefone e empresa antes de entregar valor/contexto.

### Revisão e orientação

- Resumo textual das respostas com edição.
- A quinta pergunta é opcional e registra somente a categoria de origem declarada.
- Aplicar exatamente a tabela determinística da copy: uma das cinco orientações, incluindo fallback genérico, sem inferir maturidade ou necessidade de reconstrução.
- Aviso de que o resultado é inicial e baseado no autorrelato.
- “Conversar no WhatsApp” abre mensagem editável contendo apenas categorias das respostas; nada é enviado automaticamente nem inclui dados de contato/texto livre.
- “Enviar meu contexto pelo formulário” abre o formulário e preserva as respostas para o envio.

### Contato

- Labels persistentes; placeholders apenas como exemplos.
- Escolha explícita de retorno por e-mail ou WhatsApp antes do campo de contato.
- Exibir somente o campo correspondente: `email`/`autocomplete="email"` ou `tel`/`autocomplete="tel"`; nome e empresa usam autocomplete próprio.
- Trocar de canal preserva os demais dados.
- Erros inline específicos e resumo quando houver múltiplos erros.
- Nenhum dado pessoal enviado a eventos de analytics.
- Loading não desloca layout nem permite envio duplicado.
- Falha preserva dados e oferece WhatsApp como recuperação.

### Confirmação

- Confirma recebimento, nome real de quem responderá, canal escolhido e ausência de cobrança.
- Prazo só aparece quando houver regra operacional confirmada.
- Foco programático no título da confirmação sem roubar contexto antes da ação.

### Sem JavaScript

Exibir um formulário linear com todas as perguntas e contato. A orientação personalizada pode ser substituída pelo texto “Organize seu contexto e converse com a gente”; envio e contato continuam possíveis.

## 5. Analytics e eventos

| Evento | Disparo | Propriedades permitidas |
|---|---|---|
| `hero_cta_click` | CTA principal da hero | `destination`, `device_class` |
| `method_layer_select` | Seleção de camada | `layer_id`, `input_type` |
| `diagnostic_start` | Início do diagnóstico | `entry_point`, `device_class` |
| `diagnostic_step_complete` | Etapa válida concluída | `step_id`; nunca respostas livres |
| `diagnostic_complete` | Revisão exibida | `site_status`, `goal_category`, `source_declared` somente como categoria |
| `contact_select` | Canal escolhido | `channel`, `entry_point` |
| `form_start` | Primeiro campo de contato | `form_id` |
| `form_submit` | Envio aceito pelo endpoint | `form_id`, `site_status` |
| `form_error` | Falha de envio | `error_class`, `form_id` |
| `whatsapp_click` | Abertura do WhatsApp | `entry_point`, `device_class` |
| `contact_established` | Resposta humana bidirecional registrada offline | `lead_id` pseudônimo e origem permitida |
| `lead_qualified` | Qualificação humana offline | `lead_id` pseudônimo e origem permitida |
| `meeting_held` | Reunião realizada | `lead_id` pseudônimo |
| `proposal_sent` | Proposta enviada | `lead_id` pseudônimo |
| `sale_closed` | Venda confirmada | `lead_id` pseudônimo e categoria de projeto |

Não registrar nome, empresa, telefone, e-mail, mensagens, URL com parâmetros pessoais ou respostas livres. `whatsapp_click` não representa envio nem lead concluído.

### Origem e atribuição

- Preservar apenas `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, landing page, domínio de referrer e timestamp; descartar demais parâmetros antes de persistir ou medir.
- Gerar um `lead_id` aleatório no backend para associar formulário e etapas offline sem usar dados de contato como identificador analítico.
- Registrar a resposta opcional “Como você conheceu a Lima WebVision?” apenas por categoria; “Outro” não envia texto livre ao analytics.
- Não colocar respostas ou dados pessoais na URL do WhatsApp além das categorias explicitamente descritas e revisadas pelo usuário.

## 6. Conteúdo e mídia

- Hero e fluxos: SVG inline leve ou CSS; textos equivalentes em HTML.
- Sem imagem de banco, dashboard genérico ou animação como prova.
- Cases somente quando houver dados autorizados; até lá, exemplo ilustrativo permanece identificado.
- Imagens futuras com `width`, `height`, `srcset`, `sizes` e alt orientado pela função.
- Logo com nome textual disponível para acessibilidade e entidade.

## 7. Critérios de aceite da experiência

1. Visitante consegue explicar o que a Lima faz, para quem e qual é o CTA após ler a hero.
2. Visitante distingue projeto inicial, acompanhamento e manutenção sem falar com vendas.
3. Visitante entende que pagamento único não é apresentado como engano.
4. Visitante entende que analytics/heatmap não leem intenção e que SEO/AEO/GEO não garantem posição.
5. Todo o conteúdo essencial funciona sem animação e com JavaScript de aprimoramento indisponível.
6. Fluxo completo por teclado, toque e leitor de tela; foco sempre visível.
7. Reduced motion preserva informação, ordem e ações sem loops ou grandes deslocamentos.
8. Nenhum CTA fixo, banner ou mensagem desloca/cobre conteúdo.
9. Diagnóstico permite voltar, revisar, editar e recuperar erros sem perda de dados.
10. Metas avaliadas por contato estabelecido e lead qualificado, não apenas cliques.
11. Nenhuma afirmação de case, prazo, preço ou escopo publicada sem validação operacional.
12. Teste de compreensão com participantes do público antes do desenvolvimento visual final.

## 8. Insumos obrigatórios antes da publicação

- Canal de contato e nome, foto, função e referência pública verificável de quem conduz/responde.
- Escopo comercial final, propriedade, acessos, condições de saída e cobertura de manutenção em cada modalidade.
- Valores ou critérios públicos de orçamento, se houver.
- Endpoint de formulário, WhatsApp e política de privacidade.
- Cases e provas autorizadas, quando disponíveis.
- Domínio, canonical, redirecionamentos e ambiente de publicação.
