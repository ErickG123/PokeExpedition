# ADR-0010: Validação Arquitetural Automatizada via TypeScript AST

## Status

Aceito

## Contexto

Regras documentadas apenas em Markdown podem ser ignoradas ou quebradas acidentalmente. Expressões regulares simples geram falsos positivos em strings de shaders, comentários e código procedural.

## Decisão

Implementar uma ferramenta modular de análise estática baseada na **TypeScript Compiler API (AST)** em `tools/architecture/`, verificando as regras `ARCH-001` a `ARCH-015` e integrada ao `npm run validate`, Husky `pre-commit` e CI do GitHub Actions.

## Consequências

- **Positivas:** Bloqueio determinístico e sem falsos positivos de templates/estilos inline, interfaces fora de `.model.ts`, ciclos e violações de fronteira.
- **Negativas:** Requer manutenção dos validadores caso novas convenções de pasta sejam introduzidas.
