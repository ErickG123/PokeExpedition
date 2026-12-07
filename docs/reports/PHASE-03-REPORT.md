# Relatório da Fase 03 — Renderer Three.js e Câmera Ortográfica

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                                                                            | Evidência                                                                                             | Status    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------- |
| F03-REQ-01 | Contratos de renderização (`rendering.model.ts`), presets de qualidade e matemática pura de câmera/coordenadas (`camera-math.ts`).                                                                   | `src/app/game-engine/rendering/{rendering.model,camera-math,camera-math.spec}.ts`                     | Concluído |
| F03-REQ-02 | `ResourceCache` com _ownership/refcount_ e `dispose()` ao atingir 0.                                                                                                                                 | `src/app/game-engine/rendering/{resource-cache,resource-cache.spec}.ts`                               | Concluído |
| F03-REQ-03 | `ThreeWorldRendererAdapter` (`WebGLRenderer`, `OrthographicCamera` 3/4, iluminação, 3 entidades geométricas, interpolação, _raycast_, debug helpers, métricas e _context lost/restored_ + fallback). | `src/app/game-engine/rendering/three-world-renderer.adapter.ts`                                       | Concluído |
| F03-REQ-04 | Integração em `/play` com zoom, grade debug, pausa/retomada, clique no chão e teardown limpo ao trocar de rota.                                                                                      | `src/app/features/play/play.component.{ts,html,scss}`, validado via Playwright (`e2e/shell.spec.ts`). | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-03/scene-1366x768.png`
- `docs/reports/assets/phase-03/scene-360x800.png`

## 3. Decisões e Isolamento

- Three.js é carregado exclusivamente no chunk lazy de `/play` (`play-component`), mantendo o bundle inicial enxuto (`282.31 kB`).
- As métricas de renderização (FPS, draw calls, triângulos) são lidas em intervalo de `500 ms` (2 Hz) para evitar atualizações Angular a cada frame.

## 4. Comandos Executados e Resultados Reais

- `npm run lint` (`eslint .`) — **Passou** (0 erros).
- `npm run format:check` (`prettier --check .`) — **Passou**.
- `npm run typecheck` (`tsc -b --noEmit`) — **Passou**.
- `npm test` (`ng test --watch=false`, Vitest v5.1.2) — **Passou** (11 arquivos, 21 testes).
- `npm run build` (`ng build`) — **Passou** (bundle inicial `282.31 kB`, `play-component` lazy com Three.js).
- `npm run test:e2e` (`playwright test`) — **Passou** (4/4 testes em Chromium: cena WebGL visível, zoom, grade debug, pausa/retomada, saída e reentrada em `/play` sem erros de console, screenshots desktop e mobile).

## 5. Limitações Conhecidas

- Nesta fase, o chão e as 3 entidades usam geometrias e materiais básicos; texturas procedurais e biomas entram nas Fases 04–08.
