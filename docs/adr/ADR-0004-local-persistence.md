# ADR-0004: Persistência Local Offline-First com IndexedDB (Dexie)

## Status

Aceito

## Contexto

PokéExpedition é uma aplicação estática publicada no GitHub Pages, sem backend ou autenticação. O progresso do jogador, saves, snapshots de expedição idle e preferências precisam persistir localmente entre recarregamentos.

## Decisão

Utilizar IndexedDB via **Dexie** como camada de persistência principal para saves versionados, snapshots e configurações, com suporte futuro a exportação/importação JSON. O domínio permanece agnóstico ao Dexie; a persistência é encapsulada em adaptadores em `src/app/core/`.

## Consequências

- **Positivas:** Funciona offline no navegador, suporta migrações de schema versionadas e grandes volumes de dados estruturados.
- **Negativas:** Requer versionamento cuidadoso de schemas e testes de migração/restauração.
