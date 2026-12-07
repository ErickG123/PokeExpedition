# EXP-15 — Pokédex, coleção e equipe

**Prioridade:** P1  
**Dependências:** EXP-02, EXP-13, EXP-14  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Evoluir coleção e gerenciamento de equipe em interfaces de RPG conectadas à progressão real.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-15-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-15/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-15-R01.** Auditar CollectionComponent, ProgressionService, modelo de espécie, instância capturada, inventário e equipe; distinguir speciesId de instanceId.
2. **EXP-15-R02.** Criar catálogo de Pokédex com estados desconhecido/visto/capturado conforme regras existentes, contagem real do catálogo inicial e detalhes de tipo, atributos e evolução importados.
3. **EXP-15-R03.** Construir cards da coleção com retratos e sprites locais, nível, HP, experiência e dados existentes; não gerar IV/natureza/shiny fictícios se domínio não suportar.
4. **EXP-15-R04.** Implementar pesquisa e filtros por nome, tipo, estado e nível, ordenação estável e empty state; otimizar carregamento de imagens e listas conforme necessidade.
5. **EXP-15-R05.** Aprimorar gerenciamento de equipe (até o limite real do domínio), troca de líder e ordem de membros; validação de duplicatas por instanceId e indisponibilidade durante expedição quando aplicável.
6. **EXP-15-R06.** Conectar evolução e captura às mudanças observáveis da coleção; preservar identidade da instância, regras de evolução e assets da forma resultante.
7. **EXP-15-R07.** Expor inventário/recompensas reais e feedback de operações; reutilizar resolvedor central de assets, não criar APIs paralelas por feature.
8. **EXP-15-R08.** Garantir acesso pelo menu e pela guilda, retorno contextual, responsividade e i18n; persistir alterações atomicamente e tratar erros.

## Testes e evidências específicos

- [ ] Espécie duplicada em instâncias distintas, filtros, seleção de equipe e limite.
- [ ] Teste de evolução preservando instanceId e vínculo de equipe.
- [ ] E2E capturar criatura pelo fluxo real ou fixture explícita, abrir coleção, adicionar à equipe e validar após recarregar.
- [ ] Capturas cards, detalhes, filtros e formação em mobile/desktop.

## Gate de aceite

- [ ] Coleção usa exclusivamente dados do save e catálogo real.
- [ ] equipe editável e refletida no gameplay.
- [ ] evolução atualiza sprite e dados.
- [ ] nenhuma captura/recompensa simulada apresentada como real.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-15-collection-team.md`
- `docs/reports/EXP-15-collection-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
