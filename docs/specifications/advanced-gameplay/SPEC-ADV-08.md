# SPEC-ADV-08 — Experiência, Atributos e Evolução

- **Fase:** `ADV-08`
- **Bloco:** B — Combate, Captura e Progressão
- **Dependências:** `ADV-05`, `ADV-07`
- **Status:** Em Implementação

---

## 1. Objetivo

Consolidar curvas de XP, recálculo determinístico de atributos, aprendizado e troca de golpes (`learnOrReplaceMove`) e evolução por nível ou pedra evolutiva (`evolveWithStone`), preservando integralmente a identidade individual do Pokémon (`instanceId`, `origin`, `shiny`, `capturedAtTick`, `nickname`, `friendship`, `moveIds`).

## 2. Regras Principais

1. **Identidade Individual:** Toda evolução recalcula atributos com base na nova espécie e nível, mantendo `instanceId`, `origin`, `shiny`, `capturedAtTick`, `nickname`, `friendship` e `moveIds` existentes.
2. **Aprendizado/Troca de Golpes:** Até 4 golpes em `moveIds`. Quando cheio, exige `replaceIndex` (`0..3`) para substituir um golpe existente.
3. **Evolução por Pedra (`use-item`):** `evolveWithStone` verifica links `trigger === 'use-item'` e `item === itemSlug` na cadeia evolutiva e aplica a evolução com recálculo de atributos.

## 3. Critérios de Aceitação

- `recalculatePokemonStats`, `learnOrReplaceMove` e `evolveWithStone` exportados e cobertos por testes unitários em `progression-rules.spec.ts`.
- Identidade individual preservada após evolução por nível e por pedra.
