# EXP-12 — NPCs e interações contextuais

**Prioridade:** P1  
**Dependências:** EXP-11  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Dar vida à guilda com Pokémon NPCs e interações que tenham utilidade real.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-12-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-12/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-12-R01.** Definir contratos tipados para NPC, spawn, agenda simples, diálogo, interação e condição de disponibilidade; não misturar estado de apresentação com domínio.
2. **EXP-12-R02.** Criar catálogo configurável de NPCs usando espécies já importadas, com funções de recepção, cura, treinamento e orientação; não inventar sprites indisponíveis.
3. **EXP-12-R03.** Implementar posicionamento e patrulha curta determinística ou idle, evitando bloqueio de corredores; usar o mesmo sistema de animações e altura do jogador.
4. **EXP-12-R04.** Criar detector de proximidade, indicação de foco e ação contextual via tecla E, clique ou touch; resolver prioridade entre alvos e impedir acionamento através de obstáculos.
5. **EXP-12-R05.** Implementar diálogo localizado PT-BR/EN com opções e ações tipadas; evitar HTML dinâmico e execução arbitrária de código por conteúdo.
6. **EXP-12-R06.** Vincular diálogos às operações já existentes, tais como abrir expedições, curar, consultar coleção e explicar controles; não duplicar lógica de negócio.
7. **EXP-12-R07.** Pausar ou bloquear inputs de movimento enquanto modal está aberto de forma coerente com sessão; restaurar foco, impedir acionamento duplo e oferecer saída por Escape.
8. **EXP-12-R08.** Persistir apenas estados necessários de diálogos/tutorial, respeitando migração de saves; manter NPCs e recursos externos independentes de rede.

## Testes e evidências específicos

- [ ] Prioridade, alcance, bloqueio por obstáculo, cooldown e ações válidas.
- [ ] E2E dialogar com NPC por teclado e touch, escolher ação e verificar estado real.
- [ ] Testar ambos idiomas, mudança de rota e fechamento do painel.
- [ ] Screenshots com sprites reais de NPCs, diálogo e interação.

## Gate de aceite

- [ ] NPCs aparecem na guilda, utilizam sprites reais e permitem interagir com serviços existentes.
- [ ] diálogos localizados e ações consistentes.
- [ ] não há estações bloqueadas por NPCs.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-12-npc-interaction.md`
- `docs/reports/EXP-12-npc-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
