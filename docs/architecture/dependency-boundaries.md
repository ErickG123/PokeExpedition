# Limites de Dependência — PokéExpedition

```text
Application / Routes (app.ts, app.routes.ts)
        │
        ▼
    Features (src/app/features/*)
        │
        ├──► Shared (src/app/shared/*)
        ├──► Core (src/app/core/*)
        └──► Game Engine Adapters (rendering, input, audio, simulation)
                │
                ▼
         Game Engine Pure Core (domain, simulation, procedural)
```

## Regras Verificadas Automaticamente

1. `shared/` nunca importa de `features/`.
2. `core/` nunca importa de `features/`.
3. `features/<a>/` nunca importa arquivos internos de `features/<b>/` (apenas contratos públicos quando aplicável).
4. `game-engine/{domain,simulation,procedural}/` nunca importam `@angular/*`, `three`, `dexie` ou APIs de DOM.
5. Dependências circulares entre arquivos de `src/app/` são proibidas.
