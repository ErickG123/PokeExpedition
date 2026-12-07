# Relatório da Fase 00 — Fundação, SDD e Governança

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                       | Evidência                                                                                                                            | Status    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| F00-REQ-01 | Aplicação Angular 22 standalone, zoneless, SCSS, TypeScript strict e roteamento lazy preservando `README.md` e `docs/`.                         | `angular.json`, `tsconfig.json` (`strict: true`, `strictTemplates: true`), `src/app/app.routes.ts`, sem `zone.js` em `package.json`. | Concluído |
| F00-REQ-02 | Compatibilidade real verificada e lockfile gerado.                                                                                              | `package-lock.json` gerado sem erros de peer dependency ou vulnerabilidades. Matriz abaixo.                                          | Concluído |
| F00-REQ-03 | `AGENTS.md` e `.agents/` criados com regras de arquitetura, frontend, engine, testes e Git.                                                     | `AGENTS.md`, `.agents/architecture.md`, `.agents/frontend.md`, `.agents/engine.md`, `.agents/testing-and-git.md`.                    | Concluído |
| F00-REQ-04 | ESLint, Prettier, Husky, commitlint, Vitest e Playwright configurados com scripts npm.                                                          | `eslint.config.mjs`, `.prettierrc`, `.husky/`, `commitlint.config.mjs`, `playwright.config.ts`, `package.json`.                      | Concluído |
| F00-REQ-05 | CI e Release workflows configurados sem publicação automática.                                                                                  | `.github/workflows/ci.yml` e `.github/workflows/release.yml` (tag em `main`, `draft: true`).                                         | Concluído |
| F00-REQ-06 | Estrutura `src/app/{core,shared,features,game-engine}`, `tools/`, `public/{game-data,assets}`, `docs/{specifications,reports,adr,game-design}`. | Diretórios criados e versionados com arquivos iniciais.                                                                              | Concluído |
| F00-REQ-07 | Camadas `domain`, `simulation`, `procedural`, `rendering`, `input`, `audio` com dependências unidirecionais e contratos `.model.ts`.            | `eslint.config.mjs` (`no-restricted-imports`), `src/app/game-engine/domain/models/*.model.ts`.                                       | Concluído |
| F00-REQ-08 | GDD, 6 ADRs, matriz de rastreabilidade e roadmap.                                                                                               | `docs/game-design/GDD.md`, `docs/adr/ADR-0001` a `ADR-0006`, `docs/TRACEABILITY-MATRIX.md`, `docs/ROADMAP.md`.                       | Concluído |
| F00-REQ-09 | Shell mínimo com Menu, Jogar, Laboratório, Configurações, carregamento/erro, PT-BR/EN e tema.                                                   | `src/app/features/*`, `src/app/core/i18n/*`, validado via Vitest e Playwright.                                                       | Concluído |

## 2. Matriz de Versões Verificadas no Ambiente

- **Node.js:** `v24.16.0`
- **npm:** `11.5.2`
- **Angular CLI / Core:** `^22.3.0` (zoneless nativo, sem `zone.js`)
- **TypeScript:** `~6.0.2`
- **Three.js / @types/three:** `^0.187.0`
- **Dexie:** `^4.4.7`
- **@jsverse/transloco:** `^8.4.0`
- **Vitest:** `^5.0.0` (executado `v5.1.2`)
- **Playwright:** `^1.65.2`
- **ESLint / angular-eslint:** `^10.16.0` / `^22.8.0`

## 3. Decisões e Desvios Documentados

- **Traduções estáticas tipadas:** O loader do Transloco (`StaticTranslocoLoader`) importa dicionários TypeScript (`pt-br.ts`, `en.ts`) tipados pela interface `TranslationDictionary`, garantindo zero requisições HTTP em runtime (inclusive em subpaths do GitHub Pages) e checagem de chaves em tempo de compilação.
- **Angular 22 zoneless:** O projeto gerado pelo Angular CLI 22.3.0 com `--zoneless=true` já opera nativamente sem `zone.js`.

## 4. Comandos Executados e Resultados Reais

- `npm run lint` (`eslint .`) — **Passou** (código 0, 0 erros).
- `npm run format:check` (`prettier --check .`) — **Passou** (todos os arquivos formatados).
- `npm run typecheck` (`tsc -b --noEmit`) — **Passou** (código 0).
- `npm test` (`ng test --watch=false`) — **Passou** (2 arquivos de teste, 7 testes aprovados em Vitest `v5.1.2`).
- `npm run build` (`ng build`) — **Passou** (bundle inicial `257.96 kB` / `70.67 kB` estimado, chunks lazy gerados para `menu`, `play`, `lab`, `settings`).
- `npm run test:e2e` (`playwright test`) — **Passou** (1/1 teste E2E em Chromium: renderização PT-BR, alternância EN e tema claro, navegação por rotas e teclado, 0 erros de console, 0 requisições externas).
- `commitlint` — **Passou** na validação de mensagem convencional de teste.

## 5. Limitações Conhecidas

- Telas **Jogar** e **Laboratório** exibem aviso explícito de recurso em construção, conforme escopo da Fase 00.
- Workflows `.github/workflows/ci.yml` e `release.yml` foram validados estruturalmente no repositório, mas ainda não executados no runner do GitHub Actions (sem push realizado).
