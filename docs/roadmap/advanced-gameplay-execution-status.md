# PokéExpedition v0.3.0 — Advanced Gameplay Execution Status

- **Fase Atual:** `ADV-08` concluída (`CONCLUÍDA`)
- **Último Checkpoint:** `Checkpoint 01` concluído (após `ADV-04` — Bloco A completo)
- **Próxima Atividade:** `ADV-09 — Pokédex, coleção e gerenciamento de equipes`
- **Bloqueio Conhecido:** `npm run test:coverage` requer `@vitest/coverage-v8` no ambiente offline (`ADV-28`).

---

## 1. O que Já Foi Concluído (Ciclos Anteriores + `ADV-00`)

| Ciclo             | Escopo Concluído                                                                                                                                                                                                                                                                                                                                                | Status        |
| :---------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ |
| **Fases `00–21`** | Fundação SDD, Design System, Engine pura, Three.js, Procedural Core, Texture/Asset/Biome/World/Sprite/AI/Battle Labs, Save IndexedDB, Guilda, Idle, Áudio e Release `v0.1.x`                                                                                                                                                                                    | **CONCLUÍDO** |
| **`AUX-01..04`**  | Auditoria arquitetural (`ARCH-001`..`015`), pipeline de sprites PMD/PokéAPI (`30/30` espécies, `1168` sprites), Direção Artística, Auditoria Global e integração no `MenuComponent`                                                                                                                                                                             | **CONCLUÍDO** |
| **`EXP-00..21`**  | `WorldSnapshot` unificado (`EXP-01`), ancoragem/sombra única (`EXP-02`), `InputController` + joystick (`EXP-03`), Terrain 2.0 (`EXP-04`), Asset Factory 2.0 (`EXP-05`), Composition 2.0 (`EXP-06`), Biomas (`EXP-07..09`), Atmosfera (`EXP-10`), Guilda 2.5D + NPCs (`EXP-11..12`), HUD/Menu/Coleção/Combate/Idle/DevTools/Release `v0.2.0-rc.1` (`EXP-13..21`) | **CONCLUÍDO** |
| **`AUX-05`**      | Correção crítica em `/play`: spawn selvagem com sprites reais (`BUG-001`), barra de 4 golpes + alvo + dano/XP (`BUG-002`), colliders de tronco/rocha sub-stepped (`BUG-003`) e água estática em Y com UV scroll (`BUG-004`)                                                                                                                                     | **CONCLUÍDO** |
| **`ADV-00`**      | Baseline `v0.3.0`: `40` arquivos / `75` testes unitários, `4/4` E2E, `143` arquivos / `0` violações arquiteturais, `30/30` espécies                                                                                                                                                                                                                             | **CONCLUÍDO** |

---

## 2. O que Falta para Finalizar o Ciclo `v0.3.0` (`ADV-01` a `ADV-29`)

### Bloco A — Consolidação e Gameplay Fundamental (Checkpoint 01 após `ADV-04`)

| Fase     | Título                                                | Escopo Principal a Entregar                                                                                                                                           | Dependências       | Status        |
| :------- | :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------- | :------------ |
| `ADV-00` | Baseline e consolidação das implementações anteriores | Baseline real, rastreabilidade e controle de execução                                                                                                                 | Nenhuma            | **CONCLUÍDA** |
| `ADV-01` | Consolidação do ciclo principal de gameplay           | Sessão contínua Menu → Guilda → Expedição → Combate → Captura → Retorno sem Dev Tools, com persistência                                                               | `ADV-00`           | **CONCLUÍDA** |
| `ADV-02` | Spawn, ecossistema e encontros                        | Tabelas por bioma/região/terreno/água, grupos, raros, respawn/despawn e áreas seguras                                                                                 | `ADV-01`           | **CONCLUÍDA** |
| `ADV-03` | Inteligência artificial avançada                      | Perfis comportamentais (`Pacífico`, `Agressivo`, `Territorial`, `Medroso`, `Protetor`), estados (`Patrol`, `Retreat`, `Flee`, `FollowLeader`) e budget de pathfinding | `ADV-02`           | **CONCLUÍDA** |
| `ADV-04` | Movimentação e formação de equipes                    | Líder + até 2 seguidores ativos com formações (`Linha`, `Triângulo`, `Livre`, `Defensiva`), troca de líder e recuperação de presos                                    | `ADV-02`, `ADV-03` | **CONCLUÍDA** |

