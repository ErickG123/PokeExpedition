# EXP-11 — Guilda 2.5D explorável

**Prioridade:** P1  
**Dependências:** EXP-01, EXP-03, EXP-05, EXP-06, EXP-07  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Transformar o hub de quadrados coloridos em um vilarejo jogável conectado aos serviços existentes.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-11-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-11/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-11-R01.** Mapear GuildComponent, estações, ouro, cura, desbloqueios, histórico e expedições idle; manter regras de domínio e saves existentes.
2. **EXP-11-R02.** Definir GuildSnapshot versionado, layout procedural estável por seed, terreno, praça, caminhos, estações e pontos de interação; manter IDs de estação independentes da posição visual.
3. **EXP-11-R03.** Gerar construções originais por módulos: salão, centro de cura, portal de expedição, baú/armazém e área de treino; combinar paredes, telhados, portas, placas e decoração procedurais.
4. **EXP-11-R04.** Reutilizar renderer, câmera, navegação, input e sprite do Pokémon principal; implementar colisão por footprint, spawn seguro e aproximação das estações.
5. **EXP-11-R05.** Associar cada construção à operação real existente; abrir painéis contextuais ao interagir e manter alternativa acessível de navegação via UI.
6. **EXP-11-R06.** Integrar ida/retorno de expedições com transição clara, persistir posição segura ou ponto de retorno e evitar perda de equipe/recursos; não criar um save separado da guilda.
7. **EXP-11-R07.** Manter layout compatível com versões de mundo/saves; validar que expansão futura pode acrescentar estações sem invalidar posições salvas.
8. **EXP-11-R08.** Aprimorar visual do hub e sinalização, apresentar recursos reais, e manter representação 2D lógica apenas em ferramentas/debug se útil.

## Testes e evidências específicos

- [ ] Todas as estações alcançáveis por navegação, inclusive touch.
- [ ] E2E entrar na guilda, andar até centro de cura, abrir painel, curar equipe e iniciar expedição; verificar mudanças reais de estado.
- [ ] Salvar e recarregar sem duplicar recursos ou perder estação.
- [ ] Screenshots da praça, construções e interações em desktop/mobile.

## Gate de aceite

- [ ] Guilda padrão é um mundo explorável com sprites reais e construções procedurais.
- [ ] operações existentes acessíveis por interação e alternativas de UI.
- [ ] estado compartilhado com expedições, sem duplicação.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-11-guild-world.md`
- `docs/reports/EXP-11-guild-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
