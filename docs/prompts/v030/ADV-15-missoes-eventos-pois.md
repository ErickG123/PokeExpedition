# ADV-15 — Missões, Eventos e Pontos de Interesse (`Checkpoint 03`)

- **Bloco:** C — Mundo, Exploração e Conteúdo (**Fechamento do Checkpoint 03**)
- **Dependências:** `ADV-11`..`ADV-14`

## Objetivo

Implementar sistema de missões orientado a dados (diárias/história/caça/exploração) e POIs interativos procedurais em campo (fontes de cura, altares de bênção, depósitos de suprimento e eventos).

## Escopo Obrigatório

1. **Motor de Missões (`src/app/game-engine/domain/quests/`):**
   - `QuestDefinition`, `QuestProgressState`, `QuestReward` em `.model.ts`.
   - Progresso automático ao derrotar selvagens, capturar espécies, concluir andares e derrotar chefes, com claim idempotente de recompensas.
2. **POIs Interativos em `/play`:**
   - Interação contextual (`[E]` ou botão no HUD) ao se aproximar de Fonte de Cura (restaura HP), Altar (concede buff temporário) ou Depósito (entrega itens).
3. **Checkpoint 03:**
   - Executar `npm run validate` e `npm run test:e2e`, registrar `ADV-15-REPORT.md` e atualizar o roadmap.
