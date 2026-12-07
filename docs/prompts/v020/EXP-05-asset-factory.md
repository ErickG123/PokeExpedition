# EXP-05 — Procedural Asset Factory 2.0

**Prioridade:** P1  
**Dependências:** EXP-04  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Gerar famílias visuais de assets orgânicos por código em vez de primitivas isoladas repetidas.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-05-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-05/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-05-R01.** Revisar geradores existentes, contratos de prop, dimensões físicas e caches; preservar IDs lógicos e compatibilidade dos mundos.
2. **EXP-05-R02.** Criar famílias de árvores com troncos afunilados e curvos, raízes, ramificações e copas compostas assimétricas; pinheiros com volumes irregulares e camadas menos cônicas.
3. **EXP-05-R03.** Gerar arbustos, tufos, samambaias, flores, cogumelos, troncos caídos e folhas com silhuetas e paletas distintas, usando geometria ou texturas Canvas originais geradas por código.
4. **EXP-05-R04.** Gerar rochas com deformação determinística, planos facetados de tamanhos variados, base parcialmente enterrada e manchas de musgo; criar grupos coerentes.
5. **EXP-05-R05.** Definir catálogo de variantes por família, biome tags, altura/largura, footprint, anchor e nível de detalhe; separar decoração sem colisão de obstáculos lógicos.
6. **EXP-05-R06.** Compartilhar geometrias e materiais, instanciar variantes, usar seeds derivadas por ID sem depender de ordem de geração, estabelecer cache e descarte.
7. **EXP-05-R07.** Aprimorar Asset Generator com seleção de família, seed, galeria de variantes, visualização de footprint/pivô e métricas; usar os mesmos factories do renderer.
8. **EXP-05-R08.** Aplicar as famílias novas ao gameplay existente, mantendo alternativas originais de demonstração e sem importar modelos 3D externos.

## Testes e evidências específicos

- [ ] Geometria determinística, vértices finitos, limites e âncoras válidos.
- [ ] Teste de footprints e instâncias não alterarem colisões ao trocar qualidade.
- [ ] Teste de cache e dispose.
- [ ] Galeria de no mínimo 6 variantes por família principal e capturas no gameplay mostrando variedade sem repetição excessiva.

## Gate de aceite

- [ ] Árvores não se resumem a cones empilhados.
- [ ] rochas e vegetação têm silhuetas reconhecíveis e diversidade.
- [ ] toda a geração permanece por código.
- [ ] objetos reais no mapa usam os factories novos.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-05-asset-factory.md`
- `docs/reports/EXP-05-assets-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
