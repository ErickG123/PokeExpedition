# Relatório da Fase 02 — Engine Pura, Relógio e Contratos

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                            | Evidência                                                                                            | Status    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------- |
| F02-REQ-01 | Contratos de domínio em `.model.ts`: `WorldState`, `Position`, `Transform`, `Collider`, `InputCommand`, `GameEvent`, `SimulationSnapshot` e `ports`. | `src/app/game-engine/domain/models/{world,commands,events,ports}.model.ts`                           | Concluído |
| F02-REQ-02 | PRNG 32-bit (`Mulberry32`), normalização de seed, derivação de streams e serialização/hash estável com ordenação de entidades.                       | `mulberry32.ts`, `snapshot-hash.ts` (`canonicalStringify`, `hashSimulationSnapshot`)                 | Concluído |
| F02-REQ-03 | Relógio _fixed timestep_ (`1/60 s`), acumulador, limite de _catch-up_, interpolação visual e `pause()`/`resume()` idempotentes.                      | `fixed-timestep-clock.ts`, `simulation-engine.ts`                                                    | Concluído |
| F02-REQ-04 | Pipeline ordenado de sistemas (`input -> movement -> collision -> ai -> combat -> events`) e eventos tipados.                                        | `src/app/game-engine/simulation/systems/{pipeline,input.system,movement.system,collision.system}.ts` | Concluído |
| F02-REQ-05 | Adaptador de loop único (`requestAnimationFrame` + `visibilitychange` + `dispose`) fora da camada pura.                                              | `src/app/game-engine/rendering/animation-frame-loop.adapter.ts`                                      | Concluído |
| F02-REQ-06 | Harness headless e testes de replay de 600 ticks, `dt` irregular, `dt` extremo, pausa e reset em Node (Vitest).                                      | `simulation-engine.spec.ts`, `mulberry32.spec.ts`, `animation-frame-loop.adapter.spec.ts`            | Concluído |

## 2. Decisões Documentadas

- **ADR-0007 (`docs/adr/ADR-0007-lightweight-entity-composition.md`):** Composição leve de entidades (`EntityRecord` em `WorldState` com `entityOrder` ordenada por `EntityId`) em vez de biblioteca ECS externa, garantindo serialização trivial e determinismo.
- **Isolamento do loop RAF:** `AnimationFrameLoopAdapter` foi alocado em `game-engine/rendering/` mantendo `domain/` e `simulation/` 100% livres de referências a DOM/browser.

## 3. Comandos Executados e Resultados Reais

- `npm run lint` (`eslint .`) — **Passou** (0 erros; regras de fronteira em `domain`/`simulation`/`procedural` verificadas).
- `npm run format:check` (`prettier --check .`) — **Passou**.
- `npm run typecheck` (`tsc -b --noEmit`) — **Passou**.
- `npm test` (`ng test --watch=false`, Vitest v5.1.2) — **Passou** (9 arquivos de teste, 17 testes aprovados, incluindo replay headless de 600 ticks, `dt` irregular, `dt` extremo de `10 s` limitado por _catch-up_, pausa idempotente e loop único).
- `npm run build` (`ng build`) — **Passou** (bundle inicial `281.93 kB`).

## 4. Limitações Conhecidas

- Sistemas `aiSystem`, `combatSystem` e `eventSystem` atuam como estágios ordenados prontos para as Fases 14–15, sem lógica de IA ou combate nesta fase.
