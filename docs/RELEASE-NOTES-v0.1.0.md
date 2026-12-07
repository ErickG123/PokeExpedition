# PokéExpedition — Release Notes (v0.1.0-alpha)

**Data:** 2026-12-07  
**Status:** Base funcional v0.1.0 pronta para avaliação técnica (sem publicação automática)

## Destaques Implementados (Fases 00–21 + AUX-01/AUX-02)

- **Fundação & Governança (Fases 00–01, AUX-01):** Angular 22 standalone/zoneless, Signals, design system acessível, i18n PT-BR/EN e validador AST automatizado (`ARCH-001`..`015`).
- **Engine Pura & Renderer 2.5D (Fases 02–03):** Simulação determinística desacoplada de Three.js/Angular, câmera ortográfica, picking de grid e cache com `refCount`.
- **Pipeline Procedural Completo (Fases 04–10):** Texturas sem emendas, vegetação/rochas, construções, 3 biomas (`forest`, `cave`, `coast`), compositor determinístico com A\* anti-corner-cutting, Web Worker com buffers transferíveis e `ChunkStreamManager`.
- **Catálogo & Sprites Reais Offline (Fases 11–12, AUX-02):** 30 espécies importadas da PokéAPI + spritesheets/AnimData.xml/retratos/créditos do PMDCollab SpriteCollab, com `Catalog Inspector` e `Sprite Lab`.
- **Gameplay Vertical Slice (Fases 13–20):** Colisão com deslizamento e click-to-move A\*, encontros/IA com orçamento A\* e formação de equipe (3 Pokémon), combate ativo com 6 golpes curados, XP/evolução/captura e `/collection`, persistência Dexie/IndexedDB com migrações e export/import (`/saves`), Guild Hub + expedições ativas/idle (`/guild`), áudio procedural Web Audio API e pool de VFX.

## Backlog Priorizado Pós-v0.1.0

1. **Prioridade Alta:** Expansão de golpes curados e integração completa do combate ativo em tempo real dentro das clareiras do `/play`.
2. **Prioridade Média:** Upgrades roguelite na Guilda, crafting de itens de captura/cura e clima dinâmico com efeitos em biomas.
3. **Prioridade Baixa:** Expansão do catálogo além das 30 espécies iniciais e polimento de animações de ataque/telegraph em Three.js.
