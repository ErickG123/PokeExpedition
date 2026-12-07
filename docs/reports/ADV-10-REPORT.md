# ADV-10 Report — Inventário, Itens, Equipamentos e Checkpoint 02

- **Fase:** `ADV-10` (Fechamento do **Bloco B — Checkpoint 02**)
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-10.md`](../specifications/advanced-gameplay/SPEC-ADV-10.md)

---

## 1. Alterações Realizadas

1. **Contratos de Inventário ([`inventory.model.ts`](../../src/app/game-engine/domain/inventory/inventory.model.ts), [`progression.model.ts`](../../src/app/game-engine/domain/progression/progression.model.ts), [`gameplay-session.model.ts`](../../src/app/core/models/gameplay-session.model.ts)):**
   - Adicionados `ItemCategory`, `ItemDefinition`, `InventoryState`, `InventoryTransactionResult` e `PokemonItemUseResult`.
   - `PokemonInstance` estendido com `heldItemId` e `GameplaySessionState` com `inventory`.
2. **Regras Transacionais ([`inventory-rules.ts`](../../src/app/game-engine/domain/inventory/inventory-rules.ts)):**
   - Catálogo `ITEM_CATALOG` com itens de captura, consumíveis (`potion`, `super-potion`), berries (`oran-berry`, `sitrus-berry`), pedras evolutivas (`fire-stone`, `water-stone`, `thunder-stone`, `leaf-stone`) e equipamentos (`power-band`, `iron-vest`, `lucky-charm`).
   - Operações transacionais `addInventoryItem`, `consumeInventoryItem`, `useHealingItemOnPokemon`, `equipHeldItemOnPokemon` e `unequipHeldItemFromPokemon`.
3. **Integração na Sessão ([`gameplay-session.service.ts`](../../src/app/core/services/gameplay-session.service.ts)):**
   - `inventory` inicializado com `createStarterInventory()` e decremento transacional por tipo de bola em `recordWildCapture`.
4. **Testes Unitários ([`inventory-rules.spec.ts`](../../src/app/game-engine/domain/inventory/inventory-rules.spec.ts)):**
   - Novos testes validando guarda contra saldo negativo, cura por berries/poções e troca transacional de itens equipados.

---

## 2. Evidências do Checkpoint 02 (`ADV-05`..`ADV-10`)

- `npm run validate`: **PASS** (`42` arquivos de teste, `87` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações, `ng build` concluído).
- `npm run test:e2e`: **PASS** (`4/4` testes Playwright em `360x800`, `768x1024`, `1366x768` e fluxo offline/keyboard/modal/i18n).
