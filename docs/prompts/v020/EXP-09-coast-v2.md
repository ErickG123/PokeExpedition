# EXP-09 — Costa Azul 2.0

**Prioridade:** P1  
**Dependências:** EXP-04, EXP-05, EXP-06, EXP-07  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Entregar litoral reconhecível com areia, água e transições naturais, preservando limites transitáveis.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-09-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-09/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-09-R01.** Revisar máscara de água do snapshot, altura e shorelines; identificar degraus ortogonais das imagens AUX-04.
2. **EXP-09-R02.** Criar contornos suavizados (por exemplo marching squares ou distância assinada) para renderização da margem; manter grade lógica e validar que contorno não comunica caminho inexistente.
3. **EXP-09-R03.** Gerar areia com macrovariação, detalhes finos, zonas úmidas e transição para grama/rocha; evitar plano de uma cor.
4. **EXP-09-R04.** Implementar material de água estilizado com gradiente raso/profundo, ondas suaves por tempo de simulação/render, espuma procedural na margem e reflexo simplificado conforme qualidade.
5. **EXP-09-R05.** Criar famílias de props costeiros: conchas, rochas erodidas, vegetação baixa e madeira arrastada; usar assets gerados por código, distribuídos por distância da água.
6. **EXP-09-R06.** Garantir altura e colisão dos props, impedir Pokémon terrestres de entrar em água não transitável; separar regras para espécies aquáticas somente se já previstas.
7. **EXP-09-R07.** Evitar z-fighting, transparência incorreta e emendas entre chunks; limitar shader e efeitos em perfil baixo.
8. **EXP-09-R08.** Integrar costa ao fluxo de desbloqueio e expedição real; sincronizar Visual Lab, World Generator e gameplay.

## Testes e evidências específicos

- [ ] Contorno visual por seed, transições entre chunks e limites de colisão.
- [ ] Teste de pausa/retomada dos efeitos e perfil gráfico sem mudança lógica.
- [ ] Capturas de três seeds, margens em zoom, personagem próximo à água e comparação com visual-lab-coast-1366x768.png.
- [ ] E2E acesso à costa após desbloqueio válido, ou fixture claramente identificada para cenário controlado.

## Gate de aceite

- [ ] Água e areia visualmente distintas com margens orgânicas, espuma/ondas em qualidade compatível e sem degraus dominantes.
- [ ] navegação coerente e bioma disponível no jogo.

## Entregáveis desta fase

- `docs/game-design/biomes/coast-art-direction.md`
- `docs/reports/EXP-09-coast-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
