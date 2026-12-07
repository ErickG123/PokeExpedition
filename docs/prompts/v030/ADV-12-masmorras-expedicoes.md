# ADV-12 — Masmorras e Expedições Procedurais

- **Bloco:** C — Mundo, Exploração e Conteúdo
- **Dependências:** `ADV-11`

## Objetivo

Implementar suporte a masmorras procedurais multi-andar com objetivos variados (`defeat`, `collect`, `rescue`, `survive`, `boss`), geração determinística por andar e conectividade garantida entre entrada, objetivos e escada/saída.

## Escopo Obrigatório

1. **Contratos e Gerador de Masmorra (`src/app/game-engine/procedural/dungeon/`):**
   - `DungeonFloorSpec`, `DungeonObjectiveKind`, `DungeonRunState` em `.model.ts`.
   - Geração determinística de salas/corredores por andar usando `seed + regionId + floorIndex`, garantindo caminhabilidade A\* da entrada até objetivo e saída.
2. **Progresso por Andar em `/play`:**
   - Exibir andar atual e progresso do objetivo no HUD de `/play`.
   - Permitir transição para o próximo andar ou extração segura com recompensas acumuladas.
3. **Testes e Validação:**
   - Testes em múltiplas seeds garantindo conectividade 100% e transição entre andares, além de `npm run validate`.
