# Backlog Consolidado — PokéExpedition

## Concluído em AUX-04

- **[P1] Integração de Navegação & Hidratação de Save no Menu:** `MenuComponent` agora injeta `SaveGameService` para sincronizar `SaveAvailabilityService` com IndexedDB na abertura e expõe cards diretos para `/guild`, `/collection` e `/saves`.

## Pendências Priorizadas

| ID    | Prioridade | Categoria        | Descrição                                                                                                                                           |
| :---- | :--------: | :--------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| BL-01 |     P1     | Qualidade / CI   | Instalar `@vitest/coverage-v8` quando houver acesso ao registry para habilitar `npm run test:coverage` com métricas reais de cobertura.             |
| BL-02 |     P2     | Visual / Terrain | Suavizar transições de borda água/areia no bioma `coast` e adicionar variação orgânica às cristas rochosas no bioma `cave`.                         |
| BL-03 |     P2     | E2E / Gameplay   | Expandir `e2e/shell.spec.ts` com fluxo completo de captura em `/play` -> persistência IndexedDB -> reload -> validação em `/collection` e `/guild`. |
| BL-04 |     P3     | Assets           | Expandir o manifesto de espécies além das 30 espécies iniciais conforme progressão de novas regiões/biomas.                                         |
| BL-05 |     P3     | Legal / Release  | Revisar formalmente créditos/licenças do SpriteCollab e disclaimers antes de eventual publicação pública.                                           |
