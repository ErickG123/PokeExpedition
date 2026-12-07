# Regras de Testes, Git e Fluxo SDD

## Fluxo SDD

1. Especificar em `docs/specifications/PHASE-XX-SPEC.md`.
2. Registrar decisões arquiteturais em `docs/adr/` se houver impacto estrutural.
3. Implementar incrementalmente com testes.
4. Validar com `lint`, `format:check`, `typecheck`, `test`, `build` e `test:e2e`.
5. Documentar evidências reais em `docs/reports/PHASE-XX-REPORT.md` e atualizar `docs/TRACEABILITY-MATRIX.md`.

## Padrões de Testes

- **Vitest:** Testes unitários e de integração headless, sem rede e com fixtures locais.
- **Playwright:** Testes E2E cobrindo navegação, teclado, responsividade (360×800, 768×1024, 1366×768 quando aplicável), i18n e ausência de requisições de rede externas em runtime.
- Nunca invente saídas de teste ou marque sucesso sem execução real pós-edição.

## Git e Commits

- Conventional Commits obrigatórios (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`) validados via Husky + commitlint.
- Nunca faça `git reset --hard`, descarte alterações do usuário ou realize `commit`/`push` sem solicitação explícita.
