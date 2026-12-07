# EXP-04 — Terrain Engine 2.0

**Prioridade:** P1  
**Dependências:** EXP-01, EXP-02  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Substituir superfícies uniformes por terreno procedural multicamadas conectado ao mapa lógico.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-04-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-04/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-04-R01.** Auditar Texture Lab, materiais de terrain e renderer: verificar se texturas geradas são aplicadas de fato, UVs, color space, iluminação e mipmaps.
2. **EXP-04-R02.** Definir TerrainVisualProfile tipado por bioma com paletas, escalas de ruído, máscaras de superfície, parâmetros de relevo e contraste; evitar parâmetros mágicos nos componentes.
3. **EXP-04-R03.** Compor cor base, macrovariação por ruído, microdetalhe, terra, musgo e vegetação; usar vertex colors, CanvasTexture ou shader conforme benchmark, com coordenadas de mundo contínuas.
4. **EXP-04-R04.** Renderizar caminhos do snapshot com largura variável, bordas suaves, terra exposta e transições orgânicas, sem modificar largura lógica ou criar atalhos inválidos.
5. **EXP-04-R05.** Suavizar transições de tile e bordas entre chunks; testar UVs e amostras globais sem emendas; grade apenas debug.
6. **EXP-04-R06.** Introduzir relevo moderado coerente com height sampler de personagem, props e colisões; limitar inclinação transitável e preservar corredores.
7. **EXP-04-R07.** Permitir preview comparativo por seed no Texture Lab com material real, não somente imagem isolada; manter presets exportáveis e versionados.
8. **EXP-04-R08.** Prever cache, descarte de textura e custo por perfil gráfico; não regenerar texturas por frame nem depender de arquivos de cenário externos.

## Testes e evidências específicos

- [ ] Determinismo das máscaras e amostragem contínua entre chunks.
- [ ] Teste de caminhos do snapshot visíveis, com largura lógica preservada.
- [ ] Teste de ancoragem em relevo e compatibilidade de saves.
- [ ] Screenshots gameplay em três seeds, close-up de grama, caminho e emendas; comparar baseline.

## Gate de aceite

- [ ] Terreno do gameplay possui variação natural claramente visível e caminhos coerentes, sem quadriculado, emendas ou aparência de plano de cor única.
- [ ] colisões e altura permanecem consistentes.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-04-terrain-engine.md`
- `docs/reports/EXP-04-terrain-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
