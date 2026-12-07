---
name: typescript-model-development
description: >
  Criação e organização de contratos, interfaces, union types e DTOs exclusivamente em arquivos *.model.ts.
---

# Skill: Desenvolvimento de Modelos TypeScript

## 1. Objetivo

Garantir que todos os contratos de dados de produção residam em arquivos `*.model.ts` coesos.

## 2. Quando utilizar

Sempre que precisar definir uma nova `interface` ou `type` alias de produção.

## 3. Pré-requisitos

- Contexto funcional definido (`core/`, `shared/`, `features/<x>/`, `game-engine/<camada>/`).

## 4. Rules relacionadas

- `.agents/rules/angular-models.md`
- `.agents/rules/typescript-standards.md`

## 5. Procedimento de execução

1. Crie ou atualize `<contexto>.model.ts` próximo ao consumidor.
2. Use `readonly` em propriedades imutáveis e evite `any`.
3. Importe os tipos nos serviços, componentes ou adaptadores.

## 6. Exemplos corretos

- `src/app/game-engine/domain/models/world.model.ts`

## 7. Antipadrões

- Declarar interfaces privadas ou exportadas em `.service.ts`, `.component.ts` ou `.adapter.ts`.

## 8. Validações obrigatórias

- `npm run typecheck`
- `npm run architecture:check`

## 9. Critérios de conclusão

Nenhum erro de `ARCH-005` ou `ARCH-006`.
