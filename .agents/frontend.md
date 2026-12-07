# Regras de Frontend (Angular 22 & Acessibilidade)

- **Angular 22 Standalone & Zoneless:** Use `provideZonelessChangeDetection()` e componentes `standalone: true` (padrão).
- **TypeScript Strict:** Proibido `any`, `as any` ou supressões silenciosas sem justificativa documentada.
- **Signals:** Use `signal()`, `computed()` e `effect()` para estado reativo de UI; evite atualizações de UI a cada frame de renderização.
- **Templates e Estilos Externos:** Sempre use `templateUrl` (`.html`) e `styleUrl` / `styleUrls` (`.scss`). É proibido HTML ou CSS/SCSS inline no decorator `@Component`.
- **Contratos em `.model.ts`:** Interfaces, types e enums de domínio ou UI ficam em arquivos `*.model.ts`, nunca dentro de arquivos `.component.ts`.
- **Sem Emojis na UI:** Use texto claro, SVG geométrico simples ou ícones estruturados; nunca insira emojis em templates ou strings de tradução.
- **i18n (PT-BR / EN):** PT-BR é o idioma padrão. Toda string visível ao usuário deve passar pelo serviço de tradução (`Transloco` / i18n).
- **Acessibilidade (a11y):**
  - Elementos interativos devem ser focáveis e operáveis via teclado (`Tab`, `Enter`, `Space`, `Escape`).
  - Contraste adequado nos temas claro/escuro e respeito a `prefers-reduced-motion`.
  - Nunca anuncie telas vazias como implementadas; comunique explicitamente recursos em desenvolvimento.
