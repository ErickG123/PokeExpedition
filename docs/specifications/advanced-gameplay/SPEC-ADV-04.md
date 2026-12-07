# SPEC-ADV-04 — Movimentação e Formação de Equipes

- **Fase:** `ADV-04`
- **Bloco:** A — Consolidação e Gameplay Fundamental
- **Dependências:** `ADV-02`, `ADV-03`
- **Status:** Em Implementação

---

## 1. Objetivo

Consolidar o sistema de equipe ativa em campo (líder + até 2 seguidores) com 4 formações táticas (`triangle`, `line`, `free`, `defensive`), troca dinâmica de líder e recuperação automática de seguidores presos, integrando tudo ao gameplay 3D em `/play`.

## 2. Formações (`PartyFormationMode`)

| Formação    | Posicionamento dos Seguidores                                           |
| :---------- | :---------------------------------------------------------------------- |
| `triangle`  | Em V atrás do líder (`yaw + π ± 0.65 rad`, distância `1.65`)            |
| `line`      | Fila única atrás do líder (`yaw + π`, distância `1.45 * rank`)          |
| `free`      | Órbita aberta ao redor do líder (`yaw + π ± 1.05 rad`, distância `2.4`) |
| `defensive` | Flanco fechado lateral (`yaw ± π/2`, distância `1.25`)                  |

## 3. Critérios de Aceitação

- `stepPartyFormation` posiciona seguidores conforme o `formationMode` ativo, com `resolveGridMovementWithSliding` e recuperação de presos (`stuckTicks >= 20` ou `dist > 9`).
- `swapPartyLeader` alterna o líder ativo entre os membros da equipe.
- `/play` renderiza os seguidores em campo, permite alternar formação (`[F]`) e trocar de líder (`[Tab]` ou clique no HUD), atualizando sprite e golpes do líder.
