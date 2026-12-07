# EXP-08 — Caverna Cristalina 2.0 Report

**Status:** `CONCLUÍDA`  
**Prioridade:** P1  
**Data:** 2026-12-07

## 1. Alterações Implementadas

- **Paredes Rochosas Orgânicas (`terrain-generator.ts`):** Variação multi-oitava (`0.45..1.50 * heightScale`) e veios `crystal` azulados nos vértices de caverna, eliminando picos piramidais uniformes sem alterar colisão lógica.
- **Emissão em Cristais (`procedural-geometry.adapter.ts`):** Materiais de cristal recebem `emissiveIntensity: 0.42` compartilhado via `ResourceCache` (zero luzes dinâmicas adicionais).
- Direção artística: [cave-art-direction.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/game-design/biomes/cave-art-direction.md).

## 2. Próxima Fase

- **EXP-09 — Costa Azul 2.0** (`docs/prompts/v020/EXP-09-coast-v2.md`).
