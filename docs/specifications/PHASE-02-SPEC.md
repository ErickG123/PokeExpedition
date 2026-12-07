# Especificação da Fase 02 — Engine Pura, Relógio e Contratos

## 1. Objetivo

Implementar a engine de simulação pura em TypeScript (100% independente de Angular, Three.js, DOM e IndexedDB), com composição leve de entidades, relógio de passo fixo (_fixed timestep_) com acumulador e limite de _catch-up_, PRNG determinístico de 32 bits com derivação de streams, pipeline ordenado de sistemas, fila de comandos, eventos tipados e harness headless de replay.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                           | Critério de Aceite                                                                             |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| F02-REQ-01 | Definir contratos de domínio em `.model.ts`: `WorldState`, `Position`, `Transform`, `Collider`, `InputCommand`, `GameEvent`, `SimulationSnapshot` e `ports`.                                        | Todos os tipos definidos sem `any` em `src/app/game-engine/domain/models/`.                    |
| F02-REQ-02 | Implementar PRNG 32-bit explícito (`Mulberry32`), normalização de seed string/numérica, derivação por namespace/chunk/versão e serialização/hash estável com ordenação determinística de entidades. | Mesma seed e comandos produzem hash idêntico; streams derivados são independentes.             |
| F02-REQ-03 | Implementar relógio _fixed timestep_ (`1/60 s` configurável), acumulador, limite de _catch-up_, interpolação visual (`alpha` em `[0, 1]`) e `pause()`/`resume()` idempotentes.                      | Delta extremo (ex. `10 s`) é limitado pelo _catch-up_ sem simular tempo offline arbitrário.    |
| F02-REQ-04 | Implementar pipeline ordenado de sistemas (`input -> movement -> collision -> ai -> combat -> events`) com entidades e movimento de teste e eventos de domínio tipados.                             | Ordem documentada e testada; colisões resolvidas de forma determinística.                      |
| F02-REQ-05 | Implementar adaptador de loop único (`requestAnimationFrame` + `visibilitychange` + `dispose`) fora da camada pura.                                                                                 | Nenhuma duplicação de loop ao chamar `start()` repetidamente; `dispose()` limpa listeners/RAF. |
| F02-REQ-06 | Criar harness headless e testes de replay de 600 ticks, `dt` irregular, pausa, reinicialização e igualdade de snapshots em Node (Vitest).                                                           | Todos os testes rodam sem Angular, DOM ou Three.js com 100% de determinismo.                   |

## 3. Exclusões

- Renderização Three.js ativa (Fase 03).
- Geração procedural de terreno/biomas (Fases 04–09).
- IA completa e combate real (Fases 14–15).

## 4. Estratégia de Testes

- **Vitest (Node/Headless):** PRNG e derivação de streams, hash canônico, 600 ticks com replay, `dt` irregular, `dt` extremo, `pause`/`resume` idempotentes, reset e igualdade de snapshots, além de teste unitário do adaptador de loop único.
