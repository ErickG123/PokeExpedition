# Fase 00 — Fundação, SDD e governança

## Prompt para o agente de implementação

Atue como engenheiro de software sênior e desenvolvedor de jogos web. Implemente esta fase do projeto PokéExpedition de ponta a ponta no repositório atual, respeitando o fluxo SDD. Não entregue apenas sugestões ou pseudocódigo. Se uma dependência anterior estiver incompleta, corrija apenas o necessário para esta fase ou registre bloqueio comprovado. Não invente evidências.

**Dependências:** Nenhuma; executar primeiro..

## Regras obrigatórias em todas as fases

- Trabalhe sobre o repositório real, não crie outro projeto se já existir. Leia `AGENTS.md`, `.agents/`, README, ADRs, especificações e relatórios anteriores. Inspecione `git status`; preserve alterações do usuário. Não descarte arquivos, não faça reset destrutivo e não faça commits/push sem solicitação.
- Use SDD: antes de implementar, atualize/crie a especificação da fase em `docs/specifications/` com objetivo, requisitos numerados, contratos, critérios de aceite, exclusões e estratégia de testes. Registre decisões arquiteturais relevantes em `docs/adr/`. Se houver divergência, documente e resolva com evidência, sem inventar resultados.
- Angular 22 standalone, zoneless, strict TypeScript, Signals/computed para estado de UI, feature-first, lazy routes, i18n PT-BR/EN (PT-BR padrão). Templates e estilos em `.html`/`.scss` externos; interfaces e tipos de domínio/contratos em `.model.ts`; não concentre tipos ou lógica genérica em componentes. Separe funções puras, adaptadores e serviços. Não use `any`, HTML/SCSS inline, emojis na UI ou bibliotecas concorrentes de renderização.
- Engine TypeScript independente do Angular: domínio/simulação não importam Angular, Three.js, DOM ou IndexedDB; renderização e armazenamento são adaptadores. Three.js não é fonte de verdade do mundo. Use IDs estáveis, unidades explícitas, tempo em segundos/ticks, RNG injetável e streams independentes. Não use `Math.random()` ou relógio implícito no domínio determinístico. Nenhuma alocação pesada/atualização Angular a cada frame.
- Cenários 100% gerados por código: nenhuma imagem, sprite, tile, modelo, textura de terceiros ou geração por IA como dependência obrigatória do cenário. Assets de Pokémon são exceção, importados separadamente quando permitidos. Placeholders originais geométricos devem funcionar sem downloads. Não use marca ou asset protegido para distribuição sem verificar direitos; preserve créditos e proveniência.
- Offline-first, sem backend, sem chaves/API obrigatória em runtime. Use IndexedDB/Dexie para saves, snapshots e configurações; arquivos JSON versionados para catálogos; caminhos relativos compatíveis com GitHub Pages. Dependências compatíveis verificadas no ambiente, lockfile e comandos npm reproduzíveis; não assuma versões inexistentes nem atualize major sem justificativa.
- Implementação incremental: preserve fluxos já funcionais; evite mocks silenciosos, TODOs em fluxos anunciados como completos, placeholders de dados fingindo ser reais e sucesso sem teste. Não implemente funcionalidades de fases futuras além dos contratos mínimos.
- Execute lint, format check, typecheck/build e Vitest; execute Playwright quando aplicável. Adicione testes unitários e de integração específicos; fixtures locais e testes sem rede. Registre comandos, saídas resumidas, falhas reais e limitações. Teste teclado, resize e acessibilidade quando houver UI. Não declare sucesso se não executou.
- Finalize com `docs/reports/PHASE-00-REPORT.md`: requisitos versus evidência, arquivos, decisões, screenshots quando aplicável (capturas do jogo real), testes, problemas e status CONCLUÍDO/PARCIAL/BLOQUEADO. Atualize README, matriz de rastreabilidade e backlog. Não avance automaticamente para a próxima fase.

## Requisitos específicos

- Inicialize ou audite a aplicação Angular 22, TypeScript strict, SCSS, standalone/zoneless, roteamento lazy; confirme versões reais de Node, npm, Angular e Three.js e matriz de compatibilidade. Fixe versões e lockfile. Não force dependências incompatíveis; documente bloqueios.
- Crie AGENTS.md como entrada e `.agents/` com regras de arquitetura, frontend, engine, testes, assets procedurais, acessibilidade, Git e fluxo SDD. Especifique limites de tamanho/responsabilidade de módulos como critérios de revisão, não divisão artificial.
- Configure ESLint, Prettier, Husky, commitlint (Conventional Commits), Vitest e Playwright; scripts `lint`, `format:check`, `test`, `test:e2e`, `build`, `typecheck` (ou equivalente documentado). CI em PR/main com npm ci, cache do npm, build e testes; workflow de release/tag sem duplicação, permissões mínimas, release apenas em main conforme versão convencional; não publique automaticamente agora.
- Defina estrutura `src/app/{core,shared,features,game-engine}`, `tools/`, `public/{game-data,assets}`, `docs/{specifications,reports,adr,game-design}`. Engine organizada em domain, simulation, procedural, rendering/adapters, input e audio, com dependências unidirecionais. Crie contratos iniciais de IDs, seed, vetores e tempo em arquivos model.
- Crie GDD de visão e MVP: guilda pequena, exploração ativa, equipe de até três, progressão futura idle; mundo 3D ortográfico com criaturas 2D, 3 biomas alvo, sem multiplayer. Separe base jogável de expansão futura.
- ADRs: engine pura; geração determinística; dados importados e licenças; persistência local; renderização Three.js/WebGL2; política de versões e assets gerados. Crie matriz de requisitos e roadmap.
- Shell mínimo com menu Jogar, Laboratório e Configurações, carregamento/erros, tradução e tema. Nenhuma tela vazia anunciada como implementada.

## Gate de aceite

Instalação limpa reproduzível, build e testes mínimos verdes; CI validado sintaticamente; `AGENTS.md` e ADRs existentes; shell renderiza em PT/EN e nenhuma dependência de rede em runtime.

## Resposta final esperada

Resumo da implementação, decisões e desvios, arquivos principais, comandos executados e resultados reais, caminhos das evidências, limitações e status. Se parcial, indique exatamente o que falta e a correção recomendada. Não prossiga para outra fase.
