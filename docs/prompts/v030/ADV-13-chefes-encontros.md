# ADV-13 — Chefes e Encontros Especiais

- **Bloco:** C — Mundo, Exploração e Conteúdo
- **Dependências:** `ADV-12`

## Objetivo

Implementar pelo menos 1 encontro de chefe completo para cada uma das 3 regiões iniciais (`Floresta Esmeralda`, `Caverna Cristalina`, `Costa Azul`), com ataques telegrafados, mudança de fase por percentual de HP, imunidades/resistências e recompensas únicas.

## Escopo Obrigatório

1. **Definições e IA de Chefe (`src/app/game-engine/simulation/combat/` & `ai/`):**
   - `BossEncounterSpec`, `BossPhaseRule`, `BossTelegraphPattern` em `.model.ts`.
   - Transição de fase por limiar de HP (ex.: `< 60%`, `< 30%`) alterando cadência, AoE telegrafada e invocação/enrage controlado.
2. **Integração no Andar Final de `/play`:**
   - Barra dedicada de HP do Chefe no HUD, avisos visuais de telegraph e registro da vitória no save (desbloqueando a próxima região).
3. **Testes e Validação:**
   - Testes unitários validando transições de fase por HP, telegraphs e desbloqueio de recompensas/região, mais `npm run validate`.
