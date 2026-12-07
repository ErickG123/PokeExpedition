# Relatório da Fase 07 — Construções, Pontes e Objetos Interativos Gerados

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                           | Evidência                                                                                                           | Status    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------- |
| F07-REQ-01 | 9 geradores modulares (`cabin`, `bridge`, `fence`, `chest`, `portal`, `signpost`, `well`, `bench`, `lamppost`) com pivô `y = 0` e sem _z-fighting_. | `src/app/game-engine/procedural/structures/{structure.model,structure-presets,structure-generators}.ts`             | Concluído |
| F07-REQ-02 | Descritores de `footprint`, `entryPoint`, `collider`, `interactiveZone`, `sockets`, `walkableDeckHeight` e `visualState` (`open`/`closed`).         | Validado em `structure-generators.spec.ts` (ponte navegável, cerca sólida, entrada livre, estados `open`/`closed`). | Concluído |
| F07-REQ-03 | `generateVillageDemoSet(seed)` compondo vilarejo demonstrativo completo por código sem sobreposição de footprints.                                  | `generateVillageDemoSet` testado com verificação par-a-par de footprints em `structure-generators.spec.ts`.         | Concluído |
| F07-REQ-04 | Integração no **Asset Generator** (`/dev-tools/asset-generator`) com abas Flora/Estruturas/Vila Demo e preview WebGL.                               | `asset-generator.component.{ts,html}`, `asset-preview-renderer.adapter.ts`, validado via Playwright.                | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-07/village-demo-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (0 violações no AST validator; `19` arquivos / `38` testes aprovados no Vitest).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: Estruturas, toggle Aberto/Fechado, Vila Demo com `12 inst`, 0 erros de console e 0 requisições externas).

## 4. Limitações Conhecidas

- Economia, construção e progressão da guilda permanecem fora do escopo desta fase (Fase 18).
