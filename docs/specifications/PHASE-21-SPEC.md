# Especificação da Fase 21 — Auditoria da Base, Testes e Publicação Estática

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001 a ADR-0010

## 1. Objetivo

Realizar a auditoria final completa do repositório (arquitetura AST `ARCH-001..015`, separação de modelos `.model.ts`, templates/estilos externos, Angular 22 zoneless, testes unitários, offline importers, E2E Playwright, proveniência/créditos, build de produção e smoke em subpath `/PokeExpedition/` para GitHub Pages), consolidando documentação (`README.md`, `RELEASE-NOTES-v0.1.0.md`, `PHASE-21-REPORT.md` e `TRACEABILITY-MATRIX.md`).

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| F21-REQ-01 | Auditoria estática completa (`format:check`, `lint`, `typecheck`, `architecture:check`, `architecture:test`).                                        |
| F21-REQ-02 | Execução integral de testes unitários, offline importers (`pokeapi` + `anim-xml`), validação de assets e E2E Playwright.                             |
| F21-REQ-03 | Workflow de publicação estática GitHub Pages (`.github/workflows/pages.yml`) com `--base-href` e fallback `404.html`, validado via build em subpath. |
| F21-REQ-04 | Documentação final (`README.md`, `docs/RELEASE-NOTES-v0.1.0.md`, `docs/reports/PHASE-21-REPORT.md` com backlog priorizado).                          |

## 3. Critérios de Aceite (Gate)

1. Zero violações em `architecture:check`, 100% dos testes unitários, CLI offline e E2E aprovados.
2. Build padrão e build em subpath (`/PokeExpedition/`) concluídos sem erros, com relatório consolidado e decisão de prontidão.
