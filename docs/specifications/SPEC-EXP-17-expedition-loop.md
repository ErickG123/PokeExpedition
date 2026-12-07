# SPEC-EXP-17 — Expedições, Progressão e Idle Integrados

- **EXP-17-R01..R05:** Ciclo de expedições em `guild-expedition.ts` (`startExpeditionSession`, `completeExpeditionSession`, `unlockBiome`) integrado a `GuildHubComponent` (`/guild`).
- **EXP-17-R05..R07:** Sistema idle (`idle-expedition.ts`) com relógio injetável, proteção contra relógio retrocedido (`clockWarning`), cap de duração e resgate idempotente por ID de expedição (`claimIdleExpedition`).
- **EXP-17-R08:** Persistência IndexedDB via Dexie (`SaveGameService`) com fallback em memória quando `indexedDB` está indisponível.
