# Regras: Arquitetura Angular Feature-Based

- Organize `src/app/` em `core/`, `shared/`, `features/`, `game-engine/` e `layout/` (quando aplicável).
- `core/`: apenas infraestrutura transversal (i18n, preferências, adaptadores globais de persistência). Proibido importar `features/`.
- `shared/`: apenas componentes, pipes, diretivas e serviços genuinamente reutilizáveis. Proibido importar `features/`.
- `features/`: contextos funcionais com rotas lazy-loaded (`menu`, `play`, `dev-tools`, `design-system`, `settings`, etc.). Proibido importar arquivos privados internos de outra feature.
- Dependências circulares são proibidas (`ARCH-010`).
