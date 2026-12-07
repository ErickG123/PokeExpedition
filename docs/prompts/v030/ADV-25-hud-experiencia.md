# ADV-25 — Interface, HUD e Experiência do Jogador

- **Bloco:** F — Experiência Visual, Ferramentas e Qualidade
- **Dependências:** Bloco E (`ADV-22`..`ADV-24`)

## Objetivo

Realizar revisão completa de HUD, menus, responsividade mobile/tablet/desktop (`360x800`, `768x1024`, `1366x768`) e internacionalização PT-BR e EN, garantindo ausência de textos técnicos/placeholder fora do modo debug e zero overflow horizontal.

## Escopo Obrigatório

1. **i18n e Polimento de UI (`src/app/core/i18n/`, `features/play/`, `features/guild-hub/`, `features/menu/`):**
   - Remover strings hardcoded em português/inglês sem chave `Transloco` nos componentes principais.
   - Garantir budget de SCSS (reduzir/reorganizar `play.component.scss` para eliminar warning de budget) e contraste/acessibilidade WCAG.
2. **Testes e Validação:**
   - Validar todas as chaves PT-BR/EN e executar `npm run validate` + `npm run test:e2e`.
