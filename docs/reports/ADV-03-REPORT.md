# ADV-03 Report — Inteligência Artificial Avançada

- **Fase:** `ADV-03`
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-03.md`](../specifications/advanced-gameplay/SPEC-ADV-03.md)

---

## 1. Alterações Realizadas

1. **Contratos de IA ([`ai-party.model.ts`](../../src/app/game-engine/simulation/ai/ai-party.model.ts)):**
   - Adicionado `AiBehaviorProfile` (`pacific`, `aggressive`, `territorial`, `timid`, `protector`).
   - `AiBehaviorState` expandido com `patrol`, `flee` e `follow_leader`.
   - `WildActorState` estendido com `profile` e `patrolPhaseTicks`.
2. **Máquina de Estados e Perfis ([`wild-ai.system.ts`](../../src/app/game-engine/simulation/ai/wild-ai.system.ts)):**
   - `resolveAiProfileForDex` mapeia espécies do catálogo para seus perfis comportamentais.
   - `resolveNextAiState` implementa transições diferenciadas para cada perfil (patrulha orgânica ao redor de `homePosition`, fuga imediata para tímidos, fuga ao sofrer dano para pacíficos, proteção/acompanhamento de grupo para protetores).
   - Orçamento de pathfinding (`maxPathRequestsPerTick`) estritamente respeitado por tick.
3. **Integração com Spawner ([`encounter-spawner.ts`](../../src/app/game-engine/simulation/ai/encounter-spawner.ts)):**
   - `buildWildActor` atribui `profile` e `patrolPhaseTicks` escalonados no spawn inicial e no respawn.
4. **Testes Unitários ([`ai-party.spec.ts`](../../src/app/game-engine/simulation/ai/ai-party.spec.ts)):**
   - Novo teste cobrindo `pacific`, `timid`, `aggressive`, `protector`, `patrol`, `flee`, `follow_leader` e o limite de `maxPathRequestsPerTick`.

---

## 2. Evidências de Validação

- `npm run validate`: **PASS** (`41` arquivos de teste, `78` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações e `ng build` concluído).
