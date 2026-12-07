# ADV-00 — Baseline e Consolidação das Implementações Anteriores Report

**Status:** `CONCLUÍDA`  
**Data:** 2026-12-07

## 1. Diagnóstico e Verificação da Base Pós-EXP/AUX-05

| Problema Histórico                       | Status Real Observado    | Evidência / Origem                                                                                |
| :--------------------------------------- | :----------------------- | :------------------------------------------------------------------------------------------------ |
| Pokémon selvagens ausentes em `/play`    | **CORRIGIDO E VALIDADO** | `AUX-05` (`spawnPlayerAndWildEntities`, `wildSpriteAdapters`, `01-spawn-wild-pokemon.png`)        |
| Ataques indisponíveis em `/play`         | **CORRIGIDO E VALIDADO** | `AUX-05` (`resolveSpeciesMoveset`, `combat-skill-bar`, `05-attack-execution.png`)                 |
| Colisões inconsistentes (tronco vs copa) | **CORRIGIDO E VALIDADO** | `AUX-05` (`buildWorldCircleColliders`, `resolveEntityCircleMovement`, `circle-collision.spec.ts`) |
| Água pulsando/crescendo na costa         | **CORRIGIDO E VALIDADO** | `AUX-05` (`waterMesh.position.y` estático + UV scroll, `09` vs `10-coast-water-after-10s.png`)    |
| Flutuação e dupla sombra em sprites      | **CORRIGIDO E VALIDADO** | `EXP-02` (`sprite-anchoring.ts`, `castShadow: false` no billboard)                                |
| Divergência seed/hash no World Generator | **CORRIGIDO E VALIDADO** | `EXP-00` (`exportedJson` `computed`, `world-generator.component.spec.ts`)                         |
| Divergência World Generator vs `/play`   | **CORRIGIDO E VALIDADO** | `EXP-01` (`WorldSnapshot` + `WorldSessionService` + `world-coordinates.ts`)                       |
| Interfaces parcialmente traduzidas       | **CORRIGIDO E VALIDADO** | `EXP-13`, `EXP-14`, `EXP-18` (`pt-br.ts`, `en.ts`, `VisualLabComponent`)                          |

## 2. Métricas Reais de Baseline (`v0.3.0` Início)

- **Arquitetura (`npm run architecture:report`):** `143` arquivos analisados, `0` templates/estilos inline, `0` interfaces/types fora de `.model.ts`, `0` dependências circulares, **`0` violações**.
- **Testes de Validador (`npm run architecture:test`):** `5/5` passando.
- **Testes Unitários (`npm test`):** `40` arquivos / `75` testes passando (`npm run validate` pós-`AUX-05`).
- **E2E (`npm run test:e2e`):** `4/4` testes Playwright passando (`360x800`, `768x1024`, `1366x768` e jornada offline zero-rede).
- **Assets (`npm run pokemon:assets:report`):** `30/30` espécies, `1168` arquivos de sprite (`6.92 MB`), `8` arquivos de game-data (`45.7 KB`).
- **Cobertura (`npm run test:coverage`):** **BLOQUEADA** por ausência de `@vitest/coverage-v8` / `@vitest/coverage-istanbul` no ambiente offline (a ser tratada em `ADV-28`).
- **Orçamento CSS (`ng build`):** aviso não bloqueante em `play.component.scss` (`5.20 kB` vs `4.00 kB` budget).

## 3. Próxima Fase

- **ADV-01 — Consolidação do ciclo principal de gameplay** (Bloco A).
