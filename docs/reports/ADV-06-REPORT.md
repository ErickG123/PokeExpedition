# ADV-06 Report — Golpes, Habilidades e Efeitos de Status

- **Fase:** `ADV-06`
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-06.md`](../specifications/advanced-gameplay/SPEC-ADV-06.md)

---

## 1. Alterações Realizadas

1. **Contratos de Status e Escudos ([`combat.model.ts`](../../src/app/game-engine/simulation/combat/combat.model.ts)):**
   - Adicionados `StatusEffectKind` (`burn`, `poison`, `paralysis`, `sleep`, `freeze`, `confusion`, `slow`), `ActiveStatusEffect` e `ImportedMoveGameplayOverride`.
   - `CombatActorState` estendido com `statuses` e `shieldHp`.
   - `CombatEvent` estendido com `shield` e `status` + `statusKind`.
2. **Motor de Status e Escudos ([`combat-resolver.ts`](../../src/app/game-engine/simulation/combat/combat-resolver.ts)):**
   - `tickActorStatuses` aplica DoT periódico de `burn` e `poison` e decrementa durações.
   - `applyDamageToActor` absorve dano via `shieldHp`.
   - Bloqueio de ações em `sleep`/`freeze` (com descongelamento por golpe `fire`), falha parcial em `paralysis` e auto-dano em `confusion`, além de penalidade de `attack` físico em `burn` e cooldown aumentado em `paralysis`/`slow`.
3. **Matriz Importado → Gameplay ([`moveset-resolver.ts`](../../src/app/game-engine/simulation/combat/moveset-resolver.ts), [`type-effectiveness.ts`](../../src/app/game-engine/simulation/combat/type-effectiveness.ts)):**
   - Adicionada `IMPORTED_MOVE_STATUS_MATRIX` e `resolveImportedMoveGameplaySpec` ligando golpes importados da PokéAPI a `statusEffect`, `shieldAmount` e `healAmount`.
4. **Testes Unitários ([`combat.spec.ts`](../../src/app/game-engine/simulation/combat/combat.spec.ts), [`moveset-resolver.spec.ts`](../../src/app/game-engine/simulation/combat/moveset-resolver.spec.ts)):**
   - Novos testes validando escudos, `poison` DoT, bloqueio por `sleep` e conversão pela matriz Importado → Gameplay.

---

## 2. Evidências de Validação

- `npm run validate`: **PASS** (`41` arquivos de teste, `82` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações e `ng build` concluído).
