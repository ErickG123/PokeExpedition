# ADV-09 Report — Pokédex, Coleção e Gerenciamento de Equipes

- **Fase:** `ADV-09`
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-09.md`](../specifications/advanced-gameplay/SPEC-ADV-09.md)

---

## 1. Alterações Realizadas

1. **Contratos de Pokédex e Presets ([`progression.model.ts`](../../src/app/game-engine/domain/progression/progression.model.ts)):**
   - `PokedexEntryState` estendido com `seenForms` e `shinyUnlocked`.
   - Adicionados `TeamPreset` e `TeamPresetApplyResult` em `CollectionState`.
2. **Regras de Pokédex, Presets e Bloqueio ([`progression-rules.ts`](../../src/app/game-engine/domain/progression/progression-rules.ts)):**
   - `markPokedexSeen` e `attemptCapture` registram formas vistas e status shiny.
   - `togglePartyMembership` e `applyTeamPreset` bloqueiam atribuição de instâncias ocupadas (`busyInstanceIds`).
   - Adicionados `saveTeamPreset` e `applyTeamPreset`.
3. **Integração em `/collection` ([`collection.component.ts`](../../src/app/features/collection/collection.component.ts)):**
   - `pokedexSummary` inclui contagem de variantes shiny.
   - `toggleParty`, `saveCurrentTeamPreset` e `applyPreset` verificam `idle.reservedInstanceIds` na `GameplaySessionService`.
4. **Testes Unitários ([`progression-rules.spec.ts`](../../src/app/game-engine/domain/progression/progression-rules.spec.ts)):**
   - Novo teste validando `seenForms`, `shinyUnlocked`, `saveTeamPreset`, `applyTeamPreset` e bloqueio de instâncias ocupadas.

---

## 2. Evidências de Validação

- `npm run validate`: **PASS** (`41` arquivos de teste, `85` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações e `ng build` concluído).
