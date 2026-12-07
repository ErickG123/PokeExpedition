# Changelog

## [0.2.0-rc.1] — 2026-12-07

### Added

- `WorldSnapshot` versionado (`2.0.0`), API pura `world-coordinates.ts` e `WorldSessionService` (`EXP-01`).
- `sprite-anchoring.ts` para normalização de pivôs de pés e distinção de espécies voadoras (`EXP-02`).
- `InputController` puro com yaw da câmera, joystick virtual por Pointer Events e limpeza em `blur`/`visibilitychange`/`pause` (`EXP-03`).
- `GUILD_NPCS` e `findNearestInteractableNpc` integrados à praça 2.5D explorável em Three.js na `/guild` (`EXP-11`, `EXP-12`).
- `setPartyLeader` em `CollectionComponent` (`EXP-15`).
- Botão `Restaurar Padrão` e telemetria localizada no `VisualLabComponent` (`EXP-10`, `EXP-18`).

### Changed

- `WorldGeneratorComponent` agora sincroniza `exportedJson` reativamente via `computed` e limpa `inspectedSummary` em regenerações (`EXP-00`).
- `PokemonSpriteBillboardAdapter` desabilita `castShadow` no plano para eliminar dupla sombra (`EXP-02`).
- `terrain-generator.ts` e `ThreeWorldRendererAdapter` com interpolação contínua de altura, ruído `fbm2D`, trilhas `dirt`, micro-textura procedural, cristas orgânicas na caverna, cristais emissivos, areia úmida na costa e partículas atmosféricas pooled (`EXP-04`..`EXP-10`).
- Copy do shell, menu e HUD atualizada para `v0.2.0 — RPG 2.5D` em PT-BR e EN (`EXP-13`, `EXP-14`).
