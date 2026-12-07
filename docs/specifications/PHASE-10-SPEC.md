# Especificação da Fase 10 — Workers, Chunks, Qualidade e Performance

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0002, ADR-0005, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Desacoplar a geração procedural pesada (heightmap, composição de mundo e construção de malhas de terreno por chunks) para um **Web Worker** dedicado com protocolo tipado, buffers transferíveis (_zero-copy_), cancelamento lógico e descarte de respostas obsoletas, aliado a um gerenciador de **streaming de chunks sob demanda** com orçamento por frame, _cache_ com contagem de referências, presets gráficos previsíveis e um laboratório de **Benchmark & Performance** em Dev Tools.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F10-REQ-01 | **Web Worker de Geração Procedural:** Executar geração de `WorldDescriptor` e `TerrainChunkMeshData[]` em Web Worker sem Three.js/WebGL/DOM, usando mensagens tipadas, buffers transferíveis (`ArrayBuffer`), progresso por estágio, cancelamento lógico (`requestId`), descarte de respostas obsoletas e _fallback_ síncrono automático quando `Worker` não estiver disponível.                                    |
| F10-REQ-02 | **Streaming de Chunks e Cache:** Gerenciar carregamento de chunks sob demanda com limite por frame (`maxChunksPerFrame`), _culling_ por distância de visão (`viewDistanceChunks`), remoção/evicção de chunks distantes mantendo o descritor e simulação intactos, e `ResourceCache` com contagem de referências (nunca descartar recursos ainda referenciados).                                                     |
| F10-REQ-03 | **Presets de Qualidade e Degradação Previsível:** Expandir `QUALITY_PROFILES` (`low`, `medium`, `high`) com `maxDpr`, `shadowsEnabled`, `viewDistanceChunks`, `decorativeDensityScale` e `maxChunksPerFrame` sem alterar colisão ou regras de gameplay; suportar tratamento amigável de erro, progresso, _retry_ e `webglcontextlost`.                                                                              |
| F10-REQ-04 | **Performance Lab & Benchmark Dev (`/dev-tools/performance-lab`):** Ferramenta lazy-loaded para executar benchmarks com seeds e perfis configuráveis, tamanhos `64×64`, `128×128` e `256×256`, medição de tempo de geração, memória estimada de geometria, FPS e percentis (`p50`/`p95`) de _frame time_, _draw calls_, triângulos, instâncias, teste automatizado de regeneração rápida (`20×`) e exportação JSON. |
| F10-REQ-05 | **Orçamento de Assets e Plano de Otimização:** Documentar orçamento de memória/triângulos/draw calls, gargalos medidos e plano incremental de otimização sem dependências externas adicionais.                                                                                                                                                                                                                      |

## 3. Contratos Principais

- `src/app/game-engine/procedural/worker/world-gen-worker.model.ts`:
  - `MapSizeOption = 64 | 128 | 256`
  - `WorldGenStage = 'terrain' | 'composition' | 'chunks' | 'complete'`
  - `WorldGenWorkerRequest` (`generate` | `cancel`)
  - `WorldGenWorkerResponse` (`progress` | `complete` | `cancelled` | `error`)
  - `WorldGenProgressEvent`, `WorldGenResult`, `WorkerPortAdapter`
- `src/app/game-engine/rendering/chunk-stream.model.ts`:
  - `QualityTierSettings`, `ChunkStreamConfig`, `ChunkStreamFramePlan`, `ChunkStreamStats`, `BenchmarkRunConfig`, `BenchmarkRunMetrics`

## 4. Critérios de Aceite (Gate)

1. Geração longa (`128×128` / `256×256`) executa em Web Worker sem bloquear continuamente a thread de UI (ou com _fallback_ síncrono em ambiente sem Worker).
2. Troca rápida de seeds (`20×` regenerações consecutivas) cancela ou ignora respostas obsoletas e exibe apenas o mundo correspondente ao `requestId` ativo mais recente.
3. `ChunkStreamManager` respeita `maxChunksPerFrame`, mantém descritores e colisão intactos após evicção visual e não libera recursos com `refCount > 0`.
4. `npm run validate` e `npm run test:e2e` passam integralmente, com relatório de benchmark real e captura de tela em `docs/reports/PHASE-10-REPORT.md`.

## 5. Exclusões

- Não implementar importação de PokéAPI ou sprites PMD nesta fase (Fases 11–12).
- Não alterar regras determinísticas de colisão ou gameplay conforme o preset gráfico.
