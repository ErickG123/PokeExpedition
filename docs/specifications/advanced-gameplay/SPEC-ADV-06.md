# SPEC-ADV-06 — Golpes, Habilidades e Efeitos de Status

- **Fase:** `ADV-06`
- **Bloco:** B — Combate, Captura e Progressão
- **Dependências:** `ADV-05`
- **Status:** Em Implementação

---

## 1. Objetivo

Implementar os 7 efeitos de status (`burn`, `poison`, `paralysis`, `sleep`, `freeze`, `confusion`, `slow`), escudos absorvedores (`shieldHp`), cura e a matriz formal **Importado → Gameplay** ligando `moves.json` da PokéAPI aos golpes executáveis na engine.

## 2. Efeitos de Status e Regras

| Status      | Efeito Principal                                           |
| :---------- | :--------------------------------------------------------- |
| `burn`      | Dano contínuo por tick + redução de 20% em `attack` físico |
| `poison`    | Dano contínuo por tick proporcional a `maxHp`              |
| `paralysis` | Chance de 25% de falha na ação + aumento de cooldown       |
| `sleep`     | Impede ações até expirar `remainingTicks`                  |
| `freeze`    | Impede ações até expirar ou sofrer golpe `fire`            |
| `confusion` | Chance de 33% de auto-dano ao tentar agir                  |
| `slow`      | Aumenta cooldown de golpes                                 |

## 3. Matriz Importado → Gameplay

`moveset-resolver.ts` mantém `IMPORTED_MOVE_STATUS_MATRIX` mapeando slugs importados da PokéAPI (`ember`, `poison-sting`, `thunder-wave`, `sleep-powder`, `withdraw`, `string-shot`, etc.) para `statusEffect`, `shieldAmount`, `healAmount` e `kind`.

## 4. Critérios de Aceitação

- Todos os 7 status, escudos e cura suportados deterministicamente em `stepCombatArena`.
- `resolveSpeciesMoveset` converte golpes importados via matriz Importado → Gameplay.
- Testes unitários passando em `combat.spec.ts` e `moveset-resolver.spec.ts`.
