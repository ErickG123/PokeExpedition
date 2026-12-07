---
name: angular-component-development
description: >
  Criação, manutenção e revisão de componentes Angular 22 standalone, zoneless e OnPush
  seguindo separação obrigatória de arquivos (.html, .scss, .model.ts) e padrões do projeto.
---

# Skill: Desenvolvimento de Componentes Angular

## 1. Objetivo

Padronizar a criação e manutenção de componentes Angular 22 com templates e estilos externos, Signals e tipagem estrita.

## 2. Quando utilizar

Sempre que criar ou modificar um componente em `src/app/features/` ou `src/app/shared/`.

## 3. Pré-requisitos

- Angular 22 standalone/zoneless configurado.
- Modelos da feature definidos em `*.model.ts`.

## 4. Rules relacionadas

- `.agents/rules/angular-file-separation.md`
- `.agents/rules/angular-models.md`
- `.agents/rules/angular-signals-zoneless.md`

## 5. Procedimento de execução

1. Crie a pasta do componente com `.component.ts`, `.component.html`, `.component.scss` e `.component.spec.ts`.
2. Defina `ChangeDetectionStrategy.OnPush`, `templateUrl` e `styleUrl`.
3. Use `input()`, `output()`, `signal()`, `computed()` e `inject()`.
4. Utilize `@if`, `@for (...; track ...)` e `transloco` para textos visíveis.

## 6. Exemplos corretos

- `src/app/shared/components/modal/modal-dialog.component.ts`

## 7. Antipadrões

- Usar `template:` ou `styles:` inline.
- Declarar `interface` ou `type` dentro do `.component.ts`.
- Usar emojis na UI.

## 8. Validações obrigatórias

- `npm run architecture:check`
- `npm run lint`
- `npm test`

## 9. Critérios de conclusão

Componente compilando, testado em Vitest e sem violações `ARCH-001`..`006` ou `ARCH-011`..`012`.
