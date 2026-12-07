# Especificação da Fase 11 — Importação PokéAPI e Catálogo Local

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0003, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Consolidar o importador CLI da PokéAPI (`tools/pokemon/import-pokeapi.mjs`) com diferenciação explícita entre `speciesId`, `pokemonId` e `formId`, modo `--offline`, `--dry-run`, seleção `--ids=...`, timeout/retries com backoff e tratamento de `HTTP 429`, validação estrita de schema e hash determinístico de conteúdo (`contentHash`) sem metadados voláteis, além de disponibilizar o **Catalog Inspector** em Dev Tools para inspeção do catálogo local sem chamadas de rede em runtime.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                                                                                       |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F11-REQ-01 | **CLI PokéAPI Robusta e Seletiva:** Suportar `--ids=1,4,7`, `--offline`, `--dry-run`, `--refresh`, `--cache-dir=...`, `--out-dir=...`, concorrência limitada, timeout e retries com backoff/`429`.                                                                                                              |
| F11-REQ-02 | **Identidade e Proveniência:** Diferenciar `speciesId`, `pokemonId` e `defaultFormId`/`forms[].formId`; registrar `schemaVersion`, `source`, `generatedAt` e `contentHash` determinístico (excluindo timestamps).                                                                                               |
| F11-REQ-03 | **Validação Estrita e Localização:** Validar todos os registros importados (`pokeapi-schema.mjs`), preservando `pt-BR` com fallback explícito para `en`/original sem inventar traduções oficiais, e separando catálogo canônico de regras de combate.                                                           |
| F11-REQ-04 | **Testes Offline sem Rede:** Testar `import-pokeapi` com fixtures locais em `--offline`, importação seletiva, hash determinístico e falha explícita de rede/cache ausente/`429`.                                                                                                                                |
| F11-REQ-05 | **Catalog Inspector (`/dev-tools/catalog-inspector`):** Ferramenta lazy-loaded para inspecionar catálogo local, filtrar espécies/tipos/iniciais, exibir diff contra `target-catalog.manifest.json`, erros de validação e exportar seleção JSON (sem escrita no filesystem e sem chamadas à PokéAPI em runtime). |

## 3. Contratos Principais

- `tools/pokemon/pokeapi-schema.mjs`: `validateCatalogPayload`, `computeDeterministicContentHash`, `validateSpeciesRecord`.
- `src/app/core/models/pokemon-resolver.model.ts`: extensão dos contratos de catálogo (`speciesId`, `pokemonId`, `defaultFormId`, `contentHash`, `PokemonCatalogValidationIssue`, `PokemonManifestDiff`).
- `src/app/core/services/pokemon-asset-resolver.service.ts`: validação de catálogo local e cálculo de diff contra `target-catalog.manifest.json`.

## 4. Critérios de Aceite (Gate)

1. Importação seletiva (`--offline --ids=...` e catálogo completo de 30 espécies) é determinística no `contentHash` e falha explicitamente quando cache/rede estão ausentes.
2. Runtime Angular nunca consulta `pokeapi.co`; o Catalog Inspector lê apenas JSONs locais em `/game-data/`.
3. `npm run pokemon:import -- --offline` (usando `.cache/pokeapi` local) valida e gera `catalog.json` determinístico, e `node --test tools/pokemon/import-pokeapi.test.mjs`, `npm run validate` e `npm run test:e2e` passam integralmente.

## 5. Exclusões

- Não implementar download de novos sprites PMD nem lógica de combate/captura nesta fase (Fases 12 e 15–16).
