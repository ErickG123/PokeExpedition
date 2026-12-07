---
name: angular-feature-development
description: >
  Estruturação e implementação de novas features lazy-loaded em src/app/features/
  respeitando fronteiras arquiteturais e contratos públicos.
---

# Skill: Desenvolvimento de Features Angular

## 1. Objetivo

Construir features completas e isoladas em `src/app/features/<nome>/` com rotas lazy.

## 2. Quando utilizar

Ao implementar uma nova área funcional (ex.: `battle`, `guild`, `pokedex`, `texture-lab`).

## 3. Pré-requisitos

- Especificação em `docs/specifications/` aprovada.

## 4. Rules relacionadas

- `.agents/rules/angular-architecture.md`
- `.agents/rules/feature-based-architecture.md`

## 5. Procedimento de execução

1. Crie `src/app/features/<feature>/` com `models/`, `services/` e componentes necessários.
2. Registre rota lazy em `src/app/app.routes.ts`.
3. Adicione chaves PT-BR e EN no dicionário de tradução.

## 6. Exemplos corretos

- `src/app/features/design-system/`

## 7. Antipadrões

- Importar arquivos internos de outra feature.
- Colocar regras de negócio específicas em `core/` ou `shared/`.

## 8. Validações obrigatórias

- `npm run validate`
- `npm run test:e2e` (quando houver impacto de UI)

## 9. Critérios de conclusão

Feature lazy-loaded funcional, testada e com 0 violações de fronteira (`ARCH-007`, `008`, `013`).
