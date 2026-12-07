# SPEC-ADV-10 — Inventário, Itens e Equipamentos

- **Fase:** `ADV-10` (Fechamento do **Bloco B — Checkpoint 02**)
- **Bloco:** B — Combate, Captura e Progressão
- **Dependências:** `ADV-07`, `ADV-08`, `ADV-09`
- **Status:** Em Implementação

---

## 1. Objetivo

Implementar um sistema transacional de inventário cobrindo itens de captura, consumíveis de cura, berries, pedras evolutivas e itens segurados/equipáveis (`heldItemId`), integrado à `GameplaySessionService`.

## 2. Regras Transacionais

- Nenhuma operação pode deixar quantidades negativas (`consumeInventoryItem` falha atomicamente se saldo insuficiente).
- `useHealingItemOnPokemon` só consome o item se o Pokémon precisar de cura (`hp < maxHp`).
- `equipHeldItemOnPokemon` consome 1 unidade do item equipado e devolve automaticamente o item anteriormente equipado ao inventário.

## 3. Critérios de Aceitação

- Testes unitários em `inventory-rules.spec.ts` cobrindo todas as operações transacionais.
- `GameplaySessionService` persiste `inventory` e consome Pokébolas por tipo selecionado.
- **Checkpoint 02:** `npm run validate` e `npm run test:e2e` passando sem regressões.
