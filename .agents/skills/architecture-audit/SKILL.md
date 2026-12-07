---
name: architecture-audit
description: >
  Auditoria estática e estrutural do repositório utilizando o validador AST (ARCH-001..015),
  ESLint e verificação de fronteiras.
---

# Skill: Auditoria Arquitetural

## 1. Objetivo

Detectar e corrigir violações de separação de arquivos, modelos, ciclos e fronteiras antes do merge.

## 2. Quando utilizar

Antes de iniciar uma fase grande, após refatorações ou na revisão de PR.

## 3. Pré-requisitos

- Ferramenta `tools/architecture/` disponível.

## 4. Rules relacionadas

- `.agents/rules/angular-architecture.md`
- `.agents/rules/definition-of-done.md`

## 5. Procedimento de execução

1. Execute `npm run architecture:report` e `npm run architecture:test`.
2. Classifique cada violação por regra (`ARCH-001`..`015`).
3. Corrija as violações e reexecute `npm run validate`.

## 6. Exemplos corretos

- `tools/architecture/cli.mjs`

## 7. Antipadrões

- Desabilitar regras de lint ou ignorar violações para passar no CI.

## 8. Validações obrigatórias

- `npm run architecture:check`
- `npm run architecture:test`

## 9. Critérios de conclusão

0 violações reportadas e suíte de testes do validador 100% verde.
