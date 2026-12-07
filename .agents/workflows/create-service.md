# Workflow: Criar Serviço Angular

1. Definir contratos de entrada/saída em `*.model.ts`.
2. Criar `<nome>.service.ts` e `<nome>.service.spec.ts` com `inject()` e Signals quando reativo.
3. Garantir que serviços em `core/` ou `shared/` não importem `features/`.
4. Executar `npm run architecture:check` e `npm test`.
