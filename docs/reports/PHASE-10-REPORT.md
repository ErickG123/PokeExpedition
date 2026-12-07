# Relatório da Fase 10 — Workers, Chunks, Qualidade e Performance

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                                           | Evidência                                                                                                                                   | Status    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| F10-REQ-01 | Web Worker (`world-gen.worker.ts`) com mensagens tipadas, buffers transferíveis (`ArrayBuffer`), progresso, cancelamento lógico, descarte de obsoletas e fallback.  | `src/app/game-engine/procedural/worker/{world-gen-worker.model,world-gen.worker,world-gen-coordinator}.ts`, `world-gen-coordinator.spec.ts` | Concluído |
| F10-REQ-02 | `ChunkStreamManager` com orçamento por frame (`maxChunksPerFrame`), _culling_ por distância, evicção LRU preservando descritores e `ResourceCache` com `refCount`.  | `src/app/game-engine/rendering/{chunk-stream.model,chunk-stream-manager}.ts`, `chunk-stream-manager.spec.ts`                                | Concluído |
| F10-REQ-03 | `QUALITY_TIER_SETTINGS` (`low`/`medium`/`high`) com degradação previsível (DPR, sombras, distância, densidade decorativa sem afetar colisão) e `webglcontextlost`.  | `src/app/game-engine/rendering/{chunk-stream.model,benchmark-renderer.adapter}.ts`                                                          | Concluído |
| F10-REQ-04 | **Performance Lab & Benchmark** (`/dev-tools/performance-lab`) com tamanhos `64`/`128`/`256`, teste rápido `20x`, métricas de frame time/draw calls/memória e JSON. | `src/app/features/performance-lab/performance-lab.component.{ts,html,scss}`, validado via Playwright.                                       | Concluído |
| F10-REQ-05 | Orçamento de assets, gargalos medidos e plano incremental de otimização documentados sem novas dependências externas.                                               | Seção 4 deste relatório.                                                                                                                    | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-10/performance-lab-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou**:
  - `architecture:check`: `99` arquivos, `0` violações (`ARCH-001`..`015`).
  - `ng test --watch=false`: `23` arquivos / `46` testes aprovados (incluindo `20x` regeneração rápida com descarte de respostas obsoletas e orçamento/evicção/refCount de chunks).
  - `ng build`: gerou `world-gen-worker` (`16.72 kB`) e `performance-lab-component` (`14.51 kB` lazy).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768`; Performance Lab executou `20x` regeneração rápida `20 requests dispatched -> 1 completed`, benchmark `128×128` em `medium` e simulação/recuperação de `context lost`).

## 4. Benchmark Real, Orçamento de Assets e Plano de Otimização

### Metodologia e Ambiente Medido

- **Navegador / Hardware:** Chromium `159.0.8154.6` (Playwright headless), Windows NT 10.0 (`x64`), `12` núcleos lógicos (`hardwareConcurrency: 12`), `devicePixelRatio: 1`.
- **Cenário medido (`128×128`, bioma `forest`, seed `2045`, preset `medium`, 24 frames com pan de câmera):**
  - `workerUsed`: `true`
  - `generationTimeMs`: `25.5 ms`
  - `estimatedGeometryMemoryMb`: `0.964 MB`
  - `chunks`: `62/64` carregados (`viewDistanceChunks = 3`)
  - `p50FrameMs`: `0.6 ms` | `p95FrameMs`: `0.8 ms`
  - `drawCalls`: `37` | `triangles`: `40.992` | `instanceCount`: `940`

### Orçamento Alvo por Cena

- **Orçamento de memória de geometria de terreno:** `<= 4 MB` (`64×64` ~ `0.24 MB`, `128×128` ~ `0.96 MB`, `256×256` ~ `3.85 MB` com evicção por distância).
- **Orçamento de draw calls:** `<= 60` draw calls para terreno + instâncias decorativas.
- **Metas aspiracionais de fluidez:** 60 FPS desktop / 30 FPS mobile (dependente de GPU real).

### Gargalos Medidos e Plano Incremental

1. **Geração `256×256` na main thread:** mitigada nesta fase pelo `world-gen.worker.ts` com `ArrayBuffer` transferível.
2. **Aumento linear de draw calls por chunk:** mitigado via `ChunkStreamManager` (limite por frame + evicção) e `InstancedMesh` único para props decorativos.
3. **Próximo passo incremental (fases futuras):** _frustum culling_ fino por chunk e agrupamento de materiais por atlas em sprites 2.5D.
