# Integração Angular e Game Engine

## Princípio

Componentes Angular nunca executam simulação frame a frame, geração procedural ou manipulação direta de WebGL. A integração ocorre por meio de adaptadores explícitos:

1. **Simulação (`SimulationEngine`):** roda em TypeScript puro, aceita `InputCommand`s e produz `SimulationSnapshot`s imutáveis.
2. **Loop (`AnimationFrameLoopAdapter`):** gerencia `requestAnimationFrame` e `visibilitychange` em único loop.
3. **Renderização (`ThreeWorldRendererAdapter`):** consome `SimulationSnapshot` e projeta em `Three.js` / `OrthographicCamera`, com `ResizeObserver`, `ResourceCache` e `dispose()`.
4. **UI Zoneless (`PlayComponent`):** lê métricas para Signals em cadência reduzida (2 Hz) ou sob interação do usuário, evitando detecção de mudanças a 60 Hz.
