# EXP-14 — Menu e experiência inicial

**Prioridade:** P1  
**Dependências:** EXP-11, EXP-12, EXP-13  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Construir a entrada do jogo com fluxo claro de novo jogo, continuação e tutorial curto.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-14-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-14/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-14-R01.** Auditar MenuComponent, PlayComponent, rotas e SaveAvailabilityService; preservar correção de hidratação do IndexedDB feita no AUX-04.
2. **EXP-14-R02.** Criar menu imersivo com composição procedural de fundo ou cena estática gerada pela engine, título, novo jogo, continuar, configurações e saves; manter Dev Tools em acesso secundário de desenvolvimento.
3. **EXP-14-R03.** Mostrar slots reais com estado de carregamento, data e equipe quando disponíveis; não apresentar continuar habilitado antes da hidratação; oferecer recuperação e erros legíveis.
4. **EXP-14-R04.** Redesenhar seleção de Bulbasaur, Charmander e Squirtle com retrato/sprite animado, tipos, atributos reais e descrição localizada; seleção explícita, sem salvar antes de confirmar.
5. **EXP-14-R05.** Criar fluxo de criação do save → spawn na guilda → orientação de controles → primeira expedição; permitir pular tutorial e retomá-lo sem duplicar recompensas.
6. **EXP-14-R06.** Ensinar movimento, câmera, interação, HP e objetivo em passos contextuais acionados por ações reais; evitar texto excessivo e exigir somente mecânicas disponíveis.
7. **EXP-14-R07.** Implementar transições e carregamento com feedback de progresso real ou indeterminado, cancelamento seguro e fallback de erro de assets; não travar a navegação.
8. **EXP-14-R08.** Preservar saves existentes, permitir confirmação antes de sobrescrever/excluir e evitar reset silencioso; aplicar preferências de idioma, áudio e qualidade.

## Testes e evidências específicos

- [ ] E2E primeira execução, escolha de cada inicial, pular tutorial, continuar save e exclusão cancelada.
- [ ] Testar IndexedDB indisponível e erro de asset com feedback honesto.
- [ ] Verificar nenhum download de terceiros durante sessão.
- [ ] Capturas menu, seleção e onboarding em desktop/mobile, ambos idiomas.

## Gate de aceite

- [ ] Novo jogador chega à guilda e à primeira expedição sem Dev Tools ou URL manual.
- [ ] continuar funciona após reload.
- [ ] seleção usa assets reais e tutorial não bloqueia nem altera saves existentes indevidamente.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-14-onboarding.md`
- `docs/reports/EXP-14-menu-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
