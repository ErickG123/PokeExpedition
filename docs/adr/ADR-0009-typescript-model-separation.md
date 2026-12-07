# ADR-0009: Separação Obrigatória de Interfaces e Type Aliases em `.model.ts`

## Status

Aceito

## Contexto

Declarar interfaces e aliases de tipos dentro de componentes, serviços ou adaptadores mistura contratos de domínio com lógica de execução e favorece dependências circulares.

## Decisão

Toda interface e todo alias de tipo nomeado (`interface`, `type`) em código de produção (`src/app/**/*.ts`, exceto `*.spec.ts`) deve residir em arquivos `*.model.ts` próximos ao seu contexto funcional.

## Consequências

- **Positivas:** Contratos explícitos e reutilizáveis, menor acoplamento, facilidade de auditoria via AST (`ARCH-005`, `ARCH-006`).
- **Negativas:** Pequeno aumento no número de arquivos de modelo, mitigado mantendo modelos próximos às suas features/módulos.
