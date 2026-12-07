# AUX-04 — Visual Quality Report

## 1. Escopo da Auditoria Visual

Avaliação pós-AUX-03 da direção artística definida em `docs/game-design/art-direction.md`, executada em Chromium headless (`1366x768`) via Playwright com captura multi-bioma (`forest`, `cave`, `coast`) e multi-seed (`2026`, `4040`, `7777`).

## 2. Evidências Multi-Bioma e Multi-Seed

| Evidência                                                                                                                                                  | Bioma / Seed                | Telemetria Observada                                                     | Observações Visuais Reais                                                                                                         |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------- | :----------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| [visual-lab-cave-1366x768.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-04/visual-lab-cave-1366x768.png)       | `cave` (Caverna Cristalina) | `21 FPS · 35 DC · 26138 TRI`                                             | Formações rochosas violetas facetadas, cristais azuis emissivos, piso escuro de caverna e sombra de contato sob o marcador/sprite |
| [visual-lab-coast-1366x768.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-04/visual-lab-coast-1366x768.png)     | `coast` (Costa Azul)        | `18 FPS · 32 DC · 30338 TRI`                                             | Plano de água turquesa contínuo, faixa arenosa clara, rochas cinzentas e tufos de vegetação instanciados                          |
| [world-gen-seed4040-1366x768.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-04/world-gen-seed4040-1366x768.png) | `forest` · Seed `4040`      | `Hash c2e22ab2 · POIs: 4 · Props: 265 · Spawns: 6 · Repairs: 0 · 9.9 ms` | Corredores A* livres entre Spawn, POIs e Saída; conectividade `true`                                                              |
| [world-gen-seed7777-1366x768.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-04/world-gen-seed7777-1366x768.png) | `forest` · Seed `7777`      | `Hash 48aac8d1 · POIs: 4 · Props: 254 · Spawns: 6 · Repairs: 0 · 7 ms`   | Distribuição distinta e determinística de props e spawns mantendo conectividade `true`                                            |

## 3. Avaliação dos Critérios Visuais

- **Geração 100% Procedural por Código:** Confirmada; nenhum sprite de cenário manual ou modelo 3D externo foi introduzido.
- **Iluminação, Tone Mapping e Neblina:** `ACESFilmicToneMapping`, luz direcional + hemisférica e neblina atmosférica configuráveis em tempo real no `VisualLabComponent`.
- **Integração dos Sprites:** Billboard ortográfico com `NearestFilter`, âncora nos pés e sombra de contato radial suave (`PokemonSpriteBillboardAdapter`).
- **Design System e Responsividade:** Zero overflow horizontal em `360x800`, `768x1024` e `1366x768`.
- **Pontos de Evolução Identificados (Backlog P2):**
  - Bordas de transição água/areia no bioma `coast` ainda exibem degraus ortogonais visíveis da grade de tiles; suavização por marcha de contornos/shader blending elevará ainda mais o acabamento comercial.
  - Em `cave`, os picos rochosos ainda têm silhueta piramidal regular; variação adicional de ruído nas cristas trará maior organicidade.
