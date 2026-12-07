# Regras: Performance e Ciclo de Vida

- Nenhuma atualização de UI Angular a 60 Hz; use Signals atualizados sob interação ou em cadência reduzida (ex.: 2 Hz para métricas).
- Todo recurso Three.js/WebGL (geometrias, materiais, texturas, `WebGLRenderer`, `ResizeObserver`, listeners e RAF) deve ser liberado via `dispose()` ao sair da rota.
- Use `ResourceCache` com _refcount_ e cache procedural com limite de memória.
