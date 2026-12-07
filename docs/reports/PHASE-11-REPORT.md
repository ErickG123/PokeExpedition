# Relatório da Fase 11 — Importação PokéAPI e Catálogo Local

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                                     | Evidência                                                                                                                                                        | Status    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| F11-REQ-01 | CLI PokéAPI com `--ids=...`, `--offline`, `--dry-run`, `--refresh`, concorrência limitada, timeout (`AbortController`) e retries com backoff / `HTTP 429`.    | `tools/pokemon/import-pokeapi.mjs`, executado via `npm run pokemon:import -- --offline` (`30` espécies, `47` moves, `10` tipos, `27` habilidades, `11` cadeias). | Concluído |
| F11-REQ-02 | Diferenciação explícita entre `speciesId`, `pokemonId` e `defaultFormId`/`forms[].formId`; hash determinístico de conteúdo (`contentHash`) sem `generatedAt`. | `tools/pokemon/pokeapi-schema.mjs`, `public/game-data/pokemon/catalog.json` (`contentHash=acef9d0e7f9c3557`).                                                    | Concluído |
| F11-REQ-03 | Validação estrita de schema e localização `pt-BR` com fallback explícito (`ptBrFallbackToEn`) para `en`/original sem inventar traduções oficiais.             | `tools/pokemon/pokeapi-schema.mjs`, `src/app/game-engine/domain/catalog/pokemon-catalog-validator.ts`.                                                           | Concluído |
| F11-REQ-04 | Testes offline sem rede cobrindo importação seletiva, hash determinístico e falha explícita de cache ausente.                                                 | `tools/pokemon/import-pokeapi.test.mjs`, `pokemon-catalog-validator.spec.ts`.                                                                                    | Concluído |
| F11-REQ-05 | **Catalog Inspector** (`/dev-tools/catalog-inspector`) inspecionando catálogo local, filtros, diff do manifesto e exportação JSON sem acesso à PokéAPI.       | `src/app/features/catalog-inspector/catalog-inspector.component.{ts,html,scss}`, validado via Playwright.                                                        | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-11/catalog-inspector-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run pokemon:import -- --offline` — **Passou** (`30 species, 47 moves, 10 types, 27 abilities, 11 evolution chains. contentHash=acef9d0e7f9c3557`).
- `node --test tools/pokemon/import-pokeapi.test.mjs` — **Passou** (`2/2` testes offline aprovados).
- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`101` arquivos / `0` violações no AST validator; `24` arquivos / `48` testes aprovados no Vitest; `catalog-inspector-component` em chunk lazy de `11.76 kB`).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768`, Catalog Inspector validando `30` espécies, filtro por `pikachu` exibindo `speciesId=25` e zero requisições externas).

## 4. Decisões e Limitações Conhecidas

- **Validação estrita sem `zod`:** como o ambiente de execução é offline e `zod` não constava no `package.json`/`package-lock.json`, a validação estrita de schema foi implementada nativamente em `tools/pokemon/pokeapi-schema.mjs` e `pokemon-catalog-validator.ts`, mantendo zero dependências externas adicionais.
- **Tradução `pt-BR`:** a PokéAPI não fornece nomes localizados oficiais em `pt-BR` para essas espécies; `ptBrFallbackToEn: true` sinaliza explicitamente o fallback para `en`.
