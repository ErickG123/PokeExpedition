# EXP-19 — Performance e qualidade gráfica

**Prioridade:** P1  
**Dependências:** EXP-07, EXP-08, EXP-09, EXP-10, EXP-11, EXP-16, EXP-18  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Medir e otimizar a experiência gráfica com metodologia reproduzível, distinguindo software rendering de hardware real.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-19-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-19/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-19-R01.** Registrar baseline do AUX-04: 300.17 kB raw inicial, 82.54 kB transferência estimada, Three.js lazy ~596.59 kB raw; confirmar versões e budgets atuais, sem assumir equivalência de builds.
2. **EXP-19-R02.** Criar benchmark reproduzível por seed, resolução, qualidade, número de entidades, percurso e duração: warm-up, pelo menos 3 repetições, mediana/p95 de frame time, FPS, draw calls e triângulos.
3. **EXP-19-R03.** Registrar navegador, SO, GPU ou SwiftShader quando detectável, devicePixelRatio, aceleração e tamanho do canvas; não comparar números de ambientes diferentes como regressão direta.
4. **EXP-19-R04.** Perfilar CPU, GPU quando disponível, main thread, workers, criação de texturas, sombras, materiais, culling, alocações, mudanças de signals e múltiplos loops; otimizar gargalos comprovados.
5. **EXP-19-R05.** Aplicar InstancedMesh, pooling, cache, atlas, LOD, culling, limitação de DPR e batching quando justificável; preservar seed, colisões e legibilidade visual.
6. **EXP-19-R06.** Medir navegação repetida entre menu/guilda/jogo/labs, verificar contadores de recursos e listeners após dispose, cancelar workers e requests obsoletos, tratar WebGL context lost com feedback.
7. **EXP-19-R07.** Ajustar presets baixo/médio/alto com mudanças exclusivamente decorativas; permitir seleção manual e persistir; opcional auto-quality com histerese e sem alterar lógica do mapa.
8. **EXP-19-R08.** Revisar lazy loading, orçamento de bundle e assets locais; evitar downloads no npm install/build; medir carregamento inicial e transição para gameplay em cold/warm cache.
9. **EXP-19-R09.** Documentar procedimento de benchmark local em navegador com GPU e comando automatizado headless para regressão; se não houver hardware disponível, registrar lacuna e não fabricar resultados.

## Testes e evidências específicos

- [ ] Benchmark controlado nas três regiões e guilda, incluindo percurso com combate.
- [ ] Teste de qualidade com hash lógico idêntico e colisões iguais.
- [ ] Teste de navegação repetida e liberação de recursos, contexto perdido e recuperado conforme suporte.
- [ ] Build com budgets, relatório de regressões e comparação antes/depois no mesmo ambiente.

## Gate de aceite

- [ ] Resultados medidos e gargalos principais tratados.
- [ ] objetivo 60 FPS em desktop capaz (não declarar atingido sem evidência), p95 e estabilidade documentados.
- [ ] regressões justificadas, sem vazamentos observáveis no cenário testado.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-19-performance.md`
- `docs/performance/benchmark-guide.md`
- `docs/reports/EXP-19-performance-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
