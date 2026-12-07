# Regras: Separação de Interfaces e Type Aliases (RULE-ANG-003 / 004)

- **RULE-ANG-003:** É proibido declarar `interface` ou `type` alias de produção em `*.component.ts`, `*.service.ts`, `*.adapter.ts`, `*.directive.ts`, `*.pipe.ts`, `*.guard.ts`, `*.resolver.ts`, `*.store.ts`, `*.repository.ts`, `*.factory.ts`, `*.util.ts`, `*.helper.ts`, `*.worker.ts` ou outros arquivos que não terminem em `*.model.ts`.
- Mantenha cada `*.model.ts` próximo ao contexto funcional ao qual pertence (não concentre tudo em um único arquivo global).
- **RULE-ANG-004:** Constantes reutilizáveis e configurações relevantes devem residir em `*.constants.ts`, `*.config.ts`, `*.defaults.ts` ou `*.tokens.ts`.
