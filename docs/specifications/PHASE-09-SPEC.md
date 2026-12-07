# Especificação da Fase 09 — Composição do Mapa, Caminhos e Validação

## 1. Objetivo

Implementar o pipeline completo e determinístico de composição de mundo (`WorldComposer`) sobre o `WorldGrid` da Fase 08: posicionamento de pontos de interesse (_spawn_, saída/portal, clareiras, baús), rede de caminhos com A* (sem cortar cantos diagonais bloqueados) e pontes/reparo determinístico, reserva de corredores, _scattering_ espacial sem sobreposição via `SpatialHash2D`, validação de conectividade `spawn -> saída`, e interface **World Generator & Scene Inspector** em `/dev-tools/world-generator`.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                                       | Critério de Aceite                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| F09-REQ-01 | Implementar A* sem corte de canto diagonal e _flood-fill_ BFS para validação de conectividade `spawn -> saída` e POIs obrigatórios.                                                                                                                             | `findPathAStar` e `computeReachableSet` testados em Vitest.                                                         |
| F09-REQ-02 | Implementar `SpatialHash2D` e pipeline `WorldComposer`: POIs, corredores reservados, pontes/reparo determinístico com fallback seguro, _scattering_ filtrado por declive/água/distância e pontos de spawn de inimigos + espaço de equipe.                       | Nenhum objeto bloqueia corredor reservado (`blockedCorridorViolations === 0`); entradas livres.                     |
| F09-REQ-03 | Gerar `WorldDescriptor` serializável com `worldHash` estável e stream de RNG independente por etapa.                                                                                                                                                            | Reconstrução idêntica para mesma seed e bioma.                                                                      |
| F09-REQ-04 | Implementar **World Generator** lazy-loaded (`/dev-tools/world-generator`) com seed explícita/aleatória, bioma, regenerar, camadas (elevação, água, colisão, caminhos, spawn, heatmap de densidade), export JSON, relatório de validação e **Scene Inspector**. | Navegação via Dev Tools, zero overflow em `360×800` e `1366×768`, zero requisições externas e screenshot capturada. |
| F09-REQ-05 | Executar suíte de **100 seeds por bioma** (300 mundos no total) registrando taxa de reparo, tempo e eventuais casos extremos no relatório.                                                                                                                      | 300/300 mundos válidos com `connectedSpawnToExit === true`.                                                         |

## 3. Exclusões

- Execução em Web Workers e streaming de chunks em runtime (Fase 10).
- Spawn ativo de entidades de IA em combate (Fases 14–15).

## 4. Estratégia de Testes

- **Vitest:** 100 seeds × 3 biomas (300 mundos) verificando conectividade `spawn -> saída`, POIs alcançáveis, zero violações em corredores reservados, espaço de equipe, spawns inimigos e determinismo de `worldHash`.
- **Playwright:** World Generator renderizando mapa, troca de biomas e camadas, Scene Inspector, export JSON e screenshot.
