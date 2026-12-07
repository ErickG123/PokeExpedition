# Spawn and Encounters Rule

- Spawns selvagens devem consumir exclusivamente tabelas tipadas por bioma (`BIOME_ENCOUNTER_TABLES`) com espécies e sprites reais do catálogo local.
- Spawns nunca podem ocorrer dentro de água, paredes, troncos, rochas ou abaixo de `minPlayerDistance`.
- Entidades selvagens devem usar o mesmo pipeline `PokemonSpriteBillboardAdapter` (`Idle`/`Walk`, ancoragem de pés, sombra única) que o jogador.
