# Especificação da Fase 06 — Asset Generator: Vegetação, Rochas e Recursos

## 1. Objetivo

Implementar geradores procedurais determinísticos de vegetação, rochas e recursos low-poly (11 famílias/variantes com silhuetas e paletas coerentes, âncora na base `y = 0`, bounds e colisores), agrupamento via `THREE.InstancedMesh` com compartilhamento de geometria/material e a ferramenta interativa **Asset Generator** em `/dev-tools/asset-generator` com galeria, controles paramétricos, exibição de pivô/bounds/collider, exportação JSON e cena de estresse com 500+ instâncias.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                                                                                                     | Critério de Aceite                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| F06-REQ-01 | Implementar 11 receitas/geradores procedurais: pinheiro (`tree-pine`), árvore arredondada (`tree-round`), árvore seca (`tree-dead`), arbusto (`bush`), arbusto com frutos (`berry-bush`), gramínea (`grass-tuft`), flor (`flower`), cogumelo (`mushroom`), pedra (`rock`), cristal (`crystal`) e tronco caído (`fallen-log`). | Todos geram `AssetDefinition` determinística com âncora na base (`bounds.min.y === 0`), bounds e colisor válidos.        |
| F06-REQ-02 | Implementar colocação em lote (`generateAssetInstanceBatch`) e adaptador `InstancedMesh` compartilhando geometrias/materiais sem criar material único por instância.                                                                                                                                                          | Cena com 500+ instâncias usa `THREE.InstancedMesh` com número reduzido e constante de _draw calls_.                      |
| F06-REQ-03 | Implementar **Asset Generator** lazy-loaded (`/dev-tools/asset-generator`) com galeria, preview isométrico/órbita/zoom, seed, ranges de parâmetros, contagem/densidade (incluindo 500+ estresse), toggle de pivô/bounds/collider, reset e export JSON.                                                                        | Navegação via Dev Tools, zero overflow em `360×800` e `1366×768`, zero requisições externas e screenshot real capturada. |
| F06-REQ-04 | Validar distribuição de variantes, dimensões, pivôs, custos, instancing e cena de estresse com 500+ elementos em Vitest e registrar métricas reais medidas no relatório.                                                                                                                                                      | Testes verdes e métricas medidas documentadas em `PHASE-06-REPORT.md`.                                                   |

## 3. Exclusões

- Construções, pontes e objetos interativos (Fase 07).
- Biomas completos e terreno 3D (Fase 08).
- Exportação GLB / bake de sprite (opcionais fora do escopo mínimo desta fase).

## 4. Estratégia de Testes

- **Vitest:** Validação das 11 famílias, pivô na base `y = 0`, determinismo por seed, lote de 520 instâncias e agrupamento `InstancedMesh` sem criação de material por instância.
- **Playwright:** Galeria com 11 variantes, edição de parâmetros, toggle de pivô/bounds/collider, teste de 500+ instâncias, export JSON, responsividade e screenshot.
