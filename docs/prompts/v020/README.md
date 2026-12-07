# PokéExpedition v0.2.0 — Game Experience & Visual Evolution

Pacote de 22 prompts independentes para execução sequencial pelo agente de código (Codex ou equivalente). O projeto já passou pelas fases 00–21 e AUX-01 a AUX-04. Esta expansão não recria a base: corrige integrações e eleva a experiência real.

## Base observada no AUX-04

- 65 testes unitários e 4 E2E reportados como aprovados, 135 arquivos analisados sem violações arquiteturais; não equivale a validação de uma jornada completa única.
- 30/30 espécies no catálogo, 1.168 arquivos de sprite; manter assets locais, créditos e revisão de direitos antes de publicação pública.
- Cobertura bloqueada pela ausência de provedor Vitest no ambiente da auditoria.
- Capturas mostram aparente flutuação de Charmander, terreno visualmente uniforme, geometrias simples, borda costeira em degraus, guilda esquemática e inconsistência entre seed/hash exibidos e JSON. Causas devem ser verificadas no código.
- Telemetria de caverna (21 FPS) e costa (18 FPS) foi obtida em Chromium headless/SwiftShader; não prova desempenho em GPU real.

## Como usar

Execute um prompt por vez, na ordem numérica abaixo. Cada arquivo é autocontido e inclui governança, dependências, requisitos, testes, gate e relatório. Ao concluir, revise o relatório e as evidências antes de iniciar a próxima fase. Se uma fase estiver parcial, resolva seus bloqueios antes de qualquer fase que dependa do requisito não atendido. EXP-20 é o gate final de testes, mas testes e regressões devem ser feitos desde EXP-00. O alvo v0.2.0 é uma release candidata técnica, não autorização para distribuição pública de IP de terceiros.

A ordem e as metas visuais são propostas de engenharia baseadas nos relatórios e screenshots, não constatações de que o código atual contém determinada causa. Os relatórios e screenshots originais permanecem como fontes no projeto; se estiverem ausentes, importe-os ou registre a ausência.

## Sequência de execução

| Fase                                      | Título                                      | Prioridade | Dependências                                           |
| ----------------------------------------- | ------------------------------------------- | ---------- | ------------------------------------------------------ |
| [EXP-00](EXP-00-baseline-integracao.md)   | Baseline e auditoria de integração          | P0         | Nenhuma                                                |
| [EXP-01](EXP-01-world-snapshot.md)        | Unificação do mundo procedural              | P0         | EXP-00                                                 |
| [EXP-02](EXP-02-sprites-ancoragem.md)     | Sprites, pivôs e animações                  | P0         | EXP-01                                                 |
| [EXP-03](EXP-03-camera-controles.md)      | Câmera, movimentação e controles            | P0         | EXP-01, EXP-02                                         |
| [EXP-04](EXP-04-terrain-engine.md)        | Terrain Engine 2.0                          | P1         | EXP-01, EXP-02                                         |
| [EXP-05](EXP-05-asset-factory.md)         | Procedural Asset Factory 2.0                | P1         | EXP-04                                                 |
| [EXP-06](EXP-06-world-composition.md)     | World Composition 2.0                       | P1         | EXP-04, EXP-05                                         |
| [EXP-07](EXP-07-forest-v2.md)             | Floresta Esmeralda 2.0                      | P1         | EXP-02, EXP-03, EXP-04, EXP-05, EXP-06                 |
| [EXP-08](EXP-08-cave-v2.md)               | Caverna Cristalina 2.0                      | P1         | EXP-04, EXP-05, EXP-06, EXP-07                         |
| [EXP-09](EXP-09-coast-v2.md)              | Costa Azul 2.0                              | P1         | EXP-04, EXP-05, EXP-06, EXP-07                         |
| [EXP-10](EXP-10-atmosfera.md)             | Atmosfera e efeitos ambientais              | P1         | EXP-07, EXP-08, EXP-09                                 |
| [EXP-11](EXP-11-guilda-3d.md)             | Guilda 2.5D explorável                      | P1         | EXP-01, EXP-03, EXP-05, EXP-06, EXP-07                 |
| [EXP-12](EXP-12-npcs-interacoes.md)       | NPCs e interações contextuais               | P1         | EXP-11                                                 |
| [EXP-13](EXP-13-hud-design-system.md)     | HUD e Game Design System                    | P1         | EXP-03, EXP-11, EXP-12                                 |
| [EXP-14](EXP-14-menu-onboarding.md)       | Menu e experiência inicial                  | P1         | EXP-11, EXP-12, EXP-13                                 |
| [EXP-15](EXP-15-colecao-equipe.md)        | Pokédex, coleção e equipe                   | P1         | EXP-02, EXP-13, EXP-14                                 |
| [EXP-16](EXP-16-combate-feedback.md)      | Combate e feedback visual                   | P1         | EXP-02, EXP-03, EXP-10, EXP-13, EXP-15                 |
| [EXP-17](EXP-17-expedicoes-progressao.md) | Expedições, progressão e idle integrados    | P1         | EXP-11, EXP-14, EXP-15, EXP-16                         |
| [EXP-18](EXP-18-dev-tools-v2.md)          | Developer Tools 2.0                         | P2         | EXP-01, EXP-02, EXP-04, EXP-05, EXP-06, EXP-10, EXP-13 |
| [EXP-19](EXP-19-performance-qualidade.md) | Performance e qualidade gráfica             | P1         | EXP-07, EXP-08, EXP-09, EXP-10, EXP-11, EXP-16, EXP-18 |
| [EXP-20](EXP-20-testes-regressao.md)      | Testes, cobertura e regressão visual        | P0         | EXP-01 a EXP-19                                        |
| [EXP-21](EXP-21-release-v020.md)          | Consolidação e preparação da release v0.2.0 | P1         | EXP-00 a EXP-20                                        |

## Marcos de revisão

- Após EXP-03: mundo, pivôs, câmera e controles corrigidos; não avance sobre estados divergentes.
- Após EXP-07: aprovar visualmente a floresta real antes de consolidar a mesma linguagem nos outros biomas.
- Após EXP-12: guilda explorável, estações e NPCs integrados.
- Após EXP-17: jornada de gameplay completa, com expedições e idle reais.
- Após EXP-20: regressão visual, E2E integral e cobertura executados ou bloqueios explicitados.
- Após EXP-21: decisão técnica GO/NO-GO e avaliação de distribuição separada.

## Fontes utilizadas para preparar os prompts

Relatórios enviados: AUX-04-global-audit-report.md, AUX-04-architecture-report.md, AUX-04-asset-coverage-report.md, AUX-04-functional-validation-matrix.md, AUX-04-performance-report.md e AUX-04-visual-quality-report.md. Capturas de floresta, Visual Lab, World Generator, Sprite Lab, guilda e Starter Clearing enviadas na conversa. Não houve acesso ao repositório de código nem execução dos testes pelo autor deste pacote.
