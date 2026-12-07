# ADV-07 Report — Captura e Recrutamento

- **Fase:** `ADV-07`
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-07.md`](../specifications/advanced-gameplay/SPEC-ADV-07.md)

---

## 1. Alterações Realizadas

1. **Contratos de Captura ([`progression.model.ts`](../../src/app/game-engine/domain/progression/progression.model.ts)):**
   - Adicionado `CaptureBallKind` (`pokeball`, `greatball`, `ultraball`, `masterball`).
   - `CaptureAttemptResult` estendido com `sentToStorage` e `ballUsed`.
2. **Regras de Captura ([`progression-rules.ts`](../../src/app/game-engine/domain/progression/progression-rules.ts)):**
   - `attemptCapture` aplica multiplicadores por tipo de Pokébola (`1.0`, `1.5`, `2.0`, `100`), bônus por status negativo, fator de raridade e retorna `sentToStorage: true` quando `activePartyIds.length >= 3`.
3. **Sessão e Gameplay ([`gameplay-session.service.ts`](../../src/app/core/services/gameplay-session.service.ts), [`play.component.ts`](../../src/app/features/play/play.component.ts), [`play.component.html`](../../src/app/features/play/play.component.html)):**
   - Botão `[B] Ball` (`play-ball-select-btn`) alterna entre `pokeball`, `greatball` e `ultraball`.
   - `captureTarget` envia fator de raridade do alvo e exibe mensagem explícita quando o Pokémon capturado é enviado ao armazenamento.
4. **Testes Unitários ([`progression-rules.spec.ts`](../../src/app/game-engine/domain/progression/progression-rules.spec.ts)):**
   - Novo teste validando multiplicadores de Pokébola, bônus de status, `masterball` garantida e envio ao armazenamento com equipe cheia.

---

## 2. Evidências de Validação

- `npm run validate`: **PASS** (`41` arquivos de teste, `83` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações e `ng build` concluído).
