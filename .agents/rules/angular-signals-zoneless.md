# Regras: Signals, Zoneless e Templates Angular 22 (RULE-ANG-005..009)

- **Standalone & OnPush:** Todos os componentes são standalone com `ChangeDetectionStrategy.OnPush`.
- **Zoneless:** Aplicação executa sem `zone.js`; utilize `signal()`, `computed()`, `effect()`, `input()`, `output()`, `model()` e `inject()`.
- **Templates modernos:** Utilize `@if`, `@for` (com `track`), `@switch`, `@empty` e `@defer` quando adequado.
- **Lazy loading:** Features independentes, Developer Tools e Three.js devem ser carregados via rotas lazy (`loadComponent` / `loadChildren`).
- **UI limpa:** Zero emojis em templates ou traduções; use ícones SVG próprios (`app-icon`).
