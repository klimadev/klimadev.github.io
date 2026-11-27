# Reduced motion e acessibilidade de movimento — Lima WebVision

Pesquisa: 26 de novembro de 2026.

## Decisão

A experiência de movimento será um aprimoramento progressivo. `prefers-reduced-motion: reduce` produz uma versão equivalente, estável e completa — não uma página com conteúdo removido.

## Evidências normativas

- A media query detecta a preferência do dispositivo para **remover, reduzir ou substituir** movimento não essencial. MDN destaca escalas e deslocamentos de grandes objetos como possíveis gatilhos vestibulares: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
- WCAG 2.2 SC 2.3.3, nível AAA, exige que animação não essencial acionada por interação possa ser desativada. A orientação cita explicitamente parallax e animações ligadas ao scroll: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- WCAG 2.2 SC 2.2.2, nível A, exige mecanismo de pausa, parada ou ocultação para conteúdo que começa automaticamente, dura mais de cinco segundos e aparece em paralelo a outro conteúdo, salvo quando essencial: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- WCAG 2.2 SC 2.3.2 proíbe conteúdo que ultrapasse o limite de três flashes; movimento reduzido não torna flashes perigosos aceitáveis: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes

O projeto usará WCAG 2.2 AA como aceite geral e SC 2.3.3 como requisito voluntário adicional por causa da hero e da narrativa visual.

## Regras por experiência

| Elemento | Preferência padrão | `reduce` |
|---|---|---|
| Hero em camadas | Entrada curta; camadas respondem a cursor, toque e teclado | Diagrama estático totalmente legível; seleção troca estado sem deslocamento |
| Narrativa de scroll | Scroll nativo com mudanças visuais discretas | Todo o conteúdo visível em sequência; nenhuma cena presa ao scroll |
| Parallax e grandes escalas | Evitar por padrão | Proibidos |
| Microinterações | Até 200 ms, movimento pequeno e funcional | Troca instantânea ou dissolução muito discreta |
| Vídeo ou canvas | Somente se explicar algo que texto/diagrama não explica | Não iniciar automaticamente; quadro estático e conteúdo textual equivalente |
| Carrossel | Não recomendado | Sem autoplay em qualquer modalidade |
| Rolagem suave | Opcional e nativa | `scroll-behavior: auto` |
| CTA e feedback | Estado visual imediato | Mesmo feedback, sem pulso, tremor ou movimento contínuo |

Reduced motion não significa apenas colocar `animation-duration: 0.01ms` em tudo. Também é necessário impedir loops JavaScript, listeners de animação, canvas e autoplay que continuariam consumindo recursos ou alterando a cena.

## Implementação exigida

- CSS com `@media (prefers-reduced-motion: reduce)` após os estilos padrão e com especificidade suficiente.
- JavaScript usando `matchMedia('(prefers-reduced-motion: reduce)')` antes de criar animações.
- Atualização quando a preferência mudar durante a sessão; remover listeners e cancelar `requestAnimationFrame` quando aplicável.
- Não baixar vídeo/canvas pesado quando a versão estática for suficiente para o usuário.
- Conteúdo e ordem de leitura idênticos em significado, ainda que a composição visual mude.
- Movimento nunca como único indicador de relação, sucesso, erro ou etapa ativa.
- Se houver controle manual de movimento, a opção reduzida deve persistir; preferência de redução do sistema não pode ser ignorada.

## Teclado e tecnologia assistiva

- Camadas acionáveis por botões reais, não áreas somente com pointer.
- Estado exposto com `aria-expanded`, `aria-selected` ou relação nativa adequada ao componente escolhido.
- Foco não se move automaticamente durante animações ou scroll.
- Texto essencial fora de canvas, SVG decorativo ou imagem.
- Conteúdo novo não anunciado repetidamente por regiões live durante scroll.
- Cena animada não intercepta wheel, touch, teclas de navegação ou leitor de tela.

## Critérios de aceite

1. Com redução ativada antes do carregamento, nenhuma entrada, parallax, autoplay ou loop não essencial ocorre.
2. Alterar a preferência do sistema atualiza a experiência sem reload.
3. Todas as informações e ações continuam disponíveis.
4. Nenhum conteúdo fica invisível aguardando um evento de animação.
5. Não há scroll-jacking, zoom automático, parallax ou grande pan/scale.
6. Movimento automático que se enquadre em SC 2.2.2 possui controle acessível de pausa/parada.
7. Não há mais de três flashes por segundo nem limiares de flash excedidos.
8. Navegação completa por teclado e leitura lógica com leitor de tela.
9. Testes em mobile e desktop, incluindo emulação da media query e pelo menos uma configuração real de sistema operacional por plataforma suportada.
10. Nenhuma regressão de CLS causada pela troca para a composição reduzida.
