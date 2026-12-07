# EXP-02 — Sprites, pivôs e animações

**Prioridade:** P0  
**Dependências:** EXP-01  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Eliminar a aparência de Pokémon flutuando e garantir consistência entre Sprite Lab e gameplay.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-02-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-02/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-02-R01.** Inspecionar AnimData.xml, offsets, dimensões, duração, pivôs, normalização e PokémonSpriteBillboardAdapter; comparar frame bruto, região opaca e âncora lógica.
2. **EXP-02-R02.** Separar ponto de contato físico com terreno, anchor do frame, deslocamento da animação e altura visual; aplicar a transformação de billboard exatamente uma vez, considerando inclinação da câmera.
3. **EXP-02-R03.** Respeitar metadados dos artistas e criar overrides tipados por espécie/forma/animação apenas quando necessário; não usar bounding box opaca como substituto universal do pivô (cauda, asas e ataques podem alterá-la).
4. **EXP-02-R04.** Investigar as duas sombras visíveis do Charmander: distinguir sombra projetada do sprite e blob de contato; escolher estratégia coerente, centralizar sombra no ponto de contato e evitar dupla sombra do personagem.
5. **EXP-02-R05.** Normalizar escala em unidades de mundo por espécie, preservar proporções e filtragem nearest; corrigir transparência, depth test/write e oclusão sem desativar profundidade global.
6. **EXP-02-R06.** Mapear direções de movimento relativas à câmera para direções disponíveis no SpriteCollab, com fallback explícito; manter fase de animação estável quando muda direção ou fica parado.
7. **EXP-02-R07.** Fazer Sprite Lab usar o mesmo resolvedor e controlador do gameplay; exibir pés, pivô lógico, offsets, sombra, escala e direção nomeada; permitir exportar/aplicar overrides versionados.
8. **EXP-02-R08.** Validar criaturas terrestres pequenas/grandes e voadoras quando disponíveis; manter levitação intencional distinta de erro de ancoragem.

## Testes e evidências específicos

- [ ] Fixtures originais para parsing e cálculo de anchor, offset e frame com transparência.
- [ ] Teste de direção para 4/8 orientações e câmera rotacionada.
- [ ] Teste de mudança idle/walk sem salto de altura.
- [ ] Capturas reais de Charmander, Bulbasaur, Squirtle e espécie de porte diferente no terreno plano e elevado; verificar contato dos pés e sombra.

## Gate de aceite

- [ ] Charmander terrestre sem distância visual indevida entre pés e sombra.
- [ ] ausência de sombra duplicada não intencional.
- [ ] Sprite Lab e jogo reproduzem mesma animação.
- [ ] sprites reais permanecem nítidos e corretamente ocluídos.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-02-sprite-anchoring.md`
- `docs/reports/EXP-02-sprites-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
