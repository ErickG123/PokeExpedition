# ADV-08 Report — Experiência, Atributos e Evolução

- **Fase:** `ADV-08`
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-08.md`](../specifications/advanced-gameplay/SPEC-ADV-08.md)

---

## 1. Alterações Realizadas

1. **Contratos de Progressão e Evolução ([`progression.model.ts`](../../src/app/game-engine/domain/progression/progression.model.ts), [`pokemon-catalog.model.ts`](../../src/app/game-engine/domain/models/pokemon-catalog.model.ts)):**
   - `PokemonInstance` estendido com `nickname`, `moveIds` e `friendship`.
   - Adicionado `MoveLearnResult` e `item?: string | null` em `PokemonEvolutionLink`.
2. **Regras de Atributos, Golpes e Evolução ([`progression-rules.ts`](../../src/app/game-engine/domain/progression/progression-rules.ts)):**
   - `recalculatePokemonStats` recalcula HP/ataque/defesa/velocidade preservando delta proporcional de HP.
   - `learnOrReplaceMove` permite aprender até 4 golpes e substituir por slot (`0..3`).
   - `evolveWithStone` aplica evolução `use-item` preservando integralmente identidade individual (`instanceId`, `shiny`, `origin`, `capturedAtTick`, `nickname`, `friendship`, `moveIds`).
3. **Testes Unitários ([`progression-rules.spec.ts`](../../src/app/game-engine/domain/progression/progression-rules.spec.ts)):**
   - Novo teste validando aprendizado/substituição de golpes e evolução por pedra (`thunder-stone`) com preservação completa de identidade.

---

## 2. Evidências de Validação

- `npm run validate`: **PASS** (`41` arquivos de teste, `84` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações e `ng build` concluído).
