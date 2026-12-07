# ADV-05 Report — Sistema Avançado de Combate

- **Fase:** `ADV-05`
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-05.md`](../specifications/advanced-gameplay/SPEC-ADV-05.md)

---

## 1. Alterações Realizadas

1. **Contratos de Combate ([`combat.model.ts`](../../src/app/game-engine/simulation/combat/combat.model.ts)):**
   - Adicionados `AutoCombatMode` (`off` | `auto_attack` | `auto_skills`) e `CombatDamageResult` (`damage`, `effectiveness`, `isCrit`, `evaded`).
   - `CuratedMoveSpec` estendido com `critRate` e `accuracy`.
   - `CombatEvent` estendido com `'miss'`, `isCrit` e `evaded`.
2. **Resolvedor Determinístico ([`combat-resolver.ts`](../../src/app/game-engine/simulation/combat/combat-resolver.ts)):**
   - `computeCombatDamage` aplica cálculo de precisão/evasão por velocidade e acertos críticos (`1.5x`).
   - `resolveAndApplyHit` centraliza a aplicação de dano/esquiva/crítico para golpes `melee`, `area` (telegraphs) e `projectile`.
   - `buildAutoCombatCommands` gera comandos determinísticos de `auto_attack` e `auto_skills` dentro de `stepCombatArena`.
3. **Integração em `/play` ([`play.component.ts`](../../src/app/features/play/play.component.ts), [`play.component.html`](../../src/app/features/play/play.component.html)):**
   - Botão `[X] Auto` (`play-autocombat-btn`) alterna entre `off`, `auto_attack` e `auto_skills`, executando golpes em alcance automaticamente no loop.
   - Feedback de combate exibe `CRÍTICO!` e `esquivou!`.
4. **Testes Unitários ([`combat.spec.ts`](../../src/app/game-engine/simulation/combat/combat.spec.ts)):**
   - Novo teste cobrindo acertos críticos, esquivas (`evaded: true`) e resolução completa via `autoCombatMode: 'auto_skills'`.

---

## 2. Evidências de Validação

- `npm run validate`: **PASS** (`41` arquivos de teste, `80` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações e `ng build` concluído).
