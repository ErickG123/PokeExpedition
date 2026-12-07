# Especificação da Fase 03 — Renderer Three.js e Câmera Ortográfica

## 1. Objetivo

Implementar o adaptador de renderização **Three.js / WebGL2** com câmera ortográfica em perspectiva 3/4 isométrica, sistema de coordenadas explícito (Y-up, plano XZ no chão, 1 tile = 1 world unit, pivô no pé), cache de recursos com _refcount_ e `dispose`, tratamento de _context lost/restored_, fallback explícito quando WebGL estiver indisponível, _raycast_ no plano do chão e integração visual com a `SimulationEngine` na rota `/play`.

## 2. Convenção de Coordenadas e Câmera

- **Eixos:** `Y-up`, chão no plano `XZ` (`y = 0`).
- **Escala:** `1 tile = 1 world unit`.
- **Pivô:** Todas as entidades têm pivô no pé (`y = 0` no contato com o chão).
- **Câmera Ortográfica:** Ângulo 3/4 isométrico com _zoom_ configurável, _follow_ amortecido sobre o alvo principal e limites dentro de `WorldState.bounds`.
- **Aspecto e DPR:** `ResizeObserver` recalcula o _frustum_ ortográfico preservando a proporção sem distorção; DPR limitado por preset (`low: 1`, `medium: 1.5`, `high: 2`).

## 3. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                                                                              | Critério de Aceite                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| F03-REQ-01 | Definir contratos de renderização (`rendering.model.ts`), presets de qualidade (`low`/`medium`/`high`) e matemática pura de câmera/coordenadas (`camera-math.ts`).                                                                                                                                     | Conversões `worldToGrid`, `gridToWorld`, `computeOrthoFrustum` e `dampFollow` testadas em Vitest.                                            |
| F03-REQ-02 | Implementar `ResourceCache` com _ownership/refcount_ para geometrias e materiais, executando `.dispose()` ao atingir 0.                                                                                                                                                                                | Testado em Vitest com contagem de `dispose()`.                                                                                               |
| F03-REQ-03 | Implementar `ThreeWorldRendererAdapter` (`RendererPort`) com `WebGLRenderer`, `OrthographicCamera`, `HemisphereLight` + `DirectionalLight`, plano de chão, 3 entidades geométricas originais, interpolação por snapshot, _raycast_ no chão, helpers de debug e métricas (FPS, draw calls, triângulos). | Cena visível e centralizada; nunca altera o domínio via mesh; trata `webglcontextlost`/`webglcontextrestored` e fallback quando WebGL falha. |
| F03-REQ-04 | Integrar renderer, `SimulationEngine` e `AnimationFrameLoopAdapter` em `/play` com controles de zoom, debug grid, pausa/retomada e clique no chão sem vazar recursos ao navegar entre rotas.                                                                                                           | Navegação `/play` <-> `/` múltiplas vezes sem erros de console ou vazamentos; screenshots desktop e mobile capturadas.                       |

## 4. Exclusões

- Texturas procedurais avançadas (Fase 05).
- Vegetação/rochas/estruturas procedurais completas (Fases 06–07).
- Controles WASD/movimento contínuo de personagem 2.5D (Fase 13).

## 5. Estratégia de Testes

- **Vitest:** Matemática de câmera/frustum/coordenadas e `ResourceCache` refcount/dispose.
- **Playwright:** Renderização da cena 3D em `/play` em desktop (`1366×768`) e mobile (`360×800`), zoom, toggle de debug, múltiplas navegações entre rotas sem erro e captura de screenshots reais.
