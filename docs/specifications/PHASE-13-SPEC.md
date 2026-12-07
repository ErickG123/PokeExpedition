# Especificação da Fase 13 — Personagens 2.5D, Controles e Colisão

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0002, ADR-0005, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Integrar movimentação 2.5D completa com colisão contra grid navegável e obstáculos procedurais (deslizamento por eixo, bloqueio de água/paredes, altura ancorada no terreno), navegação _click-to-move_ via A* com replanejamento automático, filtragem segura de teclado (WASD/setas com normalização diagonal e proteção contra captura em inputs/modais), minimapa e câmera _follow_ estável no mundo procedural real (`/play`).

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| F13-REQ-01 | **Colisão Grid + Deslizamento:** `resolveGridMovementWithSliding` valida raio circular contra tiles não navegáveis/água e obstáculos sólidos, permitindo deslizamento suave em paredes e cantos. |
| F13-REQ-02 | **Click-to-Move & Replanejamento:** `computeClickToMoveStep` converte ponto clicado no mundo em rota A* no `WorldGrid` e replaneja se um obstáculo bloquear o segmento.                          |
| F13-REQ-03 | **Input Seguro & Rebind:** `InputBindingProfile` + `resolveMovementVector` suportam WASD/setas, normalização diagonal e bloqueio de captura quando o foco está em inputs/modais.                 |
| F13-REQ-04 | **Integração Real em `/play`:** Mundo procedural (`composeWorld`), spawn seguro, sprite 2.5D ancorado ao terreno (`sampleTerrainHeight`), click-to-move, debug collider e minimapa HUD.          |
| F13-REQ-05 | **Testes Determinísticos:** Testar 8 direções, paredes, água, cantos, delta extremo e mudança/replanejamento de rota em Vitest e Playwright.                                                     |

## 3. Critérios de Aceite (Gate)

1. Jogador percorre mapa procedural, respeita água/obstáculos com deslizamento, sprite permanece ancorado no terreno e câmera segue suavemente.
2. `npm run validate` e `npm run test:e2e` passam integralmente com evidência em `docs/reports/PHASE-13-REPORT.md`.
