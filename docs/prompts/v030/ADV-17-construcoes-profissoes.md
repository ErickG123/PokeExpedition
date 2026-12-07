# ADV-17 — Construções, Produção e Profissões

- **Bloco:** D — Guilda, Gerenciamento e Idle
- **Dependências:** `ADV-16`

## Objetivo

Implementar evolução de níveis das construções da Guilda, 8 profissões atribuíveis a Pokémon da coleção (com afinidades por tipo/espécie) e produção passiva de recursos sem conflito com a equipe ativa.

## Escopo Obrigatório

1. **Contratos e Regras (`src/app/game-engine/domain/guild/` ou `expedition/`):**
   - `GuildProfessionKind` (8 profissões), `GuildBuildingState`, `ProfessionAffinityRule` em `.model.ts`.
   - Bloqueio transacional impedindo atribuir um Pokémon que esteja em `activePartyIds` ou `idle.reservedInstanceIds`.
   - Upgrade de nível de construções consumindo ouro/materiais e aumentando taxa de produção/capacidade.
2. **UI e Testes:**
   - Gestão de construções e profissões integrada à Guilda + testes unitários e `npm run validate`.
