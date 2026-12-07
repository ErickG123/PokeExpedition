# Relatório da Fase 16 — Coleção, Experiência, Captura e Evolução Mínima

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                           | Evidência                                                                                     | Status    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------- |
| F16-REQ-01 | `PokemonInstance` distinto de `PokemonSpeciesRecord` com `instanceId` único, nível, XP, atributos, forma e origem.                  | `src/app/game-engine/domain/progression/progression.model.ts`, `progression-rules.ts`.        | Concluído |
| F16-REQ-02 | Curva de XP multi-nível e evolução suportada apenas para `level-up`, marcando triggers `use-item`/troca como não suportados.        | `awardXpAndCheckEvolution` em `progression-rules.ts`, testado em `progression-rules.spec.ts`. | Concluído |
| F16-REQ-03 | Captura auditável por RNG (`attemptCapture`) baseada em HP/raridade com proteção de capacidade máxima e duplicatas com IDs únicos.  | `progression-rules.ts`, `progression-rules.spec.ts`.                                          | Concluído |
| F16-REQ-04 | **Collection & Pokédex UI** (`/collection`) com filtros, Pokédex vistos/recrutados, equipe ativa (até 3) e simulação de XP/captura. | `src/app/features/collection/collection.component.{ts,html,scss}`, validado via Playwright.   | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-16/collection-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`117` arquivos / `0` violações no AST validator; `28` arquivos / `57` testes aprovados no Vitest; `collection-component` em chunk lazy de `8.94 kB`).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768` e `/collection` evoluindo `Bulbasaur -> Ivysaur` e simulando captura).
