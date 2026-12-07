# SPEC-ADV-03 — Inteligência Artificial Avançada

- **Fase:** `ADV-03`
- **Bloco:** A — Consolidação e Gameplay Fundamental
- **Dependências:** `ADV-02`
- **Status:** Em Implementação

---

## 1. Objetivo

Expandir a máquina de estados de IA (`wild-ai.system.ts`) com perfis comportamentais distintos, patrulha orgânica ao redor do ponto de origem, fuga/recuo, acompanhamento de líder de grupo e orçamento estrito de pathfinding A\*.

## 2. Perfis Comportamentais (`AiBehaviorProfile`)

| Perfil        | Comportamento Principal                                                              | Gatilho de Fuga/Recuo                           |
| :------------ | :----------------------------------------------------------------------------------- | :---------------------------------------------- |
| `pacific`     | Patrulha/vaga sem atacar ao avistar o jogador                                        | Foge (`flee`) se `hp < maxHp` e jogador próximo |
| `aggressive`  | Persegue (`aggro` → `chase`) imediatamente ao detectar jogador                       | Recua (`retreat`) abaixo de 20% de HP           |
| `territorial` | Patrulha área local; persegue dentro do `aggroRadius`; retorna além do `leashRadius` | Recua (`retreat`) abaixo de 20% de HP           |
| `timid`       | Foge (`flee`) imediatamente ao detectar jogador em `aggroRadius`                     | Sempre foge ao avistar jogador                  |
| `protector`   | Acompanha líder de grupo (`follow_leader`) e defende se aliado/jogador se aproximar  | Recua (`retreat`) abaixo de 15% de HP           |

## 3. Estados Suportados

`idle`, `wander`, `patrol`, `aggro`, `chase`, `retreat`, `flee`, `return`, `follow_leader`, `dead`.

## 4. Critérios de Aceitação

- Todos os 5 perfis testados unitariamente com transições determinísticas.
- `pathRequestsThisTick <= maxPathRequestsPerTick` garantido em todos os ticks.
- Spawner (`encounter-spawner.ts`) atribui perfis coerentes por espécie (`resolveAiProfileForDex`).
