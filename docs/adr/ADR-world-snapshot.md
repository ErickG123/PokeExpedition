# ADR — WorldSnapshot Canônico e API Pura de Coordenadas

- **Status:** Aceita
- **Contexto:** `camera-math.ts` possuía `worldToGrid` sem offset de centro (`-grid.width / 2`), causando divergência em `ThreeWorldRendererAdapter.pickGroundPoint` frente a `grid-collision.ts`, enquanto `VisualLabComponent` e `PlayComponent` invocavam `composeWorld` isoladamente.
- **Decisão:**
  1. Introduzir `WorldSnapshot` em `world-generator.model.ts` e `createWorldSnapshot` / `composeWorldSnapshot` em `world-snapshot.ts`, separando `logicalHash` de `visualProfileHash`.
  2. Centralizar conversão pura grid↔world e amostragem de altura em `world-coordinates.ts` e corrigir `ThreeWorldRendererAdapter.pickGroundPoint`.
  3. Unificar o estado ativo entre `/play`, `WorldGeneratorComponent` e `VisualLabComponent` via `WorldSessionService` com query params (`seed`, `biome`, `preview=1`) sem alterar saves.
- **Consequências:** Zero mapas paralelos silenciosos; compatibilidade preservada com `WorldDescriptor` e saves existentes.
