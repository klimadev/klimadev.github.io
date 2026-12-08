# Auditoria visual e de interação mobile — página pública

**Objeto:** https://klimadev.github.io/oficina-fim-de-ano/  
**Sessão ao vivo:** 02–03/12/2026. A URL respondeu normalmente; não houve indisponibilidade.  
**Método:** Chromium headless, nova aba isolada, emulação touch/mobile com DPR 1 em **360×800** e **390×844**. Percurso do topo ao rodapé, rolagem progressiva, leitura de geometria/estilos computados e interações reais nos controles. Não alterei o DOM nem simulei melhorias. Desktop não foi testado; mobile era a prioridade.  
**Limite da evidência:** emulação não comprova comportamento de Safari, teclado, notch, gestos ou desempenho em aparelho. “Hipótese” abaixo não é resultado medido de conversão.

## Resumo executivo

A página tem boa presença visual, CTAs principais grandes e nenhuma rolagem horizontal nos dois viewports. Os maiores riscos são a **expectativa criada pelos CTAs “modelo pronto” que abrem uma mensagem para “garantir” o site**, a **legibilidade das legendas dentro do vídeo**, a **demora para apresentar as condições completas** e a **repetição vertical de benefícios**. A barra fixa funciona como reforço de preço/48h, mas ainda precisa de validação com home indicator e chrome do navegador em aparelhos.

## Problemas prioritários

Escala de severidade: 0 = sem problema; 1 = cosmético; 2 = menor; 3 = importante; 4 = bloqueador.

### 1. CTA promete ver/pedir modelo, mas a mensagem já pede para garantir a compra

