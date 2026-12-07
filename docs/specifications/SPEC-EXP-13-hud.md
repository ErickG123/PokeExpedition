# SPEC-EXP-13 / 14 / 15 — HUD, Menu/Onboarding e Coleção/Equipe

- **EXP-13 (HUD & Design System):** Remoção de textos de protótipo/fase do shell principal (`pt-br.ts`, `en.ts`), telemetria restrita a `?debug=1` e `hudStatusReady` atualizado para `'Expedição ativa'` / `'Expedition active'`.
- **EXP-14 (Menu & Onboarding):** Copy real de início de expedição no `MenuComponent`, hidratação IndexedDB preservada e seleção de inicial (`Bulbasaur`, `Charmander`, `Squirtle`) com retratos, tipos e atributos reais em `/play`.
- **EXP-15 (Coleção & Equipe):** `CollectionComponent` com filtros por nome/tipo, captura determinística, evolução e `setPartyLeader(instanceId)` para troca de líder da equipe.
