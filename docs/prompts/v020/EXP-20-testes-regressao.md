# EXP-20 — Testes, cobertura e regressão visual

**Prioridade:** P0  
**Dependências:** EXP-01 a EXP-19  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Validar a jornada ponta a ponta e corrigir a lacuna de cobertura reportada no AUX-04.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-20-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-20/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-20-R01.** Inventariar scripts e versões de Angular CLI/Vitest; instalar provedor de cobertura compatível (v8 ou alternativa suportada), atualizar lockfile de forma mínima e confirmar execução; se ambiente sem rede, registrar comando e bloqueio sem falsificar cobertura.
2. **EXP-20-R02.** Definir matriz requisito → teste unitário → integração → E2E → evidência visual; revisar classificações AUX-04 e reduzir status quando a evidência não comprova integração.
3. **EXP-20-R03.** Criar suíte de integração de snapshot, sprite, navegação, eventos de combate, persistência e idle; usar clock/RNG injetáveis e fixtures originais onde não forem necessários assets reais.
4. **EXP-20-R04.** Criar E2E principal pela UI: novo save, inicial, guilda, expedição, movimento, encontro, combate, captura, equipe, retorno, expedição idle, reload, resgate e persistência; não chamar serviço diretamente para pular ações do jogador.
5. **EXP-20-R05.** Usar seed e condições controladas explicitamente para teste determinístico, sem introduzir cheats em produção; registrar evidências de cada transição e verificar alteração real de estado.
6. **EXP-20-R06.** Adicionar casos de erro: asset ausente, save incompatível/corrompido, IndexedDB indisponível, worker obsoleto, interrupção do resgate, pausa e contexto gráfico perdido quando testável.
7. **EXP-20-R07.** Criar regressão visual com cenas fixas nos três biomas, guilda, HUD, menu e coleção; controlar animação/clock, DPR, fontes, tolerância por ambiente; aprovar novas referências apenas após revisão humana ou justificativa registrada.
8. **EXP-20-R08.** Testar PT-BR/EN, 390×844, 1280×720, 1366×768, 1920×1080; teclado e toque, navegação e foco. Interceptar requisições externas na sessão; diferenciar reload offline de hospedagem sem rede inicial.
9. **EXP-20-R09.** Executar lint, format, typecheck, architecture check/test, unitários, cobertura, E2E e build; integrar gates ao CI respeitando orçamento e separar testes pesados quando adequado.

## Testes e evidências específicos

- [ ] Relatório real de cobertura com linhas, branches, funções e statements; identificar módulos críticos e estabelecer baseline, sem percentuais inventados.
- [ ] Jornada E2E única completa com evidências de combate e captura no jogo, claim offline exatamente uma vez.
- [ ] Regressão visual comparável e testes negativos; capturas de falhas e logs.
- [ ] Validar CI em ambiente limpo, ou registrar limitações se não houver acesso.

## Gate de aceite

- [ ] Não basta teste unitário ou acesso à rota: jornada completa comprovada ou status parcial com bloqueio.
- [ ] cobertura executada ou impedimento explícito.
- [ ] sem regressões críticas conhecidas.
- [ ] CI valida regras e build.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-20-quality-gates.md`
- `docs/reports/EXP-20-testing-report.md`
- `docs/reports/EXP-20-traceability-matrix.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
