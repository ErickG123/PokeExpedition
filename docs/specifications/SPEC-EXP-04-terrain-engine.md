# SPEC-EXP-04 — Terrain Engine 2.0

## 1. Requisitos Rastreáveis

- **EXP-04-R01..R03:** `buildTerrainChunkMeshes` compõe variação contínua de altura (`low -> mid -> high`), ruído macro/micro (`fbm2D` em coordenadas globais) e micro-textura procedural repetida (`DataTexture` em `ThreeWorldRendererAdapter`).
- **EXP-04-R04..R05:** Caminhos (`surfaceKind === 'dirt'`) recebem blending suave nos vértices e vizinhos imediatos sem alterar a malha lógica de colisão nem gerar emendas entre chunks.
- **EXP-04-R06..R08:** Cache de texturas e materiais reutilizado por bioma via `ResourceCache`.

## 2. Gate de Aceite

- Terreno com variação natural de tonalidade e trilhas de terra visíveis sem emendas de chunk.
- Zero regressão nas colisões e amostragem de altura.
