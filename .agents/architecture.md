# Regras de Arquitetura e Revisão Modular

## Estrutura de Diretórios

- `src/app/core/` — Serviços singleton, configuração global, i18n, tema e adaptadores de persistência.
- `src/app/shared/` — Componentes, pipes e diretivas reutilizáveis de UI sem estado de domínio.
- `src/app/features/` — Páginas e fluxos lazy-loaded (`menu`, `play`, `lab`, `settings`, etc.).
- `src/app/game-engine/` — Engine de jogo isolada:
  - `domain/` — Contratos `.model.ts`, invariantes e funções puras.
  - `simulation/` — Estado do mundo, ticks, comandos e snapshots.
  - `procedural/` — Geradores determinísticos por seed e receita.
  - `rendering/` — Adaptadores Three.js/WebGL2.
  - `input/` — Adaptadores de teclado/mouse/gamepad.
  - `audio/` — Adaptadores Web Audio procedural.
- `tools/` — Scripts auxiliares e importadores offline (PokéAPI/PMD).
- `public/game-data/` e `public/assets/` — Dados estáticos versionados.

## Dependências Unidirecionais

- `features` -> `shared`, `core`, `game-engine` (via serviços/bridges)
- `core` -> `game-engine/domain` (contratos)
- `game-engine/simulation` -> `game-engine/domain`
- `game-engine/procedural` -> `game-engine/domain`
- `game-engine/rendering` -> `game-engine/domain`, `game-engine/simulation`, `three`
- `domain`, `simulation` e `procedural` **NUNCA** importam `@angular/*`, `three`, `dexie` ou APIs de DOM.

## Critérios de Revisão de Tamanho e Responsabilidade

- Use limites como **critérios de revisão** (sinalizadores de acoplamento), não como divisão artificial de arquivos:
  - Arquivos de domínio/simulação: idealmente <= 250 linhas com responsabilidade única coesa.
  - Componentes Angular: focar apenas em apresentação e ligação de Signals/eventos; lógica de negócio pertence a serviços ou à engine.
  - Funções: pequenas, rasas (early return) e sem duplicação de lógica.
