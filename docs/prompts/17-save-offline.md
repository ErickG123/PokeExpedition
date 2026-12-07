# Fase 17 — Persistência local, versionamento e exportação

## Prompt para o agente de implementação

Atue como engenheiro de software sênior e desenvolvedor de jogos web. Implemente esta fase do projeto PokéExpedition de ponta a ponta no repositório atual, respeitando o fluxo SDD. Não entregue apenas sugestões ou pseudocódigo. Se uma dependência anterior estiver incompleta, corrija apenas o necessário para esta fase ou registre bloqueio comprovado. Não invente evidências.

**Dependências:** 02, 09, 16.

## Regras obrigatórias em todas as fases

- Trabalhe sobre o repositório real, não crie outro projeto se já existir. Leia `AGENTS.md`, `.agents/`, README, ADRs, especificações e relatórios anteriores. Inspecione `git status`; preserve alterações do usuário. Não descarte arquivos, não faça reset destrutivo e não faça commits/push sem solicitação.
- Use SDD: antes de implementar, atualize/crie a especificação da fase em `docs/specifications/` com objetivo, requisitos numerados, contratos, critérios de aceite, exclusões e estratégia de testes. Registre decisões arquiteturais relevantes em `docs/adr/`. Se houver divergência, documente e resolva com evidência, sem inventar resultados.
- Angular 22 standalone, zoneless, strict TypeScript, Signals/computed para estado de UI, feature-first, lazy routes, i18n PT-BR/EN (PT-BR padrão). Templates e estilos em `.html`/`.scss` externos; interfaces e tipos de domínio/contratos em `.model.ts`; não concentre tipos ou lógica genérica em componentes. Separe funções puras, adaptadores e serviços. Não use `any`, HTML/SCSS inline, emojis na UI ou bibliotecas concorrentes de renderização.
- Engine TypeScript independente do Angular: domínio/simulação não importam Angular, Three.js, DOM ou IndexedDB; renderização e armazenamento são adaptadores. Three.js não é fonte de verdade do mundo. Use IDs estáveis, unidades explícitas, tempo em segundos/ticks, RNG injetável e streams independentes. Não use `Math.random()` ou relógio implícito no domínio determinístico. Nenhuma alocação pesada/atualização Angular a cada frame.
- Cenários 100% gerados por código: nenhuma imagem, sprite, tile, modelo, textura de terceiros ou geração por IA como dependência obrigatória do cenário. Assets de Pokémon são exceção, importados separadamente quando permitidos. Placeholders originais geométricos devem funcionar sem downloads. Não use marca ou asset protegido para distribuição sem verificar direitos; preserve créditos e proveniência.
- Offline-first, sem backend, sem chaves/API obrigatória em runtime. Use IndexedDB/Dexie para saves, snapshots e configurações; arquivos JSON versionados para catálogos; caminhos relativos compatíveis com GitHub Pages. Dependências compatíveis verificadas no ambiente, lockfile e comandos npm reproduzíveis; não assuma versões inexistentes nem atualize major sem justificativa.
- Implementação incremental: preserve fluxos já funcionais; evite mocks silenciosos, TODOs em fluxos anunciados como completos, placeholders de dados fingindo ser reais e sucesso sem teste. Não implemente funcionalidades de fases futuras além dos contratos mínimos.
- Execute lint, format check, typecheck/build e Vitest; execute Playwright quando aplicável. Adicione testes unitários e de integração específicos; fixtures locais e testes sem rede. Registre comandos, saídas resumidas, falhas reais e limitações. Teste teclado, resize e acessibilidade quando houver UI. Não declare sucesso se não executou.
- Finalize com `docs/reports/PHASE-17-REPORT.md`: requisitos versus evidência, arquivos, decisões, screenshots quando aplicável (capturas do jogo real), testes, problemas e status CONCLUÍDO/PARCIAL/BLOQUEADO. Atualize README, matriz de rastreabilidade e backlog. Não avance automaticamente para a próxima fase.

## Requisitos específicos

- Implemente SaveRepository port e adaptador Dexie/IndexedDB com slots, metadata, snapshot versionado, config, catálogo revisionado, receitas dev separadas e journal mínimo. Domínio não importa Dexie. Salvamento atômico com transações e debounce/intervalo controlado.
- Persista seed + generationVersion + biome/profile version + alterações dinâmicas; mantenha descritores ou estratégia de migração/compatibilidade para saves antigos. Não regenere silenciosamente mapa diferente após mudança de versão. Registre regras de restauração.
- Crie migrations testadas, validação de payload e backups antes de migração; export/import JSON com tamanho máximo, schema, checksum de integridade (não segurança), preview, confirmação e tratamento de conflito. Sem sobrescrever slot sem consentimento.
- Novo jogo, continuar, autosave, salvar/sair, recuperar falha e apagar slot com confirmação; mensagens quota/private mode/IndexedDB indisponível, fallback temporário explicitamente não persistente. Não confie em unload async como garantia.
- Teste round-trip, reload, corrupção, migração, interrupção transacional, quota simulada, multiaba/conflito (lock/versionamento ou rejeição documentada), export/import e paths GitHub Pages.

## Gate de aceite

Reload restaura personagem, equipe, mundo e progresso; export/import válido funciona, save inválido não destrói dados existentes; testes com fixtures.

## Resposta final esperada

Resumo da implementação, decisões e desvios, arquivos principais, comandos executados e resultados reais, caminhos das evidências, limitações e status. Se parcial, indique exatamente o que falta e a correção recomendada. Não prossiga para outra fase.
