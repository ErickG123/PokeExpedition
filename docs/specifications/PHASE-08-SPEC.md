# Especificação da Fase 08 — Biome Editor e Geração de Terreno

## 1. Objetivo

Implementar a geração determinística de terreno e biomas em TypeScript puro (`WorldGrid` desacoplado do Three.js) para os três biomas iniciais (**Floresta Esmeralda**, **Caverna Cristalina** e **Costa Azul**), gerador de malhas _chunked_ com bordas e UVs estáveis, adaptador Three.js correspondente e a ferramenta **Biome Editor** em `/dev-tools/biome-editor` com mini-mapa por camadas, sliders paramétricos, preview 3D e importação/exportação JSON versionada.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                             | Critério de Aceite                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| F08-REQ-01 | Definir perfis `forest` (Floresta Esmeralda), `cave` (Caverna Cristalina) e `coast` (Costa Azul) com paletas, elevação, água, iluminação, temperatura e distribuição.                                                                                 | `BIOME_TERRAIN_PRESETS` contém os 3 biomas distintos e schema extensível.                         |
| F08-REQ-02 | Gerar `WorldGrid` finito (ex. `64×64`) por seed: _fBm_ + umidade na floresta, autômato celular com conectividade garantida na caverna e máscara de praia/água na costa, com _fallback_ determinístico caso a taxa navegável mínima não seja atingida. | `gridHash` idêntico para mesma seed/config; 30 seeds por bioma passam em todos os invariantes.    |
| F08-REQ-03 | Gerar `TerrainChunkMeshData` _chunked_ com bordas coerentes, normais, cores de vértice e UVs estáveis na camada pura, e adaptador `terrain-chunk.adapter.ts` na camada de renderização.                                                               | Zero imports de `three` em `procedural/biomes/`; `dispose()` limpo no adaptador.                  |
| F08-REQ-04 | Implementar **Biome Editor** lazy-loaded (`/dev-tools/biome-editor`) com presets, sliders (densidade, altura, água), paleta, seed, mini-mapa por camadas, preview 3D com debounce, reset e JSON import/export versionado.                             | Navegação via Dev Tools, zero overflow em `360×800` e `1366×768`, screenshots reais dos 3 biomas. |

## 3. Exclusões

- Composição de rotas/spawn/saída e validação de caminho fim-a-fim do mundo (Fase 09).
- Execução em Web Workers (Fase 10).

## 4. Estratégia de Testes

- **Vitest:** 30 seeds por bioma (90 mapas no total) verificando dimensões, alturas finitas, conectividade/navegabilidade mínima, determinismo de hash, fallback determinístico, consistência de bordas de chunk e JSON import/export.
- **Playwright:** Biome Editor renderizando os 3 biomas, mini-mapa e preview 3D, edição de parâmetros, export/import JSON, responsividade e screenshots.
