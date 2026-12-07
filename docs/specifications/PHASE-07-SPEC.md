# Especificação da Fase 07 — Construções, Pontes e Objetos Interativos Gerados

## 1. Objetivo

Implementar geradores procedurais modulares de construções e objetos interativos (cabana/casa, ponte, cerca, baú, marco de portal, placa, poço, banco e poste), exportando descritores de _footprint_, ponto de entrada, colisor, área interativa, _sockets_ de encaixe, altura de piso navegável (ponte) e estados visuais simples (`open`/`closed`), integrados ao **Asset Generator** com conjunto de demonstração de vilarejo 100% por código.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                    | Critério de Aceite                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| F07-REQ-01 | Implementar 9 geradores modulares (`cabin`, `bridge`, `fence`, `chest`, `portal`, `signpost`, `well`, `bench`, `lamppost`) em `procedural/structures/` com pivô `y = 0` e sem _z-fighting_.                  | Todos geram `StructureDescriptor` determinístico com `bounds.min.y === 0`.                                             |
| F07-REQ-02 | Exportar descritores de `footprint`, `entryPoint`, `collider`, `interactiveZone`, `sockets`, `walkableDeckHeight` (ponte) e `visualState` (`open`/`closed` para porta/baú).                                  | Ponte navegável (`solid: false`, `walkableDeckHeight > 0`); cerca bloqueante (`solid: true`); entrada da cabana livre. |
| F07-REQ-03 | Implementar `generateVillageDemoSet(seed)` compondo um vilarejo demonstrativo completo por código sem sobreposição de footprints.                                                                            | Testado em Vitest sem interseção de footprints.                                                                        |
| F07-REQ-04 | Integrar as 9 estruturas, parâmetros modulares, toggle `open`/`closed` e botão **Village Demo** no **Asset Generator** (`/dev-tools/asset-generator`) usando texturas da Fase 05 e materiais compartilhados. | Preview WebGL funcional, zero overflow e screenshot real capturada.                                                    |

## 3. Exclusões

- Economia, upgrades ou construção interativa da guilda (Fase 18).

## 4. Estratégia de Testes

- **Vitest:** Validação das 9 estruturas, ponte navegável, cerca sólida, entrada livre da cabana, estados `open`/`closed` e ausência de colisão entre footprints no `generateVillageDemoSet`.
- **Playwright:** Seleção de estruturas e modo Village Demo no Asset Generator, toggle de estado e screenshot.
