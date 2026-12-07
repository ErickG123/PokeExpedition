# SPEC-ARCH-001 — Governança Angular, Skills, Rules e Validação Automatizada

## 1. Objetivo

Consolidar a governança arquitetural do **PokéExpedition** (Angular 22 standalone/zoneless, Signals, Three.js e Game Engine pura), estruturando `.agents/` (`rules/`, `skills/`, `workflows/`, `checklists/`), atualizando `AGENTS.md` e `angular.json` schematics, implementando validação automatizada via TypeScript AST (`tools/architecture/`) cobrindo `ARCH-001` a `ARCH-015`, e refatorando violações existentes sem alterar regras de gameplay.

## 2. Regras Obrigatórias

- **RULE-ANG-001:** Proibição de templates HTML inline em arquivos TypeScript Angular.
- **RULE-ANG-002:** Proibição de CSS/SCSS inline em arquivos TypeScript Angular.
- **RULE-ANG-003:** Declaração exclusiva de interfaces e type aliases de produção em arquivos `*.model.ts`.
- **RULE-ANG-004:** Constantes reutilizáveis e configurações em arquivos dedicados (`*.constants.ts`, `*.config.ts`, `*.defaults.ts`, `*.tokens.ts`).
- **RULE-ARCH-001..005:** Arquitetura feature-based com fluxo unidirecional (`App -> Features -> Shared/Core -> Infraestrutura/Game Engine`), sem dependências circulares nem imports privados entre features.
- **RULE-ENGINE-001..002:** Independência estrita da Game Engine (`domain`, `simulation`, `procedural` sem Angular, Three.js, DOM ou Dexie).

## 3. Validações Automatizadas (`ARCH-001` a `ARCH-015`)

Implementadas em `tools/architecture/` usando a Compiler API (AST) do TypeScript (`typescript`):

- `ARCH-001`..`004`, `ARCH-011`, `ARCH-015`: Componentes `@Component` devem usar `templateUrl` e `styleUrl`/`styleUrls` apontando para arquivos existentes, sem `template`/`styles` inline nem HTML/CSS inline evidente.
- `ARCH-005`..`006`: Interfaces e type aliases em `src/app/**/*.ts` (excluindo `.spec.ts` e `.model.ts`) são bloqueados.
- `ARCH-007`..`010`, `ARCH-013`, `ARCH-014`: Fronteiras de importação (`shared` !-> `features`, `core` !-> `features`, `game-engine/{domain,simulation,procedural}` !-> `@angular/*|three|dexie`, sem imports profundos privados entre `features/*`, sem ciclos de importação).
- `ARCH-012`: Convenções de nomenclatura (`*.component.ts`, `*.service.ts`, `*.model.ts`, etc.).

## 4. Critérios de Aceite

- `npm run architecture:check` retorna código 0 no repositório.
- `npm run architecture:test` executa testes positivos e negativos para todas as regras.
- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) retorna código 0.
