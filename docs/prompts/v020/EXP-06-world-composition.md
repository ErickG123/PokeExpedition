# EXP-06 — World Composition 2.0

**Prioridade:** P1  
**Dependências:** EXP-04, EXP-05  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Criar mapas que pareçam lugares intencionalmente compostos, com exploração interessante e conectividade garantida.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-06-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-06/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-06-R01.** Revisar WorldComposer e estratégia atual de scattering, POIs, A* e reparo; distinguir restrições lógicas de preferências estéticas.
2. **EXP-06-R02.** Definir gramática de composição com entrada segura, caminhos principais/secundários, clareiras, bolsões densos, marcos visuais, áreas de combate e saída.
3. **EXP-06-R03.** Gerar máscaras de densidade por ruído em escala macro, distância de caminhos e POIs; combinar agrupamentos e distância mínima entre props; evitar padrão uniforme e bloqueios em corredores.
4. **EXP-06-R04.** Reservar footprint e margens de navegação em torno de spawn, saída, estações e pontos de interação; garantir conectividade de POIs obrigatórios, não só spawn→saída.
5. **EXP-06-R05.** Criar limites naturais por bioma com vegetação, rochas, água ou paredes; garantir que extensão decorativa fora do mapa seja marcada como não transitável e não pareça objeto solto.
6. **EXP-06-R06.** Separar seeds e camadas para geometria lógica, encontros e decoração; qualidade gráfica só altera decoração.
7. **EXP-06-R07.** Definir regras para variedade de layout, distância entre POIs, área transitável e densidade; aplicar validação/reparo determinístico com limite de tentativas e fallback diagnosticado.
8. **EXP-06-R08.** Atualizar World Generator para visualizar máscaras, corredores, POIs e composição 3D real; permitir comparação entre seeds sem estado obsoleto.

## Testes e evidências específicos

- [ ] Teste baseado em propriedades com conjunto fixo de centenas de seeds; conectividade e footprints, sem loops ilimitados.
- [ ] Comparar qualidade baixa/alta com hash lógico e caminho idênticos.
- [ ] Testar bordas, POIs e corredores em gameplay.
- [ ] Capturar três seeds de cada bioma suportado e mostrar diferenças de composição.

## Gate de aceite

- [ ] Mapas deixam de parecer espalhamento uniforme de objetos.
- [ ] caminhos, clareiras e marcos aparecem no jogo.
- [ ] todos os POIs obrigatórios são acessíveis.
- [ ] nenhuma decoração altera o resultado lógico.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-06-world-composition.md`
- `docs/reports/EXP-06-composition-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
