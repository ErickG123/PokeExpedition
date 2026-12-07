# Direção Artística Oficial — PokéExpedition (AUX-03)

**Estilo:** RPG 2.5D Estilizado (_Cozy Stylized Isometric / Orthographic 2.5D_)  
**Referências conceituais:** _Pokémon Mystery Dungeon: Rescue Team DX_, _Octopath Traveler_, _The Plucky Squire_ (sem reprodução de assets).

## 1. Princípio Visual Central

Combinar **sprites pixel art nítidos** (`NearestFilter`, âncora nos pés, sombra de contato suave) com **ambientes 3D orgânicos e acolhedores** gerados 100% por código (terreno contínuo com variação de altura/cor por vértice, caminhos de terra, clareiras, vegetação composta por múltiplas famílias e iluminação diurna quente com _tone mapping_ `ACESFilmic`).

## 2. Paletas, Iluminação e Materiais

- **Floresta Esmeralda (Bioma Inicial):**
  - Grama baixa/média: `#4e8c4d` -> `#68a85b` | Caminhos/terra: `#b58c5a` | Topo rochoso: `#8b7b63` | Água: `#3b96c4`
  - Luz hemisférica: céu `#e9f7df`, solo `#4f4230`, intensidade `1.15`
  - Sol direcional: `#fff3d6`, intensidade `1.65`, sombras `PCFSoftShadowMap`
  - Neblina (`Fog`): `#a9d6b8`, início `28`, fim `64`
  - Exposição (`ACESFilmicToneMapping`): `1.08`
- **Caverna Cristalina:** tons frios minerais (`#3b4259`, `#56617d`), cristais `#72efdd` e neblina `#1f2438`.
- **Costa Azul:** areia `#e2c792`, água `#2e8bc0`, rochas costeiras `#7a8288` e neblina `#b8e1f0`.
- **Materiais:** `MeshStandardMaterial` fosco (`roughness: 0.85–0.94`, `metalness: 0.02–0.05`) para evitar aspecto plástico/metálico artificial.

## 3. Proporções, Escala e Câmera

- **Tile lógico:** `1.0` unidade de mundo.
- **Personagem 2.5D:** altura base `1.3` unidades, ancorado nos pés (`y = sampleTerrainHeight`), sombra de contato radial `0.45` de raio.
- **Árvores:** altura `2.2` a `4.2` unidades em 6 famílias (`tree-round`, `tree-pine`, `tree-ancient`, `tree-small`, `tree-dry`, `tree-blossom`).
- **Câmera Ortográfica:** ângulo isométrico elevado (`CAMERA_OFFSET = (14, 16, 14)`), `baseViewSize = 11`, zoom `0.65`–`2.2`, _damping_ suave independente de FPS e _clamping_ dentro dos limites do mapa para evitar vazios externos.

## 4. HUD vs. Diagnóstico

- **Gameplay (`/play`):** exibe apenas retrato/nome/HP/nível do Pokémon ativo, nome da zona, controles de zoom/pausa/saída e minimapa opcional. Métricas técnicas (FPS, draw calls, triângulos, GridHelper) ficam restritas às **Developer Tools** (`/dev-tools/visual-lab`, `/dev-tools/performance-lab`, etc.).