### Bloco B — Combate, Captura e Progressão (Checkpoint 02 após `ADV-10`)

| Fase     | Título                                      | Escopo Principal a Entregar                                                                                    | Dependências       | Status        |
| :------- | :------------------------------------------ | :------------------------------------------------------------------------------------------------------------- | :----------------- | :------------ |
| `ADV-05` | Sistema avançado de combate                 | Auto-ataque/auto-combate configuráveis, projéteis, AoE, críticos, evasão e ordem formal de resolução           | Bloco A            | **CONCLUÍDA** |
| `ADV-06` | Golpes, habilidades e efeitos de status     | Burn, Poison, Paralysis, Sleep, Freeze, Confusion, Slow, escudos, cura e matriz Importado→Gameplay             | `ADV-05`           | **CONCLUÍDA** |
| `ADV-07` | Captura e recrutamento                      | Seleção de item de captura, cálculo por HP/status/raridade, envio para armazenamento quando equipe cheia       | `ADV-05`, `ADV-06` | **CONCLUÍDA** |
| `ADV-08` | Experiência, atributos e evolução           | Curvas de XP, recálculo de atributos, aprendizado/troca de golpes e evolução preservando identidade individual | `ADV-05`, `ADV-07` | **CONCLUÍDA** |
| `ADV-09` | Pokédex, coleção e gerenciamento de equipes | Pokédex completa (visto/capturado/formas/shiny), presets de equipe e bloqueio de atribuição incompatível       | `ADV-07`, `ADV-08` | Pendente      |
| `ADV-10` | Inventário, itens e equipamentos            | Consumíveis, berries, pedras evolutivas, acessórios/itens segurados com operações transacionais                | `ADV-07`..`09`     | Pendente      |

### Bloco C — Mundo, Exploração e Conteúdo (Checkpoint 03 após `ADV-15`)

| Fase     | Título                                 | Escopo Principal a Entregar                                                                                        | Dependências       | Status   |
| :------- | :------------------------------------- | :----------------------------------------------------------------------------------------------------------------- | :----------------- | :------- |
| `ADV-11` | Mundo conectado e mapa-múndi           | Mapa-múndi procedural com regiões (`Floresta Esmeralda`, `Caverna Cristalina`, `Costa Azul`), desbloqueio e viagem | Bloco B            | Pendente |
| `ADV-12` | Masmorras e expedições procedurais     | Múltiplos andares, objetivos variados (derrotar, coletar, resgatar, sobreviver, chefe) e conectividade             | `ADV-11`           | Pendente |
| `ADV-13` | Chefes e encontros especiais           | Pelo menos 1 chefe completo por região inicial com telegraphs, fases por HP e recompensas únicas                   | `ADV-12`           | Pendente |
| `ADV-14` | Progressão roguelite                   | Melhorias temporárias por marcos de expedição isoladas da progressão permanente                                    | `ADV-12`, `ADV-13` | Pendente |
| `ADV-15` | Missões, eventos e pontos de interesse | Missões orientadas a dados + POIs procedurais (fontes de cura, altares, depósitos, eventos)                        | `ADV-11`..`14`     | Pendente |

### Bloco D — Guilda, Gerenciamento e Idle (Checkpoint 04 após `ADV-21`)

