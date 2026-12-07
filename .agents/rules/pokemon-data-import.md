# Regras: Importação de Dados Pokémon (PokéAPI)

- A importação ocorre apenas via CLI (`npm run pokemon:import` / `pokemon:bootstrap`), nunca durante `npm install`, `npm run build` ou gameplay.
- O importador deve ser idempotente, usar cache local, limitar concorrência e validar esquema antes de gravar em `public/game-data/`.
