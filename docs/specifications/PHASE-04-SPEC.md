# Especificação da Fase 04 — Núcleo Procedural e Contratos de Assets

## 1. Objetivo

Estabelecer o núcleo procedural determinístico do **PokéExpedition** em TypeScript puro (sem Three.js, Angular ou DOM em `procedural/`), definindo contratos de receitas e manifestos em `.model.ts`, validação estrita de parâmetros, ruído 2D determinístico (_value noise_ + _fBm_), distribuição ponderada, _registry_ extensível de geradores por tipo/versão, cache canônico limitado em memória, adaptador geométrico na camada de renderização e CLI headless de validação.

## 2. Limites de Determinismo entre Plataformas

- O hash canônico (`descriptorHash`) é calculado sobre **descritores geométricos e parâmetros quantizados** (JSON canônico com chaves ordenadas), **nunca** sobre pixels renderizados em GPU (que variam conforme driver/antialiasing).
- O ruído 2D usa hashing inteiro de 32 bits nas coordenadas de grade (`Math.imul`) e interpolação polinomial cúbica, evitando dependência de `Math.random()`.

## 3. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                                                   | Critério de Aceite                                                                       |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| F04-REQ-01 | Definir `AssetDefinition`, `AssetRecipe`, `AssetInstance`, `MaterialRecipe`, `TextureRecipe`, `BiomeProfile`, `WorldSeed`, `GenerationVersion`, `ColliderDescriptor`, `GeneratedResourceManifest` e contratos worker (`ProceduralWorkerRequest`/`Response`) em `.model.ts`. | Contratos tipados sem `any` em `src/app/game-engine/procedural/models/`.                 |
| F04-REQ-02 | Validar receitas data-driven rejeitando `NaN`, `Infinity`, limites de polígonos/instâncias inválidos e campos obrigatórios ausentes com mensagens claras.                                                                                                                   | `validateAssetRecipe` e `validateBiomeProfile` testados com casos válidos e inválidos.   |
| F04-REQ-03 | Implementar ruído 2D determinístico, _fBm_, distribuição ponderada (`pickWeighted`), curvas de densidade (`sampleDensityCurve`) e amostragem espacial.                                                                                                                      | Funções puras testadas em Vitest com mesma seed e variação por seed.                     |
| F04-REQ-04 | Implementar `ProceduralGeneratorRegistry` por `(generatorType, version)`, derivação de RNG por `assetId/variant/chunk` e `ProceduralDescriptorCache` por chave canônica `generatorVersion+recipe+seed+quality` com limite de memória.                                       | Receita repetida gera descritor idêntico; cache respeita limite de bytes.                |
| F04-REQ-05 | Implementar adaptador geométrico Three.js em `rendering/` (sem Three.js em `procedural/`) e CLI headless `tools/validate-manifests.mjs` sem DOM.                                                                                                                            | Adaptador converte `AssetDefinition` em `THREE.Group`; CLI executa em Node com código 0. |

## 4. Exclusões

- Gerador de texturas 2D em canvas e Texture Lab UI (Fase 05).
- Famílias completas de vegetação, rochas e construções (Fases 06–07).
- Execução real em Web Worker (Fase 10; apenas contratos nesta fase).

## 5. Estratégia de Testes

- **Vitest (Headless):** Determinismo de descritores e manifestos, variação por seed, rejeição de `NaN`/`Infinity`/catálogo inválido, ruído 2D/fBm, amostragem ponderada e despejo por limite de memória no cache.
- **CLI Node:** Execução de `node tools/validate-manifests.mjs` validando fixtures locais sem DOM.
