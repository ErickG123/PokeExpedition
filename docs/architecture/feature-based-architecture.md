# Arquitetura Feature-Based — PokéExpedition

O frontend Angular 22 segue organização por contexto funcional (`feature-first`) em `src/app/`:

- `src/app/core/`: infraestrutura transversal (preferências, adaptadores de armazenamento, i18n/Transloco, disponibilidade de save). Não contém regras de Pokémon, combate ou expedição.
- `src/app/shared/`: componentes e serviços genéricos reutilizáveis (`app-icon`, `modal-dialog`, `toast-container`, `breadcrumbs`, `state-panel`, `unavailable-notice`, `ToastService`). Não depende de `features/`.
- `src/app/features/`: páginas e fluxos lazy-loaded (`menu`, `play`, `dev-tools`, `design-system`, `settings` e futuras features como `battle`, `guild`, `pokedex`).
- `src/app/game-engine/`: engine pura desacoplada do Angular (`domain`, `simulation`, `procedural`, `rendering`, `input`, `audio`).
