# EXP-00 — Baseline & Integration Audit Report

**Status:** `CONCLUÍDA`  
**Prioridade:** P0  
**Data:** 2026-12-07

## 1. Diagnóstico Inicial e Requisitos Atendidos

| Requisito                                                                                                    |  Status  | Evidência / Código                                                                                                                                                                                                                                   |
| :----------------------------------------------------------------------------------------------------------- | :------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EXP-00-R01` Mapeamento de rotas, entrypoints, estado e engine                                               | Atendido | [world-state-map.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/architecture/world-state-map.md) + `src/app/app.routes.ts`                                                                                                    |
| `EXP-00-R02` Rastreio de produtores de dados (`/play`, `/guild`, `/collection`, World Generator, Visual Lab) | Atendido | [world-state-map.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/architecture/world-state-map.md)                                                                                                                              |
| `EXP-00-R03` Reprodução e correção de estado obsoleto nas seeds `4040` e `7777`                              | Atendido | `WorldGeneratorComponent` (`exportedJson` convertido para `computed`, `inspectedSummary` limpo em `onSeedChange`/`pickRandomSeed`/`regenerate`) + `world-generator.component.spec.ts`                                                                |
| `EXP-00-R04` Origem do Starter Clearing antigo                                                               | Atendido | Evidência histórica `docs/reports/assets/phase-03/scene-1366x768.png` (anterior à unificação `mountWorldDescriptor` de `AUX-03`); rota `/play` atual usa `composeWorld` + `ThreeWorldRendererAdapter`                                                |
| `EXP-00-R05` Execução da jornada principal e registro de bloqueios                                           | Atendido | `e2e/shell.spec.ts` validou Menu -> World Generator -> Performance Lab -> Visual Lab -> Settings -> `/play` (Charmander + WASD)                                                                                                                      |
| `EXP-00-R06` Inventário de EN sob pt-BR, controles nativos e sombras duplas                                  | Atendido | Registrado no [expansion-backlog.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/roadmap/expansion-backlog.md) (`visual-lab.component.html:90`, `world-generator.component.ts:128`, `pt-br.ts`, `<input type="range/number">`) |
| `EXP-00-R07` Revisão de script de cobertura                                                                  | Atendido | `package.json` (`test:coverage`) exige `@vitest/coverage-v8` / `@vitest/coverage-istanbul` ausentes no ambiente offline (`EXP-20` tratará instalação/execução)                                                                                       |
| `EXP-00-R08` Backlog de expansão atualizado                                                                  | Atendido | [expansion-backlog.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/roadmap/expansion-backlog.md)                                                                                                                               |

## 2. Correção Implementada (`EXP-00-R03`)

- **Causa raiz confirmada:** Em `src/app/features/world-generator/world-generator.component.ts`, `exportedJson` era atualizado apenas no clique de `exportJson()`. Ao alterar a seed (`2026` -> `4040` -> `7777`) ou clicar em `Regenerar`, `world()` e o painel de validação (`Hash: c2e22ab2` e `48aac8d1`) atualizavam imediatamente, mas o textarea JSON continuava exibindo `"seed": 2026` e `"worldHash": "6b48e527"`.
- **Solução aplicada:** `hasExported = signal(false)` + `exportedJson = computed(...)` garantem que, após o primeiro clique em Exportar JSON, o JSON exibido acompanhe reativamente qualquer mudança de seed, bioma ou regeneração. `inspectedSummary.set(null)` foi adicionado em `onSeedChange`, `pickRandomSeed` e `regenerate`.
- **Evidências pós-correção (`1366x768`):**
  - Seed `4040` (`Hash: c2e22ab2`, `POIs: 4 · Props: 265 · Spawns: 6`): [world-gen-seed4040-1366x768.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/exp-00/world-gen-seed4040-1366x768.png)
  - Seed `7777` (`Hash: 48aac8d1`, `POIs: 4 · Props: 254 · Spawns: 6`): [world-gen-seed7777-1366x768.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/exp-00/world-gen-seed7777-1366x768.png)

## 3. Validações Executadas

- `npm run validate`: **passou** (`format:check`, `lint`, `typecheck`, `architecture:check` 135 arquivos / 0 violações, `ng test` 34 arquivos / 66 testes em `11.59s`, `ng build` Initial `300.17 kB`).
- `npm run test:e2e`: **4/4 testes Playwright** passando (`1.0m`), incluindo asserção explícita de `"seed": 4040` (`c2e22ab2`) e `"seed": 7777` (`48aac8d1`) no `textarea[readonly]`.

## 4. Próxima Fase

- **Próxima fase elegível:** `EXP-01 — Unificação do mundo procedural` (`docs/prompts/v020/EXP-01-world-snapshot.md`).
