# PokéExpedition v0.3.0 — Advanced Gameplay Execution Status

- **Fase Atual:** `ADV-00` concluída (`CONCLUÍDA`)
- **Último Checkpoint:** Nenhum (Checkpoint 01 ocorre após `ADV-04`)
- **Próxima Atividade:** `ADV-01 — Consolidação do ciclo principal de gameplay`
- **Bloqueio Conhecido:** `npm run test:coverage` requer `@vitest/coverage-v8` no ambiente offline (`ADV-28`).

## Progresso por Bloco e Fase

| Bloco | Fase           | Título                                                                   | Dependências       | Status        |
| :---- | :------------- | :----------------------------------------------------------------------- | :----------------- | :------------ |
| **A** | `ADV-00`       | Baseline e consolidação das implementações anteriores                    | Nenhuma            | **CONCLUÍDA** |
| **A** | `ADV-01`       | Consolidação do ciclo principal de gameplay                              | `ADV-00`           | Pendente      |
| **A** | `ADV-02`       | Spawn, ecossistema e encontros                                           | `ADV-01`           | Pendente      |
| **A** | `ADV-03`       | Inteligência artificial avançada                                         | `ADV-02`           | Pendente      |
| **A** | `ADV-04`       | Movimentação e formação de equipes                                       | `ADV-02`, `ADV-03` | Pendente      |
| **B** | `ADV-05`..`10` | Combate avançado, Status, Captura, Evolução, Coleção, Inventário         | Bloco A            | Pendente      |
| **C** | `ADV-11`..`15` | Mapa-múndi, Masmorras, Chefes, Roguelite, Missões                        | Bloco B            | Pendente      |
| **D** | `ADV-16`..`21` | Guilda expansível, Construções, Idle, Ovos/Shiny, Amizade, Economia      | Bloco C            | Pendente      |
| **E** | `ADV-22`..`24` | Expansão do catálogo, Novos biomas, Clima/Dia-Noite                      | Bloco D            | Pendente      |
| **F** | `ADV-25`..`29` | UX/HUD, Animações/Áudio, Dev Tools, Performance/Testes, Release `v0.3.0` | Bloco E            | Pendente      |

## Comandos de Reprodução

```bash
npm run validate
npm run architecture:test
npm run pokemon:assets:report
npm run test:e2e
```
