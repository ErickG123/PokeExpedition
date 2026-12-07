# EXP-17 — Expedições, progressão e idle integrados

**Prioridade:** P1  
**Dependências:** EXP-11, EXP-14, EXP-15, EXP-16  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Fechar o ciclo guilda → expedição ativa → recompensas → equipe → idle → retorno.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-17-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-17/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-17-R01.** Auditar domain/expedition, domain/idle, GuildComponent, SaveGameService e progressão; identificar caminhos paralelos de atualização de ouro, HP, XP, inventário e desbloqueios.
2. **EXP-17-R02.** Definir máquina de estados explícita de expedição ativa: preparação, em andamento, concluída, falha, abandono e recompensa; transições válidas com transactionId e persistência.
3. **EXP-17-R03.** Usar snapshot real, equipe escolhida, objetivos e saída; determinar conclusão por regras existentes, não por botão de vitória manual ou fixture na UI pública.
4. **EXP-17-R04.** Mostrar preparação e resultado com bioma, equipe, objetivo, recompensas reais, histórico e desbloqueios; permitir retorno seguro à guilda e tratar derrota/abandono conforme regras documentadas.
5. **EXP-17-R05.** Integrar idle com equipe elegível, duração, timestamp inicial/final e cap de 8h observado no hub, confirmando regra efetiva; impedir ocupação incompatível da mesma instância.
6. **EXP-17-R06.** Calcular progresso offline com relógio injetável, elapsed limitado, timestamps persistidos e tratamento de relógio retrocedido; não exigir aba aberta nem gerar créditos negativos.
7. **EXP-17-R07.** Implementar resgate idempotente por ID de expedição com transação IndexedDB quando suportada; testar reload durante resgate, múltiplas abas e fallback de armazenamento.
8. **EXP-17-R08.** Atualizar interface de expedições com status, tempo, recompensas e regras de desbloqueio reais; distinguir previsão de recompensa de recompensa concedida; preservar compatibilidade de saves.

## Testes e evidências específicos

- [ ] Transições inválidas, cap offline, relógio retrocedido, claim duplicado e falha de persistência.
- [ ] E2E concluir expedição ativa, retornar e verificar saldo/XP; iniciar idle, recarregar com tempo controlado e resgatar uma vez.
- [ ] Testar derrota, abandono, rota bloqueada, save antigo e múltiplas abas.
- [ ] Capturas do fluxo normal e resultado, sem mock de vitória.

## Gate de aceite

- [ ] Ciclo ativo e idle funcional por UI real.
- [ ] recompensas únicas persistidas e desbloqueios coerentes.
- [ ] nenhum estado contraditório de equipe.
- [ ] teste E2E cobre retorno após reload.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-17-expedition-loop.md`
- `docs/reports/EXP-17-progression-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
