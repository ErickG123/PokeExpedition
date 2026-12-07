# Relatório da Fase 12 — Importador PMD e Sprite Lab

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                                        | Evidência                                                                                                            | Status    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------- |
| F12-REQ-01 | Validação estrita de `AnimData.xml` (`FrameWidth`, `FrameHeight`, `Durations`, `CopyOf` válidos/órfãos) e dimensões/padding de spritesheets.                     | `tools/pokemon/anim-xml-parser.mjs` (`validateAnimDataXml`, `validateSpriteSheetDimensions`), `validate-assets.mjs`. | Concluído |
| F12-REQ-02 | Preservação de créditos por sprite/artista (`credits.txt` / `sprites.manifest.json`) e fallback explícito sem alegar animação inexistente.                       | `public/assets/pokemon/manifests/sprites.manifest.json`, `npm run pokemon:assets:validate`.                          | Concluído |
| F12-REQ-03 | Testes unitários offline para XML malformado, aliases `CopyOf`, padding/dimensões inconsistentes, sprite ausente e créditos.                                     | `tools/pokemon/anim-xml-parser.test.mjs` (`4/4` testes aprovados).                                                   | Concluído |
| F12-REQ-04 | **Sprite Lab** (`/dev-tools/sprite-lab`) com espécies/formas/shiny, 4/8 direções, zoom nearest, grade, bbox, pivot, offsets, modo demo original e override JSON. | `src/app/features/sprite-lab/sprite-lab.component.{ts,html,scss}`, validado via Playwright.                          | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-12/sprite-lab-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `node --test tools/pokemon/anim-xml-parser.test.mjs` — **Passou** (`4/4` testes aprovados).
- `npm run pokemon:assets:validate` — **Passou** (`30 catalog species, 30 sprite manifests verified on disk`).
- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`101` arquivos / `0` violações no AST validator; `24` arquivos / `48` testes aprovados no Vitest; `sprite-lab-component` em chunk lazy de `18.07 kB`).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768`, Sprite Lab com sprite real de `#0001 Bulbasaur`, exportação de override JSON e alternância para o Modo Demo Geométrico Original).
