# Especificação da Fase 01 — Shell, Design System e Navegação

## 1. Objetivo

Construir o Design System e o Shell completo de navegação do **PokéExpedition** sobre a fundação da Fase 00, com tokens visuais de aventura acolhedora (madeira e folhagem), ícones SVG próprios, componentes reutilizáveis acessíveis (modal com focus trap, toasts, breadcrumbs, estados loading/empty/error), hub de Developer Tools, configurações expandidas e layout full-viewport de jogo com HUD em HTML sem sobreposição.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                          | Critério de Aceite                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| F01-REQ-01 | Definir tokens SCSS/CSS de cores (temas escuro e claro com direção madeira/folhagem), espaçamentos, tipografia, sombras, bordas, foco, z-index e breakpoints.                                                                                      | Arquivo `_tokens.scss` aplicado globalmente com contraste adequado e suporte a `prefers-reduced-motion`. |
| F01-REQ-02 | Implementar ícones SVG originais por código sem uso de emojis na UI.                                                                                                                                                                               | Componente `AppIconComponent` renderiza ícones SVG acessíveis; zero emojis em templates/traduções.       |
| F01-REQ-03 | Implementar componentes reutilizáveis: Modal acessível (focus trap + Escape), Toast (`aria-live`), Breadcrumbs, Painel de Estado (loading/empty/error/unavailable) e tela de demonstração do Design System (`/dev-tools/design-system`).           | Todos os componentes desacoplados da engine e testados em Vitest.                                        |
| F01-REQ-04 | Atualizar Menu Principal com Novo Jogo, Continuar (habilitado apenas quando houver save), Developer Tools, Configurações e comunicação explícita de recursos ainda indisponíveis.                                                                  | Botão/ação Continuar desabilitado quando `hasSave() === false`; status claro nos cards/itens.            |
| F01-REQ-05 | Implementar Hub Developer Tools (`/dev-tools`), Configurações persistidas via adaptador (idioma, tema, volume, qualidade, reduced motion) e layout full-viewport de jogo (`/play`) com canvas dedicado, HUD em HTML e safe areas sem sobreposição. | Rotas lazy funcionais; estado de UI isolado em Signals sem polling a 60Hz.                               |
| F01-REQ-06 | Garantir responsividade sem overflow horizontal em `360×800`, `768×1024` e `1366×768`, navegação por teclado e tradução completa PT-BR/EN.                                                                                                         | Testes Playwright validam ausência de overflow, teclado, focus trap, Escape e i18n nas três resoluções.  |

## 3. Contratos (`.model.ts`)

- `src/app/shared/models/ui.model.ts`: `IconName`, `ToastMessage`, `ToastTone`, `BreadcrumbItem`, `UiPanelState`.
- `src/app/core/models/app-settings.model.ts`: expansão de `AppPreferences` com `masterVolume`, `qualityPreset` (`'low' | 'medium' | 'high'`), `reducedMotion` e `PreferencesStorageAdapter`.

## 4. Exclusões

- Não implementar renderer Three.js nesta fase (Fase 03); a área de canvas em `/play` exibe um slot dedicado com estado explícito de aguardando renderer.
- Não implementar Dexie/IndexedDB completo nesta fase (Fase 17); usar adaptador de preferências local isolado.

## 5. Estratégia de Testes

- **Vitest:** Testes unitários de `ToastService`, `AppPreferencesService`, `ModalDialogComponent` (Escape/focus), `MenuComponent` (Continuar desabilitado sem save) e `DesignSystemDemoComponent`.
- **Playwright:** Testes E2E em `360×800`, `768×1024` e `1366×768` verificando `scrollWidth <= clientWidth`, navegação por teclado, focus trap no modal, toasts, troca PT-BR/EN, tema, comunicação de recursos indisponíveis e captura de screenshots reais.
