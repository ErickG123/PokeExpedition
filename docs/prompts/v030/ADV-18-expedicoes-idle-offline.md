# ADV-18 — Expedições Idle e Progresso Offline

- **Bloco:** D — Guilda, Gerenciamento e Idle
- **Dependências:** `ADV-16`, `ADV-17`

## Objetivo

Expandir o sistema de expedições idle para suportar múltiplos slots simultâneos, cálculo offline por timestamps persistidos com teto de 8 horas (`28800s`), proteção básica contra conflito multi-aba e claim idempotente.

## Escopo Obrigatório

1. **Motor Idle Multi-Slot (`src/app/game-engine/domain/idle/`):**
   - Suporte a múltiplos slots simultâneos conforme nível da Estação Idle.
   - Cálculo offline determinístico respeitando `maxOfflineCapSeconds = 28800` (8h), `claimedTransactionIds` idempotente e liberação correta de `reservedInstanceIds`.
2. **Proteção Multi-Aba (`src/app/core/services/`):**
   - Lock/reconciliação com `BroadcastChannel` ou `storage` event + revisionToken do `SaveGameService` para evitar duplicação de recompensas entre abas.
3. **Testes e Validação:**
   - Testes de cap 8h, claim idempotente, multi-slot e `npm run validate`.
