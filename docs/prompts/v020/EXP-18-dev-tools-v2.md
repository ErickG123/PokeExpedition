# EXP-18 — Developer Tools 2.0

**Prioridade:** P2  
**Dependências:** EXP-01, EXP-02, EXP-04, EXP-05, EXP-06, EXP-10, EXP-13  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Consolidar ferramentas existentes como ambiente técnico útil e sincronizado com a engine real.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-18-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-18/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-18-R01.** Inventariar Pokémon Importer, Sprite Lab, Asset Generator, Texture Lab, Biome Editor, World Generator, Visual Lab, Scene Inspector e Battle Sandbox; evitar duplicar rotas ou componentes.
2. **EXP-18-R02.** Criar shell técnico com navegação lateral ou tabs, breadcrumbs, toolbar e painéis redimensionáveis quando adequado, sem misturar interface de jogo.
3. **EXP-18-R03.** Padronizar formulários, inputs, sliders, selects, tabelas, legendas, erros e estados de loading com tokens; corrigir select de velocidade vazio e direções pouco claras no Sprite Lab se reproduzidos.
4. **EXP-18-R04.** Usar factories, materiais, controladores de animação e WorldSnapshot reais em previews; permitir selecionar seed, qualidade, bioma, hash e exportar configurações coerentes.
5. **EXP-18-R05.** Aprimorar World Generator com abas mapa lógico/3D, overlays de colisão, altura, POIs, spawns e caminhos; atualizar inspector, toast e JSON de forma atômica; diferenciar JSON editável de export gerado.
6. **EXP-18-R06.** Aprimorar Scene Inspector com coordenadas grid/world, assetId, footprint, nav status, chunk e origem; incluir toggle de debug desligado no gameplay.
7. **EXP-18-R07.** Exibir telemetria com unidades e janela de amostragem, distinguir FPS instantâneo/médio, renderer software/hardware quando detectável e dados indisponíveis; evitar atualização excessiva de Angular.
8. **EXP-18-R08.** Permitir export/import de presets e overrides com schema validation, versionamento, mensagens de erro e restauração; separar dev config de saves; lazy loading e flags de distribuição.
9. **EXP-18-R09.** Documentar uso de cada laboratório e relação com gameplay; permitir abrir sessão de teste isolada sem contaminar save do jogador.

## Testes e evidências específicos

- [ ] Regeneração e exportação consistentes, schema inválido, seleção de animação/direção e alteração de preset.
- [ ] E2E abrir ferramentas e trocar bioma/seed, comparar preview e snapshot; verificar que save real não mudou.
- [ ] Testar resize, mobile e idiomas; ausência de erros de console.
- [ ] Capturas antes/depois das ferramentas enviadas no AUX-04.

## Gate de aceite

- [ ] Ferramentas compartilham implementações reais.
- [ ] nenhuma indicação conflitante de seed/hash.
- [ ] controles consistentes.
- [ ] dev tools não interferem no gameplay nem entram no bundle inicial sem necessidade.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-18-dev-tools.md`
- `docs/developer-tools/guide.md`
- `docs/reports/EXP-18-dev-tools-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
