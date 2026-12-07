# EXP-07 — Floresta Esmeralda 2.0

**Prioridade:** P1  
**Dependências:** EXP-02, EXP-03, EXP-04, EXP-05, EXP-06  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Entregar a floresta como primeiro bioma de referência visual, não apenas uma demo de renderização.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-07-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-07/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-07-R01.** Definir ForestVisualProfile: verde profundo, verde de folhas, grama quente, terra e tons florais; usar a paleta proposta como ponto de partida, calibrando contraste dos sprites.
2. **EXP-07-R02.** Construir uma clareira inicial legível com caminho sinuoso, bordas de vegetação, áreas de sombra, agrupamentos de árvores e marco reconhecível por seed.
3. **EXP-07-R03.** Combinar árvores de copa arredondada e coníferas orgânicas com sub-bosque, musgo, troncos, flores e pedras; manter área de caminhada clara e escala coerente.
4. **EXP-07-R04.** Adicionar variação de terreno, contato sob objetos e luz natural equilibrada; preservar legibilidade de Pokémon em regiões sombreadas.
5. **EXP-07-R05.** Renderizar os POIs e saídas reais, com sinalização visual e interações existentes; não inventar recompensas ou entidades sem conexão ao domínio.
6. **EXP-07-R06.** Usar mesmos assets e material no Visual Lab e no jogo; permitir preview da seed de gameplay e comparar snapshot.
7. **EXP-07-R07.** Revisar enquadramento em desktop e mobile, oclusão da vegetação, colisão, escala e presença dos sprites reais; evitar espaço monótono e excesso de decoração.
8. **EXP-07-R08.** Criar uma cena de referência procedural com seed fixa para regressão visual e critérios qualitativos verificáveis; não usar imagem gerada externamente como fundo.

## Testes e evidências específicos

- [ ] Percorrer três seeds, chegar aos POIs, testar movimento em floresta densa e clareiras.
- [ ] Verificar textura, raízes, sombras e pés do Pokémon em close-up.
- [ ] Capturas desktop/mobile e perfis de qualidade; comparação com forest-1366x768.png e forest-390x844.png do AUX-04.
- [ ] Medir draw calls e frame time sem declarar benchmark de GPU se ambiente for software.

## Gate de aceite

- [ ] Floresta apresenta caminhos, composição intencional, superfícies detalhadas, vegetação orgânica e Pokémon integrados em gameplay.
- [ ] evidência visual real aprovada ou pendências explicitamente registradas.

## Entregáveis desta fase

- `docs/game-design/biomes/forest-art-direction.md`
- `docs/reports/EXP-07-forest-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
