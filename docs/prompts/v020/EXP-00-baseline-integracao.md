# EXP-00 — Baseline e auditoria de integração

**Prioridade:** P0  
**Dependências:** Nenhuma  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Estabelecer o estado verificável da v0.1.x e corrigir divergências de estado antes de expandir o jogo.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-00-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-00/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-00-R01.** Ler os seis relatórios AUX-04, especificações, backlog e código; mapear cada rota do jogador e seu entrypoint, estado, serviços e engine utilizados.
2. **EXP-00-R02.** Rastrear /play, /guild, /collection, World Generator e Visual Lab até os produtores de dados, incluindo rotas legadas e demos; desenhar o fluxo real de estado e ownership.
3. **EXP-00-R03.** Reproduzir as seeds 4040 e 7777: comparar campo editável, seed efetiva, hash de geração, inspector, JSON exibido/exportado e toast; corrigir estado obsoleto, se confirmado, sem alterar semântica de preview/exportação.
4. **EXP-00-R04.** Identificar a origem do Starter Clearing antigo (grade, mapa recortado e objeto fora do terreno) e distinguir evidência histórica de rota ainda ativa; não apagar funcionalidade sem verificar consumidores.
5. **EXP-00-R05.** Executar manualmente a jornada principal até onde for possível, registrando cada bloqueio com passos de reprodução; distinguir teste unitário de integração e E2E.
6. **EXP-00-R06.** Inventariar UI em inglês sob pt-BR, controles nativos, sombras duplas e superfícies lisas; capturar baseline com as mesmas seeds e resolução que serão usadas adiante.
7. **EXP-00-R07.** Revisar scripts e dependências de cobertura; preparar plano de correção compatível com versões instaladas e registrar restrições do ambiente.
8. **EXP-00-R08.** Atualizar backlog com IDs, gravidade, causa, dependências, dono técnico e evidência; corrigir apenas defeitos simples de estado e integração comprovados que não antecipem fases futuras.

## Testes e evidências específicos

- [ ] Teste de regeneração sequencial com exportação e inspeção sincronizadas.
- [ ] Teste de navegação entre rotas reais sem uso inadvertido de demos.
- [ ] Reproduzir jornada principal com log de passos e falhas; registrar console e requisições externas.

## Gate de aceite

- [ ] Matriz de rotas e fluxo de dados completa.
- [ ] bugs reproduzidos ou descartados com evidência.
- [ ] baseline visual e funcional versionada.
- [ ] JSON/hash da ferramenta coerentes com o mundo gerado ou explicitamente rotulados como snapshot anterior.

## Entregáveis desta fase

- `docs/reports/EXP-00-baseline-integration-report.md`
- `docs/roadmap/expansion-backlog.md`
- `docs/architecture/world-state-map.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
