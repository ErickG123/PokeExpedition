# EXP-21 — Release Readiness Report (`v0.2.0-rc.1`)

**Decisão Técnica:** **GO (Release Candidata Técnica Local / Offline-First)**  
**Distribuição Pública de IP de Terceiros:** **NO-GO sem revisão jurídica/atribuição** (assets locais PokéAPI/SpriteCollab exigem verificação de licença/direitos antes de publicação pública aberta).

## 1. Resumo da Evolução `v0.2.0` (`EXP-00` a `EXP-21`)

- **Unificação de Mundo (`EXP-00`, `EXP-01`):** Correção do JSON obsoleto no `WorldGeneratorComponent`, `WorldSnapshot` versionado (`2.0.0`), API pura `world-coordinates.ts`, correção de `pickGroundPoint` e `WorldSessionService` compartilhado com `Preview 3D` / `Testar no Play`.
- **Sprites, Controles & Câmera (`EXP-02`, `EXP-03`):** Ancoragem de pés normalizada (`sprite-anchoring.ts`), remoção da sombra dupla no billboard, `InputController` unificado e joystick virtual touch em safe areas com limpeza em `blur`/`visibilitychange`/`pause`.
- **Terreno, Assets & Biomas (`EXP-04`..`EXP-10`):** Interpolação contínua + ruído `fbm2D` + trilhas `dirt` + micro-textura procedural; pinheiros e árvores multi-lóbulos com raízes; agrupamento macro e clareiras de POIs; cristas orgânicas e cristais emissivos na caverna; declive suave e areia úmida na costa; partículas atmosféricas pooled (`THREE.Points`).
- **Guilda 2.5D, NPCs & UX (`EXP-11`..`EXP-18`):** Praça da Guilda em Three.js explorável com 4 NPCs reais (`Eevee`, `Pikachu`, `Bulbasaur`, `Squirtle`), tecla `E` e diálogos localizados; remoção de copy de protótipo/fase do shell de jogo; troca de líder da equipe na Coleção; localização completa do `VisualLabComponent`.

## 2. Quality Gates Finais

- `npm run validate`: **passou** (`format:check`, `lint`, `typecheck`, `architecture:check` 142 arquivos / 0 violações, `ng test` 38 arquivos / 72 testes, `ng build` Initial `300.10 kB`).
- `npm run architecture:test`: **5/5** passando.
- `npm run pokemon:assets:report`: `30/30` espécies, `1168` arquivos de sprite (`6.92 MB`), `8` arquivos de dados (`45.7 KB`).
- `npm run test:e2e`: **4/4** testes Playwright passando.
- `npm run test:coverage`: bloqueado por ausência de `@vitest/coverage-v8` no ambiente offline.
