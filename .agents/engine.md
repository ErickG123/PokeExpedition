# Regras da Engine Pura & Assets Procedurais

- **Independência:** `src/app/game-engine/domain`, `simulation` e `procedural` não importam Angular, Three.js, DOM (`window`, `document`) nem IndexedDB/Dexie.
- **Determinismo:**
  - Tempo explícito em segundos (`Seconds`) e ticks (`TickCount`).
  - RNG sempre injetável (`RandomStream`) inicializado por `SeedValue`.
  - Proibido `Math.random()`, `Date.now()` ou `performance.now()` em código determinístico.
- **Renderização Única:** Three.js (WebGL2 com fallback explícito) é a única engine de renderização. Proibido Phaser, PixiJS ou múltiplas engines simultâneas. Three.js nunca é a fonte de verdade do mundo.
- **Cenários 100% Procedurais:** Nenhuma textura, sprite, modelo ou tile externo obrigatório para cenários. Tudo deve funcionar offline com geometria/texturas geradas por código.
- **Dados Importados:** PokéAPI e PMD SpriteCollab são adaptadores opcionais com validação de licenças, créditos e proveniência.
