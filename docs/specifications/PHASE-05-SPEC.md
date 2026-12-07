# Especificação da Fase 05 — Texturas Automáticas e Direção Artística

## 1. Objetivo

Implementar geração procedural determinística de texturas tileáveis em buffer RGBA puro (sem DOM/Three.js na camada `procedural/`), adaptador `DataTexture` em `rendering/`, suporte a atlas com padding e máscaras de transição, além da ferramenta interativa **Texture Lab** em `/dev-tools/texture-lab` com pelo menos 9 receitas, preview ampliado, grade 3×3, comparação de variantes e export/import JSON/PNG.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                  | Critério de Aceite                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| F05-REQ-01 | Gerar buffers RGBA determinísticos para 9 receitas base: grama (`grass`), terra (`dirt`), pedra (`stone`), areia (`sand`), neve (`snow`), lava (`lava`), madeira (`wood`), telhado (`roof`) e água (`water`) em resoluções 64/128/256.     | Todas as 9 receitas geram `Uint8ClampedArray` determinístico com `bufferHash` idêntico para mesma seed/receita.            |
| F05-REQ-02 | Garantir tileabilidade sem emendas por periodicidade matemática da amostragem de ruído (`periodicValueNoise2D` / `periodicFbm2D`), não por cópia ingênua de bordas.                                                                        | Testes unitários comprovam periodicidade exata na fronteira `[0, period)`.                                                 |
| F05-REQ-03 | Separar algoritmo puro de pixel (`procedural/textures/`) do adaptador Three.js (`rendering/procedural-texture.adapter.ts`) com `RepeatWrapping`, color space (`SRGBColorSpace`/`LinearSRGBColorSpace`), cache compartilhado e `dispose()`. | Zero imports de `three` ou DOM em `procedural/textures/`; `dispose()` testado.                                             |
| F05-REQ-04 | Suportar variações de paleta por bioma, atlas com padding anti-bleeding e máscaras de trilha/transição.                                                                                                                                    | `buildTextureAtlas` e `generateTransitionMask` testados em Vitest.                                                         |
| F05-REQ-05 | Implementar **Texture Lab** lazy-loaded (`/dev-tools/texture-lab`) com seleção de receita/seed/resolução/paleta, preview ampliado pixel-art, grade 3×3 repetida, comparação de variantes, reset, export PNG/JSON e import JSON validado.   | Navegação via Dev Tools, sem overflow em `360×800` e `1366×768`, zero requisições externas e screenshots reais capturadas. |

## 3. Exclusões

- Geradores de geometria de vegetação, rochas e construções (Fases 06–07).
- Persistência em IndexedDB/Dexie de histórico longo (Fase 17; usar estado/storage local simples nesta fase).

## 4. Estratégia de Testes

- **Vitest:** Determinismo RGBA, periodicidade de ruído, 9 receitas, resolução máxima, atlas com padding, export/import JSON e descarte de `DataTexture`.
- **Playwright:** Texture Lab renderizando os 9 presets, preview 3×3, comparação de variantes, import/export JSON, responsividade e screenshots.
