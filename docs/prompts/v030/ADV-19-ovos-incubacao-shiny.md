# ADV-19 — Ovos, Incubação e Variantes Shiny

- **Bloco:** D — Guilda, Gerenciamento e Idle
- **Dependências:** `ADV-17`, `ADV-18`

## Objetivo

Implementar obtenção de ovos em expedições/missões, incubação por progresso (tempo/passos/expedições), chocagem única determinística e suporte completo a variantes shiny com assets reais importados.

## Escopo Obrigatório

1. **Contratos e Regras de Ovos (`src/app/game-engine/domain/progression/`):**
   - `PokemonEggState`, `IncubatorSlot` em `.model.ts`.
   - Progresso determinístico de incubação e chocagem idempotente (`hatched: true`), gerando `PokemonInstance` (`origin: 'egg'`) com chance configurada de `shiny: true`.
2. **Renderização e UI:**
   - Exibir indicador/filtro shiny na Coleção/Pokédex e garantir que `PokemonAssetResolverService` resolva sprites/retratos shiny quando disponíveis (ou fallback explícito).
3. **Testes e Validação:**
   - Testes unitários de incubação, chocagem única e shiny + `npm run validate`.
