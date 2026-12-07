# SPEC-ADV-01 — Consolidação do Ciclo Principal de Gameplay

## 1. Objetivo

Garantir que o jogador complete o ciclo completo sem acessar Developer Tools:
`Menu → Novo jogo → Pokémon inicial → Guilda → Expedição → Exploração → Encontro → Combate → Captura → Recompensas → Retorno à guilda → Melhoria da equipe → Nova expedição.`

## 2. Requisitos e Contratos

- **ADV-01-R01:** `GameplaySessionService` (`src/app/core/services/gameplay-session.service.ts`) e `GameplaySessionState` (`gameplay-session.model.ts`) centralizam `collection`, `guild`, `idle`, `pokeballs`, `partyHpPercent` e `activeWorldHash`.
- **ADV-01-R02:** Transições persistidas em IndexedDB (`SaveGameService`) no início com o Pokémon inicial, derrotas selvagens, capturas (`recordWildCapture`), conclusão de expedição e cura.
- **ADV-01-R03:** `MenuComponent.continueSavedGame()` carrega o save e navega para `/guild`; `GuildHubComponent` permite entrar na expedição ativa (`/play?biome=...&seed=...`); `PlayComponent` permite capturar (`[C]` / `combat-capture-btn`) e retornar à guilda (`play-return-guild-btn`); `CollectionComponent` sincroniza com a sessão ativa.

## 3. Critérios de Aceite

- Ciclo completo validado em `gameplay-session.service.spec.ts` e sem regressões no `npm run validate` e `npm run test:e2e`.
