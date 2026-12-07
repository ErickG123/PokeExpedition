# EXP-21 — Consolidação e preparação da release v0.2.0

**Prioridade:** P1  
**Dependências:** EXP-00 a EXP-20  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Consolidar a expansão com evidências, documentação e release candidata, sem publicar assets sem autorização.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-21-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-21/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-21-R01.** Revisar todos os relatórios EXP e AUX-04, specs, ADRs, backlog e commits; verificar cada gate e identificar itens não concluídos, especialmente P0/P1.
2. **EXP-21-R02.** Reexecutar smoke e jornada E2E da EXP-20 em build de produção, validar rotas estáticas/base href da hospedagem pretendida, carregamento de assets locais e erros de console.
3. **EXP-21-R03.** Revisar compatibilidade/migração dos saves da v0.1.x, export/import e recuperação; validar sessão nova e antiga, sem apagar dados silenciosamente.
4. **EXP-21-R04.** Auditar bundle, licenças/dependências, créditos e manifesto de procedência de sprites; separar build local Pokémon de eventual demo pública com assets originais; ausência de autorização não é resolvida apenas por atribuição.
5. **EXP-21-R05.** Revisar UI final em três biomas, guilda, menu, HUD, coleção, combate e idle; consolidar capturas reais antes/depois e métricas comparáveis, sem confundir previews com gameplay.
6. **EXP-21-R06.** Atualizar README, guias de instalação/importação, controles, arquitetura, direção artística, skills/rules, roadmap e changelog; remover rótulos de fase da UI pública, preservando histórico nos docs.
7. **EXP-21-R07.** Validar CI, Conventional Commits, versão/tag conforme política existente; preparar release candidate v0.2.0 apenas se os gates estiverem satisfeitos, sem publicar, fazer push ou criar tag remota sem autorização explícita.
8. **EXP-21-R08.** Consolidar backlog remanescente com prioridade, risco, dependências e plano; distinguir novas funcionalidades fora de escopo (novos biomas, crafting, shiny, etc.) de defeitos da versão.
9. **EXP-21-R09.** Emitir decisão GO/NO-GO técnica e decisão separada de distribuição pública; não considerar cobertura, hardware benchmark ou direitos de assets resolvidos sem evidência.

## Testes e evidências específicos

- [ ] Todos os comandos de validação e build, smoke em artefato produzido, jornada E2E e migração de save.
- [ ] Revisar manifestos, atribuições e ausência de segredos/arquivos locais no artefato.
- [ ] Checklist de evidências de cada fase e regressões visuais.
- [ ] Teste do perfil público original se implementado, sem Pokémon protegidos ou recursos não autorizados.

## Gate de aceite

- [ ] Todos os P0 resolvidos para GO técnico, P1 aceitos explicitamente ou corrigidos, documentação e evidências sincronizadas.
- [ ] distribuição pública somente após avaliação de direitos e autorização.
- [ ] status parcial se qualquer gate obrigatório não comprovado.

## Entregáveis desta fase

- `docs/reports/EXP-21-release-report.md`
- `docs/roadmap/v020-release-checklist.md`
- `CHANGELOG.md`
- `README.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
