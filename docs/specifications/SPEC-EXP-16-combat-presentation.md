# SPEC-EXP-16 — Combate e Feedback Visual

- **EXP-16-R01..R03:** `combat-resolver.ts` atua como única fonte de verdade para dano, cooldown, efetividade de tipos e eventos de combate; `sprite-animation.controller.ts` resolve animações com fallback explícito (`attack -> Strike -> Charge -> Idle`).
- **EXP-16-R04..R08:** `ProceduralVfxPool` pré-aloca partículas sem alocações por frame, respeita `reducedMotion`, e `ProceduralAudioAdapter` dispara efeitos sonoros somente após gesto do usuário.
