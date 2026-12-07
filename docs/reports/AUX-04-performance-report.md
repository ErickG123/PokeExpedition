# AUX-04 — Performance & Bundle Report

## 1. Tamanhos de Bundle (`ng build` pós-AUX-04)

| Artefato                            |    Raw Size     | Estimated Transfer Size | Observação                                   |
| :---------------------------------- | :-------------: | :---------------------: | :------------------------------------------- |
| `main-3G7JSJRM.js` (`main`)         |   `297.32 kB`   |       `81.62 kB`        | Shell inicial Angular 22 zoneless            |
| `styles-DES3YSPY.css` (`styles`)    |    `2.86 kB`    |       `922 bytes`       | Design System tokens                         |
| **Initial total**                   | **`300.17 kB`** |     **`82.54 kB`**      | Abaixo do budget de carregamento inicial     |
| `chunk-DmayuUS_.js` (Three.js lazy) |   `596.59 kB`   |       `124.08 kB`       | Carregado sob demanda fora do bundle inicial |
| `play-component`                    |   `18.66 kB`    |        `5.60 kB`        | Feature `/play` lazy-loaded                  |
| `world-gen-worker`                  |   `16.74 kB`    |        `5.92 kB`        | Web Worker dedicado para geração de mundo    |

## 2. Tempos de Execução e Telemetria Observada

- **Suíte Unitária (`npm test`):** 33 arquivos / 65 testes em `17.49s` (incluindo geração de 300 mundos em `world-composer.spec.ts` = `5089ms` e 90 grids em `terrain-generator.spec.ts` = `8947ms`).
- **Geração de Mundo (`WorldGeneratorComponent`):** `9.9 ms` (Seed `4040`) e `7 ms` (Seed `7777`) para composição 64×64 com validação A*.
- **Renderização 3D em Chromium Headless (SwiftShader software rendering):**
  - Bioma `cave`: `21 FPS · 35 DC · 26138 TRI`
  - Bioma `coast`: `18 FPS · 32 DC · 30338 TRI`
  - Nota: FPS medido em software rendering headless sem GPU dedicada; draw calls (`32–35 DC`) dentro do orçamento alvo (`<= 60 DC`).
- **Suíte E2E (`npm run test:e2e`):** 4 testes paralelos em `55.0s` com **0 erros de console** e **0 requisições de rede externas**.

## 3. Cobertura de Testes (`npm run test:coverage`)

- O comando `ng test --watch=false --coverage` retornou erro explícito solicitando `@vitest/coverage-v8` ou `@vitest/coverage-istanbul` (não instalados no ambiente offline). Nenhum percentual de cobertura foi estimado ou fabricado.
