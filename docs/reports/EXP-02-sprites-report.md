# EXP-02 — Sprites, Pivôs e Animações Report

**Status:** `CONCLUÍDA`  
**Prioridade:** P0  
**Data:** 2026-12-07

## 1. Causa Raiz Encontrada e Correções

- **Sombra Dupla (`EXP-02-R04`):** `ThreeWorldRendererAdapter` instanciava `PokemonSpriteBillboardAdapter` com `castShadow: true`, projetando sombra direcional do plano retangular sobre o disco de sombra radial (`shadowMesh`). Corrigido para `castShadow: false` no billboard, mantendo apenas o disco radial suave aterrado em `y = 0.015`.
- **Flutuação Aparente (`EXP-02-R01..R03`):** `PokemonSpriteBillboardAdapter.applyFrame` usava `mesh.position.y = clampedHeight * 0.5`, ignorando o padding transparente inferior dos sprites PMD. Criado `sprite-anchoring.ts` com `footOffsetRatio` tipado por espécie (`SPECIES_ANCHOR_OVERRIDES`), garantindo que os pés fiquem plantados em `y = 0` em `Idle` e `Walk`, enquanto espécies voadoras (`Zubat #41`, `Magnemite #81`, `Gastly #92`) preservam `levitationOffsetUnits > 0`.
- **Direções Relativas à Câmera & Sprite Lab (`EXP-02-R06`, `EXP-02-R07`):** Adicionado `cameraRelativeVectorToPmdDirection` em `sprite-animation.controller.ts` e integrado `PMD_DIRECTION_NAMES` + `computeSpritePlacement` no `SpriteLabComponent`.

## 2. Entregáveis e Testes

- [SPEC-EXP-02-sprite-anchoring.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/specifications/SPEC-EXP-02-sprite-anchoring.md)
- `src/app/game-engine/rendering/sprite-anchoring.spec.ts`

## 3. Próxima Fase

- **EXP-03 — Câmera, movimentação e controles** (`docs/prompts/v020/EXP-03-camera-controles.md`).
