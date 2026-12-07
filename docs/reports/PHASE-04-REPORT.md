# Relatório da Fase 04 — Núcleo Procedural e Contratos de Assets

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                                                                                               | Evidência                                                                                                     | Status    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------- |
| F04-REQ-01 | Contratos `AssetDefinition`, `AssetRecipe`, `AssetInstance`, `MaterialRecipe`, `TextureRecipe`, `BiomeProfile`, `WorldSeed`, `GenerationVersion`, `ColliderDescriptor`, `GeneratedResourceManifest` e contratos worker. | `src/app/game-engine/procedural/models/procedural-contracts.model.ts`                                         | Concluído |
| F04-REQ-02 | Validação estrita rejeitando `NaN`, `Infinity`, limites de triângulos/instâncias e campos inválidos com mensagens claras.                                                                                               | `src/app/game-engine/procedural/validation/procedural-validator.ts`                                           | Concluído |
| F04-REQ-03 | Ruído 2D determinístico, _fBm_, distribuição ponderada, curvas de densidade e amostragem espacial.                                                                                                                      | `src/app/game-engine/procedural/noise/{value-noise-2d,sampling}.ts`                                           | Concluído |
| F04-REQ-04 | Registry extensível por tipo/versão, derivação de RNG por `assetId/variant/chunk` e cache canônico com limite de memória.                                                                                               | `src/app/game-engine/procedural/registry/{generator-registry,descriptor-cache}.ts`                            | Concluído |
| F04-REQ-05 | Adaptador geométrico Three.js em `rendering/` (sem Three.js em `procedural/`) e CLI headless `tools/validate-manifests.mjs`.                                                                                            | `procedural-geometry.adapter.ts`, `tools/validate-manifests.mjs`, `public/game-data/procedural-fixtures.json` | Concluído |

## 2. Decisões e Isolamento

- **Validador sem dependência extra:** Optou-se por um validador TypeScript puro e estrito em `procedural-validator.ts`, evitando adicionar dependências externas mantendo rejeição explícita de `NaN`/`Infinity`, limites de polígonos e mensagens de erro detalhadas.
- **Hash em descritores:** O `descriptorHash` é calculado sobre o descritor geométrico canônico (independente de GPU/driver).

## 3. Comandos Executados e Resultados Reais

- `npm run lint` (`eslint .`) — **Passou** (0 erros; isolamento de `procedural/` sem Angular/Three.js/Dexie verificado).
- `npm run format:check` (`prettier --check .`) — **Passou**.
- `npm run typecheck` (`tsc -b --noEmit`) — **Passou**.
- `npm test` (`ng test --watch=false`, Vitest v5.1.2) — **Passou** (12 arquivos, 25 testes, incluindo determinismo de descritores, variação por seed, rejeição de `NaN`/`Infinity` e despejo por limite de memória no cache).
- `npm run build` (`ng build`) — **Passou**.
- `npm run procedural:validate` (`node tools/validate-manifests.mjs`) — **Passou** (`Procedural manifest valid: 1 recipe(s), 1 biome(s).`).

## 4. Limitações Conhecidas

- Apenas o gerador base `geometric-marker@1.0.0` está registrado nesta fase; as famílias de texturas, vegetação, rochas e construções entram nas Fases 05–07.
