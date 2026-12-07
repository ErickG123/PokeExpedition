# Developer Tools Guide — PokéExpedition v0.2.0 (`EXP-18`)

| Ferramenta                          | Rota                                                                     | Finalidade                                                                                                                   |
| :---------------------------------- | :----------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------- |
| World Generator                     | `/dev-tools/world-generator`                                             | Composição determinística, inspeção de tiles, exportação JSON e handoff `Preview 3D` / `Testar no Play` sem alterar saves    |
| Visual Lab                          | `/dev-tools/visual-lab`                                                  | Ajuste em tempo real de `VisualArtProfile` (Sol, Hemisférica, ACESFilmic, Neblina), restauração de padrão e telemetria WebGL |
| Sprite Lab                          | `/dev-tools/sprite-lab`                                                  | Inspeção de spritesheets PMD, direções nomeadas (`S..SW`), âncoras (`computeSpritePlacement`) e offsets                      |
| Texture / Asset / Biome Labs        | `/dev-tools/{texture-lab,asset-generator,biome-editor}`                  | Geração e validação determinística de texturas, flora/rochas e terreno por chunks                                            |
| Performance / Catalog / AI / Battle | `/dev-tools/{performance-lab,catalog-inspector,ai-arena,battle-sandbox}` | Benchmarks Web Worker, inspeção offline PokéAPI, IA e sandbox de combate                                                     |
