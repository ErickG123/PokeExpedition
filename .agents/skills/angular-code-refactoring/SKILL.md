---
name: angular-code-refactoring
description: >
  Refatoração segura de código Angular e TypeScript para eliminar violações arquiteturais,
  extrair modelos e reduzir acoplamento sem alterar regras de gameplay.
---

# Skill: Refatoração de Código Angular

## 1. Objetivo

Corrigir violações arquiteturais e melhorar modularidade preservando comportamento funcional.

## 2. Quando utilizar

Quando `architecture:check` apontar violações ou na revisão de módulos complexos.

## 3. Pré-requisitos

- Suíte de testes atual verde antes de iniciar a refatoração.

## 4. Rules relacionadas

- `.agents/rules/angular-models.md`
- `.agents/rules/typescript-standards.md`

## 5. Procedimento de execução

1. Identifique interfaces/types fora de `*.model.ts` e mova-os para o `.model.ts` do contexto.
2. Externalize templates/estilos caso haja inline.
3. Atualize imports e execute `npm run validate`.

## 6. Exemplos corretos

- Extração de contratos de `simulation-engine.ts` para `simulation.model.ts`.

## 7. Antipadrões

- Alterar algoritmos de gameplay ou balanceamento durante refatoração estrutural.

## 8. Validações obrigatórias

- `npm run validate`

## 9. Critérios de conclusão

Zero violações arquiteturais e zero regressões nos testes.
