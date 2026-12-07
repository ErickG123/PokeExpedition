# SPEC-ADV-07 — Captura e Recrutamento

- **Fase:** `ADV-07`
- **Bloco:** B — Combate, Captura e Progressão
- **Dependências:** `ADV-05`, `ADV-06`
- **Status:** Em Implementação

---

## 1. Objetivo

Expandir o sistema de captura (`attemptCapture`) para suportar seleção de item de captura (`pokeball`, `greatball`, `ultraball`, `masterball`), bônus por status negativo e raridade, além de envio explícito ao armazenamento quando a equipe ativa (3 slots) estiver cheia.

## 2. Fórmula de Captura

- `missingRatio = 1 - currentHp / maxHp`
- `ballMultiplier`: `pokeball (1.0)`, `greatball (1.5)`, `ultraball (2.0)`, `masterball (garantida = 1.0)`
- `statusBonus`: `0.25` (`sleep`/`freeze`), `0.15` (`burn`/`poison`/`paralysis`/`confusion`), `0` (sem status)
- `probability = clamp(0.08..0.98, (0.2 + missingRatio * 0.65) * rarityFactor * ballMultiplier + statusBonus)`

## 3. Critérios de Aceitação

- `CaptureAttemptResult` retorna `sentToStorage` e `ballUsed`.
- Quando `activePartyIds.length >= 3`, o Pokémon capturado entra em `roster` (armazenamento) e `sentToStorage === true`.
- `/play` permite selecionar o item de captura (`[B]`) e exibe feedback claro de captura ou envio para armazenamento.
