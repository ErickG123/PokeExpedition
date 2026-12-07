# EXP-03 — Câmera, movimentação e controles

**Prioridade:** P0  
**Dependências:** EXP-01, EXP-02  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Entregar exploração consistente em desktop e celular, com câmera confortável e colisões alinhadas ao cenário.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-03-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-03/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-03-R01.** Revisar frustum ortográfico, aspect ratio, alvo da câmera, spawn inicial e limites do mapa; ajustar enquadramento sem expor áreas vazias evitáveis.
2. **EXP-03-R02.** Implementar follow amortecido por delta time, zoom limitado por perfil/bioma e transições estáveis; manter câmera de inspeção separada.
3. **EXP-03-R03.** Consolidar InputController com WASD/setas, clique para navegar se já suportado, joystick virtual e controles touch de pausa/zoom/interação; usar Pointer Events e tratar cancelamento, blur e perda de foco.
4. **EXP-03-R04.** Converter movimento de tela para mundo considerando yaw da câmera; normalizar diagonais, preservar velocidade e simulação fixed timestep.
5. **EXP-03-R05.** Usar navegação do WorldSnapshot para caminho, obstáculos e altura; evitar atravessar objetos, travar em bordas e teletransportes; definir comportamento de destino inválido.
6. **EXP-03-R06.** Resolver oclusão por árvore com fade local reversível quando necessário; manter a colisão mesmo quando objeto estiver transparente.
7. **EXP-03-R07.** Organizar controles mobile em safe areas, evitar scroll da página ao manipular joystick e impedir que HUD capture cliques no cenário fora dos controles.
8. **EXP-03-R08.** Garantir pausa, retomada, troca de rota, resize e visibilidade da aba sem input preso nem loop duplicado; atualizar instruções e acessibilidade.

## Testes e evidências específicos

- [ ] Vetores de movimento por ângulo, diagonal e delta; limites de câmera em diferentes aspectos.
- [ ] E2E teclado, clique, joystick com touch emulado, pause/resume e resize.
- [ ] Testar spawn, cantos, obstáculos e retorno após perder foco.
- [ ] Capturas 390×844, 1280×720 e 1920×1080 com controle visível e personagem centralizado.

## Gate de aceite

- [ ] Exploração funcional com teclado e touch.
- [ ] jogador não atravessa obstáculos nem sai de área válida.
- [ ] câmera sem saltos, distorções ou vazios desnecessários.
- [ ] ausência de input persistente após pausa/blur.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-03-controls-camera.md`
- `docs/reports/EXP-03-camera-controls-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
