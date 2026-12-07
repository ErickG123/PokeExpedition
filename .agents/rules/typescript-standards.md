# Regras: Padrões TypeScript

- `strict: true`, `strictTemplates: true`, `noImplicitOverride: true`, `noImplicitReturns: true`, `noFallthroughCasesInSwitch: true`.
- Proibido `any` (`@typescript-eslint/no-explicit-any: error`).
- Funções pequenas, rasas (early return) e sem duplicação de lógica (`RULE-CODE-001` / `002`).
- Não crie arquivos utilitários genéricos como `common.utils.ts` ou `global.helpers.ts`.