- **Posição e observação:** no hero, em 360 e 390, o rótulo visível é **“QUERO VER UM MODELO PRONTO”**. A barra fixa usa **“PEDIR MODELO”**. Ambos apontam para `wa.me` com texto preenchido “quero garantir o site da minha oficina por R$ 360,20 à vista…”. O CTA final “GARANTIR MEU SITE COM DESCONTO” é coerente com essa mensagem; os dois primeiros não são.
- **Severidade / heurística:** **3** — correspondência com o mundo real; consistência e padrões.
- **Hipótese de conversão:** a troca de intenção pode gerar hesitação ou abandono ao abrir o WhatsApp: quem só queria avaliar um modelo recebe uma mensagem de compromisso de compra.
- **Correção proposta:** escolher uma promessa e mantê-la em rótulo, destino e mensagem. Para baixa fricção: “VER/PEDIR MODELO NO WHATSAPP” + mensagem pedindo modelo. Se a intenção for fechar, usar “FALAR SOBRE O SITE NO WHATSAPP”, sem sugerir uma prévia que não aparece.
- **Fonte direta do destino:** [WhatsApp do CTA hero/barra](https://wa.me/5551999309404?text=Ol%C3%A1%2C%20quero%20garantir%20o%20site%20da%20minha%20oficina%20por%20R%24%20360%2C20%20%C3%A0%20vista%20na%20condi%C3%A7%C3%A3o%20de%20fim%20de%20ano!) (URL inspecionada na sessão de 02–03/12/2026).

### 2. Legendas e detalhes do case ficam pequenos no player inline

- **Posição e observação:** em 360, o vídeo ocupa cerca de **216×480 px**. O texto embutido no filme e o conteúdo da tela do celular ficam muito pequenos no player inline; a tela cheia melhora sensivelmente a leitura. O controle anuncia “1:21 · com legendas”, mas o elemento não possui faixas de legenda (`textTracks = 0`): as legendas vistas fazem parte da imagem.
- **Severidade / heurística:** **3** — reconhecimento em vez de memorização; design estético e minimalista; acessibilidade de mídia.
- **Hipótese de conversão:** parte da prova do case pode ser perdida justamente no formato prioritário, sobretudo no autoplay mudo e para quem não percebe a opção de tela cheia.
- **Correção proposta:** produzir legendas mobile-first, maiores e com fundo constante; oferecer faixa nativa/transcrição quando possível. Manter ao lado do vídeo uma síntese textual do que o case demonstra, sem depender de áudio, zoom ou tela cheia.
- **Aparelho real:** confirmar leitura a distância normal, políticas de autoplay/som e tela cheia no Safari iOS e Chrome Android.

### 3. Preço completo e parcelamento chegam tarde na sequência mobile

- **Posição e observação:** nenhum dos primeiros viewports mostra preço. Em 390, a região hero/case tem **1.725 px**, benefícios começam em **1.814 px** e a oferta em **3.228 px**; o cartão de preço vem depois da introdução da oferta. A barra fixa ameniza isso ao exibir R$ 360,20 à vista, mas não mostra **12x de R$ 30,02**.
- **Severidade / heurística:** **2** — reconhecimento em vez de memorização; visibilidade de informação essencial.
- **Hipótese de conversão:** pode atrair cliques ainda não qualificados para preço ou provocar saída de quem precisa da condição antes de assistir a um case de 1:21.
- **Correção proposta:** adicionar junto ao CTA inicial uma linha compacta com “R$ 360,20 à vista ou 12x de R$ 30,02 no cartão”, mantendo “sem mensalidade”. Não remover o detalhamento da oferta.

### 4. A frase de pagamento mistura cartão e Pix

- **Posição e observação:** no cartão amarelo, a linha é **“ou em até 12x de R$ 30,02 no cartão, ou no Pix”**, com quebras diferentes conforme a largura. A construção permite a leitura ambígua de parcelamento no Pix.
- **Severidade / heurística:** **2** — prevenção de erros; correspondência com o mundo real.
- **Hipótese de conversão:** dúvida sobre a condição pode virar pergunta evitável no WhatsApp ou desconfiança antes do contato.
- **Correção proposta:** separar visualmente: **“Pix: R$ 360,20 à vista”** e **“Cartão: 12x de R$ 30,02”**, apenas se isso refletir as condições comerciais reais.

### 5. Benefícios repetidos alongam o caminho até a oferta

- **Posição e observação:** depois do case aparecem três tópicos compactos — WhatsApp, mapa e publicação em 48h. Logo depois, quatro cartões voltam a WhatsApp, processo/48h, mapa e serviços. Em 390, benefícios ocupam **1.414 px**; a página percorrida terminou com **4.744 px**.
- **Severidade / heurística:** **2** — design estético e minimalista; eficiência.
- **Hipótese de conversão:** repetição e volume vertical podem reduzir a chegada à oferta e diluir a lembrança do diferencial principal.
- **Correção proposta:** unir os dois grupos em um bloco de até quatro benefícios, cada um com uma prova curta. Levar “sem reunião/aprova no celular” para perto da promessa de 48h, evitando duas apresentações do mesmo argumento.

### 6. Links secundários têm área de toque muito baixa

- **Posição e observação:** em 390, o link do rodapé mede cerca de **231×19 px**, com fonte de 12,16 px. Em 360, o link de indicação tem aproximadamente **165×17 px** e o rodapé também cerca de 19 px de altura. Em contraste, hero tem 58 px, CTA do case 48 px e CTA da barra 44 px.
- **Severidade / heurística:** **2** — controle e liberdade; prevenção de erros; princípio de Fitts.
- **Hipótese de conversão:** toques errados ou repetidos nos contatos alternativos podem prejudicar quem não se encaixa na oferta principal ou quer indicar alguém.
- **Correção proposta:** criar área clicável mínima de **44×44 CSS px** com padding e espaço entre links, sem necessariamente aumentar todo o texto.
- **Aparelho real:** validar toque com uma mão e separação dos links adjacentes.

### 7. Altura do documento muda durante o percurso; impacto visual ainda não confirmado

- **Posição e observação:** `scrollHeight` passou de **5.478 para 4.934 px em 360** e de **5.378 para 4.744 px em 390** após o percurso/renderização das regiões. Não registrei um salto visual conclusivo; portanto, isto é um risco medido, não um defeito de rolagem confirmado.
- **Severidade / heurística:** **2, condicional** — visibilidade do estado do sistema; consistência.
- **Hipótese de conversão:** se o navegador não compensar a mudança, a posição de leitura pode saltar e prejudicar retomada/rolagem.
- **Correção proposta:** identificar a causa antes de corrigir; reservar dimensões de mídia/regiões diferidas e testar ancoragem de rolagem. Não concluir que `content-visibility` ou lazy loading é o culpado sem reprodução.
- **Aparelho real:** rolagem lenta/rápida, retorno do WhatsApp, mudança de orientação e chrome do navegador expandindo/recolhendo.

## Pontos fortes observados

- **Sem overflow horizontal:** `scrollWidth = clientWidth` em 360 e 390.
- **Hierarquia inicial forte:** headline, prazo de 48h, promessa e CTA aparecem antes do case; em 390 o início do case ainda entra no primeiro viewport.
- **CTAs principais generosos:** hero com 330×58 em 360 e 360×58 em 390; barra com 44 px de altura.
- **Contraste bom nas amostras medidas:** texto secundário sobre fundo escuro **10,2:1**; contato pequeno no amarelo **7,33:1**; texto escuro/amarelo **12,19:1**; CTA verde **8,54:1**. Isso não representa auditoria de contraste de toda a página.
- **Barra compreensível:** oculta no topo; depois fixa 67 px com preço, 48h e CTA. No fim da página, o texto do rodapé ficou acima dela; não observei sobreposição de conteúdo essencial.
- **Vídeo controlável no Chromium:** pausa, retomada, som e tela cheia responderam. O teste não valida Safari.
- **Zoom não bloqueado:** a meta viewport não contém `maximum-scale`/`user-scalable=no`. Escala emulada via CDP a 2× resultou em `visualViewport.scale = 2` e largura visual de 195 px em um viewport de 390 px. Pinça real continua pendente.

## Ordem mobile proposta

1. Header, selo da campanha, headline e promessa de 48h.
2. **Preço/parcelamento resumido + sem mensalidade + CTA cuja intenção coincida com o WhatsApp.**
3. Case Shift Up Works em bloco mais enxuto, com síntese textual e legendas legíveis.
4. Um único bloco de benefícios: WhatsApp, serviços, mapa e processo/aprovação em 48h.
5. Oferta detalhada, formas de pagamento separadas, bônus e CTA final.
6. Condição para outros negócios e indicação.
7. Contato/rodapé com áreas de toque adequadas.

## Validação pendente e limitações

- Testar em iPhone com Safari e Android com Chrome: safe area/home indicator da barra, altura dinâmica do viewport, hover residual, tap highlight, gestos de zoom e retorno do aplicativo de WhatsApp.
- O clique automatizado no CTA externo **não pôde ser confirmado até o WhatsApp**: a espera pelo destino expirou. Isso não prova falha do link; os `href` e as mensagens foram inspecionados, mas a abertura do app/site deve ser testada manualmente.
- Confirmar se a barra precisa de `env(safe-area-inset-bottom)`: a emulação mostrou padding inferior de 11 px, mas não simula o indicador físico.
- Diretriz auxiliar consultada: https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md (acesso em 02–03/12/2026).

## Capturas úteis

- `research/mobile-conversion/mobile-360-top.png` — primeiro viewport em 360×800.
- `research/mobile-conversion/mobile-360-benefits-bar.png` — benefícios e barra fixa em 360×800.
- `research/mobile-conversion/mobile-390-full.png` — página completa após percurso e revelação do conteúdo em 390×844.
