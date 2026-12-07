# Relatório AUX-03 — Visual Overhaul, Art Direction e Procedural Environment Enhancement

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Diagnóstico Inicial e Causas Técnicas Identificadas

A análise das capturas anteriores (`docs/reports/assets/phase-03/scene-1366x768.png` e `docs/reports/assets/phase-06-aux02/play-forest-starter-1366x768.png`) e do código de `ThreeWorldRendererAdapter` e `PlayComponent` identificou:

1. **Área vazia externa e cone isolado fora do mapa:** `ThreeWorldRendererAdapter` usava um `PlaneGeometry(40, 40)` centrado em `(0,0)` enquanto `PlayComponent` posicionava `player-1` no POI de spawn da periferia e `prop-1` deslocado para fora dos limites `[-20, 20]`.
2. **Aparência quadriculada no chão:** `groundMat` aplicava `repeatX: 20, repeatY: 20` com `NearestFilter` sobre um plano único, destacando emendas quadradas, além de `GridHelper` ativável no HUD de gameplay.
3. **Terreno plano e iluminação escura:** `PlayComponent` chamava `mountProceduralForest(seed)` em vez de renderizar o `WorldDescriptor` (`64×64` chunks com elevação, caminhos e água), sem `ACESFilmicToneMapping`, sem `Fog` e sem sombra de contato nos sprites Pokémon.
4. **HUD técnico no gameplay:** o HUD de `/play` exibia métricas técnicas (`FPS · DC · TRI`) e botão `Debug Grid` em jogo normal.

## 2. Direção Artística e Alterações Realizadas

- **Documento oficial e governança:**
  - `docs/game-design/art-direction.md`
  - `.agents/rules/visual-art-direction.md`, `procedural-asset-quality.md`, `rendering-performance.md`
  - `.agents/skills/stylized-environment-development/SKILL.md`, `visual-quality-audit/SKILL.md`
  - `AGENTS.md` atualizado.
- **Renderer, Câmera, Terreno, Iluminação e Sprites:**
  - `src/app/game-engine/rendering/art-direction.model.ts` e `art-direction-presets.ts`: perfis tipados `VisualArtProfile` para `forest`, `cave` e `coast`.
  - `src/app/game-engine/rendering/pokemon-sprite.adapter.ts`: sombra de contato radial procedural (`CanvasTexture`) ancorada em `y = 0.03` sob os pés do Pokémon.
  - `src/app/game-engine/rendering/three-world-renderer.adapter.ts`:
    - `ACESFilmicToneMapping`, `SRGBColorSpace`, `HemisphereLight` + `DirectionalLight` (`PCFSoftShadowMap`) + `THREE.Fog`.
    - `mountWorldDescriptor(world)`: renderiza o terreno orgânico chunked `64×64` (`buildTerrainChunkMeshes`), água procedural animada, anel perimetral de floresta (eliminando vazios externos), instancing escalado por `QUALITY_TIER_SETTINGS` e câmera ortográfica enquadrada dentro de `worldBounds`.
- **HUD de Gameplay vs. Visual Lab:**
  - `src/app/features/play/play.component.{ts,html,scss}`: HUD RPG limpo (retrato do inicial, nome, nível, barra de HP, bioma, zoom, pausa e saída), restringindo métricas/GridHelper ao parâmetro `?debug=1` e às Dev Tools.
  - `src/app/features/visual-lab/visual-lab.component.{ts,html,scss}` (`/dev-tools/visual-lab`): ajuste em tempo real de bioma, qualidade, sol, luz hemisférica, exposição e neblina.

## 3. Evidências Visuais (Antes vs. Depois) e Métricas Reais

- **Antes:** `docs/reports/assets/phase-06-aux02/play-forest-starter-1366x768.png` (`34 DC`, `17.146 TRI`, plano `40×40` isolado, fundo vazio e grid visível).
- **Depois (multi-resolução em `/play` + Visual Lab):**
  - `docs/reports/assets/aux-03/forest-1920x1080.png`
  - `docs/reports/assets/aux-03/forest-1366x768.png`
  - `docs/reports/assets/aux-03/forest-1280x720.png`
  - `docs/reports/assets/aux-03/forest-390x844.png`
  - `docs/reports/assets/aux-03/visual-lab-1366x768.png` (`45 FPS · 41 DC · 44.130 TRI` em Chromium headless `1366×768`, preset `medium`, seed `2026`).

## 4. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`33` arquivos / `65` testes Vitest aprovados, `0` violações AST).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium incluindo capturas em `1920×1080`, `1366×768`, `1280×720` e `390×844` sem erros de console nem requisições externas).

## 5. Limitações e Recomendações

- Em Chromium headless sem GPU dedicada (SwiftShader/software rendering), o FPS medido fica em ~`45 FPS` para `44.130` triângulos no preset `medium`; a meta de 60 FPS desktop permanece dependente de aceleração de GPU real.
- Próximos aprimoramentos recomendados: oclusão com transparência temporária (fade) quando o jogador passa atrás de copas de árvores altas e shaders customizados de espuma na água costeira.
