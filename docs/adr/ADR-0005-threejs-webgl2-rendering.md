# ADR-0005: Renderização 3D Ortográfica com Three.js e WebGL2

## Status

Aceito

## Contexto

O jogo apresenta um mundo 3D low-poly em perspectiva 2.5D com câmera ortográfica e personagens 2D, onde terreno, construções, vegetação e efeitos são gerados proceduralmente.

## Decisão

Adotar **Three.js** como único motor de renderização 3D sobre WebGL2 (com fallback explícito e mensagem clara caso WebGL não esteja disponível). É proibido misturar outras engines de renderização (como Phaser ou PixiJS) simultaneamente. Three.js atua estritamente como adaptador visual; a fonte de verdade de posição, colisão e estado está na engine pura.

## Consequências

- **Positivas:** Controle total sobre `OrthographicCamera`, `CanvasTexture` procedural e `InstancedMesh`, reduzindo draw calls e mantendo coerência visual.
- **Negativas:** Exige gerenciamento explícito de ciclo de vida WebGL (`dispose` de geometrias, materiais e texturas ao trocar de rota).
