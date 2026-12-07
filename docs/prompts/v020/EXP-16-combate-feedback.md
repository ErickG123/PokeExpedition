# EXP-16 — Combate e feedback visual

**Prioridade:** P1  
**Dependências:** EXP-02, EXP-03, EXP-10, EXP-13, EXP-15  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Integrar o combate existente ao mundo jogável com animações e feedback legíveis, sem modificar arbitrariamente o balanceamento.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-16-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-16/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-16-R01.** Rastrear Battle Sandbox e combat engine até /play; verificar spawn, alcance, seleção de alvos, cooldown, dano, status, captura e eventos de fim de combate.
2. **EXP-16-R02.** Consolidar eventos tipados de combate para renderer e HUD (ataque iniciado, hit, dano, cura, status, derrota, captura); preservar simulação como única fonte de verdade.
3. **EXP-16-R03.** Mapear ações a animações reais disponíveis, com fallback explícito para especiais; não inventar frames e não acoplar aplicação de dano à duração visual do sprite.
4. **EXP-16-R04.** Gerar efeitos originais procedurais de impacto, projéteis, partículas e áreas de ataque por tipo, com pooling e orçamento por qualidade; indicar ataques perigosos antes do impacto quando a regra permitir.
5. **EXP-16-R05.** Exibir barras de HP, feedback numérico de dano/cura e cooldown real, indicadores de alvo e captura; priorizar legibilidade e reduzir poluição visual.
6. **EXP-16-R06.** Garantir seguidores da equipe, inimigos e jogador utilizem mesma pipeline de posição e animação; implementar feedback de dano, desmaio e vitória sem duplicar eventos.
7. **EXP-16-R07.** Integrar comandos desktop/touch às habilidades existentes, impedir disparos inválidos durante pausa, menus ou cooldown; manter áudio com gesto inicial e configurações.
8. **EXP-16-R08.** Revisar captura/recompensa de combate real, tratar resultado único e idempotente, sem uso de botões de sandbox no fluxo normal.

## Testes e evidências específicos

- [ ] Determinismo de dano/cooldown e ordem de eventos; duplicação de recompensa e captura.
- [ ] Teste de fallback de animação e limpeza de efeitos após troca de mapa.
- [ ] E2E encontrar inimigo, combater até resultado, observar HP/XP e capturar em condição controlada; sem chamar domínio diretamente para simular vitória.
- [ ] Capturas de combate real, equipe, efeitos em diferentes qualidades e touch.

## Gate de aceite

- [ ] Combate acontece no cenário real, com feedback sincronizado ao estado, captura e experiência observáveis.
- [ ] ações válidas em desktop/mobile.
- [ ] balanceamento preservado ou alterações justificadas por especificação.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-16-combat-presentation.md`
- `docs/reports/EXP-16-combat-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
