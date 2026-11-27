# Vite 8, Lighthouse e Core Web Vitals — Lima WebVision

Pesquisa: 26 de novembro de 2026.

## Fatos verificados

### Vite

- Vite 8.0 estável foi anunciado em **12 de março de 2026**: https://vite.dev/blog/announcing-vite8
- Vite 8 usa Rolldown, bundler unificado escrito em Rust, e requer **Node.js 20.19+ ou 22.12+**. O ganho de build informado pelo projeto não implica ganho automático de performance no navegador.
- Vite 8.1 foi anunciado em **23 de junho de 2026**: https://vite.dev/blog/announcing-vite8-1
- Recursos experimentais de 8.1, como bundled dev mode e chunk import map, não devem ser requisitos de produção sem necessidade comprovada.

Decisão: iniciar na linha estável atual de Vite 8 com runtime compatível fixado no projeto. Não usar recursos experimentais apenas por novidade.

### Core Web Vitals

A referência oficial mantém os limites:

- LCP ≤ **2,5 s**.
- INP ≤ **200 ms**.
- CLS ≤ **0,1**.
- Avaliação no **percentil 75**, segmentada entre mobile e desktop.

Fonte: https://web.dev/articles/vitals

Core Web Vitals são métricas de campo. Lighthouse é útil para desenvolvimento e regressões, mas não substitui dados reais. Lighthouse não mede INP sem interação; TBT é proxy laboratorial, não o próprio INP.

### Lighthouse

A documentação descreve pontuação de 0 a 100 e ressalva variação por dispositivo, rede, extensões, testes e outros fatores. Também afirma que 100 é desafiador e não é uma expectativa universal: https://developer.chrome.com/docs/lighthouse/performance/performance-scoring

Portanto:

- Não existe “Lighthouse acima de 100”.
- Uma captura com 100 não garante campo nem resultado em todo dispositivo.
- O projeto deve buscar 100 em ambiente controlado e, principalmente, manter orçamentos e Core Web Vitals reais.

## Arquitetura recomendada

- Vite 8 com HTML estático ou pré-renderizado e aprimoramento progressivo.
- TypeScript somente no cliente para interações que realmente precisam dele.
- Sem SPA, hidratação global, WebGL ou biblioteca de animação para a landing page.
- CSS próprio e componentes pequenos; nada de framework visual completo para alguns botões/cards.
- Conteúdo, navegação, formulário e CTAs funcionais sem depender das animações.
- Imagem LCP descoberta no HTML, responsiva e com prioridade adequada; evitar vídeo/canvas como LCP.
- Fontes auto-hospedadas, subsets e quantidade mínima de famílias/arquivos.
- Dimensões explícitas em mídia e espaços reservados para conteúdo dinâmico.
- Analytics e heatmap fora do caminho crítico; consentimento aplicável antes de recursos não essenciais.
- Heatmap com amostragem, carregamento adiado e sem gravação de campos/dados pessoais.
- RUM próprio ou biblioteca `web-vitals`, pois CrUX pode não ter volume suficiente para um domínio novo.

## Orçamento inicial de engenharia

Estes são limites de projeto para a homepage, ajustáveis somente com evidência e revisão — não promessas de resultado.

| Recurso/condição | Orçamento |
|---|---|
| JavaScript essencial inicial | ≤ 50 KB comprimidos |
| CSS inicial | ≤ 30 KB comprimidos |
| Fontes no carregamento inicial | ≤ 100 KB no total |
| Mídia principal da hero | ≤ 180 KB no mobile |
| Third parties antes do consentimento/interação aplicável | 0 KB |
| Long tasks de inicialização | Nenhuma acima de 50 ms |
| TBT laboratorial | ≤ 100 ms |
| CLS laboratorial | 0 como meta; nunca acima de 0,1 |
| Conteúdo principal | Disponível sem JavaScript de animação |

O orçamento de mídia não autoriza sacrificar legibilidade ou identidade; se uma composição ultrapassar o limite, simplificar a entrega mobile em vez de comprimir até perder qualidade.

## Estratégia por métrica

### LCP

- H1 e CTA renderizados imediatamente.
- Se a imagem for LCP, `srcset`/`sizes`, formato moderno e fetch priority somente no recurso correto.
- Não atrasar conteúdo principal por fontes, animações ou bibliotecas.
- HTML com cache e compressão no host; evitar redirects na URL de entrada.

### INP

- Pequenos handlers e tarefas divididas quando necessário.
- Sem trabalho contínuo de pointer/scroll; usar eventos passivos e atualizações enquadradas.
- Sem observer/listener duplicado ou loop ativo fora da viewport.
- Carregar diagnóstico e conteúdo adicional por necessidade, não antecipadamente.

### CLS

- Reservar dimensões de mídia, embeds e mensagens.
- Não inserir banners ou CTA fixo deslocando conteúdo já lido.
- Evitar mudança tipográfica que altere métricas de linha; testar fallback e fonte real.
- Versões reduced-motion e mobile reservam suas composições desde o início.

## Verificação

1. Lighthouse CI em build de produção, perfil mobile e desktop, com versão de Chrome/Node e configuração registradas.
2. Repetições para observar variabilidade; não escolher apenas a melhor execução.
3. Testes com scripts de terceiros habilitados no cenário real de consentimento.
4. RUM para LCP/INP/CLS com dimensões de página, tipo de navegação e mobile/desktop.
5. Testes em aparelho físico intermediário e rede limitada.
6. Orçamento como gate de mudança; qualquer exceção precisa registrar motivo e impacto.
7. Teste funcional sem JavaScript de animação e com reduced motion.

## Aceite honesto

- Buscar **100/100/100/100** nas categorias aplicáveis em ambiente controlado quando tecnicamente possível.
- Tratar campo como critério separado: LCP, INP e CLS bons no p75 quando houver amostra.
- Reportar amostra, dispositivo, rede, data, versão das ferramentas e configuração junto com qualquer nota.
- Não esconder degradação causada por tags de marketing; resolver arquitetura, consentimento, amostragem ou fornecedor.
