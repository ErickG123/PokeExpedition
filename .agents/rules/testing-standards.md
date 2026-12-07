# Regras: Padrões de Testes

- **Vitest:** Testes unitários e de integração headless, sem rede e com fixtures locais.
- **Playwright:** Testes E2E verificando responsividade (`360×800`, `768×1024`, `1366×768`), navegação por teclado, acessibilidade, i18n e zero requisições externas em runtime.
- **Validação Arquitetural:** Testes positivos e negativos em `tools/architecture/tests/` para todas as regras `ARCH-001`..`015`.
- Nunca declare sucesso sem executar os comandos reais após a última edição.
