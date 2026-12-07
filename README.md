# PokéExpedition

Aplicação web offline-first de exploração e expedições procedurais construída com **Angular 22** (standalone, zoneless, Signals), **TypeScript estrito**, **Three.js** (adaptador 2.5D ortográfico) e **Dexie/IndexedDB**.

## Requisitos e Instalação

- Node.js 22+ / npm 11+
- Instalação reproduzível:
  ```bash
  npm ci
  ```

## Comandos Principais

- `npm start` — Inicia o servidor de desenvolvimento (`http://localhost:4200`)
- `npm run validate` — Executa `format:check`, `lint`, `typecheck`, `architecture:check` (`ARCH-001`..`015`), `test` (Vitest) e `build`
- `npm run test:e2e` — Executa a suíte E2E e acessibilidade/responsividade no Playwright
- `npm run architecture:test` — Executa os testes unitários do validador AST
- `npm run pokemon:import -- --offline` — Revalida/gera catálogo local usando cache em `.cache/pokeapi`
- `npm run pokemon:assets:validate` — Valida integridade de `catalog.json` e `sprites.manifest.json` em disco

## Arquitetura e Rotas

- `src/app/core/` — Preferências, i18n (`pt-BR`/`en`), persistência Dexie/IndexedDB e resolvedor de assets.
- `src/app/shared/` — Componentes reutilizáveis sem acoplamento a features.
- `src/app/features/` — Rotas lazy-loaded:
  - `/menu`, `/play`, `/collection`, `/saves`, `/guild`, `/settings`
  - `/dev-tools`: `design-system`, `texture-lab`, `asset-generator`, `biome-editor`, `world-generator`, `performance-lab`, `catalog-inspector`, `sprite-lab`, `ai-arena`, `battle-sandbox`
- `src/app/game-engine/` — Engine pura (`domain`, `simulation`, `procedural`, `input`, `audio`, `rendering`).

## Controles no `/play`

- **Movimento:** `WASD` ou Setas direcionais (com deslizamento em obstáculos e bloqueio de água) ou clique no chão (_click-to-move_ via A\*).
- **Câmera / HUD:** Botões de Zoom, Debug Grid e Pausa.

## Backup de Saves e Limites

- Os saves são armazenados localmente no navegador via **IndexedDB (Dexie)** com fallback automático temporário em memória caso o navegador bloqueie storage persistente.
- Utilize a tela `/saves` para exportar/importar backups JSON com validação de checksum e esquema.
- Assets de Pokémon importados de terceiros (PokéAPI / PMDCollab SpriteCollab) preservam créditos em `public/assets/pokemon/manifests/sprites.manifest.json` e não substituem direitos de propriedade intelectual; o modo demo geométrico funciona de forma independente.

## Matriz de Rastreabilidade e Relatórios

- Consulte [docs/TRACEABILITY-MATRIX.md](docs/TRACEABILITY-MATRIX.md) e [docs/reports/PHASE-21-REPORT.md](docs/reports/PHASE-21-REPORT.md).
