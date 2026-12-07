# ADV-01 — Consolidação do Ciclo Principal de Gameplay Report

**Status:** `CONCLUÍDA`  
**Data:** 2026-12-07

## 1. Alterações Implementadas

- **Sessão Centralizada:** Criados [gameplay-session.model.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/core/models/gameplay-session.model.ts) e [gameplay-session.service.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/core/services/gameplay-session.service.ts), integrados ao `SaveGameService` (IndexedDB).
- **Fluxo Integrado:**
  - [menu.component.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/features/menu/menu.component.ts): `continueSavedGame()` hidrata o save e abre `/guild`.
  - [guild-hub.component.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/features/guild-hub/guild-hub.component.ts): estado compartilhado com `GameplaySessionService` + botão `Entrar (3D)` (`gh-enter-expedition-btn`) para `/play`.
  - [play.component.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/features/play/play.component.ts): persistência de inicial, derrotas (`recordWildDefeat`), captura (`captureTarget` / `[C]`) e retorno à guilda (`returnToGuild` / `play-return-guild-btn`).
  - [collection.component.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/features/collection/collection.component.ts): leitura da coleção da sessão ativa.

## 2. Testes e Validações

- Teste unitário/integração: [gameplay-session.service.spec.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/core/services/gameplay-session.service.spec.ts).
- Validações globais: `npm run validate`, `npm run architecture:test` e `npm run test:e2e`.

## 3. Próxima Fase

- **ADV-02 — Spawn, ecossistema e encontros**.