| Fase     | Título                               | Escopo Principal a Entregar                                                                             | Dependências       | Status   |
| :------- | :----------------------------------- | :------------------------------------------------------------------------------------------------------ | :----------------- | :------- |
| `ADV-16` | Guilda explorável e expansível       | 10 estações procedurais em layout persistente, NPCs, entradas e acesso contextual                       | Bloco C            | Pendente |
| `ADV-17` | Construções, produção e profissões   | Níveis de construções, 8 profissões, afinidades configuráveis e produção passiva sem conflito de equipe | `ADV-16`           | Pendente |
| `ADV-18` | Expedições idle e progresso offline  | Expedições simultâneas, timestamps persistidos, cap 8h, proteção multi-aba e claim idempotente          | `ADV-16`, `ADV-17` | Pendente |
| `ADV-19` | Ovos, incubação e variantes shiny    | Obtenção/incubação de ovos, chocagem única e suporte a variantes shiny com assets reais                 | `ADV-17`, `ADV-18` | Pendente |
| `ADV-20` | Amizade, naturezas e individualidade | Naturezas, IVs/atributos individuais, amizade, apelidos e histórico preservados na evolução             | `ADV-08`, `ADV-19` | Pendente |
| `ADV-21` | Economia, lojas e crafting           | Fontes e destinos balanceados, catálogo de loja, receitas de crafting e ledger econômico                | `ADV-10`, `ADV-17` | Pendente |

### Bloco E — Expansão de Conteúdo e Ambientes (Checkpoint 05 após `ADV-24`)

| Fase     | Título                       | Escopo Principal a Entregar                                                                                        | Dependências | Status   |
| :------- | :--------------------------- | :----------------------------------------------------------------------------------------------------------------- | :----------- | :------- |
| `ADV-22` | Expansão do catálogo Pokémon | Expansão incremental além de 30 espécies (Geração 1 + formas), validação offline e créditos                        | Bloco D      | Pendente |
| `ADV-23` | Novos biomas procedurais     | `Planície Dourada`, `Vulcão Escarlate`, `Montanha Congelada` (+ Pântano/Sombria/Deserto/Ruínas conforme validação) | `ADV-22`     | Pendente |
| `ADV-24` | Clima e ciclo de dia e noite | Períodos (`Amanhecer`, `Dia`, `Entardecer`, `Noite`) e climas afetando luz, partículas, áudio e encontros          | `ADV-23`     | Pendente |

### Bloco F — Experiência Visual, Ferramentas e Qualidade (Checkpoints 06 e 07)

| Fase     | Título                                  | Escopo Principal a Entregar                                                                                       | Dependências       | Status   |
| :------- | :-------------------------------------- | :---------------------------------------------------------------------------------------------------------------- | :----------------- | :------- |
| `ADV-25` | Interface, HUD e experiência do jogador | Revisão completa de HUD/menus/mobile/i18n PT-BR & EN sem textos técnicos fora do debug                            | Bloco E            | Pendente |
| `ADV-26` | Animações, efeitos e áudio              | VFX procedurais por tipo, câmera shake opcional, Web Audio com mixer e acessibilidade (`reducedMotion`)           | `ADV-25`           | Pendente |
| `ADV-27` | Developer Tools e balanceamento         | Consolidação de labs + simuladores em lote com import/export JSON validado por schema                             | `ADV-25`, `ADV-26` | Pendente |
| `ADV-28` | Performance, persistência e testes      | Benchmarks (`25`–`200` entidades), cobertura Vitest (`@vitest/coverage-v8`), migrações e jornada E2E de 27 passos | `ADV-27`           | Pendente |
| `ADV-29` | Consolidação e release `v0.3.0`         | Auditoria final, `CHANGELOG.md`, `README.md`, validação de distribuição e decisão GO/NO-GO                        | `ADV-28`           | Pendente |

---

## 3. Comandos de Reprodução

```bash
npm run validate
npm run architecture:test
npm run pokemon:assets:report
npm run test:e2e
```
