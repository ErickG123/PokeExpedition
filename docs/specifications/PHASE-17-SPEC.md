# Especificação da Fase 17 — Persistência Local, Versionamento e Exportação

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0004, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Implementar persistência offline-first via `SaveRepositoryPort` + adaptador Dexie/IndexedDB com transações atômicas, controle de versão (`schemaVersion`), migração `v1 -> v2` com backup prévio, checksum de integridade, detecção de conflito por `revisionToken`, fallback temporário explícito quando IndexedDB estiver indisponível, e UI de gerenciamento/exportação/importação de saves (`/saves`).

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| F17-REQ-01 | `SaveRepositoryPort` e `SaveGamePayload` no domínio puro (sem importar Dexie), com `seed`, `generationVersion`, `biomeId`, `worldHash` e `collection`. |
| F17-REQ-02 | Adaptador `DexieSaveRepository` com transações atômicas, tabela de backups pré-migração, journal mínimo e `revisionToken` contra conflitos.            |
| F17-REQ-03 | `migrateSavePayload` (`v1 -> v2`), checksum de integridade e `parseAndValidateSaveImport` com limite de tamanho, preview e detecção de conflito.       |
| F17-REQ-04 | Fallback explícito não persistente (`InMemorySaveRepository`) quando IndexedDB/quota falhar.                                                           |
| F17-REQ-05 | **Save Manager** (`/saves`) com criar/carregar/apagar (com confirmação), exportar JSON, importar com preview e persistência validada após reload.      |

## 3. Critérios de Aceite (Gate)

1. Reload do navegador restaura slots persistidos no IndexedDB; export/import válido funciona; save corrompido ou incompatível é rejeitado sem destruir dados existentes.
2. `npm run validate` e `npm run test:e2e` passam integralmente.
