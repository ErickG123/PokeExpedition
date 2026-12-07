# EXP-13 — HUD e Game Design System

**Prioridade:** P1  
**Dependências:** EXP-03, EXP-11, EXP-12  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Dar identidade de RPG à interface do jogador, distinguindo-a dos painéis técnicos.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-13-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-13/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-13-R01.** Inventariar tokens, componentes e estilos; mapear botões nativos, baixo contraste, textos mistos e badges de fase vistos no AUX-04.
2. **EXP-13-R02.** Criar tokens de cor, tipografia, espaçamento, radius, profundidade, foco e estados; estabelecer tema de RPG inspirado em aventura e fantasia aconchegante, sem copiar interfaces de terceiros.
3. **EXP-13-R03.** Padronizar botões, sliders, selects, tabs, modal, tooltip, toast e cards; usar ícones de biblioteca gratuita compatível com a stack, sem emojis, mantendo semântica e acessibilidade.
4. **EXP-13-R04.** Separar shell do jogo de shell de Developer Tools; retirar fase de desenvolvimento, contadores técnicos e rótulos de simulação do modo normal.
5. **EXP-13-R05.** Construir HUD responsivo com retrato real, nome, nível, HP legível, experiência quando disponível, equipe, ações contextuais e estado de sessão; mostrar apenas valores reais.
6. **EXP-13-R06.** Criar minimapa derivado do snapshot com posição, caminhos, POIs e saída, sem revelar informação que regras existentes determinem como oculta; permitir ocultar/recolher.
7. **EXP-13-R07.** Organizar safe areas e controles touch; evitar sobreposição de HUD, joystick e ações, manter controles com foco e estados disabled visíveis.
8. **EXP-13-R08.** Revisar i18n de todos os fluxos afetados e regras de atualização; usar Signals/computed para estado de UI, evitando propagação de eventos por frame para todo Angular.

## Testes e evidências específicos

- [ ] Componentes e estados interativos, a11y de teclado/foco e contraste mínimo de texto (4.5:1 normal, 3:1 grande, quando aplicável).
- [ ] E2E alternar idioma e resolução; validar valores de HP/XP a partir de eventos reais.
- [ ] Testar minimapa contra posição do snapshot e pausa.
- [ ] Capturas 390×844, 1366×768 e 1920×1080 em gameplay e guilda.

## Gate de aceite

- [ ] HUD e menus apresentam identidade de jogo consistente, sem rótulo de fase nem telemetria padrão.
- [ ] botões e inputs padronizados.
- [ ] PT-BR/EN completos nos fluxos tocados e controles acessíveis.

## Entregáveis desta fase

- `docs/game-design/game-ui-design-system.md`
- `docs/specifications/SPEC-EXP-13-hud.md`
- `docs/reports/EXP-13-hud-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
