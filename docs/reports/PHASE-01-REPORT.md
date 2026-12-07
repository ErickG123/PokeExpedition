# Relatório da Fase 01 — Shell, Design System e Navegação

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                           | Evidência                                                                                                                                                                   | Status    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| F01-REQ-01 | Tokens SCSS/CSS de cores (madeira/folhagem, escuro/claro), espaçamentos, tipografia, sombras, bordas, foco, z-index e breakpoints.  | `src/styles/_tokens.scss`, `src/styles.scss` (com `prefers-reduced-motion` e `data-reduced-motion`).                                                                        | Concluído |
| F01-REQ-02 | Ícones SVG originais por código sem emojis na UI.                                                                                   | `src/app/shared/components/icon/app-icon.component.{ts,html,scss}` (13 ícones SVG vetoriais).                                                                               | Concluído |
| F01-REQ-03 | Modal acessível (focus trap + Escape), Toast (`aria-live`), Breadcrumbs, Painel de Estado e tela de demonstração do Design System.  | `ModalDialogComponent`, `ToastContainerComponent`, `ToastService`, `BreadcrumbsComponent`, `StatePanelComponent`, `DesignSystemDemoComponent` (`/dev-tools/design-system`). | Concluído |
| F01-REQ-04 | Menu Principal com Novo Jogo, Continuar (habilitado apenas com save), Dev Tools e Configurações comunicando recursos indisponíveis. | `MenuComponent` + `SaveAvailabilityService` (`Continuar` desabilitado sem save, modal de preview em Novo Jogo).                                                             | Concluído |
| F01-REQ-05 | Hub Developer Tools, Configurações persistidas via adaptador e layout full-viewport de jogo com canvas dedicado e HUD em HTML.      | `DevToolsComponent` (`/dev-tools`), `SettingsComponent` + `PreferencesStorageAdapter`, `PlayComponent` (`/play` `100dvh` com safe areas).                                   | Concluído |
| F01-REQ-06 | Zero overflow em `360×800`, `768×1024` e `1366×768`, teclado, focus trap, Escape e tradução PT-BR/EN.                               | Validado via Playwright (`e2e/shell.spec.ts`) e Vitest.                                                                                                                     | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-01/menu-1366x768.png`
- `docs/reports/assets/phase-01/menu-360x800.png`
- `docs/reports/assets/phase-01/design-system-1366x768.png`
- `docs/reports/assets/phase-01/play-hud-768x1024.png`

## 3. Decisões e Correções de Ambiente

- **Adaptador de preferências:** Persistência isolada atrás de `PREFERENCES_STORAGE_ADAPTER` (`BrowserPreferencesStorageAdapter`), pronta para migrar para Dexie na Fase 17 sem alterar `AppPreferencesService`.
- **Sincronização de lockfile (`npm ci`):** Regeneração limpa de `node_modules` e `package-lock.json` para incluir dependências opcionais multiplataforma (`napi-windows-process-start-time` e bindings `@rolldown/binding-*`), validado com `npm ci --dry-run`.

## 4. Comandos Executados e Resultados Reais

- `npm run lint` (`eslint .`) — **Passou** (0 erros).
- `npm run format:check` (`prettier --check .`) — **Passou**.
- `npm run typecheck` (`tsc -b --noEmit`) — **Passou**.
- `npm test` (`ng test --watch=false`, Vitest v5.1.2) — **Passou** (6 arquivos de teste, 11 testes aprovados).
- `npm run build` (`ng build`) — **Passou** (bundle inicial `281.93 kB` / `77.40 kB` estimado, chunks lazy para todas as rotas).
- `npm run test:e2e` (`playwright test`) — **Passou** (4/4 testes em Chromium: zero overflow em `360×800`, `768×1024` e `1366×768` nas 5 rotas, teclado, modal Escape, toast, PT-BR/EN, tema, HUD `/play`, 0 erros de console, 0 requisições externas).
- `npm ci --dry-run` — **Passou**.

## 5. Limitações Conhecidas

- Em `/play`, o slot de canvas aguarda a montagem do renderer Three.js na Fase 03.
- Em `/dev-tools`, os laboratórios procedurais (Texture Lab, Asset Generator, Biome Editor, Sprite Lab) estão listados com aviso explícito de indisponibilidade até suas respectivas fases.
