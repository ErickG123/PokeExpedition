# ADV-04 Report — Movimentação, Formação de Equipes e Checkpoint 01

- **Fase:** `ADV-04` (Fechamento do **Bloco A — Checkpoint 01**)
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-04.md`](../specifications/advanced-gameplay/SPEC-ADV-04.md)

---

## 1. Alterações Realizadas

1. **Contratos de Formação ([`ai-party.model.ts`](../../src/app/game-engine/simulation/ai/ai-party.model.ts)):**
   - Adicionado `PartyFormationMode` (`triangle` | `line` | `free` | `defensive`) e campo opcional `formationMode` em `PartyFormationState`.
2. **Sistema de Formação e Troca de Líder ([`party-formation.system.ts`](../../src/app/game-engine/simulation/ai/party-formation.system.ts)):**
   - Adicionada função pura `setPartyFormationMode` e `computeFormationSlotTarget` para posicionar até 2 seguidores conforme a formação ativa (`triangle`, `line`, `free`, `defensive`), mantendo recuperação de presos (`stuckTicks >= 20` ou `dist > 9`).
3. **Integração em `/play` ([`play.component.ts`](../../src/app/features/play/play.component.ts), [`play.component.html`](../../src/app/features/play/play.component.html)):**
   - `initializePartyFormation` lê `collection.activePartyIds` da `GameplaySessionService` e spawna seguidores em campo com sprites PMD reais.
   - `stepPartyFollowers` atualiza posições dos seguidores no loop de simulação.
   - Controles no HUD e teclado (`[F]` para alternar formação, `[Tab]` ou clique no slot para trocar líder ativo com atualização de sprite e moveset).
4. **Testes Unitários ([`ai-party.spec.ts`](../../src/app/game-engine/simulation/ai/ai-party.spec.ts)):**
   - Novo teste validando posicionamento distinto em `triangle`, `line`, `free` e `defensive`.

---

## 2. Evidências do Checkpoint 01 (`ADV-00`..`ADV-04`)

- `npm run validate`: **PASS** (`41` arquivos de teste, `79` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações, `ng build` concluído).
- `npm run test:e2e`: **PASS** (`4/4` testes Playwright em `1366x768`, `768x1024`, `360x800` e fluxo completo offline/keyboard/modal/i18n).
