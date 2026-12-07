---
name: automated-testing
description: >
  Escrita e execução de testes unitários (Vitest), testes arquiteturais (node --test)
  e testes E2E responsivos e de acessibilidade (Playwright).
---

# Skill: Testes Automatizados

## 1. Objetivo

Garantir cobertura real e determinística de engine, UI e arquitetura sem rede externa.

## 2. Quando utilizar

Em toda implementação de feature, módulo de engine ou regra arquitetural.

## 3. Pré-requisitos

- Fixtures locais sem dependência de API externa.

## 4. Rules relacionadas

- `.agents/rules/testing-standards.md`
- `.agents/rules/definition-of-done.md`

## 5. Procedimento de execução

1. Escreva testes unitários `*.spec.ts` para serviços, componentes e funções puras.
2. Atualize testes E2E em `e2e/` quando alterar rotas, layout ou acessibilidade.
3. Execute `npm test`, `npm run architecture:test` e `npm run test:e2e`.

## 6. Exemplos corretos

- `src/app/game-engine/simulation/simulation-engine.spec.ts`
- `e2e/shell.spec.ts`

## 7. Antipadrões

- Declarar testes como aprovados sem execução real pós-edição.

## 8. Validações obrigatórias

- `npm test`
- `npm run architecture:test`

## 9. Critérios de conclusão

Todos os testes executados e aprovados após a última alteração.
