# ADV-20 — Amizade, Naturezas e Individualidade

- **Bloco:** D — Guilda, Gerenciamento e Idle
- **Dependências:** `ADV-08`, `ADV-19`

## Objetivo

Adicionar naturezas (`PokemonNature`), IVs/atributos individuais determinísticos, progressão de amizade, apelidos editáveis e histórico individual preservados durante toda a vida e evolução do Pokémon.

## Escopo Obrigatório

1. **Contratos e Regras (`src/app/game-engine/domain/progression/`):**
   - `PokemonNature` (bônus +10% / penalidade -10% em atributos), `PokemonIvs` (0..31 determinísticos), `PokemonHistoryEntry` em `.model.ts`.
   - `computeStatForLevel` considerando natureza e IVs.
   - Funções para renomear apelido, registrar marcos no histórico e incrementar amizade (vitórias, berries, expedições), garantindo preservação em `awardXpAndCheckEvolution` e `evolveWithStone`.
2. **Testes e Validação:**
   - Testes unitários validando IVs/natureza no cálculo de stats e preservação integral na evolução, mais `npm run validate`.
