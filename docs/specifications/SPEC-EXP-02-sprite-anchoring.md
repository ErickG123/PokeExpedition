# SPEC-EXP-02 — Sprites, Pivôs, Ancoragem e Sombras

## 1. Requisitos Rastreáveis

- **EXP-02-R01..R03:** Separar contato físico no terreno (`y = 0`), `footOffsetRatio` (padding transparente inferior dos frames PMD), `levitationOffsetUnits` (voadores intencionais como Zubat/Magnemite/Gastly) e escala normalizada em `sprite-anchoring.ts` / `sprite-anchoring.model.ts`.
- **EXP-02-R04:** Eliminar dupla sombra em `PokemonSpriteBillboardAdapter` + `ThreeWorldRendererAdapter`: desabilitar `castShadow` no plano do billboard (`castShadow: false`) e manter exclusivamente o disco radial suave de contato (`shadowY = 0.015`).
- **EXP-02-R05..R06:** Preservar `NearestFilter`, proporções nativas, transparência e adicionar `cameraRelativeVectorToPmdDirection` em `sprite-animation.controller.ts`.
- **EXP-02-R07:** `SpriteLabComponent` usa `computeSpritePlacement`, `resolveSpriteAnchorOverride` e `PMD_DIRECTION_NAMES`.

## 2. Gate de Aceite

- Charmander e starters terrestres ancorados em `y = 0` sem salto de altura entre `Idle` e `Walk`.
- Ausência de sombra dupla.
- Distinção explícita entre espécies terrestres (`levitationOffsetUnits = 0`) e voadoras (`> 0`).
