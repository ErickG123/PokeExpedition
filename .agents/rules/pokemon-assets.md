# Regras: Assets Pokémon

- O catálogo alvo é definido em `public/game-data/pokemon/target-catalog.manifest.json` (sem IDs fixos espalhados pelo código).
- Durante o gameplay em runtime, é proibido fazer requisições à PokéAPI ou ao GitHub/SpriteCollab; todos os dados e sprites devem ser carregados dos arquivos locais em `public/game-data/` e `public/assets/pokemon/`.
- Assets ausentes ou inválidos devem ser diagnosticados explicitamente; não substituir silenciosamente Pokémon importados por placeholders geométricos.
