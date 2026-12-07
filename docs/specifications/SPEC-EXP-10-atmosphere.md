# SPEC-EXP-10 — Atmosfera e Efeitos Ambientais

## 1. Requisitos Rastreáveis

- **EXP-10-R01..R03:** Iluminação direcional/hemisférica calibrada por `VisualArtProfile`, ACESFilmic tone mapping, neblina atmosférica e sombra de contato única sem duplicação.
- **EXP-10-R04..R08:** Emissor atmosférico pooled `THREE.Points` (48 partículas, 1 draw call) em `ThreeWorldRendererAdapter` com cores por bioma (`#d8f5a2` floresta, `#8ec5ff` caverna, `#e6f7ff` costa), desligado automaticamente em `qualityPreset === 'low'` e `reducedMotion === true`, e descartado em `dispose()`.
- **EXP-10-R07:** `VisualLabComponent` expõe `resetProfileToBiome()` sincronizado com `getVisualArtProfile`.

## 2. Gate de Aceite

- Efeitos limitados (1 draw call, zero alocação por frame), configuráveis e descartados ao sair da rota.
