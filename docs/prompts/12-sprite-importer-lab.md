# Fase 12 — Importador PMD e Sprite Lab

## Prompt para o agente de implementação

Atue como engenheiro de software sênior e desenvolvedor de jogos web. Implemente esta fase do projeto PokéExpedition de ponta a ponta no repositório atual, respeitando o fluxo SDD. Não entregue apenas sugestões ou pseudocódigo. Se uma dependência anterior estiver incompleta, corrija apenas o necessário para esta fase ou registre bloqueio comprovado. Não invente evidências.

**Dependências:** 03, 11.

## Regras obrigatórias em todas as fases

- Trabalhe sobre o repositório real, não crie outro projeto se já existir. Leia `AGENTS.md`, `.agents/`, README, ADRs, especificações e relatórios anteriores. Inspecione `git status`; preserve alterações do usuário. Não descarte arquivos, não faça reset destrutivo e não faça commits/push sem solicitação.
- Use SDD: antes de implementar, atualize/crie a especificação da fase em `docs/specifications/` com objetivo, requisitos numerados, contratos, critérios de aceite, exclusões e estratégia de testes. Registre decisões arquiteturais relevantes em `docs/adr/`. Se houver divergência, documente e resolva com evidência, sem inventar resultados.
- Angular 22 standalone, zoneless, strict TypeScript, Signals/computed para estado de UI, feature-first, lazy routes, i18n PT-BR/EN (PT-BR padrão). Templates e estilos em `.html`/`.scss` externos; interfaces e tipos de domínio/contratos em `.model.ts`; não concentre tipos ou lógica genérica em componentes. Separe funções puras, adaptadores e serviços. Não use `any`, HTML/SCSS inline, emojis na UI ou bibliotecas concorrentes de renderização.
- Engine TypeScript independente do Angular: domínio/simulação não importam Angular, Three.js, DOM ou IndexedDB; renderização e armazenamento são adaptadores. Three.js não é fonte de verdade do mundo. Use IDs estáveis, unidades explícitas, tempo em segundos/ticks, RNG injetável e streams independentes. Não use `Math.random()` ou relógio implícito no domínio determinístico. Nenhuma alocação pesada/atualização Angular a cada frame.
- Cenários 100% gerados por código: nenhuma imagem, sprite, tile, modelo, textura de terceiros ou geração por IA como dependência obrigatória do cenário. Assets de Pokémon são exceção, importados separadamente quando permitidos. Placeholders originais geométricos devem funcionar sem downloads. Não use marca ou asset protegido para distribuição sem verificar direitos; preserve créditos e proveniência.
- Offline-first, sem backend, sem chaves/API obrigatória em runtime. Use IndexedDB/Dexie para saves, snapshots e configurações; arquivos JSON versionados para catálogos; caminhos relativos compatíveis com GitHub Pages. Dependências compatíveis verificadas no ambiente, lockfile e comandos npm reproduzíveis; não assuma versões inexistentes nem atualize major sem justificativa.
- Implementação incremental: preserve fluxos já funcionais; evite mocks silenciosos, TODOs em fluxos anunciados como completos, placeholders de dados fingindo ser reais e sucesso sem teste. Não implemente funcionalidades de fases futuras além dos contratos mínimos.
- Execute lint, format check, typecheck/build e Vitest; execute Playwright quando aplicável. Adicione testes unitários e de integração específicos; fixtures locais e testes sem rede. Registre comandos, saídas resumidas, falhas reais e limitações. Teste teclado, resize e acessibilidade quando houver UI. Não declare sucesso se não executou.
- Finalize com `docs/reports/PHASE-12-REPORT.md`: requisitos versus evidência, arquivos, decisões, screenshots quando aplicável (capturas do jogo real), testes, problemas e status CONCLUÍDO/PARCIAL/BLOQUEADO. Atualize README, matriz de rastreabilidade e backlog. Não avance automaticamente para a próxima fase.

## Requisitos específicos

- Implemente CLI seletiva para importar assets de PMDCollab/SpriteCollab de revisão explícita (commit/tag), com tracker.json, estrutura real de formas/shiny, AnimData.xml, sheets de animação e metadados de offsets/duração. Inspecione exemplos reais; não deduza frame/direção por tamanho da imagem.
- Valide XML, dimensões, frameWidth/Height, durações, aliases/cópias de animação, número de direções, offsets e limites; suporte faltas com status ausente/incompatível. Normalize atlas/manifesto com IDs e mapping documentado; fallback explícito Idle→Walk estático ou criatura geométrica original, sem alegar animação inexistente.
- Respeite proveniência e créditos por sprite/artista, arquivos de créditos upstream, licença aplicável e direitos Pokémon. Não baixe massivamente nem inclua arte de terceiros em distribuição padrão sem permissão. Adicione tela de créditos e modo demo original que funciona sem rede/arte importada. Referências: https://sprites.pmdcollab.org/ e https://github.com/PMDCollab/SpriteCollab .
- Sprite Lab com seleção criatura/forma, ações Idle/Walk/Attack/Hurt quando disponíveis, direção 4/8 conforme metadados reais, play/pause/step, FPS/duração original, zoom nearest, grade, bounding box, pivot pé e offsets; ajuste de escala/pivot por override validado e exportável sem alterar originais.
- Teste XML malformado, aliases, padding, sheets inconsistentes, missing sprite e créditos; fixtures pequenas originais. Compare screenshots de várias espécies/direções, sem inventar resultado se importação não autorizada/disponível.

## Gate de aceite

Manifesto correto e Sprite Lab funcional com fixtures; importação real opcional verificável, animações/direções/offsets corretos e relatório de créditos; fallback original explícito.

## Resposta final esperada

Resumo da implementação, decisões e desvios, arquivos principais, comandos executados e resultados reais, caminhos das evidências, limitações e status. Se parcial, indique exatamente o que falta e a correção recomendada. Não prossiga para outra fase.
