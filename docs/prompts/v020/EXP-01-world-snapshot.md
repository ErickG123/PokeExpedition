# EXP-01 — Unificação do mundo procedural

**Prioridade:** P0  
**Dependências:** EXP-00  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Garantir que renderer, simulação, navegação e ferramentas consumam o mesmo mundo gerado, sem mapas paralelos silenciosos.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-01-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-01/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-01-R01.** Inventariar WorldComposer, worker, adapters, serviços de sessão, chunk manager, Visual Lab e /play; documentar contratos atuais antes de refatorar.
2. **EXP-01-R02.** Consolidar um WorldSnapshot versionado e imutável para dados de geração: seed normalizada, biomeId, generatorVersion, dimensões, origem, tileSize, altura, superfícies, caminhos, POIs, spawns, obstáculos e hash canônico; separar estado mutável de entidades.
3. **EXP-01-R03.** Definir transformação grid↔world, centro de tile, eixo vertical e amostragem de altura em uma API pura; impedir inversões, deslocamentos de meio tile e dupla aplicação de escala.
4. **EXP-01-R04.** Fazer o renderer consumir superfícies, caminhos, props e POIs do snapshot, e a simulação consumir sua malha de navegação e colisão; eliminar geradores ad hoc em /play ou marcar explicitamente cenas de demonstração.
5. **EXP-01-R05.** Usar a mesma pipeline de geração no World Generator e no Visual Lab; permitir abrir preview 3D do snapshot e iniciar uma sessão de teste com o mesmo seed/hash sem sobrescrever saves.
6. **EXP-01-R06.** Tratar regenerações concorrentes com requestId/cancelamento lógico; descartar respostas antigas do worker, publicar estado atomicamente e invalidar caches ligados ao hash.
7. **EXP-01-R07.** Definir hash estável sem timestamps, incluir versão/config relevante, separar hash lógico de perfis decorativos; preservar compatibilidade de saves antigos por versão ou migração documentada.
8. **EXP-01-R08.** Adicionar inspector de coordenadas e origem de dados, com comparação de hashes e modo de debug que não apareça em gameplay.

## Testes e evidências específicos

- [ ] Seeds 2026, 4040 e 7777 determinísticas em worker e execução direta.
- [ ] Round-trip grid/world e amostragem de altura em bordas/chunks.
- [ ] Regeneração rápida com respostas fora de ordem; JSON, toast, preview e exportação consistentes.
- [ ] E2E: selecionar seed no World Generator, abrir preview e sessão de teste, verificar caminho/POI e hash do snapshot.

## Gate de aceite

- [ ] Gameplay e ferramentas compartilham o contrato e a pipeline.
- [ ] caminhos, POIs e obstáculos renderizados correspondem à navegação.
- [ ] não há mapa de gameplay alternativo não identificado.
- [ ] versão dos mundos antigos preservada ou migração testada.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-01-world-snapshot.md`
- `docs/adr/ADR-world-snapshot.md`
- `docs/reports/EXP-01-world-snapshot-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
