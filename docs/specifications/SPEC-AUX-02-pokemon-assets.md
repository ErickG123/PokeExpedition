# SPEC-AUX-02 — Importação Real de Assets Pokémon e Integração ao Gameplay

## 1. Objetivo

Implementar a importação real, reprodutível e offline-first das 30 espécies configuradas em `public/game-data/pokemon/target-catalog.manifest.json` a partir da **PokéAPI v2** e do **PMDCollab SpriteCollab**, com normalização de dados, parsing real de `AnimData.xml`, preservação de créditos/proveniência, controlador de animações com fallback explícito, resolvedor central de assets, **Sprite Lab** funcional em `/dev-tools/sprite-lab`, seleção de Pokémon inicial (Bulbasaur, Charmander, Squirtle) e integração jogável com sprites animados no cenário procedural de floresta em `/play`.

## 2. Requisitos Numerados

- **AUX02-REQ-01:** Manifesto configurável de 30 espécies (`target-catalog.manifest.json`) + importador PokéAPI (`tools/pokemon/import-pokeapi.mjs`) gerando dados normalizados em `public/game-data/{pokemon,moves,types,abilities,evolutions}/`.
- **AUX02-REQ-02:** Importador PMD SpriteCollab (`tools/pokemon/import-sprites.mjs`) baixando `AnimData.xml`, spritesheets (`Idle`, `Walk`, `Attack`, `Hurt`, `Sleep`, `Faint`, `Charge`, `Victory`, etc. quando disponíveis), shiny (quando disponível), retratos (`Normal.png`), créditos (`credit_names.txt`) e gerando manifestos normalizados em `public/assets/pokemon/manifests/`.
- **AUX02-REQ-03:** Comandos npm idempotentes com cache e controle de concorrência (`pokemon:import`, `pokemon:sprites:import`, `pokemon:assets:validate`, `pokemon:assets:update`, `pokemon:assets:report`, `pokemon:bootstrap`).
- **AUX02-REQ-04:** Resolvedor central de assets (`PokemonAssetResolverService`) e controlador de animações puro (`sprite-animation.controller.ts`) com política explícita de fallback.
- **AUX02-REQ-05:** **Sprite Lab** (`/dev-tools/sprite-lab`) utilizando os sprites reais importados com seleção de espécie, forma/shiny, animação, direção, Play/Pause, frame-a-frame, velocidade, zoom, grade, bounding box, pivô, offsets, créditos e diagnóstico de animações ausentes.
- **AUX02-REQ-06:** Integração Three.js billboard ortográfica (`NearestFilter`, transparência, âncora nos pés, escala proporcional, orientação por movimento, cache de texturas/materiais) + seleção de inicial (Bulbasaur, Charmander, Squirtle) + cenário procedural de floresta em `/play` com árvores, pedras, vegetação, caminhos, colisões e movimento multi-direcional animado (Idle/Walk).
