# ADV-21 — Economia, Lojas e Crafting (`Checkpoint 04`)

- **Bloco:** D — Guilda, Gerenciamento e Idle (**Fechamento do Checkpoint 04**)
- **Dependências:** `ADV-10`, `ADV-17`

## Objetivo

Implementar economia interna balanceada com catálogo de loja (compra/venda), receitas de crafting usando recursos produzidos na Guilda/masmorras e ledger econômico auditável.

## Escopo Obrigatório

1. **Motor Econômico (`src/app/game-engine/domain/economy/`):**
   - `ShopOffer`, `CraftingRecipe`, `EconomyLedgerEntry` em `.model.ts`.
   - Operações transacionais de compra (`buyShopItem`), venda (`sellInventoryItem`) e criação (`craftRecipe`) com guarda de saldo/materiais.
2. **UI na Guilda + Checkpoint 04:**
   - Painel de Loja e Crafting integrado à Guilda (`/guild`).
   - Executar `npm run validate` e `npm run test:e2e`, registrar `ADV-21-REPORT.md` e atualizar o roadmap.
