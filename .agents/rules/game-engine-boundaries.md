# Regras: Fronteiras da Game Engine (RULE-ENGINE-001 / 002)

- `src/app/game-engine/{domain,simulation,procedural}/` **NUNCA** importam `@angular/*`, `three`, `dexie` ou APIs de DOM (`window`, `document`).
- `rendering/`, `input/` e `audio/` são adaptadores que consomem `SimulationSnapshot` / `AssetDefinition` sem importar Angular.
- Simulação, geração procedural e regras de combate devem rodar 100% headless em Node/Vitest.
- Determinismo obrigatório: RNG injetável (`RandomStream`), tempo explícito (`Seconds`, `TickCount`), proibido `Math.random()` ou relógio implícito no domínio.
