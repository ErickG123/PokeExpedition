---
name: pokemon-data-import
description: >
  Importação incremental e validação offline-first de dados da PokéAPI v2
  para public/game-data/ baseada em manifesto configurável.
---

# Skill: Importação de Dados Pokémon

## 1. Objetivo

Importar e normalizar espécies, atributos, tipos, habilidades, golpes e evoluções da PokéAPI para uso offline.

## 2. Quando utilizar

Ao atualizar o catálogo em `public/game-data/pokemon/target-catalog.manifest.json`.

## 3. Pré-requisitos

- Node.js 24+ e acesso de rede durante a execução do comando CLI.

## 4. Rules relacionadas

- `.agents/rules/pokemon-data-import.md`
- `.agents/rules/pokemon-assets.md`

## 5. Procedimento de execução

1. Edite `public/game-data/pokemon/target-catalog.manifest.json`.
2. Execute `npm run pokemon:import`.
3. Valide com `npm run pokemon:assets:validate`.

## 6. Exemplos corretos

- `tools/pokemon/import-pokeapi.mjs`

## 7. Antipadrões

- Chamar `fetch('https://pokeapi.co/...')` dentro de componentes Angular ou da engine de simulação.

## 8. Validações obrigatórias

- `npm run pokemon:assets:validate`

## 9. Critérios de conclusão

Catálogo normalizado gravado em `public/game-data/` e validado sem erros.
